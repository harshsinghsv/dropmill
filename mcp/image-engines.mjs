// Image tools for the MCP server. Pictures are decoded and written by sharp, on this computer.
import path from "node:path";
import sharp from "sharp";
import { zipSync } from "fflate";

const fail = (message) => {
  throw new Error(message);
};
const MIME = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };
const EXT = { jpeg: "jpg", png: "png", webp: "webp", avif: "avif" };
const formatOf = (name) => {
  const f = String(name).toLowerCase().replace(/^image\//, "").replace(/^\./, "").replace(/^jpg$/, "jpeg");
  return MIME[f] ? f : fail(`Cannot write "${name}". Use jpg, png, webp or avif.`);
};
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
function num(o, key, { min = -Infinity, max = Infinity, fallback } = {}) {
  if (o[key] === undefined) return fallback ?? fail(`Set options.${key}.`);
  const v = Number(o[key]);
  if (o[key] === "" || !Number.isFinite(v) || v < min || v > max) fail(`options.${key} must be a number${min > -Infinity ? ` from ${min}` : ""}${max < Infinity ? ` to ${max}` : ""}.`);
  return v;
}
const color = (value, fallback) => {
  const c = value ?? fallback;
  return c === "transparent" ? { r: 0, g: 0, b: 0, alpha: 0 } : /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? c : fail(`"${c}" is not a colour like #ffffff.`);
};

/** Decoded picture, turned the way its camera data says, with its real width and height. */
async function open(file) {
  try {
    const meta = await sharp(file.bytes).metadata();
    const { data, info } = await sharp(file.bytes).rotate().toColourspace("srgb").png({ compressionLevel: 1 }).toBuffer({ resolveWithObject: true });
    return { img: sharp(data), w: info.width, h: info.height, type: MIME[meta.format] ? meta.format : meta.format === "heif" ? "avif" : "png", alpha: meta.hasAlpha };
  } catch {
    return fail(`${file.name} is not a picture this can read. Use JPEG, PNG, WebP, AVIF, GIF, TIFF or SVG.`);
  }
}
function encode(img, format, quality = 85) {
  if (format === "jpeg") return img.flatten({ background: "#ffffff" }).jpeg({ quality, mozjpeg: true });
  if (format === "png") return quality < 100 && quality !== 85 ? img.png({ palette: true, quality, compressionLevel: 9 }) : img.png({ compressionLevel: 9 });
  return format === "webp" ? img.webp({ quality }) : img.avif({ quality });
}
/** The format to write: an explicit option, then the output file's name, then the input's own format. */
function target(o, out, own, forced) {
  const named = out && !/\.zip$/i.test(out) && path.extname(out) ? formatOf(path.extname(out)) : undefined;
  const asked = forced ?? (o.format === undefined ? undefined : formatOf(o.format));
  if (asked && named && asked !== named) fail(`output_file must end in .${EXT[asked]} for this result.`);
  return asked ?? named ?? own;
}
async function finish(pipeline, format, o, note) {
  const { data, info } = await encode(pipeline, format, o.quality === undefined ? undefined : num(o, "quality", { min: 1, max: 100 })).toBuffer({ resolveWithObject: true });
  return { bytes: data, mime: MIME[format], summary: `${note ? `${note}. ` : ""}${info.width}×${info.height} ${EXT[format].toUpperCase()}, ${kb(data.length)}`, ext: EXT[format] };
}
/** One picture in, one out. Several pictures in, one ZIP out. */
const each = (work) => async ({ files, out }, o) => {
  if (!files.length) fail("Provide input_file.");
  if (files.length === 1) return work(files[0], o, out);
  if (out && !/\.zip$/i.test(out)) fail("Several pictures come back as one ZIP. Set output_file to a .zip path.");
  const entries = {};
  const notes = [];
  for (const f of files) {
    const r = await work(f, o, undefined);
    const stem = path.parse(f.name).name;
    let name = `${stem}.${r.ext}`;
    for (let n = 2; Object.hasOwn(entries, name); n++) name = `${stem} (${n}).${r.ext}`;
    entries[name] = new Uint8Array(r.bytes);
    notes.push(`${name}: ${r.summary}`);
  }
  return { bytes: Buffer.from(zipSync(entries)), mime: "application/zip", summary: `${files.length} pictures. ${notes.join("; ")}` };
};
/** A change to the pixels that keeps the file's format. */
const edit = (change) => each(async (file, o, out) => {
  const pic = await open(file);
  const r = await change(pic, o);
  const { img, note, alpha } = r.img ? r : { img: r };
  const format = target(o, out, alpha && pic.type === "jpeg" ? "png" : pic.type);
  if (alpha && format === "jpeg") fail("JPEG cannot hold transparency. Use a .png or .webp output_file.");
  return finish(sharp(await img.png({ compressionLevel: 1 }).toBuffer()), format, o, note);
});

const compress = (defaults = {}) => each(async (file, given, out) => {
  const o = { ...defaults, ...given };
  const pic = await open(file);
  const format = target(o, out, pic.type);
  const side = o.max_side === undefined ? undefined : num(o, "max_side", { min: 1 });
  const base = side ? await pic.img.resize(side, side, { fit: "inside", withoutEnlargement: true }).toBuffer() : await pic.img.toBuffer();
  const make = (q) => encode(sharp(base), format, q).toBuffer();
  let data;
  if (o.target_kb !== undefined) {
    const limit = num(o, "target_kb", { min: 1 }) * 1024;
    let [lo, hi] = [10, 95];
    while (lo <= hi) {
      const q = (lo + hi) >> 1;
      const tried = await make(q);
      if (tried.length <= limit) [data, lo] = [tried, q + 1];
      else hi = q - 1;
    }
    if (!data) fail(`${file.name} cannot reach ${o.target_kb} KB at this size. Set options.max_side to make it smaller too.`);
  } else data = await make(num(o, "quality", { min: 1, max: 100, fallback: 75 }));
  const before = file.bytes.length;
  // Never hand back a bigger file when nothing else was asked for.
  if (data.length >= before && format === pic.type && !side) return { bytes: Buffer.from(file.bytes), mime: MIME[format], ext: EXT[format], summary: `Already small (${kb(before)}), so it was left unchanged` };
  const change = Math.round((1 - data.length / before) * 100);
  return { bytes: data, mime: MIME[format], ext: EXT[format], summary: `${kb(before)} to ${kb(data.length)} (${Math.abs(change)}% ${change >= 0 ? "smaller" : "larger"})` };
});
const convert = (forced) => each(async (file, o, out) => {
  const pic = await open(file);
  const format = target(o, out, undefined, forced) ?? fail("Set options.format to jpg, png, webp or avif.");
  return finish(pic.img, format, o);
});
const resize = edit(({ img, w, h }, o) => {
  if (o.percent !== undefined) return img.resize(Math.max(1, Math.round((w * num(o, "percent", { min: 1, max: 1000 })) / 100)));
  if (o.width === undefined && o.height === undefined) fail("Set options.width, options.height or options.percent.");
  const [tw, th] = ["width", "height"].map((k) => (o[k] === undefined ? undefined : Math.round(num(o, k, { min: 1, max: 16000 }))));
  const fit = o.fit ?? "inside";
  if (!["inside", "cover", "contain", "fill"].includes(fit)) fail("options.fit must be inside, cover, contain or fill.");
  return img.resize(tw, th, { fit, background: color(o.background, "#ffffff") });
});
const ratioCrop = (w, h, r) => {
  const [cw, ch] = w / h > r ? [Math.round(h * r), h] : [w, Math.round(w / r)];
  return { left: Math.floor((w - cw) / 2), top: Math.floor((h - ch) / 2), width: cw, height: ch };
};
function parseRatio(value) {
  const [a, b] = String(value).split(/[:/x]/).map(Number);
  return a > 0 && b > 0 ? a / b : fail('options.ratio must look like "16:9".');
}
const crop = edit(({ img, w, h }, o) => {
  if (o.ratio !== undefined) return img.extract(ratioCrop(w, h, parseRatio(o.ratio)));
  const box = { left: num(o, "x", { min: 0, fallback: 0 }), top: num(o, "y", { min: 0, fallback: 0 }), width: num(o, "width", { min: 1 }), height: num(o, "height", { min: 1 }) };
  if (box.left + box.width > w || box.top + box.height > h) fail(`That area goes past the edge of this ${w}×${h} picture.`);
  return img.extract(Object.fromEntries(Object.entries(box).map(([k, v]) => [k, Math.round(v)])));
});
const rotate = edit(({ img, alpha }, o) => {
  const angle = num(o, "angle");
  const clear = angle % 90 !== 0 && o.background === undefined;
  return { img: img.ensureAlpha().rotate(angle, { background: color(o.background, "transparent") }), alpha: clear || alpha };
});
const svgMask = (w, h, r) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}"/></svg>`);
const roundTo = async (img, w, h, r) => sharp(await img.ensureAlpha().composite([{ input: svgMask(w, h, r), blend: "dest-in" }]).png().toBuffer());
const stitch = (vertical) => async ({ files, out }, o) => {
  if (files.length < 2) fail("Provide at least 2 paths in input_files.");
  const gap = Math.round(num(o, "gap", { min: 0, max: 1000, fallback: 0 }));
  const pics = await Promise.all(files.map(open));
  const side = Math.min(...pics.map((p) => (vertical ? p.w : p.h)));
  const parts = await Promise.all(pics.map((p) => p.img.resize(vertical ? { width: side } : { height: side }).toBuffer({ resolveWithObject: true })));
  let at = 0;
  const layers = parts.map(({ data, info }) => {
    const layer = { input: data, left: vertical ? 0 : at, top: vertical ? at : 0 };
    at += (vertical ? info.height : info.width) + gap;
    return layer;
  });
  const long = at - gap;
  const sheet = sharp({ create: { width: vertical ? side : long, height: vertical ? long : side, channels: 4, background: color(o.background, "#ffffff") } }).composite(layers);
  return finish(sharp(await sheet.png().toBuffer()), target(o, out, "png"), o, `Joined ${files.length} pictures`);
};

