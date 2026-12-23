// Effects on RGBA pixels. Each changes `d` in place; alpha is kept unless the effect is about transparency.
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
export type RGB = [number, number, number];
export const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

const each = (p: Pixels, fn: (r: number, g: number, b: number, x: number, y: number) => RGB) => {
  const { data: d, width } = p;
  for (let i = 0; i < d.length; i += 4) [d[i], d[i + 1], d[i + 2]] = fn(d[i], d[i + 1], d[i + 2], (i / 4) % width, Math.floor(i / 4 / width));
};
const gray = (v: number): RGB => [v, v, v];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** 3x3 filter; edge pixels repeat. */
function convolve(p: Pixels, k: number[], offset = 0) {
  const { data: d, width: w, height: h } = p;
  const s = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let c = 0; c < 3; c++) {
        let sum = offset;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) sum += k[(j + 1) * 3 + i + 1] * s[(Math.min(h - 1, Math.max(0, y + j)) * w + Math.min(w - 1, Math.max(0, x + i))) * 4 + c];
        d[(y * w + x) * 4 + c] = sum;
      }
}
/** Box blur run three times, which is close to a Gaussian blur. */
/** ImageData keeps its size on the prototype, so spreading one would lose it. */
const copyOf = (p: Pixels): Pixels => ({ data: new Uint8ClampedArray(p.data), width: p.width, height: p.height });
export function blur(p: Pixels, radius: number) {
  const { data: d, width: w, height: h } = p;
  const r = Math.max(1, Math.round(radius));
  const pass = (count: number, length: number, step: number, stride: number) => {
    const line = new Float32Array(length * 4);
    for (let n = 0; n < count; n++) {
      const start = n * stride;
      for (let i = 0; i < length; i++) {
        const a = d[start + i * step + 3];
        for (let c = 0; c < 3; c++) line[i * 4 + c] = d[start + i * step + c] * a;
        line[i * 4 + 3] = a;
      }
      const sum = [0, 0, 0, 0];
      const at = (i: number) => Math.min(length - 1, Math.max(0, i)) * 4;
      for (let i = -r; i <= r; i++) for (let c = 0; c < 4; c++) sum[c] += line[at(i) + c];
      for (let i = 0; i < length; i++) {
        for (let c = 0; c < 3; c++) d[start + i * step + c] = sum[3] ? sum[c] / sum[3] : 0;
        d[start + i * step + 3] = sum[3] / (2 * r + 1);
        for (let c = 0; c < 4; c++) sum[c] += line[at(i + r + 1) + c] - line[at(i - r) + c];
      }
    }
  };
  for (let i = 0; i < 3; i++) pass(h, w, 4, w * 4), pass(w, h, w * 4, 4);
}
export function pixelate(p: Pixels, size: number, area = { x: 0, y: 0, w: p.width, h: p.height }) {
  const { data: d, width: w } = p;
  const n = Math.max(2, Math.round(size));
  for (let by = area.y; by < area.y + area.h; by += n)
    for (let bx = area.x; bx < area.x + area.w; bx += n) {
      const sum = [0, 0, 0, 0];
      const cells: number[] = [];
      for (let y = by; y < Math.min(by + n, area.y + area.h); y++) for (let x = bx; x < Math.min(bx + n, area.x + area.w); x++) cells.push((y * w + x) * 4);
      for (const i of cells) for (let c = 0; c < 4; c++) sum[c] += c < 3 ? d[i + c] * d[i + 3] : d[i + 3];
      for (const i of cells) for (let c = 0; c < 4; c++) d[i + c] = c < 3 ? (sum[3] ? sum[c] / sum[3] : 0) : sum[3] / cells.length;
    }
}
function rotateHue(degrees: number) {
  const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  return [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283, 0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072];
}
const matrix = (p: Pixels, m: number[]) => each(p, (r, g, b) => [m[0] * r + m[1] * g + m[2] * b, m[3] * r + m[4] * g + m[5] * b, m[6] * r + m[7] * g + m[8] * b]);

