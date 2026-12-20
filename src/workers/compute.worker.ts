/// <reference lib="webworker" />

export type WorkerTask =
  | { id: number; type: "dedupe-lines"; text: string }
  | { id: number; type: "sort-lines"; text: string; desc?: boolean }
  | { id: number; type: "mock-data"; count: number; format: "json" | "csv" };

const FIRST_NAMES = ["Aria", "Liam", "Maya", "Noah", "Zara", "Kiran", "Elena", "Rohan", "Sora", "Devon"];
const LAST_NAMES = ["Patel", "Chen", "Silva", "Kowalski", "Tanaka", "Alvarez", "Brooks", "Nair", "Kim", "Jensen"];
const ROLES = ["Engineer", "Designer", "PM", "Analyst", "Founder", "Researcher"];

self.addEventListener("message", (event: MessageEvent<WorkerTask>) => {
  const msg = event.data;
  if (msg.type === "dedupe-lines") {
    const lines = msg.text.split(/\r?\n/);
    const out = Array.from(new Set(lines)).join("\n");
    self.postMessage({ id: msg.id, result: out });
  } else if (msg.type === "sort-lines") {
    const lines = msg.text.split(/\r?\n/).sort((a, b) => (msg.desc ? b.localeCompare(a) : a.localeCompare(b)));
    self.postMessage({ id: msg.id, result: lines.join("\n") });
  } else if (msg.type === "mock-data") {
    const rows = Array.from({ length: Math.min(5000, Math.max(1, msg.count)) }, (_, i) => {
      const fn = FIRST_NAMES[i % FIRST_NAMES.length];
      const ln = LAST_NAMES[(i * 3) % LAST_NAMES.length];
      return {
        id: i + 1,
        name: `${fn} ${ln}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i + 1}@example.com`,
        role: ROLES[i % ROLES.length],
        score: ((i * 37) % 100) + 1,
        active: i % 4 !== 0,
      };
    });
    if (msg.format === "json") {
      self.postMessage({ id: msg.id, result: JSON.stringify(rows, null, 2) });
    } else {
      const header = "id,name,email,role,score,active";
      const body = rows.map((r) => `${r.id},"${r.name}",${r.email},${r.role},${r.score},${r.active}`).join("\n");
      self.postMessage({ id: msg.id, result: `${header}\n${body}` });
    }
  }
});
