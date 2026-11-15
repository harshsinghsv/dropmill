import { useState, useEffect, useRef } from "react";
import { encodeAnimatedGif } from "@/engines/gif-encoder";
import { BTN_PRIMARY, BTN_SECONDARY, downloadBlob, SectionCard } from "./ui";

export function VideoStudio({ src, id, editor }: { src: string; id: string; editor: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const controller = useRef(new AbortController());
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0),
    [end, setEnd] = useState(0);
  const [ratio, setRatio] = useState(id === "video-crop" ? 1 : 0);
  const [width, setWidth] = useState(640);
  const [rate, setRate] = useState(1);
  const [mute, setMute] = useState(id === "mute-video");
  const [rotate, setRotate] = useState(id === "video-rotate" ? 90 : 0);
  const [format, setFormat] = useState("");
  const [bitrate, setBitrate] = useState(id === "video-compress" ? 1 : 4);
  const [frames, setFrames] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const gif = id === "video-to-gif";
  useEffect(() => () => controller.current.abort(), []);
  function canvasFor(v: HTMLVideoElement, w: number) {
    const aspect = ratio || v.videoWidth / v.videoHeight;
    const h = Math.max(2, Math.round(w / aspect / 2) * 2);
    const c = document.createElement("canvas");
    c.width = rotate % 180 ? h : w;
    c.height = rotate % 180 ? w : h;
    const ctx = c.getContext("2d")!;
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    const scale = Math.max(w / v.videoWidth, h / v.videoHeight);
    const vw = v.videoWidth * scale,
      vh = v.videoHeight * scale;
    return { c, ctx, draw: () => ctx.drawImage(v, -vw / 2, -vh / 2, vw, vh) };
  }
  async function run() {
    const v = video.current!;
    if (!(start < end && end <= duration && start >= 0)) {
      setStatus("Select a valid time range.");
      return;
    }
    if (gif && end - start > 8) {
      setStatus("Choose a clip of up to eight seconds.");
      return;
    }
    const signal = (controller.current = new AbortController()).signal;
    let stream: MediaStream | undefined, rec: MediaRecorder | undefined;
    const original = v.currentTime;
    v.pause();
    setBusy(true);
    setStatus("Preparing frames…");
    async function seek(t: number) {
      if (signal.aborted) throw Error("Stopped");
      if (Math.abs(v.currentTime - t) < 0.001 && v.readyState >= 2) return;
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
          v.onseeked = null;
          reject(Error("Could not seek in this video."));
        }, 5000);
        v.onseeked = () => {
          clearTimeout(timer);
          v.onseeked = null;
          resolve();
        };
        v.currentTime = t;
      });
    }
    try {
      if (!editor) {
        const { c, ctx, draw } = canvasFor(v, 320);
        const n = gif ? Math.max(2, Math.ceil((end - start) * 10)) : 12;
        const images: string[] = [],
          animation = [];
        for (let i = 0; i < n; i++) {
          await seek(start + ((end - start) * i) / n);
          draw();
          setStatus("Frame " + (i + 1) + " of " + n);
          if (gif)
            animation.push({
              rgba: ctx.getImageData(0, 0, c.width, c.height).data,
              delayMs: Math.round(((end - start) * 1000) / n),
            });
          else images.push(c.toDataURL("image/png"));
        }
        if (gif) downloadBlob(encodeAnimatedGif(animation, c.width, c.height), "clip.gif");
        else setFrames(images);
      } else {
        await seek(start);
        const { c, draw } = canvasFor(v, width);
        draw();
        stream = c.captureStream(30);
        if (!mute) {
          const input = (v as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
          if (!input) throw Error("Audio capture is unavailable in this browser. Choose silent output to continue.");
          input.getAudioTracks().forEach((t) => stream!.addTrack(t));
          input.getVideoTracks().forEach((t) => t.stop());
        }
        const recorder = (rec = new MediaRecorder(stream, {
          ...(format ? { mimeType: format } : {}),
          videoBitsPerSecond: bitrate * 1000000,
        }));
        const parts: Blob[] = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size) parts.push(e.data);
        };
        const stopped = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));
        v.playbackRate = rate;
        v.muted = mute;
        await v.play();
        recorder.start();
        while (v.currentTime < end && !v.ended) {
          if (signal.aborted || v.paused || recorder.state !== "recording") throw Error("Export cancelled.");
          draw();
          setStatus(
            "Encoding " + Math.round((100 * (v.currentTime - start)) / (end - start)) + "% · Keep this tab visible",
          );
          await new Promise((resolve) => setTimeout(resolve, 30));
        }
        recorder.stop();
        await stopped;
        if (!parts.length) throw Error("No video recorded.");
        const type = parts[0].type || recorder.mimeType;
        downloadBlob(new Blob(parts, { type }), "edited." + (type.includes("mp4") ? "mp4" : "webm"));
      }
      setStatus("Complete");
    } catch (e) {
      setStatus(String(e));
    } finally {
      if (rec?.state === "recording") rec.stop();
      stream?.getTracks().forEach((t) => t.stop());
      v.pause();
      v.muted = false;
      v.playbackRate = 1;
      v.currentTime = original;
      setBusy(false);
    }
  }
  return (
    <SectionCard
      title={
        duration
          ? video.current?.videoWidth + " × " + video.current?.videoHeight + " · " + duration.toFixed(2) + " s"
          : "Video"
      }
    >
      <video
        ref={video}
        controls={!busy}
        src={src}
        playsInline
        className="w-full max-h-[45vh] bg-black rounded-xl"
        onError={() => setStatus("Unsupported video format.")}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          setDuration(v.duration);
          setEnd(gif ? Math.min(3, v.duration) : v.duration);
          setWidth(Math.min(id === "video-compress" ? 720 : 1920, v.videoWidth));
        }}
      />
      <fieldset disabled={busy || !duration} className="my-4 flex flex-wrap items-end gap-4 text-sm">
        <label>
          Start (s)
          <input
            className="studio-select"
            type="number"
            min={0}
            step={0.1}
            value={start}
            onChange={(e) => setStart(+e.target.value)}
          />
        </label>
        <label>
          End (s)
          <input
            className="studio-select"
            type="number"
            min={0}
            step={0.1}
            value={end}
            onChange={(e) => setEnd(+e.target.value)}
          />
        </label>
        {editor && (
          <>
            <label>
              Format
              <select className="studio-select" value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="">Browser default</option>
                {["video/webm", "video/mp4"]
                  .filter((type) => window.MediaRecorder?.isTypeSupported(type))
                  .map((type) => (
                    <option value={type} key={type}>
                      {type}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Center crop
              <select className="studio-select" value={ratio} onChange={(e) => setRatio(+e.target.value)}>
                <option value="0">Original</option>
                {["1:1", "9:16", "4:5", "16:9"].map((r) => {
                  const [x, y] = r.split(":").map(Number);
                  return (
                    <option key={r} value={x / y}>
                      {r}
                    </option>
                  );
                })}
              </select>
            </label>
            <label>
              Width · {width}px
              <input
                className="block"
                type="range"
                min={64}
                max={1920}
                step={2}
                value={width}
                onChange={(e) => setWidth(+e.target.value)}
              />
            </label>
            <label>
              Rotation
              <select className="studio-select" value={rotate} onChange={(e) => setRotate(+e.target.value)}>
                {[0, 90, 180, 270].map((a) => (
                  <option key={a} value={a}>
                    {a}°
                  </option>
                ))}
              </select>
            </label>
            <label>
              Speed · {rate}×
              <input
                className="block"
                type="range"
                min={0.25}
                max={3}
                step={0.25}
                value={rate}
                onChange={(e) => setRate(+e.target.value)}
              />
            </label>
            <label>
              Bitrate · {bitrate} Mbps
              <input
                className="block"
                type="range"
                min={0.5}
                max={10}
                step={0.5}
                value={bitrate}
                onChange={(e) => setBitrate(+e.target.value)}
              />
            </label>
            <label>
              <input type="checkbox" checked={mute} onChange={(e) => setMute(e.target.checked)} /> Silent output
            </label>
          </>
        )}
        <button className={BTN_PRIMARY} onClick={run}>
          {editor ? "Export in real time" : gif ? "Save animated GIF" : "Sample 12 frames"}
        </button>
        <button
          className={BTN_SECONDARY}
          onClick={() => {
            const v = video.current!,
              { c, draw } = canvasFor(v, v.videoWidth);
            draw();
            c.toBlob((b) => b && downloadBlob(b, "frame.png"));
          }}
        >
          Save current frame
        </button>
      </fieldset>
      {busy && (
        <button className={BTN_SECONDARY} onClick={() => controller.current.abort()}>
          Cancel
        </button>
      )}
      <p role="status" className="text-sm">
        {status}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {frames.map((f, i) => (
          <a key={i} href={f} download={"frame-" + (i + 1) + ".png"}>
            <img alt={"Frame " + (i + 1)} src={f} />
          </a>
        ))}
      </div>
    </SectionCard>
  );
}
