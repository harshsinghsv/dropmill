export interface RecentToolRecord {
  toolId: string;
  usedAt: number;
  count: number;
}

export interface RecentFileRecord {
  id: string;
  name: string;
  size: number;
  type: string;
  kind: string;
  format: string;
  toolId: string;
  openedAt: number;
  thumbDataUrl?: string;
}

export interface PipelineStep {
  id: string;
  toolId: string;
  label: string;
  options: Record<string, string | number | boolean>;
}

export interface SavedPipeline {
  id: string;
  name: string;
  description: string;
  inputKind: "image" | "text" | "pdf";
  steps: PipelineStep[];
  createdAt: number;
}

const DB_NAME = "dropmill-local";
const DB_VERSION = 1;
const STORES = ["kv", "favorites", "recents", "files", "pipelines"] as const;
type StoreName = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const s of STORES) {
          if (!db.objectStoreNames.contains(s)) db.createObjectStore(s);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

async function idbGetAll<T>(store: StoreName): Promise<T[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    const tx = db.transaction(store, "readonly");
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => resolve([]);
  });
}

async function idbPut<T>(store: StoreName, key: string, value: T): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

async function idbDelete(store: StoreName, key: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function loadFavorites(): Promise<string[]> {
  const rows = await idbGetAll<{ toolId: string; addedAt: number }>("favorites");
  return rows.sort((a, b) => a.addedAt - b.addedAt).map((r) => r.toolId);
}

export async function toggleFavoriteStore(toolId: string, currentlyFav: boolean): Promise<boolean> {
  if (currentlyFav) {
    await idbDelete("favorites", toolId);
    return false;
  }
  await idbPut("favorites", toolId, { toolId, addedAt: Date.now() });
  return true;
}

export async function loadRecents(): Promise<RecentToolRecord[]> {
  const rows = await idbGetAll<RecentToolRecord>("recents");
  return rows.sort((a, b) => b.usedAt - a.usedAt).slice(0, 12);
}

export async function recordToolUse(toolId: string): Promise<RecentToolRecord[]> {
  const existing = await loadRecents();
  const prev = existing.find((r) => r.toolId === toolId);
  const next: RecentToolRecord = {
    toolId,
    usedAt: Date.now(),
    count: (prev?.count ?? 0) + 1,
  };
  await idbPut("recents", toolId, next);
  const merged = [next, ...existing.filter((r) => r.toolId !== toolId)].slice(0, 12);
  return merged;
}

async function makeThumbDataUrl(file: File): Promise<string | undefined> {
  if (!file.type.startsWith("image/") || file.size > 40 * 1024 * 1024) return undefined;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 160 / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    return canvas.toDataURL("image/jpeg", 0.72);
  } catch {
    return undefined;
  }
}

export async function loadRecentFiles(): Promise<RecentFileRecord[]> {
  const rows = await idbGetAll<RecentFileRecord>("files");
  return rows.sort((a, b) => b.openedAt - a.openedAt).slice(0, 20);
}

export async function recordRecentFile(file: File, kind: string, format: string, toolId: string): Promise<RecentFileRecord[]> {
  const id = `${file.name}:${file.size}:${file.lastModified}`;
  const thumbDataUrl = await makeThumbDataUrl(file);
  const rec: RecentFileRecord = {
    id,
    name: file.name,
    size: file.size,
    type: file.type,
    kind,
    format,
    toolId,
    openedAt: Date.now(),
    thumbDataUrl,
  };
  await idbPut("files", id, rec);
  const existing = await loadRecentFiles();
  return [rec, ...existing.filter((r) => r.id !== id)].slice(0, 20);
}

export async function loadPipelines(): Promise<SavedPipeline[]> {
  return idbGetAll<SavedPipeline>("pipelines");
}

export async function savePipeline(p: SavedPipeline): Promise<void> {
  await idbPut("pipelines", p.id, p);
}

export async function deletePipeline(id: string): Promise<void> {
  await idbDelete("pipelines", id);
}

export async function clearAllLocalData(): Promise<void> {
  const db = await openDb();
  if (!db) throw Error("Storage unavailable");
  await Promise.all(
    STORES.map(
      (s) =>
        new Promise<void>((resolve,reject) => {
          const tx = db.transaction(s, "readwrite");
          tx.objectStore(s).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        })
    )
  );
}

export async function estimateStorage(): Promise<{ usage: number; quota: number; opfsSupported: boolean }> {
  const opfsSupported = typeof navigator !== "undefined" && Boolean(navigator.storage?.getDirectory);
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
    return { usage: 0, quota: 0, opfsSupported };
  }
  const est = await navigator.storage.estimate();
  return { usage: est.usage ?? 0, quota: est.quota ?? 0, opfsSupported };
}

export async function registerOfflineSw(): Promise<"active" | "installing" | "unsupported"> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return "unsupported";
  try {
    if (import.meta.env.DEV) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.filter(k=>k.startsWith("dropmill-v")).map((k) => caches.delete(k)));
      }
      return "unsupported";
    }
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    reg.update().catch(() => {});
    return reg.active ? "active" : "installing";
  } catch {
    return "unsupported";
  }
}