// The same standards as the web app, at 300 dots per inch.
const PASSPORT = { us: [600, 600, "2×2 in"], schengen: [413, 531, "35×45 mm"], india: [413, 531, "35×45 mm"], uk: [413, 531, "35×45 mm"], canada: [591, 827, "50×70 mm"] };
async function passport({ files, out }, o) {
  if (files.length !== 1) fail("Provide one portrait in input_file.");
  const standard = String(o.standard ?? fail(`Set options.standard: ${Object.keys(PASSPORT).join(", ")}.`)).toLowerCase();
  if (!Object.hasOwn(PASSPORT, standard)) fail(`options.standard must be one of ${Object.keys(PASSPORT).join(", ")}.`);
  const [pw, ph, label] = PASSPORT[standard];
  const pic = await open(files[0]);
  const full = ratioCrop(pic.w, pic.h, pw / ph);
  const zoom = num(o, "zoom", { min: 1, max: 5, fallback: 1 });
  const [width, height] = [Math.round(full.width / zoom), Math.round(full.height / zoom)];
  const place = (key, room) => Math.round((room * num(o, key, { min: 0, max: 100, fallback: 50 })) / 100);
  const area = { left: place("center_x", pic.w - width), top: place("center_y", pic.h - height), width, height };
  const photo = await pic.img.extract(area).resize(pw, ph).flatten({ background: "#ffffff" }).png().toBuffer();
  const format = target(o, out, "jpeg");
  const soft = width < pw ? ". The portrait is smaller than the print size, so it may look soft" : "";
  let result = sharp(photo);
  let note = `${standard.toUpperCase()} ${label} at 300 DPI`;
  if (o.sheet) {
    // As many as the paper holds, with cutting space between them when there is room.
    const [cols, rows] = [Math.floor(1800 / pw), Math.floor(1200 / ph)];
    const [gx, gy] = [Math.min(30, Math.floor((1800 - cols * pw) / (cols + 1))), Math.min(30, Math.floor((1200 - rows * ph) / (rows + 1)))];
    const [x0, y0] = [Math.floor((1800 - cols * pw - (cols - 1) * gx) / 2), Math.floor((1200 - rows * ph - (rows - 1) * gy) / 2)];
    const layers = Array.from({ length: cols * rows }, (_, i) => ({ input: photo, left: x0 + (i % cols) * (pw + gx), top: y0 + Math.floor(i / cols) * (ph + gy) }));
    result = sharp(await sharp({ create: { width: 1800, height: 1200, channels: 3, background: "#ffffff" } }).composite(layers).png().toBuffer());
    note = `${cols * rows} copies, ${note}, on a 4×6 in sheet`;
  }
  return finish(result.withMetadata({ density: 300 }), format, { quality: 95, ...o }, `${note}. The background was not changed; check the face position and your authority's rules${soft}`);
}

