import { useEffect, useRef, useState } from "react";
import { BTN_PRIMARY, BTN_SECONDARY, SectionCard } from "./ui";

export function Recorder({ id }: { id: string }) {
  const photo = id === "webcam-photo",
    screen = id === "screen-recorder",
    voice = id === "voice-recorder";
  const [active, setActive] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("");
  const [url, setUrl] = useState("");
  const [ext, setExt] = useState("");
  const [delay, setDelay] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(true);
  const timer = useRef<number>(0);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  function stop() {
    clearTimeout(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setActive(false);
    setRecording(false);
    setWaiting(false);
  }
  async function start() {
    setWaiting(true);
    setStatus("");
    try {
      const input = screen
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia({ video: !voice, audio: !photo });
      if (!mounted.current) {
        input.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = input;
      if (video.current) video.current.srcObject = input;
      input.getTracks().forEach((t) => (t.onended = stop));
      setActive(true);
      if (photo) return;
      const rec = (recorder.current = new MediaRecorder(input));
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = () => {
        if (!mounted.current) return;
        stop();
        if (!chunks.length) {
          setStatus("Recording is empty.");
          return;
        }
        const type = chunks[0].type || rec.mimeType;
        setExt(type.includes("mp4") ? (voice ? "m4a" : "mp4") : type.includes("ogg") ? "ogg" : "webm");
        setUrl(URL.createObjectURL(new Blob(chunks, { type })));
      };
      rec.start();
      setRecording(true);
    } catch (e) {
      stop();
      setStatus(e instanceof Error ? e.message : "Could not access this device.");
    } finally {
      setWaiting(false);
    }
  }
  function capture() {
    setWaiting(true);
    timer.current = window.setTimeout(() => {
      setWaiting(false);
      const v = video.current;
      if (!v?.videoWidth) {
        setStatus("Wait for the camera preview, then try again.");
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = v.videoWidth;
      canvas.height = v.videoHeight;
      canvas.getContext("2d")!.drawImage(v, 0, 0);
      canvas.toBlob((blob) => {
        if (blob && mounted.current) {
          setExt("png");
          setUrl(URL.createObjectURL(blob));
        }
      });
    }, delay * 1000);
  }
  return (
    <div className="space-y-4">
      <SectionCard title={active ? (recording ? "Recording" : "Camera preview") : "Ready"}>
        <video
          hidden={!active || voice}
          ref={video}
          muted
          autoPlay
          playsInline
          className="w-full max-h-80 bg-black rounded-xl mb-3"
        />
        <div className="flex flex-wrap items-center gap-3">
          {!active ? (
            <button disabled={waiting} className={BTN_PRIMARY} onClick={start}>
              {photo
                ? "Start camera"
                : screen
                  ? "Record screen"
                  : voice
                    ? "Record microphone"
                    : "Record camera and microphone"}
            </button>
          ) : (
            <>
              {photo && (
                <>
                  <select aria-label="Timer" value={delay} onChange={(e) => setDelay(+e.target.value)}>
                    {[0, 3, 5, 10].map((n) => (
                      <option key={n} value={n}>
                        {n}s delay
                      </option>
                    ))}
                  </select>
                  <button className={BTN_PRIMARY} disabled={waiting} onClick={capture}>
                    {waiting ? "Waiting…" : "Take photo"}
                  </button>
                </>
              )}
              <button className={BTN_SECONDARY} onClick={stop}>
                Stop
              </button>
            </>
          )}
        </div>
        <p role="status" className="text-sm mt-2">
          {status}
        </p>
      </SectionCard>
      {url && (
        <SectionCard
          title="Preview"
          right={
            <a href={url} download={"capture." + ext} className={BTN_PRIMARY}>
              Save {ext.toUpperCase()}
            </a>
          }
        >
          {photo ? (
            <img src={url} alt="Snapshot" className="max-h-96" />
          ) : voice ? (
            <audio controls src={url} />
          ) : (
            <video src={url} controls className="w-full max-h-96" />
          )}
        </SectionCard>
      )}
    </div>
  );
}
