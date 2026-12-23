import { PDFDocument, rgb as ink, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import { rgb } from "../../../engines/pixel-effects.ts";
import { canvas, save } from "./images.ts";
import { fail, num, str, type Field, type Form, type Options, type Result } from "./types.ts";

const color = (key: string, label: string, value: string): Field => ({ key, label, type: "color", value });
const slide = (key: string, label: string, value: number, min: number, max: number, step?: number): Field => ({ key, label, type: "range", value, min, max, step });
const alpha = (hex: string, a: number) => `rgba(${rgb(hex).join(", ")}, ${+a.toFixed(2)})`;
const shade = (hex: string, by: number) => "#" + rgb(hex).map((v) => Math.round(by > 0 ? v + (255 - v) * by : v * (1 + by)).toString(16).padStart(2, "0")).join("");

// ---------- CSS ----------
const css = (fields: Field[], make: (o: Options) => string | { base: string; more: string }): Form => ({
  input: "none",
  fields,
  run: ({ o }) => {
    const r = make(o);
    const { base, more } = typeof r === "string" ? { base: r, more: "" } : r;
    const rule = `.preview {\n${base.trim().split("\n").map((l) => "  " + l.trim()).join("\n")}\n}${more && "\n" + more}`;
    return { css: rule, text: rule.replaceAll(".preview", ".element") };
  },
});
const px = (o: Options, key: string, fallback: number) => `${num(o, key, fallback)}px`;
const NOISE = (scale: number) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${scale}' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E")`;
const CSS_FORMS: Record<string, Form> = {
  "css-shadow": css([slide("x", "Horizontal", 0, -60, 60), slide("y", "Vertical", 16, -60, 60), slide("blur", "Blur", 32, 0, 120), slide("spread", "Spread", -6, -40, 40), slide("opacity", "Strength (%)", 28, 0, 100), slide("layers", "Layers", 2, 1, 5), color("color", "Shadow color", "#0f172a"), { key: "inset", label: "Inside the element", type: "checkbox" }], (o) => {
    const n = num(o, "layers", 2);
    const list = Array.from({ length: n }, (_, i) => {
      const k = (i + 1) / n;
      const part = (key: string, d: number) => `${+(num(o, key, d) * k).toFixed(1)}px`;
      return `${o.inset ? "inset " : ""}${part("x", 0)} ${part("y", 16)} ${part("blur", 32)} ${part("spread", -6)} ${alpha(str(o, "color", "#0f172a"), num(o, "opacity", 28) / 100 / n)}`;
    });
    return `background: #ffffff;\nborder-radius: 16px;\nbox-shadow: ${list.join(", ")};`;
  }),
  "border-radius": css([slide("a", "Top left (px)", 24, 0, 100), slide("b", "Top right (px)", 24, 0, 100), slide("c", "Bottom right (px)", 24, 0, 100), slide("d", "Bottom left (px)", 0, 0, 100)], (o) => `background: #0a84ff;\ncolor: #ffffff;\nborder-radius: ${["a", "b", "c", "d"].map((k) => px(o, k, 24)).join(" ")};`),
  "gradient-generator": css([{ key: "kind", label: "Type", type: "select", choices: ["linear", "radial", "conic"] }, slide("angle", "Angle", 135, 0, 360), color("a", "First color", "#0a84ff"), { key: "three", label: "Use a middle color", type: "checkbox" }, color("m", "Middle color", "#ffd60a"), color("b", "Last color", "#bf5af2")], (o) => {
    const stops = [str(o, "a", "#0a84ff"), ...(o.three ? [str(o, "m", "#ffd60a")] : []), str(o, "b", "#bf5af2")].join(", ");
    const angle = num(o, "angle", 135);
    const kind = str(o, "kind", "linear");
    return `color: #ffffff;\nbackground: ${kind === "linear" ? `linear-gradient(${angle}deg, ${stops})` : kind === "radial" ? `radial-gradient(circle, ${stops})` : `conic-gradient(from ${angle}deg, ${stops}, ${str(o, "a", "#0a84ff")})`};`;
  }),
  "text-shadow-generator": css([{ key: "style", label: "Style", type: "select", choices: [["soft", "Soft"], ["3d", "3D"], ["hard", "Hard"], ["glow", "Glow"]] }, slide("size", "Size", 6, 1, 20), color("color", "Shadow color", "#0a84ff"), color("text", "Text color", "#111827")], (o) => {
    const [n, c, style] = [num(o, "size", 6), str(o, "color", "#0a84ff"), str(o, "style", "soft")];
    const value = style === "3d" ? Array.from({ length: n }, (_, i) => `${i + 1}px ${i + 1}px 0 ${shade(c, (-i / n) * 0.5)}`).join(", ") : style === "hard" ? `${n}px ${n}px 0 ${c}` : style === "glow" ? `0 0 ${n}px ${c}, 0 0 ${n * 3}px ${c}` : `0 ${Math.ceil(n / 2)}px ${n * 2}px ${alpha(c, 0.6)}`;
    return `color: ${str(o, "text", "#111827")};\nfont-size: 40px;\nfont-weight: 800;\ntext-shadow: ${value};`;
  }),
  "glassmorphism-generator": css([slide("blur", "Blur (px)", 14, 0, 40), slide("opacity", "Opacity (%)", 25, 0, 90), color("color", "Glass color", "#ffffff"), slide("radius", "Corners (px)", 20, 0, 60)], (o) => `background: ${alpha(str(o, "color", "#ffffff"), num(o, "opacity", 25) / 100)};\nborder: 1px solid ${alpha(str(o, "color", "#ffffff"), 0.45)};\nborder-radius: ${px(o, "radius", 20)};\n-webkit-backdrop-filter: blur(${px(o, "blur", 14)});\nbackdrop-filter: blur(${px(o, "blur", 14)});\nbox-shadow: 0 8px 32px rgba(15, 23, 42, 0.2);`),
  "neumorphism-generator": css([{ key: "shape", label: "Shape", type: "select", choices: ["flat", "concave", "convex", "pressed"] }, color("color", "Surface color (match the page)", "#e6e9ef"), slide("size", "Depth (px)", 10, 2, 30), slide("radius", "Corners (px)", 24, 0, 60)], (o) => {
    const [c, n, shape] = [str(o, "color", "#e6e9ef"), num(o, "size", 10), str(o, "shape", "flat")];
    const [dark, light] = [shade(c, -0.16), shade(c, 0.7)];
    const inset = shape === "pressed" ? "inset " : "";
    return `background: ${shape === "concave" ? `linear-gradient(145deg, ${shade(c, -0.08)}, ${shade(c, 0.4)})` : shape === "convex" ? `linear-gradient(145deg, ${shade(c, 0.4)}, ${shade(c, -0.08)})` : c};\nborder-radius: ${px(o, "radius", 24)};\nbox-shadow: ${inset}${n}px ${n}px ${n * 2}px ${dark}, ${inset}-${n}px -${n}px ${n * 2}px ${light};`;
  }),
  "neo-brutalism-generator": css([color("color", "Fill", "#ffd60a"), slide("border", "Border (px)", 3, 1, 10), slide("shadow", "Shadow (px)", 6, 0, 20), slide("radius", "Corners (px)", 0, 0, 30)], (o) => ({
    base: `background: ${str(o, "color", "#ffd60a")};\ncolor: #000000;\nborder: ${px(o, "border", 3)} solid #000000;\nborder-radius: ${px(o, "radius", 0)};\nbox-shadow: ${px(o, "shadow", 6)} ${px(o, "shadow", 6)} 0 #000000;\ntransition: transform 0.1s, box-shadow 0.1s;`,
    more: `.preview:hover {\n  transform: translate(${num(o, "shadow", 6) / 2}px, ${num(o, "shadow", 6) / 2}px);\n  box-shadow: ${num(o, "shadow", 6) / 2}px ${num(o, "shadow", 6) / 2}px 0 #000000;\n}\n.preview:active {\n  transform: translate(${px(o, "shadow", 6)}, ${px(o, "shadow", 6)});\n  box-shadow: none;\n}`,
  })),
  "css-button-generator": css([{ key: "style", label: "Style", type: "select", choices: [["solid", "Solid"], ["outline", "Outline"], ["soft", "Soft"], ["brutal", "Neo-brutal"]] }, color("color", "Color", "#0a63ff"), slide("radius", "Corners (px)", 10, 0, 40), slide("pad", "Padding (px)", 14, 4, 40)], (o) => {
    const [c, style] = [str(o, "color", "#0a63ff"), str(o, "style", "solid")];
    const [r, g, b] = rgb(c).map((v) => (v / 255) ** 2.2);
    const on = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? "#111111" : "#ffffff";
    const look = { solid: [`background: ${c};\ncolor: ${on};\nborder: 0;`, `background: ${shade(c, -0.15)};`], outline: [`background: transparent;\ncolor: ${c};\nborder: 2px solid ${c};`, `background: ${c};\n  color: ${on};`], soft: [`background: ${alpha(c, 0.14)};\ncolor: ${shade(c, -0.25)};\nborder: 0;`, `background: ${alpha(c, 0.24)};`], brutal: [`background: ${c};\ncolor: ${on};\nborder: 3px solid #000000;\nbox-shadow: 4px 4px 0 #000000;`, "transform: translate(2px, 2px);\n  box-shadow: 2px 2px 0 #000000;"] }[style] ?? ["", ""];
    return { base: `${look[0]}\nmin-width: 0;\nmin-height: 0;\npadding: ${px(o, "pad", 14)} ${num(o, "pad", 14) * 2}px;\nborder-radius: ${px(o, "radius", 10)};\nfont: 600 16px/1.2 system-ui, sans-serif;\ncursor: pointer;\ntransition: 0.15s;`, more: `.preview:hover {\n  ${look[1]}\n}\n.preview:focus-visible {\n  outline: 3px solid ${alpha(c, 0.5)};\n  outline-offset: 2px;\n}` };
  }),
  "css-blob-generator": css([...["a", "b", "c", "d"].map((k, i) => slide(k, `Point ${i + 1} (%)`, [30, 60, 35, 65][i], 5, 95)), color("color", "Color", "#30d158")], (o) => {
    const [a, b, c, d] = ["a", "b", "c", "d"].map((k, i) => num(o, k, [30, 60, 35, 65][i]));
    return `width: 220px;\nheight: 220px;\nbackground: ${str(o, "color", "#30d158")};\nborder-radius: ${a}% ${100 - a}% ${b}% ${100 - b}% / ${c}% ${d}% ${100 - d}% ${100 - c}%;`;
  }),
  "css-noise-generator": css([color("color", "Base color", "#334155"), slide("scale", "Grain size", 0.8, 0.2, 2, 0.05)], (o) => `color: #ffffff;\nbackground-color: ${str(o, "color", "#334155")};\nbackground-image: ${NOISE(num(o, "scale", 0.8))};`),
};

// ---------- Backgrounds ----------
const KINDS: [string, string][] = [["mesh", "Mesh gradient"], ["gradient", "Gradient"], ["noise", "Noise"], ["dots", "Dots"], ["grid", "Grid"], ["stripes", "Stripes"], ["checks", "Checks"], ["waves", "Waves"], ["triangles", "Triangles"]];
const pattern = (value: string): Form => ({
  input: "none",
  fields: [{ key: "kind", label: "Design", type: "select", choices: KINDS, value }, color("a", "Background", "#0f172a"), color("b", "Color 2", "#38bdf8"), color("c", "Color 3 (mesh)", "#c084fc"), slide("size", "Scale", 40, 8, 200), { key: "w", label: "Width (px)", type: "number", value: 1920, min: 1 }, { key: "h", label: "Height (px)", type: "number", value: 1080, min: 1 }],
  run: async ({ o }) => {
    const [kind, a, b, c, s] = [str(o, "kind", value), str(o, "a", "#0f172a"), str(o, "b", "#38bdf8"), str(o, "c", "#c084fc"), num(o, "size", 40)];
    const art = canvas(num(o, "w", 1920), num(o, "h", 1080));
    const g = art.getContext("2d")!;
    const [w, h] = [art.width, art.height];
    (g.fillStyle = a), g.fillRect(0, 0, w, h);
    const tile = (tw: number, th: number, draw: (t: CanvasRenderingContext2D) => void) => {
      const t = canvas(tw, th);
      const pen = t.getContext("2d")!;
      (pen.fillStyle = pen.strokeStyle = b), draw(pen);
      (g.fillStyle = g.createPattern(t, "repeat")!), g.fillRect(0, 0, w, h);
    };
    const line = Math.max(1, Math.round(s / 20));
    let rule = "";
    if (kind === "mesh") {
      const spots: [number, number, string][] = [[15, 20, b], [85, 15, c], [75, 85, b], [20, 90, c]];
      for (const [x, y, col] of spots) {
        const r = g.createRadialGradient((w * x) / 100, (h * y) / 100, 0, (w * x) / 100, (h * y) / 100, Math.max(w, h) * 0.6);
        r.addColorStop(0, alpha(col, 0.75)), r.addColorStop(1, alpha(col, 0));
        (g.fillStyle = r), g.fillRect(0, 0, w, h);
      }
      rule = `background-color: ${a};\nbackground-image: ${spots.map(([x, y, col]) => `radial-gradient(circle at ${x}% ${y}%, ${alpha(col, 0.75)}, ${alpha(col, 0)} 60%)`).join(",\n  ")};`;
    } else if (kind === "gradient") {
      const r = g.createLinearGradient(0, 0, w, h);
      r.addColorStop(0, a), r.addColorStop(1, b);
      (g.fillStyle = r), g.fillRect(0, 0, w, h);
      rule = `background: linear-gradient(to bottom right, ${a}, ${b});`;
    } else if (kind === "noise") {
      const d = g.getImageData(0, 0, w, h);
      const [p, q] = [rgb(a), rgb(b)];
      for (let i = 0; i < d.data.length; i += 4) {
        const t = Math.random() * Math.min(1, s / 100);
        for (let k = 0; k < 3; k++) d.data[i + k] = p[k] + (q[k] - p[k]) * t;
      }
      g.putImageData(d, 0, 0);
      rule = `background-color: ${a};\nbackground-image: ${NOISE(0.8)};`;
    } else if (kind === "dots") {
      tile(s, s, (t) => (t.arc(s / 2, s / 2, s / 7, 0, 7), t.fill()));
      rule = `background-color: ${a};\nbackground-image: radial-gradient(${b} ${(s / 7).toFixed(1)}px, transparent ${(s / 7 + 0.5).toFixed(1)}px);\nbackground-size: ${s}px ${s}px;`;
    } else if (kind === "grid") {
      tile(s, s, (t) => (t.fillRect(0, 0, s, line), t.fillRect(0, 0, line, s)));
      rule = `background-color: ${a};\nbackground-image: linear-gradient(${b} ${line}px, transparent ${line}px), linear-gradient(90deg, ${b} ${line}px, transparent ${line}px);\nbackground-size: ${s}px ${s}px;`;
    } else if (kind === "stripes") {
      const half = s / 2;
      tile(s, s, (t) => { for (const x of [0, s]) t.beginPath(), t.moveTo(x, 0), t.lineTo(x + half, 0), t.lineTo(x + half - s, s), t.lineTo(x - s, s), t.fill(); });
      const n = +(half * Math.SQRT1_2).toFixed(2);
      rule = `background: repeating-linear-gradient(135deg, ${b} 0 ${n}px, ${a} ${n}px ${n * 2}px);`;
    } else if (kind === "checks") {
      tile(s * 2, s * 2, (t) => (t.fillRect(0, 0, s, s), t.fillRect(s, s, s, s)));
      rule = `background: conic-gradient(${a} 25%, ${b} 0 50%, ${a} 0 75%, ${b} 0) 0 0 / ${s * 2}px ${s * 2}px;`;
    } else if (kind === "waves") tile(s * 2, s, (t) => { (t.lineWidth = line * 2), t.beginPath(); for (let x = -2; x <= s * 2 + 2; x++) t.lineTo(x, s / 2 + Math.sin((x / s) * Math.PI) * s * 0.3); t.stroke(); });
    else tile(s, s, (t) => (t.moveTo(0, s), t.lineTo(s / 2, 0), t.lineTo(s, s), t.fill()));
    return { files: [{ name: `${kind}-${w}x${h}.png`, blob: await save(art) }], text: rule || undefined, summary: rule ? `${w} × ${h} px, and the same idea as CSS` : `${w} × ${h} px. This design has no short CSS version.` };
  },
});

// ---------- Colors ----------
function hsl([r, g, b]: number[]) {
  const [x, n] = [Math.max(r, g, b) / 255, Math.min(r, g, b) / 255];
  const d = x - n;
  const h = !d ? 0 : x === r / 255 ? ((g - b) / 255 / d + 6) % 6 : x === g / 255 ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4;
  const l = (x + n) / 2;
  return { h: h * 60, s: d ? d / (1 - Math.abs(2 * l - 1)) : 0, l, v: x, sv: x ? d / x : 0 };
}
const fromHsl = (h: number, s: number, l: number) => "#" + [0, 8, 4].map((n) => {
  const k = (n + (((h % 360) + 360) % 360) / 30) % 12;
  return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
}).join("");
export function oklch(c: number[]) {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  const [l, m, s] = [0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b].map(Math.cbrt);
  const [A, B] = [1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  const chroma = Math.hypot(A, B);
  return `oklch(${((0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s) * 100).toFixed(1)}% ${chroma.toFixed(3)} ${chroma < 0.0005 ? 0 : (((Math.atan2(B, A) * 180) / Math.PI + 360) % 360).toFixed(1)})`;
}
const readColor = (value: string) => {
  const g = canvas(1, 1).getContext("2d")!;
  if (!CSS.supports("color", value)) fail("Enter a color such as #0a84ff, rgb(10 132 255) or teal.");
  (g.fillStyle = value), g.fillRect(0, 0, 1, 1);
  return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)];
};
const hexOf = (c: number[]) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
async function swatches(groups: [string, string[]][]): Promise<Result> {
  const wide = Math.max(...groups.map(([, l]) => l.length));
  const c = canvas(wide * 110, groups.length * 130);
  const g = c.getContext("2d")!;
  (g.fillStyle = "#fff"), g.fillRect(0, 0, c.width, c.height);
  groups.forEach(([name, list], y) => {
    list.forEach((hex, x) => ((g.fillStyle = hex), g.fillRect(x * 110, y * 130 + 30, 110, 74), (g.fillStyle = "#111"), (g.font = "13px monospace"), g.fillText(hex, x * 110 + 6, y * 130 + 120)));
    (g.fillStyle = "#111"), (g.font = "600 15px system-ui"), g.fillText(name, 6, y * 130 + 20);
  });
  return { files: [{ name: "palette.png", blob: await save(c) }], text: groups.map(([n, l]) => `${n}\n${l.join("  ")}`).join("\n\n") };
}

