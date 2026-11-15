import { useEffect, useRef, useState } from "react";
import FFT from "fft.js";
import { FileDropZone, SectionCard, DownloadButton, downloadBlob } from "./ui";

export function Spectrogram({ audio }: { audio: AudioBuffer }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [peak, setPeak] = useState(0);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!,
      data = audio.getChannelData(0);
    const n = 2048,
      fft = new FFT(n),
      out = fft.createComplexArray(),
      windowed = new Float32Array(n);
    let max = 0,
      hz = 0;
    for (let x = 0; x < c.width; x++) {
      const start = Math.floor((x * Math.max(0, data.length - n)) / (c.width - 1));
      for (let i = 0; i < n; i++) windowed[i] = (data[start + i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
      fft.realTransform(out, windowed);
      for (let bin = 1; bin <= c.height; bin++) {
        const power = Math.hypot(out[2 * bin], out[2 * bin + 1]);
        if (power > max) {
          max = power;
          hz = (audio.sampleRate * bin) / n;
        }
        const intensity = Math.min(1, Math.max(0, 1 + Math.log10(power / 512) / 4));
        ctx.fillStyle = "hsl(" + (235 - 190 * intensity) + " 85% " + (8 + intensity * 65) + "%)";
        ctx.fillRect(x, c.height - bin, 1, 1);
      }
    }
    setPeak(Math.round(hz));
  }, [audio]);
  return (
    <SectionCard
      title={"Peak frequency · " + peak + " Hz"}
      right={
        <DownloadButton label="PNG" onClick={() => ref.current?.toBlob((b) => b && downloadBlob(b, "spectrum.png"))} />
      }
    >
      <canvas ref={ref} width={720} height={512} className="w-full h-64" />
      <p className="text-xs mt-2">
        First channel · 0–{audio.sampleRate / 4} Hz bottom to top · {audio.duration.toFixed(2)} seconds
      </p>
    </SectionCard>
  );
}

export function GifFrames({ initial }: { initial?: File }) {
  const [file, setFile] = useState(initial);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [error, setError] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!file) return;
    let decoder: ImageDecoder | undefined,
      closed = false;
    setError("");
    (async () => {
      if (!("ImageDecoder" in window))
        throw Error("Frame extraction requires WebCodecs ImageDecoder. Try a recent Chromium browser.");
      const data = await file.arrayBuffer();
      if (closed) return;
      decoder = new ImageDecoder({ data, type: "image/gif" });
      await decoder.tracks.ready;
      if (closed) return;
      setCount(decoder.tracks.selectedTrack?.frameCount || 1);
      const { image } = await decoder.decode({ frameIndex: index });
      if (!closed) {
        const c = ref.current!;
        c.width = image.displayWidth;
        c.height = image.displayHeight;
        c.getContext("2d")!.drawImage(image, 0, 0);
      }
      image.close();
    })().catch((e) => {
      if (!closed) setError(String(e));
    });
    return () => {
      closed = true;
      decoder?.close();
    };
  }, [file, index]);
  return (
    <div className="space-y-4">
      <FileDropZone
        accept="image/gif"
        label={file?.name || "Choose an animated GIF"}
        onFiles={(f) => {
          setFile(f[0]);
          setIndex(0);
          setCount(0);
        }}
      />
      {error && <p role="alert">{error}</p>}
      <div hidden={!count || !!error}>
        <SectionCard
          title={"Frame " + (index + 1) + " of " + count}
          right={
            <DownloadButton
              label="Save frame"
              onClick={() => ref.current?.toBlob((b) => b && downloadBlob(b, "frame-" + (index + 1) + ".png"))}
            />
          }
        >
          <input
            className="w-full"
            aria-label="Frame"
            type="range"
            min={0}
            max={count - 1}
            value={index}
            onChange={(e) => setIndex(+e.target.value)}
          />
          <canvas ref={ref} className="checkerboard max-w-full mx-auto" />
        </SectionCard>
      </div>
    </div>
  );
}
