import { useEffect, useState } from "react";
import { HardDrive, Download, WifiOff, Trash2, RefreshCw } from "lucide-react";
import { clearAllLocalData, estimateStorage, registerOfflineSw } from "@/lib/storage";
import { formatBytes } from "@/lib/sniffer";

const model = "/models/Xenova/whisper-tiny/";
const packs = {
  "Voice transcription": [
    "/speech-worker.js",
    ...["transformers.min.js", "ort-wasm-simd-threaded.jsep.mjs", "ort-wasm-simd-threaded.jsep.wasm"].map(
      (x) => "/local-engine/" + x,
    ),
    ...[
      "config.json",
      "generation_config.json",
      "preprocessor_config.json",
      "tokenizer.json",
      "tokenizer_config.json",
      "onnx/encoder_model_quantized.onnx",
      "onnx/decoder_model_merged_quantized.onnx",
    ].map((x) => model + x),
  ],
  "English OCR": ["worker.min.js", "tesseract-core-lstm.wasm.js", "eng.traineddata.gz"].map(
    (x) => "/local-engine/" + x,
  ),
};
export function OfflineView({ onCleared }: { onCleared: () => void }) {
  const [sw, setSw] = useState("Checking…");
  const [storage, setStorage] = useState({ usage: 0, quota: 0, opfsSupported: false });
  const [ready, setReady] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState(false);

  async function refresh() {
    const state = await registerOfflineSw();
    if (state === "installing") navigator.serviceWorker.ready.then(() => setSw("Active"));
    setSw(
      import.meta.env.DEV
        ? "Development mode"
        : state === "active"
          ? "Active"
          : state === "installing"
            ? "Installing"
            : "Unavailable",
    );
    setStorage(await estimateStorage());
    if (!("caches" in window)) return;
    const complete = [];
    for (const [name, urls] of Object.entries(packs)) {
      const hits = await Promise.all(urls.map((url) => caches.match(url)));
      if (hits.every(Boolean)) complete.push(name);
    }
    setReady(complete);
  }
  useEffect(() => {
    refresh().catch(() => setNotice("Storage details are unavailable in this browser."));
  }, []);
  async function prepare(name: string, urls: string[]) {
    setBusy(name);
    setNotice("");
    try {
      const current = (await caches.keys()).filter((key) => key.startsWith("dropmill-v")).at(-1);
      if (!current) throw Error("Cache not ready");
      const cache = await caches.open(current);
      if (name === "English OCR")
        await Promise.all([import("@/tools/ai-studio/offline-ocr"), import("@/tools/_engines/NewFeaturesView")]);
      else
        await Promise.all([
          import("@/tools/ai-studio/voice-dictation"),
          import("@/tools/_engines/CreatorsAndDocsView"),
        ]);
      for (const url of urls) {
        if (await cache.match(url)) continue;
        const response = await fetch(url);
        if (!response.ok || response.headers.get("content-type")?.includes("text/html")) throw Error(url);
        await cache.put(url, response);
      }
      await refresh();
    } catch {
      setNotice("Could not save all files. Check your connection and free space, then retry.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="wb-stack">
      <div className="wb-recipes">
        <section className="wb-panel">
          <h2>
            <HardDrive /> Browser storage
          </h2>
          <div className="wb-usage">{formatBytes(storage.usage)}</div>
          <p>
            {storage.quota
              ? "Used of " + formatBytes(storage.quota) + " available to this site"
              : "Estimated usage on this device"}
          </p>
          <progress max={storage.quota || 1} value={storage.usage} />
          <div className="wb-file">
            Offline cache <b>{sw}</b>
          </div>
          <div className="wb-file">
            Private file system <b>{storage.opfsSupported ? "Available" : "Unavailable"}</b>
          </div>
          <button
            className="wb-quiet mt-4"
            onClick={() => refresh().catch(() => setNotice("Storage information unavailable."))}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </section>
        <section className="wb-panel">
          <h2>
            <WifiOff /> Offline tools
          </h2>
          <p>
            {import.meta.env.DEV
              ? "The development server includes the local models. Install the production build to cache them for offline use."
              : "Open tools once while connected to cache their code. Save the model files below before going offline."}
          </p>
          {Object.entries(packs).map(([name, urls], i) => (
            <div key={name} className="wb-file">
              <span>
                {name}
                <small>{i === 0 ? "Whisper Tiny · 65 MB" : "Tesseract · 7 MB"}</small>
              </span>
              {import.meta.env.DEV ? (
                <b>Bundled</b>
              ) : ready.includes(name) ? (
                <b>Saved</b>
              ) : (
                <button className="wb-quiet" disabled={!!busy || sw !== "Active"} onClick={() => prepare(name, urls)}>
                  <Download size={15} />
                  {busy === name ? "Saving…" : "Save"}
                </button>
              )}
            </div>
          ))}
          <p>Audio and images are processed on this device. Peer transfers and HTTP requests require a connection.</p>
        </section>
      </div>
      <section className="wb-panel">
        <h2>
          <Trash2 /> Saved activity
        </h2>
        <p>
          Remove favorites, recent tools, file previews and custom recipes from this browser. Downloaded models and
          original files are kept.
        </p>
        {confirm ? (
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <strong>This can’t be undone.</strong>
            <button className="wb-quiet" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button
              className="wb-quiet danger"
              onClick={async () => {
                try {
                  await clearAllLocalData();
                  onCleared();
                  setConfirm(false);
                  await refresh();
                  setNotice("Saved activity cleared.");
                } catch {
                  setNotice("Could not clear saved activity.");
                }
              }}
            >
              Confirm deletion
            </button>
          </div>
        ) : (
          <button className="wb-quiet danger mt-4" onClick={() => setConfirm(true)}>
            Clear saved activity
          </button>
        )}
        <p role="status">{notice}</p>
      </section>
    </div>
  );
}
