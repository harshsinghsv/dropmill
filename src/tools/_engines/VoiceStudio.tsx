import { useState, useRef, useEffect } from "react";
import { Mic, Square, AudioLines } from "lucide-react";
import type { ToolComponentProps } from "@/engines/types";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CopyButton,
  downloadBlob,
  FileDropZone,
  PipeBar,
  SectionCard,
  TEXTAREA_CLS,
} from "./ui";

export function VoiceStudio({ initialData, onPipe }: ToolComponentProps) {
  const [audio, setAudio] = useState(initialData?.files?.[0]);
  const [url, setUrl] = useState("");
  const [language, setLanguage] = useState("");
  const [text, setText] = useState(initialData?.text || "");
  const [status, setStatus] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const worker = useRef<Worker | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(true);
  const job = useRef(0);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      job.current++;
      worker.current?.terminate();
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(() => {
    if (!audio) return;
    const src = URL.createObjectURL(audio);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [audio]);
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  function cancel() {
    job.current++;
    worker.current?.terminate();
    worker.current = null;
    setBusy(false);
    setStatus("Transcription stopped. Your audio is still available.");
  }

  async function transcribe(file: File) {
    const id = ++job.current;
    setBusy(true);
    setStatus("Reading audio…");
    try {
      const context = new OfflineAudioContext(1, 1, 16000);
      const decoded = await context.decodeAudioData(await file.arrayBuffer());
      if (id !== job.current) return;
      const samples = new Float32Array(decoded.length);
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        const channel = decoded.getChannelData(c);
        for (let i = 0; i < samples.length; i++) samples[i] += channel[i] / decoded.numberOfChannels;
      }
      if (!samples.some((x) => Math.abs(x) > 0.001))
        throw Error("No sound detected. Check your microphone and try again.");
      const w = (worker.current ??= new Worker("/speech-worker.js", { type: "module" }));
      w.onerror = (e) => {
        cancel();
        setStatus(e.message || "Speech engine unavailable. Load the tool online once to cache its files.");
      };
      w.onmessage = ({ data }) => {
        if (id !== job.current) return;
        if (data.status) {
          setStatus(data.status);
          return;
        }
        setBusy(false);
        if (data.error) {
          setStatus("Could not transcribe. " + data.error);
          return;
        }
        if (!data.text) {
          setStatus("No speech detected. Try another recording or specify a language.");
          return;
        }
        setText((previous) => [previous.trimEnd(), data.text].filter(Boolean).join("\n"));
        setStatus("Transcript ready. Check names and numbers before sharing.");
      };
      w.postMessage({ samples, language }, [samples.buffer]);
    } catch (e) {
      if (id !== job.current) return;
      setBusy(false);
      setStatus(e instanceof DOMException ? "Can't decode this audio. Try WAV or MP3." : String(e));
    }
  }

  async function start() {
    let stream: MediaStream | undefined;
    setBusy(true);
    setWaiting(true);
    setStatus("Waiting for microphone permission…");
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error("Recording requires HTTPS or localhost and a compatible browser. You can still open a file.");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = (recorder.current = new MediaRecorder(stream));
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      rec.onstop = () => {
        rec.stream.getTracks().forEach((t) => t.stop());
        if (!mounted.current) return;
        setRecording(false);
        if (!parts.length) {
          setStatus("No audio recorded.");
          return;
        }
        const ext = rec.mimeType.includes("mp4") ? "m4a" : rec.mimeType.includes("ogg") ? "ogg" : "webm";
        const file = new File(parts, "recording." + ext, { type: rec.mimeType });
        setAudio(file);
        void transcribe(file);
      };
      rec.start();
      setSeconds(0);
      setRecording(true);
      setStatus("Recording. Stop to generate your transcript.");
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      setStatus(
        e instanceof DOMException
          ? "Microphone unavailable. Check browser permissions or select an audio file."
          : String(e),
      );
    } finally {
      setBusy(false);
      setWaiting(false);
    }
  }

  return (
    <div className="studio-columns voice-columns">
      <SectionCard title="Audio source">
        <div className="voice-input">
          {!recording && !busy && (
            <FileDropZone
              accept="audio/*,.webm"
              label={audio?.name || "Choose or drop an audio file"}
              hint="WAV, MP3 or other browser-supported audio"
              onFiles={(files) => {
                setAudio(files[0]);
                setStatus("");
              }}
            />
          )}
          {url && !recording && <audio src={url} controls className="w-full" />}
          <label className="block text-sm">
            Spoken language
            <select
              className="studio-select"
              value={language}
              disabled={busy || recording}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="">Detect automatically</option>
              {[
                "English",
                "Hindi",
                "Spanish",
                "French",
                "German",
                "Italian",
                "Chinese",
                "Japanese",
                "Portuguese",
                "Arabic",
                "Bengali",
                "Tamil",
                "Urdu",
                "Korean",
              ].map((l) => (
                <option key={l} value={l.toLowerCase()}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            {recording ? (
              <button className={BTN_PRIMARY} onClick={() => recorder.current?.stop()}>
                <Square size={15} /> Stop & transcribe · {seconds}s
              </button>
            ) : busy ? (
              !waiting && (
                <button className={BTN_SECONDARY} onClick={cancel}>
                  Cancel
                </button>
              )
            ) : (
              <>
                <button className={audio ? BTN_SECONDARY : BTN_PRIMARY} onClick={start}>
                  <Mic size={16} /> Record
                </button>
                {audio && (
                  <>
                    <button className={BTN_PRIMARY} onClick={() => transcribe(audio)}>
                      <AudioLines size={16} /> Transcribe
                    </button>
                    <a href={url} className={BTN_SECONDARY} download={audio.name}>
                      Save audio
                    </a>
                  </>
                )}
              </>
            )}
          </div>
          <p role="status" className="text-sm break-words">
            {status}
          </p>
          <p className="text-xs leading-relaxed text-secondary">
            Whisper Tiny processes speech on this device. The first transcription loads about 65 MB of model and runtime
            files. Your audio stays here.
          </p>
        </div>
      </SectionCard>
      <SectionCard title="Transcript" right={<CopyButton value={text} />}>
        <textarea
          aria-label="Transcript"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Your editable transcript will appear here after transcription."
          className={TEXTAREA_CLS + " min-h-[300px]"}
        />
        <div className="flex flex-wrap items-center gap-3 mt-3 text-sm">
          <span className="mr-auto">{text.match(/\S+/g)?.length || 0} words</span>
          <button
            className={BTN_SECONDARY}
            disabled={!text}
            onClick={() => {
              setText("");
              setStatus("");
            }}
          >
            Clear
          </button>
          <button
            className={BTN_PRIMARY}
            disabled={!text}
            onClick={() => downloadBlob(new Blob([text], { type: "text/plain" }), "transcript.txt")}
          >
            Save TXT
          </button>
        </div>
        {text && (
          <PipeBar
            targets={[
              { id: "local-summarizer", label: "Summarize" },
              { id: "teleprompter", label: "Teleprompter" },
            ]}
            onPipe={onPipe}
            getPayload={() => ({ text })}
          />
        )}
      </SectionCard>
    </div>
  );
}