const SOCIAL = {
  "instagram-post": [1080, 1080], "instagram-story": [1080, 1920], "x-post": [1600, 900], "x-header": [1500, 500], "linkedin-post": [1200, 627],
  "linkedin-banner": [1584, 396], "youtube-thumbnail": [1280, 720], "youtube-banner": [2560, 1440], "og-image": [1200, 630],
};
const social = (preset) => edit(({ img }, o) => {
  const size = preset ?? o.size ?? fail(`Set options.size: ${Object.keys(SOCIAL).join(", ")}.`);
  if (!Object.hasOwn(SOCIAL, size)) fail(`options.size must be one of ${Object.keys(SOCIAL).join(", ")}.`);
  const fit = o.fit ?? "cover";
  if (!["cover", "contain"].includes(fit)) fail("options.fit must be cover or contain.");
  return img.resize(...SOCIAL[size], { fit, background: color(o.background, "#ffffff") });
});

/** tool id -> ({ files: [{ name, bytes }], out }, options) => { bytes, mime, summary } or { text } */
export const IMAGE_TOOLS = {
  "image-compress": compress(),
  "batch-compress": compress(),
  "image-optimizer": compress({ quality: 80, max_side: 2560, format: "webp" }),
  "image-resize": resize,
  "batch-resize": resize,
  "image-convert": convert(),
  "batch-convert": convert(),
  ...Object.fromEntries(["jpg-to-png", "webp-to-png", "avif-to-png", "gif-to-png", "png-to-jpg", "webp-to-jpg", "avif-to-jpg", "jpg-to-webp", "png-to-webp"].map((id) => [id, convert(formatOf(id.split("-to-")[1]))])),
  "image-crop": crop,
  "batch-crop": crop,
  "image-rotate": rotate,
  "batch-rotate": rotate,
  "image-flip": edit(({ img }, o) => {
    const way = String(o.direction ?? "horizontal");
    return /^h/.test(way) ? img.flop() : /^v/.test(way) ? img.flip() : fail("options.direction must be horizontal or vertical.");
  }),
  "image-dimensions": async ({ files }) => {
    if (!files.length) fail("Provide input_file.");
    const list = [];
    for (const f of files) {
      const { w, h, type } = await open(f);
      list.push({ file: f.name, width: w, height: h, ratio: +(w / h).toFixed(4), megapixels: +((w * h) / 1e6).toFixed(2), format: type, bytes: f.bytes.length });
    }
    return { text: JSON.stringify(list, null, 2) };
  },
  "grayscale-image": edit(({ img }) => img.grayscale()),
  "sepia-filter": edit(({ img }) => img.removeAlpha().recomb([[0.393, 0.769, 0.189], [0.349, 0.686, 0.168], [0.272, 0.534, 0.131]])),
  "invert-image": edit(({ img }) => img.negate({ alpha: false })),
  "threshold-image": edit(({ img }, o) => img.threshold(Math.round(num(o, "threshold", { min: 0, max: 255, fallback: 128 })))),
  "blur-image": edit(({ img }, o) => img.blur(num(o, "radius", { min: 0.3, max: 500, fallback: 8 }))),
  "sharpen-image": edit(({ img }, o) => img.sharpen({ sigma: num(o, "radius", { min: 0.3, max: 10, fallback: 1.2 }) })),
  "hue-shift": edit(({ img }, o) => img.modulate({ hue: Math.round(num(o, "degrees")) })),
  "image-border": edit(({ img }, o) => {
    const n = Math.round(num(o, "size", { min: 1, max: 4000, fallback: 40 }));
    return img.extend({ top: n, bottom: n, left: n, right: n, background: color(o.color, "#ffffff") });
  }),
  "rounded-corners": edit(async ({ img, w, h }, o) => ({ img: await roundTo(img, w, h, num(o, "radius", { min: 1, fallback: Math.round(Math.min(w, h) * 0.08) })), alpha: true })),
  "circle-crop": edit(async ({ img, w, h }) => {
    const box = ratioCrop(w, h, 1);
    return { img: await roundTo(sharp(await img.extract(box).toBuffer()), box.width, box.height, box.width / 2), alpha: true };
  }),
  "screenshot-stitch-vertical": stitch(true),
  "screenshot-stitch-horizontal": stitch(false),
  "passport-photo": passport,
  "social-image-resizer": social(),
  "instagram-post-image": social("instagram-post"),
  "instagram-story-image": social("instagram-story"),
  "x-post-image": social("x-post"),
  "x-header-image": social("x-header"),
  "linkedin-post-image": social("linkedin-post"),
  "linkedin-banner-image": social("linkedin-banner"),
  "youtube-thumbnail-image": social("youtube-thumbnail"),
  "youtube-banner-image": social("youtube-banner"),
  "og-image-maker": social("og-image"),
};