export interface EffectOptions { amount: number; dark: string; light: string }
/** `amount` runs from 0 to 100. */
export const EFFECTS: Record<string, (p: Pixels, o: EffectOptions) => void> = {
  grayscale: (p, { amount: a }) => each(p, (r, g, b) => { const v = luma(r, g, b); return [mix(r, v, a / 100), mix(g, v, a / 100), mix(b, v, a / 100)]; }),
  sepia: (p, { amount: a }) => each(p, (r, g, b) => [mix(r, 0.393 * r + 0.769 * g + 0.189 * b, a / 100), mix(g, 0.349 * r + 0.686 * g + 0.168 * b, a / 100), mix(b, 0.272 * r + 0.534 * g + 0.131 * b, a / 100)]),
  invert: (p, { amount: a }) => each(p, (r, g, b) => [mix(r, 255 - r, a / 100), mix(g, 255 - g, a / 100), mix(b, 255 - b, a / 100)]),
  duotone: (p, { dark, light }) => { const [a, b] = [rgb(dark), rgb(light)]; each(p, (r, g, bl) => { const t = luma(r, g, bl) / 255; return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }); },
  posterize: (p, { amount: a }) => { const n = Math.round(8 - (a / 100) * 6) - 1; each(p, (...c) => [0, 1, 2].map((i) => (Math.round((c[i] / 255) * n) / n) * 255) as RGB); },
  threshold: (p, { amount: a }) => each(p, (r, g, b) => gray(luma(r, g, b) >= a * 2.55 ? 255 : 0)),
  emboss: (p, { amount: a }) => { const k = a / 50; EFFECTS.grayscale(p, { amount: 100, dark: "", light: "" }); convolve(p, [-2 * k, -k, 0, -k, 0, k, 0, k, 2 * k], 128); },
  edges: (p, { amount: a }) => {
    each(p, (r, g, b) => gray(luma(r, g, b)));
    const { data: d, width: w, height: h } = p;
    const s = new Uint8ClampedArray(d);
    const at = (x: number, y: number) => s[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4];
    each(p, (_r, _g, _b, x, y) => {
      const gx = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
      const gy = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
      return gray((Math.hypot(gx, gy) * a) / 50);
    });
  },
  sketch: (p, { amount: a }) => {
    each(p, (r, g, b) => gray(luma(r, g, b)));
    const soft = copyOf(p);
    each(soft, (v) => gray(255 - v));
    blur(soft, 1 + (a / 100) * Math.max(p.width, p.height) * 0.015);
    for (let i = 0; i < p.data.length; i += 4) p.data[i] = p.data[i + 1] = p.data[i + 2] = soft.data[i] >= 255 ? 255 : (p.data[i] * 255) / (255 - soft.data[i]);
  },
  halftone: (p, { amount: a }) => {
    const n = Math.max(4, Math.round((Math.max(p.width, p.height) / 100) * (0.4 + a / 50)));
    const cell = copyOf(p);
    pixelate(cell, n);
    each(p, (_r, _g, _b, x, y) => {
      const i = (y * p.width + x) * 4;
      const ink = 1 - luma(cell.data[i], cell.data[i + 1], cell.data[i + 2]) / 255;
      return gray(Math.hypot((x % n) - n / 2 + 0.5, (y % n) - n / 2 + 0.5) < n * 0.71 * Math.sqrt(ink) ? 0 : 255);
    });
  },
  pixelate: (p, { amount: a }) => pixelate(p, (Math.max(p.width, p.height) / 100) * (0.4 + a / 20)),
  colorize: (p, { amount: a, light }) => { const c = rgb(light); each(p, (r, g, b) => { const v = luma(r, g, b) / 255; const tint = (i: number) => (v < 0.5 ? 2 * v * c[i] : 255 - 2 * (1 - v) * (255 - c[i])); return [mix(r, tint(0), a / 100), mix(g, tint(1), a / 100), mix(b, tint(2), a / 100)]; }); },
  vignette: (p, { amount: a }) => each(p, (r, g, b, x, y) => { const t = Math.hypot(x / p.width - 0.5, y / p.height - 0.5) / Math.SQRT1_2; const k = 1 - (a / 100) * Math.max(0, (t - 0.35) / 0.65) ** 1.5; return [r * k, g * k, b * k]; }),
  grain: (p, { amount: a }) => each(p, (r, g, b) => { const n = (Math.random() - 0.5) * a * 1.5; return [r + n, g + n, b + n]; }),
  blur: (p, { amount: a }) => blur(p, (a / 100) * Math.max(p.width, p.height) * 0.03),
  sharpen: (p, { amount: a }) => { const k = a / 50; convolve(p, [0, -k, 0, -k, 1 + 4 * k, -k, 0, -k, 0]); },
  gamma: (p, { amount: a }) => { const g = 2 ** ((50 - a) / 25); each(p, (...c) => [0, 1, 2].map((i) => 255 * (c[i] / 255) ** g) as RGB); },
  "hue-saturation": (p, { amount: a }) => matrix(p, rotateHue(a * 3.6)),
  solarize: (p, { amount: a }) => each(p, (...c) => [0, 1, 2].map((i) => (c[i] > 255 - a * 2.55 ? 255 - c[i] : c[i])) as RGB),
};