// ---------- QR codes ----------
const qr = (kind: string): Form => {
  const base = kind === "wifi" ? [{ key: "ssid", label: "Network name", value: "Home Wi-Fi" }, { key: "password", label: "Password" }, { key: "security", label: "Security", type: "select" as const, choices: [["WPA", "WPA, WPA2 or WPA3"], ["WEP", "WEP"], ["nopass", "None"]] as [string, string][] }, { key: "hidden", label: "Hidden network", type: "checkbox" as const }] : kind === "vcard" ? [{ key: "name", label: "Full name", value: "Ada Lovelace" }, { key: "phone", label: "Phone" }, { key: "email", label: "Email", value: "ada@example.com" }, { key: "org", label: "Company" }, { key: "job", label: "Job title" }, { key: "url", label: "Website" }] : [];
  return {
    input: kind === "text" ? "text" : "none",
    label: "Link or text",
    sample: "https://example.com",
    fields: [...base, { key: "size", label: "Size (px)", type: "number", value: 800, min: 100, max: 4000 }, { key: "level", label: "Error correction", type: "select", value: "M", choices: [["L", "Low"], ["M", "Medium"], ["Q", "High"], ["H", "Highest"]] }, color("dark", "Color", "#000000"), color("light", "Background", "#ffffff")],
    run: async ({ text, o }) => {
      const need = (k: string, label: string) => str(o, k).trim() || fail(`Enter the ${label}.`);
      const wifi = (s: string) => s.replace(/([\\;,":])/g, "\\$1");
      const card = (s: string) => s.replace(/([\\;,])/g, "\\$1");
      let data = text;
      if (kind === "wifi") {
        const open = str(o, "security", "WPA") === "nopass";
        if (!open) need("password", "password, or set security to None");
        data = `WIFI:T:${str(o, "security", "WPA")};S:${wifi(need("ssid", "network name"))};${open ? "" : `P:${wifi(str(o, "password"))};`}${o.hidden ? "H:true;" : ""};`;
      } else if (kind === "vcard") {
        const name = need("name", "name");
        const cut = name.lastIndexOf(" ");
        data = ["BEGIN:VCARD", "VERSION:3.0", `N:${card(cut < 0 ? "" : name.slice(cut + 1))};${card(cut < 0 ? name : name.slice(0, cut))};;;`, `FN:${card(name)}`, ...([["phone", "TEL"], ["email", "EMAIL"], ["org", "ORG"], ["job", "TITLE"], ["url", "URL"]] as const).filter(([k]) => o[k]).map(([k, tag]) => `${tag}:${card(str(o, k))}`), "END:VCARD"].join("\r\n");
      }
      const options = { errorCorrectionLevel: str(o, "level", "M") as "M", margin: 4, width: Math.min(4000, Math.max(100, num(o, "size", 800))), color: { dark: str(o, "dark", "#000000"), light: str(o, "light", "#ffffff") } };
      try {
        const png = await fetch(await QRCode.toDataURL(data, options)).then((r) => r.blob());
        return { files: [{ name: "qr.png", blob: png }, { name: "qr.svg", blob: new Blob([await QRCode.toString(data, { ...options, type: "svg" })], { type: "image/svg+xml" }) }] };
      } catch (e) {
        return fail(/too big|amount of data/i.test((e as Error).message) ? "That is too much text for one QR code." : (e as Error).message);
      }
    },
  };
};

// ---------- Business documents ----------
type Kind = { title: string; from: string; to: string; total: string; date: string; prices?: false; hours?: true };
const DOCS: Record<string, Kind> = {
  "invoice-generator": { title: "Invoice", from: "From", to: "Bill to", total: "Total due", date: "Due date" },
  "receipt-generator": { title: "Receipt", from: "Received by", to: "Received from", total: "Amount paid", date: "" },
  "quote-generator": { title: "Quote", from: "From", to: "Prepared for", total: "Total", date: "Valid until" },
  "bill-generator": { title: "Bill", from: "From", to: "Customer", total: "Total due", date: "Due date" },
  "expense-report": { title: "Expense report", from: "Employee", to: "Submitted to", total: "Total to reimburse", date: "" },
  "packing-slip": { title: "Packing slip", from: "Shipped from", to: "Ship to", total: "", date: "Ship date", prices: false },
  "invoice-hours": { title: "Invoice", from: "From", to: "Bill to", total: "Total due", date: "Due date", hours: true },
  "purchase-order": { title: "Purchase order", from: "Buyer", to: "Supplier", total: "Order total", date: "Deliver by" },
  "proforma-invoice": { title: "Proforma invoice", from: "From", to: "Prepared for", total: "Estimated total", date: "Valid until" },
  "credit-note": { title: "Credit note", from: "From", to: "Credit to", total: "Total credit", date: "" },
};
const NO_CENTS = ["JPY"];
export function totals(items: { quantity: number; price: number }[], discount: number, tax: number, decimals: number) {
  const unit = 10 ** decimals;
  const rounded = (n: number) => Math.round((n + Number.EPSILON * Math.sign(n)) * unit) / unit;
  const lines = items.map((i) => rounded(i.quantity * i.price));
  const subtotal = rounded(lines.reduce((a, b) => a + b, 0));
  const off = rounded((subtotal * discount) / 100);
  const added = rounded(((subtotal - off) * tax) / 100);
  return { lines, subtotal, off, added, total: rounded(subtotal - off + added) };
}
const documentForm = (d: Kind): Form => ({
  input: "none",
  fields: [
    { key: "from", label: `${d.from} (name and address)`, type: "textarea", value: "Your company\nStreet and city" },
    { key: "to", label: `${d.to} (name and address)`, type: "textarea", value: "Customer name\nStreet and city" },
    { key: "number", label: "Number", value: "1001" },
    { key: "date", label: "Date", type: "date", value: () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) },
    ...(d.date ? [{ key: "due", label: d.date, type: "date" } as Field] : []),
    ...(d.prices === false ? [] : [{ key: "currency", label: "Currency", type: "select", choices: ["USD", "EUR", "GBP", "INR", "CAD", "AUD", "JPY"] } as Field, { key: "discount", label: "Discount (%)", type: "number", value: 0, min: 0, max: 100 } as Field, { key: "tax", label: "Tax (%)", type: "number", value: 0, min: 0, max: 100 } as Field]),
    { key: "items", label: d.prices === false ? "Items: description | quantity" : d.hours ? "Work: description | hours | rate" : "Items: description | quantity | price", type: "textarea", value: d.prices === false ? "Notebook | 10\nPen | 25" : d.hours ? "Design | 12.5 | 80\nReview call | 1 | 80" : "Notebook | 10 | 4.50\nPen | 25 | 1.20" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  run: async ({ o }) => {
    const priced = d.prices !== false;
    const items = str(o, "items").split(/\r?\n/).filter((l) => l.trim()).map((l) => {
      const p = l.split("|").map((x) => x.trim());
      const [quantity, price] = [p[1], priced ? p[2] : "0"].map((x) => (x && /^-?[\d,]*\.?\d+$/.test(x) ? Number(x.replaceAll(",", "")) : NaN));
      if (p.length !== (priced ? 3 : 2) || !p[0] || Number.isNaN(quantity) || Number.isNaN(price)) fail(`This line is not complete: "${l.trim()}". Write it as ${priced ? "description | quantity | price" : "description | quantity"}.`);
      return { name: p[0], quantity, price };
    });
    if (!items.length) fail("Add at least one item.");
    const [discount, tax] = [num(o, "discount", 0), num(o, "tax", 0)];
    if (discount < 0 || discount > 100 || tax < 0) fail("Discount goes from 0 to 100%, and tax cannot be negative.");
    const currency = str(o, "currency", "USD");
    const sum = totals(items, discount, tax, NO_CENTS.includes(currency) ? 0 : 2);
    const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "code" }).format(n).replace(/\s/g, " ");
    const doc = await PDFDocument.create();
    const [plain, bold] = [await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold)];
    let page = doc.addPage([595.28, 841.89]);
    let y = 780;
    const width = (s: string, size: number, font = plain) => {
      try {
        return font.widthOfTextAtSize(s, size);
      } catch {
        return fail("This text has characters the built-in PDF font cannot print, such as Hindi, Chinese or emoji.");
      }
    };
    const put = (s: string, x: number, size = 10, font = plain, right = false) => page.drawText(s, { x: right ? x - width(s, size, font) : (width(s, size, font), x), y, size, font, color: ink(0.1, 0.12, 0.16) });
    const rule = () => page.drawLine({ start: { x: 50, y: y - 6 }, end: { x: 545, y: y - 6 }, thickness: 0.7, color: ink(0.75, 0.78, 0.82) });
    const room = (n: number) => { if (y < 50 + n) (page = doc.addPage([595.28, 841.89])), (y = 780); };
    const wrap = (s: string, max: number) => s.split(/\r?\n/).flatMap((line) => line.split(" ").reduce<string[]>((l, w) => (l.length && width(`${l.at(-1)} ${w}`, 10) <= max ? [...l.slice(0, -1), `${l.at(-1)} ${w}`] : [...l, w]), []));
    put(d.title, 50, 24, bold), put(`No. ${str(o, "number", "-")}`, 545, 11, bold, true);
    (y -= 18), put(`Date: ${str(o, "date", "-")}`, 545, 10, plain, true);
    if (o.due) (y -= 14), put(`${d.date}: ${str(o, "due")}`, 545, 10, plain, true);
    y -= 34;
    put(d.from, 50, 9, bold), put(d.to, 310, 9, bold);
    const [left, right] = [wrap(str(o, "from"), 230), wrap(str(o, "to"), 230)];
    for (let i = 0; i < Math.max(left.length, right.length); i++) (y -= 14), put(left[i] ?? "", 50), put(right[i] ?? "", 310);
    y -= 36;
    const head = () => { put("Description", 50, 9, bold), put(d.hours ? "Hours" : "Quantity", priced ? 350 : 545, 9, bold, true); if (priced) put(d.hours ? "Rate" : "Price", 450, 9, bold, true), put("Amount", 545, 9, bold, true); rule(), (y -= 22); };
    head();
    items.forEach((item, i) => {
      const lines = wrap(item.name, priced ? 230 : 400);
      const before = page;
      room(lines.length * 14 + 10);
      if (page !== before) head();
      put(item.quantity.toLocaleString("en-US"), priced ? 350 : 545, 10, plain, true);
      if (priced) put(money(item.price), 450, 10, plain, true), put(money(sum.lines[i]), 545, 10, plain, true);
      for (const l of lines) put(l, 50), (y -= 14);
      y -= 4;
    });
    if (priced) {
      room(100), (y += 6), rule(), (y -= 24);
      const row = (k: string, v: string, size = 10, font = plain) => (put(k, 350, size, font), put(v, 545, size, font, true), (y -= size + 8));
      if (discount || tax) row("Subtotal", money(sum.subtotal));
      if (discount) row(`Discount (${discount}%)`, money(-sum.off));
      if (tax) row(`Tax (${tax}%)`, money(sum.added));
      row(d.total, money(sum.total), 13, bold);
    }
    if (o.notes) for (const l of ((y -= 16), wrap(str(o, "notes"), 495))) room(14), put(l, 50), (y -= 14);
    return { files: [{ name: `${d.title.toLowerCase().replaceAll(" ", "-")}-${str(o, "number", "1").replace(/[^\w-]+/g, "-")}.pdf`, blob: new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" }) }], summary: priced ? `${d.total}: ${money(sum.total)}` : `${items.length} item(s)` };
  },
});

export const DESIGN_FORMS: Record<string, Form> = {
  ...CSS_FORMS,
  "background-generator": pattern("mesh"),
  "mesh-gradient-generator": pattern("mesh"),
  "pattern-generator": pattern("dots"),
  "noise-texture-generator": pattern("noise"),
  "css-pattern-generator": pattern("stripes"),
  "color-tools": {
    input: "none",
    fields: [color("pick", "Pick a color", "#0a84ff"), { key: "value", label: "Or type any CSS color", placeholder: "hsl(210 100% 52%)" }],
    run: async ({ o }) => {
      const c = readColor(str(o, "value") || str(o, "pick", "#0a84ff"));
      const { h, s, l, v, sv } = hsl(c);
      const pc = (n: number) => `${+(n * 100).toFixed(1)}%`;
      const sample = await swatches([["Color", [hexOf(c)]]]);
      return { rows: [["HEX", hexOf(c)], ["RGB", `rgb(${c.join(", ")})`], ["HSL", `hsl(${+h.toFixed(1)}, ${pc(s)}, ${pc(l)})`], ["HSV", `${+h.toFixed(1)}°, ${pc(sv)}, ${pc(v)}`], ["OKLCH", oklch(c)]], files: sample.files };
    },
  },
  "palette-generator": {
    input: "none",
    fields: [color("pick", "Base color", "#0a84ff")],
    run: ({ o }) => {
      const base = str(o, "pick", "#0a84ff");
      const { h, s, l } = hsl(rgb(base));
      const spin = (...a: number[]) => a.map((d) => (d ? fromHsl(h + d, s, l) : base));
      return swatches([["Complementary", spin(0, 180)], ["Analogous", spin(-30, 0, 30)], ["Triadic", spin(0, 120, 240)], ["Split complementary", spin(0, 150, 210)], ["Tetradic", spin(0, 90, 180, 270)], ["Tints", [0, 0.2, 0.4, 0.6, 0.8].map((n) => shade(base, n))], ["Shades", [0, -0.2, -0.4, -0.6, -0.8].map((n) => shade(base, n))], ["Scale 50 to 950", [0.97, 0.93, 0.86, 0.76, 0.64, 0.53, 0.44, 0.36, 0.28, 0.2, 0.12].map((n) => fromHsl(h, s, n))]]);
    },
  },
  "qr-generator": qr("text"),
  "wifi-qr": qr("wifi"),
  "vcard-qr": qr("vcard"),
  ...Object.fromEntries(Object.entries(DOCS).map(([id, d]) => [id, documentForm(d)])),
};
