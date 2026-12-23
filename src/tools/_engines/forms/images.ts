import { encodeIco, readExif, stripMetadata } from "../../../engines/image-files.ts";
import { chromaKey, EFFECTS, extractInk, removeColor, rgb, simulateVision, VISION, type Pixels, type RGB } from "../../../engines/pixel-effects.ts";
import { fail, num, str, type Field, type Form, type Options, type Result, type RunInput } from "./types.ts";

type Source = HTMLCanvasElement;
export function canvas(w: number, h: number) {
  const [x, y] = [Math.round(w), Math.round(h)];
  if (!(x >= 1 && y >= 1)) fail("The size must be at least 1 × 1.");
  if (x > 16384 || y > 16384 || x * y > 120e6) fail(`${x} × ${y} is too large for a browser to draw.`);
  const c = document.createElement("canvas");
  [c.width, c.height] = [x, y];
  return c;
}
const pen = (c: Source) => c.getContext("2d", { willReadFrequently: true })!;
export async function open(file: Blob & { name?: string }, svgWidth?: number): Promise<Source> {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image();
    im.src = url;
    await im.decode().catch(() => fail(`${file.name ?? "This file"} is not an image this browser can open.`));
    const [w, h] = [im.naturalWidth || 512, im.naturalHeight || 512];
    const c = canvas(svgWidth ?? w, svgWidth ? (svgWidth * h) / w : h);
    pen(c).drawImage(im, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}
export const save = (c: Source, type = "image/png", quality = 0.92) =>
  new Promise<Blob>((ok, no) => {
    let from = c;
    if (type === "image/jpeg") {
      // JPEG has no transparency; without this, clear areas turn black.
      from = canvas(c.width, c.height);
      const g = pen(from);
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(c, 0, 0);
    }
    from.toBlob((b) => (b && b.type === type ? ok(b) : no(new Error("This browser cannot save that format."))), type, quality);
  });
const stem = (f: File) => f.name.replace(/\.[^.]*$/, "");
const pixels = (c: Source, fn: (p: Pixels) => void) => {
  const g = pen(c);
  const data = g.getImageData(0, 0, c.width, c.height);
  fn(data);
  g.putImageData(data, 0, 0);
  return c;
};
const images = { input: "files", accept: "image/*", multiple: true } as const;
/** Run one drawing step on every file. */
const perImage = (fields: Field[], fn: (c: Source, o: Options, f: File) => Source | Promise<Source>, suffix: string): Form => ({
  ...images,
  fields,
  run: async ({ files, o }) => {
    const out: NonNullable<Result["files"]> = [];
    for (const f of files) {
      const c = await fn(await open(f), o, f);
      const jpeg = f.type === "image/jpeg" && !["rounded", "cutout"].includes(suffix);
      out.push({ name: `${stem(f)}-${suffix}.${jpeg ? "jpg" : "png"}`, blob: await save(c, jpeg ? "image/jpeg" : "image/png") });
    }
    return { files: out };
  },
});
const slider = (key: string, label: string, value: number, min = 0, max = 100): Field => ({ key, label, type: "range", value, min, max });
const colorField = (key: string, label: string, value: string): Field => ({ key, label, type: "color", value });
const pickOne = (key: string, label: string, choices: Field["choices"], value?: string): Field => ({ key, label, type: "select", choices, value });

const EFFECT_NAMES: [string, string][] = [["grayscale", "Black and white"], ["sepia", "Sepia"], ["invert", "Invert"], ["duotone", "Duotone"], ["posterize", "Posterize"], ["threshold", "Threshold"], ["emboss", "Emboss"], ["edges", "Edges"], ["sketch", "Pencil sketch"], ["halftone", "Halftone"], ["pixelate", "Pixel art"], ["colorize", "Tint"], ["vignette", "Vignette"], ["grain", "Film grain"], ["blur", "Blur"], ["sharpen", "Sharpen"], ["gamma", "Midtones"], ["hue-saturation", "Hue shift"], ["solarize", "Solarize"]];
const FULL = new Set(["grayscale", "sepia", "invert", "duotone"]);
const effect = (value: string): Form =>
  perImage(
    [pickOne("effect", "Effect", EFFECT_NAMES, value), slider("amount", "Strength", FULL.has(value) ? 100 : value === "gamma" ? 65 : 50), ...(value === "duotone" ? [colorField("dark", "Shadows", "#1a237e")] : []), ...(["duotone", "colorize"].includes(value) ? [colorField("light", value === "duotone" ? "Highlights" : "Color", value === "duotone" ? "#ffd54f" : "#2979ff")] : [])],
    (c, o) => pixels(c, (p) => EFFECTS[str(o, "effect", value)](p, { amount: num(o, "amount", 50), dark: str(o, "dark", "#1a237e"), light: str(o, "light", "#ffd54f") })),
    "effect",
  );

const RATIOS: [string, string][] = [["", "Keep the shape"], ["1:1", "Square 1:1"], ["4:5", "4:5"], ["3:2", "3:2"], ["4:3", "4:3"], ["16:9", "16:9"], ["9:16", "9:16"]];
function turn(c: Source, degrees: number, flipX: boolean, flipY: boolean) {
  const r = (degrees * Math.PI) / 180;
  const [s, k] = [Math.abs(Math.sin(r)), Math.abs(Math.cos(r))];
  const out = canvas(+(c.width * k + c.height * s).toFixed(4), +(c.width * s + c.height * k).toFixed(4));
  const g = pen(out);
  g.translate(out.width / 2, out.height / 2);
  g.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  g.rotate(r);
  g.drawImage(c, -c.width / 2, -c.height / 2);
  return out;
}
function crop(c: Source, ratio: string) {
  if (!ratio) return c;
  const [a, b] = ratio.split(":").map(Number);
  const w = Math.min(c.width, (c.height * a) / b);
  return cut(c, (c.width - w) / 2, (c.height - (w * b) / a) / 2, w, (w * b) / a);
}
function cut(c: Source, x: number, y: number, w: number, h: number) {
  const out = canvas(w, h);
  pen(out).drawImage(c, Math.round(x), Math.round(y), out.width, out.height, 0, 0, out.width, out.height);
  return out;
}
function round(c: Source, percent: number) {
  const out = canvas(c.width, c.height);
  const g = pen(out);
  g.roundRect(0, 0, c.width, c.height, (Math.min(c.width, c.height) * percent) / 100);
  g.clip();
  g.drawImage(c, 0, 0);
  return out;
}
function border(c: Source, size: number, color: string) {
  const out = canvas(c.width + size * 2, c.height + size * 2);
  const g = pen(out);
  g.fillStyle = color;
  g.fillRect(0, 0, out.width, out.height);
  g.drawImage(c, size, size);
  return out;
}
const angle = pickOne("rotate", "Rotate", [["0", "None"], ["90", "90° right"], ["180", "180°"], ["270", "90° left"]]);
const flip = (value: string) => pickOne("flip", "Flip", [["", "None"], ["h", "Horizontally"], ["v", "Vertically"], ["hv", "Both ways"]], value);
const ratio = (value: string) => pickOne("ratio", "Crop to", RATIOS, value);
const transform = (fields: Field[]) =>
  perImage(fields, (c, o) => {
    const f = str(o, "flip");
    const t = turn(crop(c, str(o, "ratio")), num(o, "rotate", 0), f.includes("h"), f.includes("v"));
    return num(o, "border", 0) > 0 ? border(t, num(o, "border", 0), str(o, "color", "#ffffff")) : t;
  }, "edited");

const openAll = async (files: File[], least = 2) => (files.length < least ? fail(`Choose at least ${least} images.`) : Promise.all(files.map((f) => open(f))));
const combine = (direction: string): Form => ({
  ...images,
  fields: [pickOne("direction", "Join", [["horizontal", "Side by side"], ["vertical", "Top to bottom"]], direction), { key: "gap", label: "Gap (px)", type: "number", value: 0, min: 0, max: 500 }, colorField("color", "Gap color", "#ffffff"), { key: "match", label: "Scale to the same size", type: "checkbox", value: true }],
  run: async ({ files, o }) => {
    const list = await openAll(files);
    const [across, gap] = [str(o, "direction", direction) === "horizontal", num(o, "gap", 0)];
    const common = Math.max(...list.map((c) => (across ? c.height : c.width)));
    const sized = list.map((c) => {
      const k = o.match ? common / (across ? c.height : c.width) : 1;
      return { c, w: Math.round(c.width * k), h: Math.round(c.height * k) };
    });
    const along = sized.reduce((n, s) => n + (across ? s.w : s.h), gap * (list.length - 1));
    const out = across ? canvas(along, common) : canvas(common, along);
    const g = pen(out);
    g.fillStyle = str(o, "color", "#ffffff");
    g.fillRect(0, 0, out.width, out.height);
    let at = 0;
    for (const s of sized) {
      if (across) g.drawImage(s.c, at, 0, s.w, s.h);
      else g.drawImage(s.c, 0, at, s.w, s.h);
      at += (across ? s.w : s.h) + gap;
    }
    return { files: [{ name: "combined.png", blob: await save(out) }], summary: `${out.width} × ${out.height} px` };
  },
});
const fitText = (g: CanvasRenderingContext2D, s: string, width: number) => {
  let t = s;
  while (t.length > 1 && g.measureText(t).width > width) t = t.slice(0, -2) + "…";
  return t;
};
const contain = (g: CanvasRenderingContext2D, c: Source, x: number, y: number, w: number, h: number, cover = false) => {
  const k = (cover ? Math.max : Math.min)(w / c.width, h / c.height);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.drawImage(c, x + (w - c.width * k) / 2, y + (h - c.height * k) / 2, c.width * k, c.height * k);
  g.restore();
};

export const SOCIAL: Record<string, [string, number, number]> = { "instagram-post": ["Instagram post", 1080, 1080], "instagram-story": ["Instagram story", 1080, 1920], "x-post": ["X post", 1600, 900], "x-header": ["X header", 1500, 500], "linkedin-post": ["LinkedIn post", 1200, 627], "linkedin-banner": ["LinkedIn banner", 1584, 396], "youtube-thumbnail": ["YouTube thumbnail", 1280, 720], "youtube-banner": ["YouTube banner", 2560, 1440], "og-image": ["Link preview", 1200, 630], profile: ["Profile picture", 800, 800] };
const social = (value: string): Form => ({
  input: "files",
  accept: "image/*",
  fields: [pickOne("size", "Size", Object.entries(SOCIAL).map(([k, [name, w, h]]): [string, string] => [k, `${name} (${w} × ${h})`]), value), pickOne("fit", "Photo", [["cover", "Fill and crop"], ["contain", "Show it all"]]), colorField("color", "Background", "#0f172a"), { key: "headline", label: "Headline (optional)" }],
  run: async ({ files, o }) => {
    const id = str(o, "size", value);
    const [, w, h] = SOCIAL[id];
    const out = canvas(w, h);
    const g = pen(out);
    g.fillStyle = str(o, "color", "#0f172a");
    g.fillRect(0, 0, w, h);
    contain(g, await open(files[0]), 0, 0, w, h, str(o, "fit", "cover") === "cover");
    if (o.headline) {
      let size = Math.round(Math.min(w, h) * 0.11);
      const lines = () => {
        g.font = `800 ${size}px Inter, system-ui, sans-serif`;
        return str(o, "headline").split(/\s+/).reduce<string[]>((l, word) => (l.length && g.measureText(`${l.at(-1)} ${word}`).width < w * 0.86 ? [...l.slice(0, -1), `${l.at(-1)} ${word}`] : [...l, word]), []);
      };
      let list = lines();
      while (size > 14 && (list.length * size * 1.15 > h * 0.6 || list.some((l) => g.measureText(l).width > w * 0.9))) (size -= 2), (list = lines());
      const tall = list.length * size * 1.15;
      const shade = g.createLinearGradient(0, h - tall - h * 0.2, 0, h);
      shade.addColorStop(0, "rgba(0,0,0,0)"), shade.addColorStop(1, "rgba(0,0,0,.75)");
      g.fillStyle = shade;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fff";
      g.textBaseline = "top";
      list.forEach((l, i) => g.fillText(l, w * 0.06, h * 0.94 - tall + i * size * 1.15));
    }
    return { files: [{ name: `${id}.png`, blob: await save(out) }], summary: `${w} × ${h} px` };
  },
});

const frame = (kind: "browser" | "windows" | "phone" | "laptop"): Form =>
  perImage([...(kind === "browser" ? [{ key: "url", label: "Address", value: "example.com" }] : kind === "windows" ? [{ key: "title", label: "Window title", value: "My app" }] : []), colorField("color", "Background", "#dbe4f0")], (shot, o) => {
    const [w, h] = [shot.width, shot.height];
    const u = Math.max(w, h) / 100;
    const [pad, bar] = [u * 6, kind === "browser" ? u * 5 : kind === "windows" ? u * 4 : 0];
    const edge = kind === "phone" ? u * 2.2 : kind === "laptop" ? u * 2 : 0;
    const base = kind === "laptop" ? u * 4 : 0;
    const out = canvas(w + 2 * (pad + edge + base), h + bar + 2 * (pad + edge) + base);
    const g = pen(out);
    const box = (x: number, y: number, bw: number, bh: number, r: number, fill: string) => {
      g.fillStyle = fill;
      g.beginPath(), g.roundRect(x, y, bw, bh, r), g.fill();
    };
    g.fillStyle = str(o, "color", "#dbe4f0");
    g.fillRect(0, 0, out.width, out.height);
    const [x, y] = [pad + base, pad];
    const r = kind === "phone" ? u * 7 : kind === "laptop" ? u * 2 : kind === "windows" ? u * 0.8 : u * 1.4;
    g.save();
    g.shadowColor = "rgba(15,23,42,.35)", (g.shadowBlur = u * 4), (g.shadowOffsetY = u * 1.5);
    box(x, y, w + edge * 2, h + bar + edge * 2, r, edge ? "#111827" : "#f3f4f6");
    g.restore();
    g.textBaseline = "middle";
    g.font = `${u * 1.7}px system-ui, sans-serif`;
    if (kind === "browser") {
      ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((c, i) => ((g.fillStyle = c), g.beginPath(), g.arc(x + u * (2.4 + i * 2.2), y + bar / 2, u * 0.7, 0, 7), g.fill()));
      box(x + w * 0.2, y + bar * 0.2, w * 0.6, bar * 0.6, bar * 0.3, "#fff");
      g.fillStyle = "#4b5563", (g.textAlign = "center");
      g.fillText(fitText(g, str(o, "url"), w * 0.55), x + w / 2, y + bar / 2);
    } else if (kind === "windows") {
      g.fillStyle = "#111827";
      g.fillText(fitText(g, str(o, "title"), w - u * 18), x + u * 1.5, y + bar / 2);
      g.strokeStyle = "#111827", (g.lineWidth = Math.max(1, u * 0.15));
      const [d, cy] = [u * 0.6, y + bar / 2];
      const at = (n: number) => x + w - u * (2.4 + n * 4.4);
      g.beginPath();
      g.moveTo(at(2) - d, cy), g.lineTo(at(2) + d, cy);
      g.rect(at(1) - d, cy - d, d * 2, d * 2);
      g.moveTo(at(0) - d, cy - d), g.lineTo(at(0) + d, cy + d), g.moveTo(at(0) + d, cy - d), g.lineTo(at(0) - d, cy + d);
      g.stroke();
    }
    g.save();
    g.beginPath();
    const inner = Math.max(0, r - edge);
    g.roundRect(x + edge, y + bar + edge, w, h, bar ? [0, 0, inner, inner] : inner);
    g.clip();
    g.drawImage(shot, x + edge, y + bar + edge);
    g.restore();
    if (kind === "phone") box(out.width / 2 - w * 0.14, y + edge + u * 1.2, w * 0.28, u * 2.4, u * 1.2, "#111827");
    if (kind === "laptop") box(pad, y + h + edge * 2, w + edge * 2 + base * 2, base * 0.6, [0, 0, base * 0.5, base * 0.5] as unknown as number, "#9ca3af");
    return out;
  }, kind);

const cutout = (mode: "flood" | "global" | "chroma" | "ink", color = "#ffffff"): Form =>
  perImage(
    mode === "chroma" ? [pickOne("screen", "Screen color", ["green", "blue"]), slider("strength", "Strength", 60)] : mode === "ink" ? [slider("strength", "Sensitivity", 50), colorField("ink", "Ink color", "#111111")] : [...(mode === "flood" ? [{ key: "auto", label: "Take the color from the top left corner", type: "checkbox" as const, value: true }] : []), colorField("color", "Background color", color), slider("tolerance", "Tolerance", 30, 1, 150)],
    (c, o) =>
      pixels(c, (p) => {
        if (mode === "chroma") chromaKey(p, str(o, "screen", "green") as "green" | "blue", num(o, "strength", 60));
        else if (mode === "ink") extractInk(p, num(o, "strength", 50), rgb(str(o, "ink", "#111111")));
        else removeColor(p, o.auto ? (Array.from(p.data.slice(0, 3)) as RGB) : rgb(str(o, "color", color)), num(o, "tolerance", 30), mode === "flood");
      }),
    "cutout",
  );

const square = async (o: Options, files: File[], size: number) => {
  const c = canvas(size, size);
  const g = pen(c);
  if (files.length) return contain(g, await open(files[0], files[0].type === "image/svg+xml" ? size : undefined), 0, 0, size, size), c;
  const letters = Array.from(new Intl.Segmenter().segment(str(o, "letters") || fail("Choose an image or type a letter.")), (s) => s.segment).slice(0, 3).join("");
  g.fillStyle = str(o, "color", "#0a84ff");
  g.beginPath(), g.roundRect(0, 0, size, size, size * 0.2), g.fill();
  let font = size * 0.7;
  do g.font = `700 ${font}px system-ui, sans-serif`;
  while (g.measureText(letters).width > size * 0.82 && (font *= 0.94) > 2);
  g.fillStyle = str(o, "ink", "#ffffff");
  g.textAlign = "center";
  const m = g.measureText(letters);
  g.fillText(letters, size / 2, size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  return c;
};
const bytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
const ico = async (o: Options, files: File[]) => {
  const list = await Promise.all([16, 32, 48, 64, 128, 256].map(async (size) => ({ size, png: await bytes(await save(await square(o, files, size))) })));
  return { name: "favicon.ico", blob: new Blob([encodeIco(list) as BlobPart], { type: "image/x-icon" }) };
};
const icons = async (o: Options, files: File[], sizes: [string, number][]) => Promise.all(sizes.map(async ([name, size]) => ({ name, blob: await save(await square(o, files, size)) })));
const FAVICONS: [string, number][] = [["favicon-16x16.png", 16], ["favicon-32x32.png", 32], ["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]];
const letterFields = [{ key: "letters", label: "Letters or emoji", value: "D" }, colorField("color", "Background", "#0a84ff"), colorField("ink", "Letter color", "#ffffff")];
const faviconRun = async ({ files, o }: RunInput): Promise<Result> => ({
  files: [...(await icons(o, files, FAVICONS)), await ico(o, files)],
  text: '<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
});

const metadataRows = async (f: File): Promise<Result> => {
  const c = await open(f);
  const exif = await bytes(f).then(readExif).catch(() => null);
  const [w, h] = [c.width, c.height];
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const found = Object.entries(exif ?? {});
  return { rows: [["Size", `${w} × ${h} px`], ["Aspect ratio", `${w / gcd(w, h)}:${h / gcd(w, h)}`], ["Megapixels", +((w * h) / 1e6).toFixed(2)], ["File size", `${(f.size / 1024).toFixed(1)} KB`], ["Type", f.type || "Unknown"], ...found], summary: !exif ? "Photo details can be read from JPEG, PNG and WebP files." : exif["GPS location"] ? "This photo reveals where it was taken." : found.length ? "Photo details found. No location." : "No camera or location details in this file." };
};
const metadata: Form = { input: "files", accept: "image/*", run: ({ files }) => metadataRows(files[0]) };
const strip: Form = {
  ...images,
  run: async ({ files }) => {
    let removed = 0;
    const out = await Promise.all(files.map(async (f) => {
      const r = stripMetadata(await bytes(f));
      removed += r.removed;
      return { name: f.name, blob: new Blob([r.bytes as BlobPart], { type: f.type }) };
    }));
    return { files: out, summary: `Removed ${removed} metadata block(s). Picture quality is unchanged, and the rotation setting is kept.` };
  },
};

function readSvg(text: string) {
  const doc = new DOMParser().parseFromString(text.trim(), "image/svg+xml");
  if (doc.querySelector("parsererror") || doc.documentElement.nodeName !== "svg") fail("That is not a valid SVG.");
  return doc;
}
const SVG = `<!-- Made in an editor -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">\n  <metadata>Editor data</metadata>\n  <rect width="120" height="120" rx="28" fill="#0a84ff"/>\n  <circle cx="60" cy="60" r="30" fill="#ffffff"/>\n</svg>`;
const vision = perImage([pickOne("kind", "Color vision", [["deuteranopia", "Deuteranopia (no green)"], ["protanopia", "Protanopia (no red)"], ["tritanopia", "Tritanopia (no blue)"], ["achromatopsia", "Achromatopsia (no color)"]])], (c, o) => pixels(c, (p) => simulateVision(p, Object.hasOwn(VISION, str(o, "kind")) ? str(o, "kind") : "deuteranopia")), "vision");

// ---------- Convert, resize and compress ----------
const FORMATS: [string, string][] = [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WebP"], ["image/avif", "AVIF"]];
const output = (type: string, width: "" | number = "", quality = 85): Form => ({
  ...images,
  fields: [pickOne("type", "Format", [["", "Same as the original"], ...FORMATS], type), { key: "width", label: "Width (px), empty to keep", type: "number", value: width, min: 1, max: 16384 }, { key: "max", label: "Never enlarge", type: "checkbox", value: true }, slider("quality", "Quality (JPG, WebP, AVIF)", quality, 10, 100)],
  run: async ({ files, o }) => {
    const out: NonNullable<Result["files"]> = [];
    for (const f of files) {
      const c = await open(f, f.type === "image/svg+xml" && o.width ? num(o, "width", 0) : undefined);
      const w = o.width === undefined ? c.width : o.max ? Math.min(c.width, num(o, "width", 0)) : num(o, "width", 0);
      const type = str(o, "type") || (FORMATS.some(([t]) => t === f.type) ? f.type : "image/png");
      const blob = await save(scaled(c, w), type, num(o, "quality", quality) / 100);
      const keep = !str(o, "type") && w === c.width && blob.size >= f.size;
      out.push({ name: keep ? f.name : `${stem(f)}.${type.slice(6).replace("jpeg", "jpg")}`, blob: keep ? f : blob });
    }
    const [a, b] = [files, out.map((x) => x.blob)].map((l) => l.reduce((n, x) => n + x.size, 0));
    const change = Math.round((1 - b / a) * 100);
    return { files: out, summary: `${(a / 1024).toFixed(1)} KB to ${(b / 1024).toFixed(1)} KB (${change >= 0 ? `${change}% smaller` : `${-change}% larger`})` };
  },
});
/** Halving in steps keeps large reductions sharp. */
function scaled(c: Source, w: number): Source {
  if (Math.round(w) === c.width) return c;
  let from = c;
  while (from.width / 2 > w && from.height > 2) from = resized(from, from.width / 2, from.height / 2);
  return resized(from, w, Math.max(1, (c.height * w) / c.width));
}
function resized(c: Source, w: number, h: number) {
  const out = canvas(w, Math.max(1, h));
  const g = pen(out);
  g.imageSmoothingQuality = "high";
  g.drawImage(c, 0, 0, out.width, out.height);
  return out;
}

// ---------- Words on pictures ----------
const PLACES: [string, string][] = [["bottom-right", "Bottom right"], ["bottom-center", "Bottom center"], ["bottom-left", "Bottom left"], ["middle-center", "Center"], ["top-left", "Top left"], ["top-center", "Top center"], ["top-right", "Top right"]];
const FONTS: [string, string][] = [["Inter, system-ui, sans-serif", "Clean"], ['Impact, "Arial Black", sans-serif', "Impact"], ["Georgia, serif", "Serif"], ["Consolas, monospace", "Monospace"]];
function words(c: Source, text: string, place: string, percent: number, font: string, fill: string, outline: string, opacity = 1) {
  const g = pen(c);
  const size = Math.max(8, (c.width * percent) / 100);
  g.save();
  g.font = `700 ${size}px ${font}`;
  const lines = text.split("\n").flatMap((l) => l.split(" ").reduce<string[]>((a, w) => (a.length && g.measureText(`${a.at(-1)} ${w}`).width < c.width * 0.92 ? [...a.slice(0, -1), `${a.at(-1)} ${w}`] : [...a, w]), []));
  const [v, h] = place.split("-");
  const pad = c.width * 0.04;
  const tall = lines.length * size * 1.15;
  const y = v === "top" ? pad : v === "bottom" ? c.height - pad - tall : (c.height - tall) / 2;
  g.textAlign = h as CanvasTextAlign;
  g.textBaseline = "top";
  (g.globalAlpha = opacity), (g.fillStyle = fill), (g.strokeStyle = outline), (g.lineWidth = size / 8), (g.lineJoin = "round");
  const x = h === "left" ? pad : h === "right" ? c.width - pad : c.width / 2;
  lines.forEach((l, i) => (outline && g.strokeText(l, x, y + i * size * 1.15), g.fillText(l, x, y + i * size * 1.15)));
  g.restore();
  return c;
}
const LOOKS: Record<string, (p: Pixels, k: number) => void> = {
  Noir: tone([0.3, 0.6, 0.1], 1.35, 0),
  Warm: tint([1.1, 1.02, 0.86], 1.05, 4),
  Matte: tint([1, 1, 1], 0.82, 22),
  Cool: tint([0.9, 1, 1.12], 1.05, 0),
  Vivid: vivid(1.45),
  Faded: vivid(0.6),
  Vintage: tint([1.08, 0.98, 0.8], 0.88, 14),
};
function change(fn: (c: number[]) => number[]) {
  return ({ data: d }: Pixels, k: number) => {
    for (let i = 0; i < d.length; i += 4) {
      const now = [d[i], d[i + 1], d[i + 2]];
      fn(now).forEach((v, n) => (d[i + n] = now[n] + (v - now[n]) * k));
    }
  };
}
function tone(w: number[], contrast: number, lift: number) {
  return change((c) => Array(3).fill((w[0] * c[0] + w[1] * c[1] + w[2] * c[2] - 128) * contrast + 128 + lift));
}
function tint(gain: number[], contrast: number, lift: number) {
  return change((c) => c.map((v, i) => (v * gain[i] - 128) * contrast + 128 + lift));
}
function vivid(k: number) {
  return change((c) => { const g = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return c.map((v) => g + (v - g) * k); });
}

const EXTRA: Record<string, Form> = {
  "batch-images": output("", 1600),
  "batch-resize": output("", 1200, 90),
  "batch-convert": output("image/webp"),
  "batch-compress": output("", "", 70),
  "image-compress": output("", "", 75),
  "image-optimizer": output("image/webp", "", 75),
  "image-resize": output("", 1200, 92),
  "image-convert": output("image/png", "", 92),
  ...Object.fromEntries([["jpg-to-png", "png"], ["png-to-jpg", "jpeg"], ["jpg-to-webp", "webp"], ["png-to-webp", "webp"], ["webp-to-jpg", "jpeg"], ["webp-to-png", "png"], ["avif-to-jpg", "jpeg"], ["avif-to-png", "png"], ["bmp-to-png", "png"], ["gif-to-png", "png"]].map(([id, type]) => [id, output("image/" + type, "", 92)])),
  "image-watermark": perImage([{ key: "text", label: "Text", value: "© Your name" }, pickOne("place", "Position", [...PLACES, ["tile", "Repeat across the image"]]), slider("size", "Size", 4, 1, 20), slider("opacity", "Opacity (%)", 60, 5, 100), colorField("color", "Color", "#ffffff")], (c, o) => {
    const text = str(o, "text") || fail("Enter the watermark text.");
    const [size, opacity, fill] = [num(o, "size", 4), num(o, "opacity", 60) / 100, str(o, "color", "#ffffff")];
    if (str(o, "place") !== "tile") return words(c, text, str(o, "place", "bottom-right"), size, FONTS[0][0], fill, "", opacity);
    const g = pen(c);
    const font = Math.max(8, (c.width * size) / 100);
    g.save(), (g.globalAlpha = opacity), (g.fillStyle = fill), (g.font = `700 ${font}px ${FONTS[0][0]}`);
    g.translate(c.width / 2, c.height / 2), g.rotate(-Math.PI / 6);
    const [step, far] = [g.measureText(text).width + font * 3, Math.hypot(c.width, c.height) / 2];
    for (let y = -far, r = 0; y < far; y += font * 4, r++) for (let x = -far - (r % 2) * (step / 2); x < far; x += step) g.fillText(text, x, y);
    return g.restore(), c;
  }, "watermarked"),
  "meme-generator": perImage([{ key: "top", label: "Top text", value: "One does not simply" }, { key: "bottom", label: "Bottom text", value: "upload private files" }, slider("size", "Size", 9, 3, 20)], (c, o) => {
    for (const k of ["top", "bottom"]) if (o[k]) words(c, str(o, k).toUpperCase(), k + "-center", num(o, "size", 9), FONTS[1][0], "#fff", "#000");
    return c;
  }, "meme"),
  "add-caption": perImage([{ key: "text", label: "Caption", value: "A quiet morning" }, pickOne("where", "Place", ["below", "above"]), slider("size", "Size", 5, 2, 15), colorField("bar", "Bar color", "#ffffff"), colorField("color", "Text color", "#111111")], (c, o) => {
    const size = num(o, "size", 5);
    const probe = pen(canvas(1, 1));
    probe.font = `700 ${(c.width * size) / 100}px ${FONTS[0][0]}`;
    const rows = Math.ceil(probe.measureText(str(o, "text")).width / (c.width * 0.8)) || 1;
    const bar = canvas(c.width, c.width * 0.08 + rows * ((c.width * size) / 100) * 1.2);
    (pen(bar).fillStyle = str(o, "bar", "#ffffff")), pen(bar).fillRect(0, 0, bar.width, bar.height);
    words(bar, str(o, "text"), "middle-center", size, FONTS[0][0], str(o, "color", "#111111"), "");
    const out = canvas(c.width, c.height + bar.height);
    const above = str(o, "where") === "above";
    pen(out).drawImage(c, 0, above ? bar.height : 0), pen(out).drawImage(bar, 0, above ? 0 : c.height);
    return out;
  }, "captioned"),
  "add-text-to-image": perImage([{ key: "text", label: "Text", type: "textarea", value: "Your text" }, pickOne("place", "Position", PLACES, "middle-center"), pickOne("font", "Font", FONTS), slider("size", "Size", 8, 1, 30), colorField("color", "Color", "#ffffff"), { key: "line", label: "Outline", type: "checkbox", value: true }, colorField("outline", "Outline color", "#000000")], (c, o) => words(c, str(o, "text"), str(o, "place", "middle-center"), num(o, "size", 8), str(o, "font", FONTS[0][0]), str(o, "color", "#ffffff"), o.line ? str(o, "outline", "#000000") : ""), "text"),
  "image-filters": perImage([pickOne("look", "Look", Object.keys(LOOKS)), slider("strength", "Strength (%)", 100)], (c, o) => pixels(c, (p) => LOOKS[str(o, "look", "Noir")](p, num(o, "strength", 100) / 100)), "filter"),
};
const gif: Form = {
  ...images,
  fields: [{ key: "ms", label: "Time per frame (ms)", type: "number", value: 400, min: 20, max: 10000 }, { key: "width", label: "Width (px)", type: "number", value: 480, min: 16, max: 1200 }, colorField("color", "Background", "#ffffff")],
  run: async ({ files, o }) => {
    if (files.length > 100) fail("Choose up to 100 frames.");
    const { encodeAnimatedGif } = await import("../../../engines/gif-encoder.ts");
    const list = await openAll(files);
    const w = Math.round(num(o, "width", 480));
    const h = Math.max(1, Math.round((w * list[0].height) / list[0].width));
    const frames = list.map((c) => {
      const f = canvas(w, h);
      const g = pen(f);
      (g.fillStyle = str(o, "color", "#ffffff")), g.fillRect(0, 0, w, h), contain(g, c, 0, 0, w, h);
      return { rgba: g.getImageData(0, 0, w, h).data, delayMs: num(o, "ms", 400) };
    });
    return { files: [{ name: "animated.gif", blob: encodeAnimatedGif(frames, w, h) }], summary: `${frames.length} frames, ${w} × ${h} px. The first image sets the shape.` };
  },
};

export const IMAGE_FORMS: Record<string, Form> = {
  ...EXTRA,
  "gif-maker": gif,
  "gif-maker-media": gif,
  "image-effects": effect("grayscale"),
  "grayscale-image": effect("grayscale"),
  "sepia-filter": effect("sepia"),
  "invert-image": effect("invert"),
  "duotone-generator": effect("duotone"),
  "posterize-image": effect("posterize"),
  "threshold-image": effect("threshold"),
  "emboss-image": effect("emboss"),
  "edge-detection": effect("edges"),
  "photo-to-sketch": effect("sketch"),
  "halftone-generator": effect("halftone"),
  "pixel-art-maker": effect("pixelate"),
  "colorize-image": effect("colorize"),
  "vignette-effect": effect("vignette"),
  "film-grain": effect("grain"),
  "blur-image": effect("blur"),
  "sharpen-image": effect("sharpen"),
  "gamma-correction": effect("gamma"),
  "hue-shift": effect("hue-saturation"),
  "solarize-image": effect("solarize"),
  "image-transform": transform([angle, flip(""), ratio(""), { key: "border", label: "Border (px)", type: "number", value: 0, min: 0, max: 2000 }, colorField("color", "Border color", "#ffffff")]),
  "image-flip": transform([flip("h")]),
  "image-rotate": transform([{ key: "rotate", label: "Degrees clockwise", type: "number", value: 90 }, flip("")]),
  "batch-rotate": transform([{ ...angle, value: "90" }, flip("")]),
  "batch-crop": transform([ratio("1:1")]),
  "image-border": transform([{ key: "border", label: "Border (px)", type: "number", value: 40, min: 0, max: 2000 }, colorField("color", "Border color", "#ffffff")]),
  "image-crop": perImage([ratio("1:1"), ...["x", "y", "w", "h"].map((k, i): Field => ({ key: k, label: ["Left (px)", "Top (px)", "Width (px)", "Height (px)"][i] + ", optional", type: "number", min: 0 }))], (c, o) => {
    if (["x", "y", "w", "h"].every((k) => o[k] === undefined)) return crop(c, str(o, "ratio"));
    const [x, y] = [num(o, "x", 0), num(o, "y", 0)];
    const [w, h] = [num(o, "w", c.width - x), num(o, "h", c.height - y)];
    return x < 0 || y < 0 || w < 1 || h < 1 || x + w > c.width || y + h > c.height ? fail(`That area is outside the image, which is ${c.width} × ${c.height} px.`) : cut(c, x, y, w, h);
  }, "cropped"),
  "rounded-corners": perImage([slider("radius", "Corner size (%)", 12, 0, 50)], (c, o) => round(c, num(o, "radius", 12)), "rounded"),
  "circle-crop": perImage([], (c) => round(crop(c, "1:1"), 50), "rounded"),
  "image-combine": combine("horizontal"),
  "screenshot-stitch-vertical": combine("vertical"),
  "screenshot-stitch-horizontal": combine("horizontal"),
  "contact-sheet": {
    ...images,
    fields: [{ key: "columns", label: "Columns", type: "number", value: 4, min: 1, max: 20 }, { key: "size", label: "Thumbnail size (px)", type: "number", value: 300, min: 50, max: 1000 }, { key: "captions", label: "Show file names", type: "checkbox", value: true }],
    run: async ({ files, o }) => {
      const list = await openAll(files, 1);
      const [cols, size, gap] = [Math.min(list.length, Math.max(1, Math.round(num(o, "columns", 4)))), num(o, "size", 300), 16];
      const cap = o.captions ? 28 : 0;
      const out = canvas(cols * (size + gap) + gap, Math.ceil(list.length / cols) * (size + cap + gap) + gap);
      const g = pen(out);
      g.fillStyle = "#fff", g.fillRect(0, 0, out.width, out.height);
      g.fillStyle = "#333", (g.font = "14px system-ui, sans-serif"), (g.textAlign = "center");
      list.forEach((c, i) => {
        const [x, y] = [gap + (i % cols) * (size + gap), gap + Math.floor(i / cols) * (size + cap + gap)];
        contain(g, c, x, y, size, size);
        if (cap) g.fillText(fitText(g, files[i].name, size), x + size / 2, y + size + 19);
      });
      return { files: [{ name: "contact-sheet.png", blob: await save(out) }], summary: `${list.length} images, ${out.width} × ${out.height} px` };
    },
  },
  "sprite-sheet-generator": {
    ...images,
    fields: [{ key: "gap", label: "Space between (px)", type: "number", value: 2, min: 0, max: 100 }],
    run: async ({ files, o }) => {
      const list = await openAll(files, 1);
      const gap = num(o, "gap", 2);
      const limit = Math.max(...list.map((c) => c.width), Math.sqrt(list.reduce((n, c) => n + (c.width + gap) * (c.height + gap), 0)) * 1.1);
      let [x, y, row, width] = [0, 0, 0, 0];
      const spots = list.map((c, i) => {
        if (x && x + c.width > limit) (x = 0), (y += row + gap), (row = 0);
        const s = { name: stem(files[i]).replace(/[^\w-]+/g, "-"), x, y, width: c.width, height: c.height };
        (x += c.width + gap), (row = Math.max(row, c.height)), (width = Math.max(width, s.x + c.width));
        return s;
      });
      const out = canvas(width, y + row);
      spots.forEach((s, i) => pen(out).drawImage(list[i], s.x, s.y));
      const css = spots.map((s) => `.sprite-${s.name} { width: ${s.width}px; height: ${s.height}px; background: url(sprites.png) ${-s.x}px ${-s.y}px no-repeat; }`).join("\n").replaceAll("-0px", "0px");
      const file = (name: string, body: string, type: string) => ({ name, blob: new Blob([body], { type }) });
      return { files: [{ name: "sprites.png", blob: await save(out) }, file("sprites.css", css, "text/css"), file("sprites.json", JSON.stringify(spots, null, 2), "application/json")], text: css };
    },
  },
  "image-compare": {
    ...images,
    fields: [slider("tolerance", "Ignore small differences", 10, 0, 100)],
    run: async ({ files, o }) => {
      if (files.length !== 2) fail("Choose exactly two images.");
      const [a, b] = await openAll(files);
      if (a.width !== b.width || a.height !== b.height) fail(`The sizes differ: ${a.width} × ${a.height} and ${b.width} × ${b.height}.`);
      const other = pen(b).getImageData(0, 0, b.width, b.height).data;
      let changed = 0;
      pixels(a, ({ data: d }) => {
        for (let i = 0; i < d.length; i += 4) {
          const different = Math.max(...[0, 1, 2, 3].map((c) => Math.abs(d[i + c] - other[i + c]))) > num(o, "tolerance", 10);
          if (different) changed++, (d[i] = 255), (d[i + 1] = 0), (d[i + 2] = 80), (d[i + 3] = 255);
          else for (let c = 0; c < 3; c++) d[i + c] = 200 + d[i + c] * 0.2;
        }
      });
      return { files: [{ name: "difference.png", blob: await save(a) }], summary: changed ? `${((changed / (a.width * a.height)) * 100).toFixed(2)}% of pixels differ, shown in red` : "No differences above that level" };
    },
  },
  "placeholder-image": {
    input: "none",
    fields: [{ key: "w", label: "Width (px)", type: "number", value: 800, min: 1 }, { key: "h", label: "Height (px)", type: "number", value: 450, min: 1 }, { key: "label", label: "Text (empty for the size)" }, colorField("color", "Background", "#cbd5e1"), colorField("ink", "Text color", "#334155"), pickOne("type", "Format", [["image/png", "PNG"], ["image/jpeg", "JPG"], ["image/webp", "WebP"]])],
    run: async ({ o }) => {
      const c = canvas(num(o, "w", 800), num(o, "h", 450));
      const g = pen(c);
      const label = str(o, "label", `${c.width} × ${c.height}`);
      g.fillStyle = str(o, "color", "#cbd5e1"), g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = str(o, "ink", "#334155"), (g.textAlign = "center"), (g.textBaseline = "middle");
      g.font = `600 ${Math.min(c.height * 0.4, (c.width * 1.4) / Math.max(4, label.length))}px system-ui, sans-serif`;
      g.fillText(label, c.width / 2, c.height / 2);
      const type = str(o, "type", "image/png");
      return { files: [{ name: `placeholder-${c.width}x${c.height}.${type.slice(6).replace("jpeg", "jpg")}`, blob: await save(c, type) }] };
    },
  },
  "remove-background": cutout("flood"),
  "remove-white-background": cutout("global"),
  "signature-extractor": cutout("ink"),
  "green-screen-remover": cutout("chroma"),
  "favicon-generator": { input: "files", accept: "image/*", run: faviconRun },
  "text-favicon": { input: "none", fields: letterFields, run: faviconRun },
  "image-to-ico": { input: "files", accept: "image/*", run: async ({ files, o }) => ({ files: [await ico(o, files)], summary: "Sizes 16, 32, 48, 64, 128 and 256" }) },
  "app-icon-generator": { input: "files", accept: "image/*", run: async ({ files, o }) => ({ files: await icons(o, files, [...[20, 29, 40, 58, 60, 76, 80, 87, 120, 152, 167, 180, 1024].map((n): [string, number] => [`ios-${n}.png`, n]), ...([["mdpi", 48], ["hdpi", 72], ["xhdpi", 96], ["xxhdpi", 144], ["xxxhdpi", 192], ["play-store", 512]] as [string, number][]).map(([k, n]): [string, number] => [`android-${k}-${n}.png`, n])]), summary: "The App Store does not accept transparent icons, so use an image without transparency." }) },
  "image-metadata": metadata,
  "image-dimensions": metadata,
  "exif-viewer": metadata,
  "remove-metadata": strip,
  "exif-remover": strip,
  "image-color-blindness": vision,
  "color-blindness-simulator": vision,
  ...Object.fromEntries([["social-image-maker", "instagram-post"], ["social-image-resizer", "instagram-post"], ["instagram-post-image", "instagram-post"], ["instagram-story-image", "instagram-story"], ["x-post-image", "x-post"], ["x-header-image", "x-header"], ["linkedin-post-image", "linkedin-post"], ["linkedin-banner-image", "linkedin-banner"], ["youtube-thumbnail-image", "youtube-thumbnail"], ["youtube-banner-image", "youtube-banner"], ["og-image-maker", "og-image"], ["profile-picture-maker", "profile"]].map(([id, size]) => [id, social(size)])),
  "browser-mockup": frame("browser"),
  "windows-window-frame": frame("windows"),
  "phone-mockup": frame("phone"),
  "laptop-mockup": frame("laptop"),
  "svg-to-png": {
    input: "files",
    accept: ".svg,image/svg+xml",
    fields: [{ key: "width", label: "Width (px)", type: "number", value: 1024, min: 1, max: 8192 }],
    run: async ({ files, o }) => {
      const c = await open(new Blob([files[0]], { type: "image/svg+xml" }), num(o, "width", 1024));
      return { files: [{ name: stem(files[0]) + ".png", blob: await save(c) }], summary: `${c.width} × ${c.height} px` };
    },
  },
  "svg-optimizer": {
    input: "text",
    sample: SVG,
    run: ({ text }) => {
      const doc = readSvg(text);
      const all = [...doc.querySelectorAll("*")];
      const editor = /^(inkscape|sodipodi|sketch|adobe|i|x|graph|rdf|cc|dc)$/;
      for (const e of all) {
        if (e.nodeName === "metadata" || editor.test(e.prefix ?? "")) { e.remove(); continue; }
        for (const a of [...e.attributes]) if (editor.test(a.prefix ?? "") || (a.prefix === "xmlns" && editor.test(a.localName))) e.removeAttributeNode(a);
        if (!/^(text|tspan|textPath|style|title|desc|script)$/.test(e.nodeName)) for (const n of [...e.childNodes]) if (n.nodeType === Node.TEXT_NODE && !n.nodeValue!.trim()) n.remove();
      }
      const walker = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT);
      const comments: Node[] = [];
      while (walker.nextNode()) comments.push(walker.currentNode);
      comments.forEach((c) => c.parentNode!.removeChild(c));
      const out = new XMLSerializer().serializeToString(doc.documentElement);
      return { text: out, files: [{ name: "optimized.svg", blob: new Blob([out], { type: "image/svg+xml" }) }], summary: `${text.length} to ${out.length} characters` };
    },
  },
  "svg-inspector": {
    input: "text",
    sample: SVG,
    run: ({ text }) => {
      const doc = readSvg(text);
      const root = doc.documentElement;
      const all = [...doc.querySelectorAll("*")];
      const counts = all.reduce((m, e) => m.set(e.nodeName, (m.get(e.nodeName) ?? 0) + 1), new Map<string, number>());
      const risks = [doc.querySelector("script") && "scripts", all.some((e) => [...e.attributes].some((a) => /^on/i.test(a.name))) && "event handlers", all.some((e) => [...e.attributes].some((a) => /href$/i.test(a.name) && /^(https?:|\/\/|javascript:)/i.test(a.value))) && "outside links", doc.querySelector("foreignObject") && "embedded HTML"].filter(Boolean);
      return { rows: [["viewBox", root.getAttribute("viewBox") ?? "None"], ["Width", root.getAttribute("width") ?? "Not set"], ["Height", root.getAttribute("height") ?? "Not set"], ["Elements", all.length], ["Element types", [...counts].map(([k, n]) => `${k} (${n})`).join(", ")], ["Safety", risks.length ? "Contains " + risks.join(", ") : "No scripts or outside links found"]] };
    },
  },
  "font-inspector": {
    input: "files",
    accept: ".ttf,.otf,.woff,.woff2",
    fields: [{ key: "text", label: "Sample text", value: "The quick brown fox jumps over the lazy dog" }],
    run: async ({ files, o }) => {
      const name = "Specimen" + Date.now();
      const face = await new FontFace(name, await files[0].arrayBuffer()).load().catch(() => fail("That is not a font this browser can open."));
      document.fonts.add(face);
      const c = canvas(1200, 640);
      const g = pen(c);
      g.fillStyle = "#fff", g.fillRect(0, 0, 1200, 640), (g.fillStyle = "#111");
      let y = 0;
      for (const [size, line] of [[72, str(o, "text")], [44, str(o, "text")], [36, "ABCDEFGHIJKLMNOPQRSTUVWXYZ"], [36, "abcdefghijklmnopqrstuvwxyz"], [36, "0123456789 !?&@#%()[]{}.,;:"], [22, str(o, "text")]] as [number, string][]) (g.font = `${size}px "${name}"`), g.fillText(fitText(g, line, 1120), 40, (y += size * 1.5));
      document.fonts.delete(face);
      return { files: [{ name: stem(files[0]) + "-specimen.png", blob: await save(c) }], summary: `${files[0].name}, ${(files[0].size / 1024).toFixed(1)} KB` };
    },
  },
  "code-to-image": {
    input: "text",
    sample: 'function greet(name: string) {\n  return `Hello, ${name}`;\n}',
    fields: [colorField("from", "Background start", "#0a84ff"), colorField("to", "Background end", "#bf5af2")],
    run: async ({ text, o }) => {
      const lines = text.replaceAll("\t", "  ").split(/\r?\n/);
      const font = '28px Consolas, Menlo, "Courier New", monospace';
      const m = pen(canvas(1, 1));
      m.font = font;
      const [w, h] = [Math.max(360, ...lines.map((l) => m.measureText(l).width)), lines.length * 42];
      const c = canvas(w + 208, h + 228);
      const g = pen(c);
      const bg = g.createLinearGradient(0, 0, c.width, c.height);
      bg.addColorStop(0, str(o, "from", "#0a84ff")), bg.addColorStop(1, str(o, "to", "#bf5af2"));
      g.fillStyle = bg, g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#111318", g.beginPath(), g.roundRect(56, 56, w + 96, h + 116, 20), g.fill();
      ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((f, i) => ((g.fillStyle = f), g.beginPath(), g.arc(90 + i * 28, 90, 8, 0, 7), g.fill()));
      g.font = font, (g.textBaseline = "top");
      // Color strings, comments, numbers and common keywords.
      const token = /(\/\/.*|#(?![0-9a-f]{3}).*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(async|await|break|case|class|const|def|else|export|extends|false|for|from|func|function|if|import|in|interface|let|new|null|of|return|static|struct|switch|this|throw|true|try|type|var|while|None|True|False|self|SELECT|FROM|WHERE)\b|\b(\d[\d._]*)\b/g;
      lines.forEach((l, i) => {
        let [x, last] = [104, 0];
        const put = (s: string, color: string) => ((g.fillStyle = color), g.fillText(s, x, 124 + i * 42), (x += g.measureText(s).width));
        for (const t of l.matchAll(token)) put(l.slice(last, t.index), "#e5e7eb"), put(t[0], t[1] ? "#7d8590" : t[2] ? "#a5d6a7" : t[3] ? "#ff9ac1" : "#ffcc80"), (last = t.index + t[0].length);
        put(l.slice(last), "#e5e7eb");
      });
      return { files: [{ name: "code.png", blob: await save(c) }], summary: `${c.width} × ${c.height} px` };
    },
  },
};