const linear = (v: number) => (v <= 10.31475 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const encoded = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055);
/** Machado, Oliveira and Fernandes (2009), full severity, applied in linear light. */
export const VISION: Record<string, number[]> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  achromatopsia: [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722],
};
export const simulateVision = (p: Pixels, kind: string) =>
  each(p, (...c) => {
    const [r, g, b] = [linear(c[0]), linear(c[1]), linear(c[2])];
    return [0, 3, 6].map((i) => encoded(VISION[kind][i] * r + VISION[kind][i + 1] * g + VISION[kind][i + 2] * b)) as RGB;
  });

/** Make a color transparent: everywhere, or only where it touches the edges of the picture. */
export function removeColor(p: Pixels, target: RGB, tolerance: number, edgesOnly: boolean) {
  const { data: d, width: w, height: h } = p;
  const far = (i: number) => Math.hypot(d[i] - target[0], d[i + 1] - target[1], d[i + 2] - target[2]);
  // A soft band past the tolerance keeps outlines smooth.
  const alpha = (i: number) => Math.min(1, Math.max(0, (far(i) - tolerance) / (tolerance * 0.3 + 1)));
  if (!edgesOnly) {
    for (let i = 0; i < d.length; i += 4) d[i + 3] *= alpha(i);
    return;
  }
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  const visit = (x: number, y: number) => {
    const n = y * w + x;
    if (x < 0 || y < 0 || x >= w || y >= h || seen[n]) return;
    seen[n] = 1;
    const a = alpha(n * 4);
    if (a < 1) d[n * 4 + 3] *= a;
    if (a === 0) stack.push(n);
  };
  for (let x = 0; x < w; x++) visit(x, 0), visit(x, h - 1);
  for (let y = 0; y < h; y++) visit(0, y), visit(w - 1, y);
  while (stack.length) {
    const n = stack.pop()!;
    const [x, y] = [n % w, Math.floor(n / w)];
    visit(x + 1, y), visit(x - 1, y), visit(x, y + 1), visit(x, y - 1);
  }
}
export function chromaKey(p: Pixels, screen: "green" | "blue", strength: number) {
  const { data: d } = p;
  const [k, other] = screen === "green" ? [1, 2] : [2, 1];
  const limit = 90 - strength * 0.8;
  for (let i = 0; i < d.length; i += 4) {
    const spill = d[i + k] - Math.max(d[i], d[i + other]);
    if (spill <= 0) continue;
    d[i + 3] *= 1 - Math.min(1, Math.max(0, (spill - limit * 0.4) / (limit * 0.6)));
    d[i + k] -= spill;
  }
}
/** Dark ink on light paper becomes solid ink on nothing. */
export function extractInk(p: Pixels, strength: number, ink: RGB) {
  const { data: d } = p;
  const cut = 90 + strength * 1.4;
  for (let i = 0; i < d.length; i += 4) {
    const v = luma(d[i], d[i + 1], d[i + 2]);
    d[i + 3] *= Math.min(1, Math.max(0, (cut - v) / 50));
    [d[i], d[i + 1], d[i + 2]] = ink;
  }
}
