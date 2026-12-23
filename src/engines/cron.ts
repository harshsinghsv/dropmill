/** Standard five-field cron: minute, hour, day of month, month, day of week. */
const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const DAYS = "sun mon tue wed thu fri sat".split(" ");
const FIELDS: { name: string; min: number; max: number; words?: string[] }[] = [
  { name: "minute", min: 0, max: 59 },
  { name: "hour", min: 0, max: 23 },
  { name: "day of the month", min: 1, max: 31 },
  { name: "month", min: 1, max: 12, words: MONTHS },
  { name: "day of the week", min: 0, max: 7, words: DAYS },
];
const ALIASES: Record<string, string> = { "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *", "@monthly": "0 0 1 * *", "@weekly": "0 0 * * 0", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@hourly": "0 * * * *" };
export type Cron = { parts: string[]; sets: Set<number>[] };

export function parseCron(text: string): Cron {
  const line = text.trim().toLowerCase();
  const parts = (ALIASES[line] ?? line).split(/\s+/);
  if (parts.length !== 5) throw new Error("Enter five fields: minute, hour, day of the month, month and day of the week.");
  const sets = parts.map((part, i) => {
    const { name, min, max, words } = FIELDS[i];
    const value = (s: string) => {
      const n = words?.includes(s) ? words.indexOf(s) + (i === 3 ? 1 : 0) : /^\d+$/.test(s) ? Number(s) : NaN;
      if (!(n >= min && n <= max)) throw new Error(`"${s}" is not a valid ${name}.`);
      return n;
    };
    const set = new Set<number>();
    for (const item of part.split(",")) {
      const [range, step, extra] = item.split("/");
      const by = step === undefined ? 1 : /^\d+$/.test(step) ? Number(step) : 0;
      if (by < 1 || extra !== undefined) throw new Error(`"${item}" is not a valid ${name}.`);
      const ends = range.split("-");
      if (ends.length > 2) throw new Error(`"${item}" is not a valid ${name}.`);
      const from = range === "*" ? min : value(ends[0]);
      const to = range === "*" ? (i === 4 ? 6 : max) : ends.length === 2 ? value(ends[1]) : step === undefined ? from : i === 4 ? 6 : max;
      if (from > to) throw new Error(`"${range}" runs backwards.`);
      for (let n = from; n <= to; n += by) set.add(i === 4 ? n % 7 : n);
    }
    return set;
  });
  return { parts, sets };
}

/** When both day fields are limited, cron runs if either one matches. */
function dayMatches({ parts, sets }: Cron, d: Date) {
  const [date, day] = [sets[2].has(d.getDate()), sets[4].has(d.getDay())];
  return parts[2].startsWith("*") || parts[4].startsWith("*") ? date && day : date || day;
}
export function nextRuns(cron: Cron, from: Date, count: number): Date[] {
  const [minutes, hours, , months] = cron.sets.map((s) => [...s].sort((a, b) => a - b));
  const runs: Date[] = [];
  // Eight years covers 29 February across a skipped leap year.
  for (let n = 0; n < 366 * 8 + 2 && runs.length < count; n++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + n);
    if (!months.includes(d.getMonth() + 1) || !dayMatches(cron, d)) continue;
    for (const h of hours)
      for (const m of minutes) {
        const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
        // A time skipped by a clock change does not exist that day.
        if (t.getHours() === h && t > from && runs.length < count) runs.push(t);
      }
  }
  return runs;
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
const two = (n: number) => String(n).padStart(2, "0");
export function explainCron({ parts, sets }: Cron): string {
  const [min, hour, date, month, day] = parts;
  const names = (i: number, label: (n: number) => string) => list([...sets[i]].sort((a, b) => a - b).map(label));
  const every = (p: string) => /^\*\/(\d+)$/.exec(p)?.[1];
  const fixed = (i: number) => /^[\d,]+$/.test(parts[i]);
  const hours = hour === "*" ? "" : every(hour) ? `during every ${every(hour)} hours from midnight` : `during hour${sets[1].size > 1 ? "s" : ""} ${names(1, two)}`;
  let time: string;
  if (fixed(0) && fixed(1) && sets[0].size * sets[1].size <= 6) time = "At " + list([...sets[1]].sort((a, b) => a - b).flatMap((h) => [...sets[0]].sort((a, b) => a - b).map((m) => `${two(h)}:${two(m)}`)));
  else {
    const m = min === "*" ? "Every minute" : every(min) ? `Every ${every(min)} minutes from the start of the hour` : `At minute${sets[0].size > 1 ? "s" : ""} ${names(0, String)}`;
    time = hours ? `${m}, ${hours}` : min === "*" || every(min) ? m : `${m} of every hour`;
  }
  const dates = date === "*" ? "" : `on day${sets[2].size > 1 ? "s" : ""} ${names(2, String)} of the month`;
  const week = [...sets[4]].sort().join("");
  const days = day === "*" ? "" : week === "12345" ? "on weekdays" : week === "06" ? "at weekends" : `on ${names(4, (n) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][n])}`;
  const both = dates && days ? `${dates}${date.startsWith("*") || day.startsWith("*") ? ", only when also " : ", and also "}${days}` : dates || days || "every day";
  return `${time}, ${both}${month === "*" ? "" : `, in ${names(3, (n) => cap(MONTHS[n - 1]))}`}.`;
}
