import { fail, num, str, type Field, type Form, type Options } from "./types.ts";

const RATE = 44100;
export function wav(channels: Float32Array[]) {
  const [n, c] = [channels[0].length, channels.length];
  const v = new DataView(new ArrayBuffer(44 + n * c * 2));
  const word = (at: number, s: string) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)));
  word(0, "RIFF"), v.setUint32(4, 36 + n * c * 2, true), word(8, "WAVEfmt ");
  v.setUint32(16, 16, true), v.setUint16(20, 1, true), v.setUint16(22, c, true), v.setUint32(24, RATE, true);
  v.setUint32(28, RATE * c * 2, true), v.setUint16(32, c * 2, true), v.setUint16(34, 16, true);
  word(36, "data"), v.setUint32(40, n * c * 2, true);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) v.setInt16(44 + (i * c + k) * 2, Math.max(-1, Math.min(1, channels[k][i])) * 32767, true);
  return new Blob([v.buffer], { type: "audio/wav" });
}
const SHAPES: Record<string, (p: number) => number> = { sine: (p) => Math.sin(2 * Math.PI * p), square: (p) => (p % 1 < 0.5 ? 0.6 : -0.6), saw: (p) => 0.6 * (2 * (p % 1) - 1), triangle: (p) => 1 - 4 * Math.abs((p % 1) - 0.5) };
const seconds: Field = { key: "seconds", label: "Length (seconds)", type: "number", value: 10, min: 0.1, max: 600 };
const volume: Field = { key: "volume", label: "Volume (%)", type: "range", value: 40, min: 0, max: 100 };
const between = (o: Options, key: string, fallback: number, min: number, max: number, label: string) => {
  const n = num(o, key, fallback);
  return n >= min && n <= max ? n : fail(`${label} must be from ${min} to ${max}.`);
};
const sound = (name: string, fields: Field[], make: (o: Options, n: number) => Float32Array[], fixed = false): Form => ({
  input: "none",
  fields: [...fields, ...(fixed ? [] : [seconds]), volume],
  run: ({ o }) => {
    const channels = make(o, Math.round(RATE * between(o, "seconds", 10, 0.1, 600, "Length")));
    const [level, fade] = [num(o, "volume", 40) / 100, RATE / 100];
    for (const c of channels) for (let i = 0; i < c.length; i++) c[i] *= level * Math.min(1, i / fade, (c.length - 1 - i) / fade);
    return { files: [{ name: name + ".wav", blob: wav(channels) }] };
  },
});
const tone = (n: number, hz: number, shape = SHAPES.sine) => Float32Array.from({ length: n }, (_, i) => shape((i * hz) / RATE));
const hz = (key: string, label: string, value: number): Field => ({ key, label, type: "number", value, min: 1, max: 20000 });
const KEYS = "123A456B789C*0#D";

export const SOUND_FORMS: Record<string, Form> = {
  "tone-generator": sound("tone", [{ key: "shape", label: "Wave", type: "select", choices: Object.keys(SHAPES) }, hz("hz", "Frequency (Hz)", 440)], (o, n) => [tone(n, between(o, "hz", 440, 1, 20000, "Frequency"), SHAPES[str(o, "shape", "sine")])]),
  "noise-generator": sound("noise", [{ key: "color", label: "Noise", type: "select", choices: [["white", "White"], ["pink", "Pink (softer)"], ["brown", "Brown (deepest)"]] }], (o, n) => {
    const kind = str(o, "color", "white");
    const b = new Float64Array(7);
    let last = 0;
    return [Float32Array.from({ length: n }, () => {
      const w = Math.random() * 2 - 1;
      if (kind === "white") return w;
      if (kind === "brown") return (last = (last + 0.02 * w) / 1.02) * 3.5;
      // Paul Kellet's pink noise filter
      [0.99886, 0.99332, 0.969, 0.8665, 0.55].forEach((k, i) => (b[i] = k * b[i] + w * [0.0555179, 0.0750759, 0.153852, 0.3104856, 0.5329522][i]));
      b[5] = -0.7616 * b[5] - w * 0.016898;
      const out = b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + w * 0.5362;
      b[6] = w * 0.115926;
      return out * 0.11;
    })];
  }),
  "frequency-sweep": sound("sweep", [hz("from", "From (Hz)", 20), hz("to", "To (Hz)", 20000)], (o, n) => {
    const [a, b] = [between(o, "from", 20, 1, 20000, "Frequency"), between(o, "to", 20000, 1, 20000, "Frequency")];
    let phase = 0;
    return [Float32Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * (phase += (a * (b / a) ** (i / n)) / RATE)))];
  }),
  "binaural-beats": sound("binaural", [hz("hz", "Left ear (Hz)", 200), { key: "beat", label: "Difference (Hz)", type: "number", value: 8, min: 0.5, max: 40 }], (o, n) => [tone(n, between(o, "hz", 200, 20, 1500, "Frequency")), tone(n, num(o, "hz", 200) + between(o, "beat", 8, 0.5, 40, "Difference"))]),
  "dtmf-generator": sound("dtmf", [{ key: "digits", label: "Number (0-9, *, #, A-D)", value: "555-0123" }], (o) => {
    const keys = str(o, "digits").toUpperCase().replace(/[\s().+-]/g, "");
    if (!keys || keys.length > 100 || [...keys].some((k) => !KEYS.includes(k))) fail("Use up to 100 of the keys 0-9, *, # and A-D.");
    const [on, step] = [RATE * 0.12, RATE * 0.2];
    return [Float32Array.from({ length: keys.length * step }, (_, i) => {
      const k = KEYS.indexOf(keys[Math.floor(i / step)]);
      const t = i % step;
      return t > on ? 0 : 0.5 * Math.min(1, t / 100, (on - t) / 100) * (Math.sin((2 * Math.PI * t * [697, 770, 852, 941][k >> 2]) / RATE) + Math.sin((2 * Math.PI * t * [1209, 1336, 1477, 1633][k % 4]) / RATE));
    })];
  }, true),
  metronome: sound("metronome", [{ key: "bpm", label: "Beats per minute", type: "number", value: 120, min: 30, max: 260 }, { key: "beats", label: "Beats in a bar", type: "number", value: 4, min: 1, max: 16 }, { key: "bars", label: "Bars", type: "number", value: 32, min: 1, max: 200 }], (o) => {
    const [bpm, beats, bars] = [between(o, "bpm", 120, 30, 260, "Speed"), Math.round(between(o, "beats", 4, 1, 16, "Beats")), Math.round(between(o, "bars", 32, 1, 200, "Bars"))];
    const out = new Float32Array(Math.round((beats * bars * 60 * RATE) / bpm));
    for (let k = 0; k < beats * bars; k++) {
      const start = Math.round((k * 60 * RATE) / bpm);
      for (let i = 0; i < RATE * 0.05 && start + i < out.length; i++) out[start + i] = Math.min(1, i / 20) * Math.exp(-i / 350) * Math.sin((2 * Math.PI * i * (k % beats ? 1000 : 1600)) / RATE);
    }
    return [out];
  }, true),
};
