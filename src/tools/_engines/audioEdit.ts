export function joinAudio(inputs: AudioBuffer[], gap: number) {
  const sr = inputs[0].sampleRate;
  const silence = Math.round(gap * sr);
  const channels = Math.max(...inputs.map((b) => b.numberOfChannels));
  const length = inputs.reduce((n, b) => n + b.length, 0) + silence * (inputs.length - 1);
  const out = new AudioBuffer({ sampleRate: sr, length, numberOfChannels: channels });
  let offset = 0;
  for (const b of inputs) {
    for (let ch = 0; ch < channels; ch++) out.getChannelData(ch).set(b.getChannelData(ch % b.numberOfChannels), offset);
    offset += b.length + silence;
  }
  return out;
}

export function editAudio(
  input: AudioBuffer,
  options: {
    start: number;
    end: number;
    gain: number;
    fade: number;
    reverse: boolean;
    mono: boolean;
    normalize: boolean;
    speed: number;
    pitch: number;
    keepPitch: boolean;
    trimSilence: boolean;
  },
) {
  const { sampleRate: sr, numberOfChannels } = input;
  const { start, end, gain, fade, reverse, mono, normalize, speed, pitch, keepPitch, trimSilence } = options;
  const channels = Array.from({ length: numberOfChannels }, (_, i) => input.getChannelData(i));
  const first = Math.floor(start * sr),
    last = Math.min(input.length, Math.round(end * sr));
  if (first >= last) throw Error("The end must be after the start.");
  const ranges: [number, number][] = [];
  const step = Math.round(sr * 0.025);
  if (trimSilence) {
    let quiet = 0,
      from = first;
    for (let i = first; i < last; i += step) {
      const silent = channels.every((c) => !c.subarray(i, Math.min(last, i + step)).some((v) => Math.abs(v) > 0.01));
      if (silent) {
        quiet++;
        continue;
      }
      if (quiet >= 10 || i - quiet * step === first) {
        const to = i - quiet * step;
        if (to > from) ranges.push([from, to]);
        from = i;
      }
      quiet = 0;
    }
    const to = quiet ? last - quiet * step : last;
    if (to > from) ranges.push([from, to]);
  } else ranges.push([first, last]);
  const total = ranges.reduce((n, [a, b]) => n + b - a, 0);
  if (!total) throw Error("No audible samples in the selection.");
  const length = Math.max(1, Math.round(total / speed));
  const out = new AudioBuffer({ sampleRate: sr, length, numberOfChannels: mono ? 1 : numberOfChannels });
  let peak = 0;
  for (let ch = 0; ch < out.numberOfChannels; ch++) {
    const x = new Float32Array(total),
      y = out.getChannelData(ch);
    let offset = 0;
    for (const [a, b] of ranges) {
      if (mono) for (const data of channels) for (let j = a; j < b; j++) x[offset + j - a] += data[j] / channels.length;
      else x.set(channels[ch].subarray(a, b), offset);
      offset += b - a;
    }
    if (reverse) x.reverse();
    const rate = (keepPitch ? 1 : speed) * 2 ** (pitch / 12);
    const sample = (p: number) => {
      const j = Math.floor(p),
        frac = p - j;
      return (x[j] ?? 0) * (1 - frac) + (x[j + 1] ?? 0) * frac;
    };
    if (rate === speed) for (let i = 0; i < length; i++) y[i] = sample(i * rate);
    else {
      // Crossfade overlapping grains to change duration and pitch independently.
      const hop = Math.round(sr * 0.025);
      for (let center = 0; center < length + hop; center += hop) {
        for (let d = Math.max(-hop, -center); d < hop && center + d < length; d++) {
          y[center + d] += sample(center * speed + d * rate) * (0.5 + 0.5 * Math.cos((Math.PI * d) / hop));
        }
      }
    }
    for (let i = 0; i < length; i++) {
      if (fade) y[i] *= Math.min(1, i / (fade * sr), (length - 1 - i) / (fade * sr));
      peak = Math.max(peak, Math.abs(y[i]));
    }
  }
  const multiplier = gain * (normalize && peak ? 0.98 / peak : 1);
  for (let ch = 0; ch < out.numberOfChannels; ch++) {
    const data = out.getChannelData(ch);
    for (let i = 0; i < data.length; i++) data[i] *= multiplier;
  }
  return out;
}
