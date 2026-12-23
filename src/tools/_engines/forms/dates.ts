import { explainCron, nextRuns, parseCron } from "../../../engines/cron.ts";
import { fail, num, str, type Form, type Options } from "./types.ts";

const DAY = 864e5;
const p2 = (n: number) => String(n).padStart(2, "0");
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};
const now = () => `${today()}T${p2(new Date().getHours())}:${p2(new Date().getMinutes())}`;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
/** Calendar dates are handled as UTC midnights, so daylight saving never adds or loses a day. */
const day = (o: Options, key: string) => {
  const s = str(o, key);
  const t = /^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s + "T00:00:00Z") : NaN;
  return Number.isNaN(t) ? fail("Choose a valid date.") : t;
};
const weekday = (t: number) => new Date(t).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
const isWeekend = (t: number) => [0, 6].includes(new Date(t).getUTCDay());

export function isoWeek(t: number) {
  const monday = t - ((new Date(t).getUTCDay() + 6) % 7) * DAY;
  const year = new Date(monday + 3 * DAY).getUTCFullYear();
  const jan4 = Date.UTC(year, 0, 4);
  const first = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * DAY;
  return { year, week: Math.round((monday - first) / (7 * DAY)) + 1, monday };
}
/** The moment when clocks in `zone` show this date and time. */
export function zonedTime(local: string, zone: string) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(local) ?? fail("Choose a date and time.");
  const wanted = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  const shown = (t: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(t).map((x) => [x.type, +x.value]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  };
  let t = wanted;
  for (let i = 0; i < 2; i++) t += wanted - shown(t);
  return t;
}
const instant = (o: Options, key: string) => {
  const s = str(o, key).trim();
  const t = /^-?\d+(\.\d+)?$/.test(s) ? Number(s) * (Math.abs(Number(s)) < 1e11 ? 1000 : 1) : Date.parse(s);
  return Number.isNaN(t) || Math.abs(t) > 8.64e15 ? fail("Enter a date such as 2026-12-31 18:00, or a Unix time.") : t;
};
const duration = (total: number) => {
  const s = Math.abs(Math.round(total));
  return `${total < 0 ? "-" : ""}${Math.floor(s / 3600)}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`;
};
function parseDuration(raw: string) {
  const s = raw.trim();
  const sign = s.startsWith("-") ? -1 : 1;
  const body = s.replace(/^[+-]\s*/, "");
  const clock = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(body);
  if (clock) return sign * (+clock[1] * 3600 + +clock[2] * 60 + +(clock[3] ?? 0));
  const units: Record<string, number> = { d: 86400, h: 3600, m: 60, s: 1 };
  if (!/^(\d+(\.\d+)?\s*(d|h|m|s)(ays?|ours?|rs?|in(ute)?s?|ec(ond)?s?)?\s*)+$/i.test(body)) fail(`"${s}" is not a duration. Use 1h 30m or 2:20:00.`);
  return sign * [...body.matchAll(/(\d+(?:\.\d+)?)\s*([dhms])/gi)].reduce((n, [, v, u]) => n + +v * units[u.toLowerCase()], 0);
}
const ZONES = ["UTC", "America/Los_Angeles", "America/New_York", "America/Sao_Paulo", "Europe/London", "Europe/Berlin", "Africa/Lagos", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Asia/Shanghai", "Asia/Tokyo", "Australia/Sydney"];
const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const zoneChoices = () => [...new Set([localZone(), ...ZONES])];
const inZone = (t: number, timeZone: string) => new Date(t).toLocaleString("en-GB", { timeZone, weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
const zoneRows = (t: number): [string, string][] => zoneChoices().map((z) => [z.replace(/^.*\//, "").replaceAll("_", " "), inZone(t, z)]);
const formats = (t: number): [string, string | number][] => [
  ["ISO 8601 (UTC)", new Date(t).toISOString()],
  ["Unix seconds", Math.floor(t / 1000)],
  ["Unix milliseconds", t],
  ["RFC 2822", new Date(t).toUTCString().replace("GMT", "+0000")],
  ["Your time", inZone(t, localZone())],
  ["Relative", relative(t)],
];
function relative(t: number, from = Date.now()) {
  const s = (t - from) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31556952], ["month", 2629746], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]];
  const [unit, size] = units.find(([, n]) => Math.abs(s) >= n) ?? units[6];
  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.trunc(s / size), unit);
}
const from = { key: "from", label: "From", type: "date", value: today } as const;
const to = { key: "to", label: "To", type: "date", value: today } as const;
const moment = { key: "at", label: "Date, or Unix time", value: () => now().replace("T", " ") };
const spanRows = (a: number, b: number) => {
  const days = Math.round((b - a) / DAY);
  const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
  let business = 0;
  for (let t = lo; t < hi; t += DAY) if (!isWeekend(t)) business++;
  return { days, business };
};

export const DATE_FORMS: Record<string, Form> = {
  "cron-helper": {
    input: "none",
    fields: [{ key: "cron", label: "Schedule: minute, hour, day, month, weekday", value: "0 9 * * 1-5" }, { key: "count", label: "Runs to show", type: "number", value: 5, min: 1, max: 50 }],
    run: ({ o }) => {
      const cron = parseCron(str(o, "cron"));
      const runs = nextRuns(cron, new Date(), Math.min(50, Math.max(1, Math.round(num(o, "count", 5)))));
      const show = new Intl.DateTimeFormat(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
      return {
        summary: `Times use this device's time zone (${Intl.DateTimeFormat().resolvedOptions().timeZone}). A server may use another.`,
        rows: [["Meaning", explainCron(cron)], ...(runs.length ? runs.map((d, i): [string, string] => [`Run ${i + 1}`, show.format(d)]) : [["Next run", "Never: no such date exists"] as [string, string]])],
      };
    },
  },
  "week-number": {
    input: "none",
    fields: [{ key: "date", label: "Date", type: "date", value: today }],
    run: ({ o }) => {
      const t = day(o, "date");
      const { year, week, monday } = isoWeek(t);
      return { rows: [["ISO week", `${year}-W${p2(week)}`], ["Day of year", Math.round((t - Date.UTC(new Date(t).getUTCFullYear(), 0, 1)) / DAY) + 1], ["Weekday", weekday(t)], ["Week starts", iso(monday)], ["Week ends", iso(monday + 6 * DAY)]] };
    },
  },
  "iso-8601-formatter": { input: "none", fields: [moment], run: ({ o }) => ({ rows: formats(instant(o, "at")) }) },
  "timestamp-converter": { input: "none", fields: [moment], run: ({ o }) => ({ rows: [...formats(instant(o, "at")), ...zoneRows(instant(o, "at"))] }) },
  "unix-timestamp": {
    input: "none",
    ticks: true,
    fields: [{ key: "at", label: "Date or Unix time (empty for now)" }],
    run: ({ o }) => ({ rows: formats(o.at === undefined ? Date.now() : instant(o, "at")) }),
  },
  "relative-time": { input: "none", ticks: true, fields: [moment], run: ({ o }) => ({ rows: [["Relative time", relative(instant(o, "at"))], ["Exact", inZone(instant(o, "at"), localZone())]] }) },
  "countdown-timer": {
    input: "none",
    ticks: true,
    fields: [{ key: "at", label: "Target date and time", type: "datetime-local", value: () => `${new Date().getFullYear() + 1}-01-01T00:00` }],
    run: ({ o }) => {
      const s = Math.trunc((instant(o, "at") - Date.now()) / 1000);
      const a = Math.abs(s);
      return { rows: [["Days", Math.floor(a / 86400)], ["Hours", Math.floor(a / 3600) % 24], ["Minutes", Math.floor(a / 60) % 60], ["Seconds", a % 60]], summary: s >= 0 ? "Time left" : "Time since that moment" };
    },
  },
  "duration-calculator": {
    input: "text",
    label: "Durations, one per line. Start a line with - to subtract.",
    sample: "1h 30m\n2:20:00\n-15m",
    run: ({ text }) => {
      const list = text.split(/\r?\n/).filter((l) => l.trim());
      if (!list.length) fail("Enter at least one duration, such as 1h 30m.");
      const s = list.reduce((n, l) => n + parseDuration(l), 0);
      const a = Math.abs(s);
      const part = (n: number, u: string) => (n ? n + u : "");
      const [h, m, sec] = [part(Math.floor(a / 3600), "H"), part(Math.floor(a / 60) % 60, "M"), part(+(a % 60).toFixed(3), "S")];
      return { rows: [["Total", duration(s)], ["Hours", +(s / 3600).toFixed(4)], ["Minutes", +(s / 60).toFixed(3)], ["Seconds", s], ["ISO 8601", (s < 0 ? "-" : "") + "PT" + (h + m + sec || "0S")]] };
    },
  },
  "working-days": {
    input: "none",
    fields: [from, to, { key: "holidays", label: "Holidays to skip, one date per line (2026-12-25)", type: "textarea" }],
    run: ({ o }) => {
      const [a, b] = [day(o, "from"), day(o, "to")];
      if (b < a) fail("The end date is before the start date.");
      if (b - a > 100 * 366 * DAY) fail("Choose dates less than 100 years apart.");
      const holidays = new Set(str(o, "holidays").split(/[\s,]+/).filter(Boolean).map((h) => day({ h }, "h")));
      let [work, weekend, holiday] = [0, 0, 0];
      for (let t = a; t <= b; t += DAY) isWeekend(t) ? weekend++ : holidays.has(t) ? holiday++ : work++;
      return { rows: [["Working days", work], ["Weekend days", weekend], ["Holidays on weekdays", holiday]], summary: "Both the first and last day are counted. Weekends are Saturday and Sunday." };
    },
  },
  "date-difference": {
    input: "none",
    fields: [from, { ...to, value: () => `${new Date().getFullYear() + 1}-01-01` }],
    run: ({ o }) => {
      const [a, b] = [day(o, "from"), day(o, "to")];
      if (Math.abs(b - a) > 1000 * 366 * DAY) fail("Choose dates less than 1,000 years apart.");
      const { days, business } = spanRows(a, b);
      const [x, y] = [new Date(Math.min(a, b)), new Date(Math.max(a, b))];
      let months = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth();
      const shift = (m: number) => Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + m, Math.min(x.getUTCDate(), new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + m + 1, 0)).getUTCDate()));
      if (shift(months) > +y) months--;
      return { rows: [["Days", days], ["Weeks and days", `${Math.floor(Math.abs(days) / 7)} weeks, ${Math.abs(days) % 7} days`], ["Years, months, days", `${Math.floor(months / 12)} years, ${months % 12} months, ${Math.round((+y - shift(months)) / DAY)} days`], ["Business days", business]], summary: "The end date is not counted." };
    },
  },
  "add-days": {
    input: "none",
    fields: [{ ...from, label: "Start date" }, { key: "days", label: "Days to add (negative to subtract)", type: "number", value: 30 }, { key: "business", label: "Count business days only", type: "checkbox" }],
    run: ({ o }) => {
      const n = num(o, "days", 0);
      if (!Number.isInteger(n) || Math.abs(n) > 100000) fail("Enter a whole number of days up to 100,000.");
      let t = day(o, "from");
      if (o.business) for (let left = Math.abs(n); left > 0; ) (t += Math.sign(n) * DAY), isWeekend(t) || left--;
      else t += n * DAY;
      return { rows: [["Date", iso(t)], ["Weekday", weekday(t)]] };
    },
  },
  "timezone-converter": {
    input: "none",
    fields: [{ key: "at", label: "Date and time", type: "datetime-local", value: now }, { key: "zone", label: "In time zone", type: "select", choices: zoneChoices() }],
    run: ({ o }) => ({ rows: zoneRows(zonedTime(str(o, "at"), str(o, "zone", "UTC"))) }),
  },
  "world-clock": { input: "none", ticks: true, run: () => ({ rows: zoneRows(Date.now()) }) },
};
