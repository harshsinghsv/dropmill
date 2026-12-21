import { Spectrogram, GifFrames } from "./MediaAnalysis";
import { editAudio, joinAudio } from "./audioEdit";
import { useEffect, useRef, useState } from "react";
import { unzipSync, zipSync } from "fflate";
import { VideoStudio } from "./VideoStudio";
import type { ToolComponentProps } from "@/engines/types";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CopyButton,
  DownloadButton,
  downloadBlob,
  FileDropZone,
  INPUT_CLS,
  RANGE_CLS,
  SectionCard,
  StatTile,
} from "./ui";

function audioBufferToWav(abuf: AudioBuffer, startSec = 0, endSec = abuf.duration): Blob {
  const sr = abuf.sampleRate;
  const s0 = Math.max(0, Math.floor(startSec * sr));
  const s1 = Math.min(abuf.length, Math.max(s0 + 1, Math.floor(endSec * sr)));
  const len = s1 - s0;
  const numCh = abuf.numberOfChannels;
  const buf = new ArrayBuffer(44 + len * numCh * 2);
  const view = new DataView(buf);
  const writeStr = (off: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + len * numCh * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, len * numCh * 2, true);
  let pos = 44;
  for (let i = s0; i < s1; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const sample = Math.max(-1, Math.min(1, abuf.getChannelData(ch)[i]));
      view.setInt16(pos, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      pos += 2;
    }
  }
  return new Blob([buf], { type: "audio/wav" });
}

export function AudioVideoFileStudio({ meta, initialData }: ToolComponentProps) {
  const impl = meta.impl;
  const [files, setFiles] = useState<File[]>(initialData?.files ?? []);
  const [hexDump, setHexDump] = useState("");
  const [zipContents, setZipContents] = useState<{ name: string; size: number }[]>([]);

  // Audio state
  const [audioBuf, setAudioBuf] = useState<AudioBuffer | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(10);
  const waveRef = useRef<HTMLCanvasElement | null>(null);

  // Batch rename state
  const [renamePrefix, setRenamePrefix] = useState("dropmill-");
  const [renameSuffix, setRenameSuffix] = useState("");
  const [renameSearch, setRenameSearch] = useState(" ");
  const [renameReplace, setRenameReplace] = useState("-");

  // Duplicates state
  const [dupRows, setDupRows] = useState<{ name: string; size: number; hash: string; duplicate: boolean }[]>([]);

  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  const [comparison, setComparison] = useState("");
  const [gap, setGap] = useState(0);
  const [gain, setGain] = useState(1);
  const [fade, setFade] = useState(meta.id === "audio-fade" ? 0.5 : 0);
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(0);
  const [reverse, setReverse] = useState(meta.id === "reverse-audio");
  const [normalize, setNormalize] = useState(meta.id === "normalize-audio");
  const [mono, setMono] = useState(meta.id === "stereo-to-mono");
  const [trimSilence, setTrimSilence] = useState(meta.id === "remove-silence");
  const [processed, setProcessed] = useState("");
  const [decoding, setDecoding] = useState(false);
  const isAudio = impl.startsWith("audio");
  const options = {
    start: trimStart,
    end: trimEnd,
    gain,
    fade,
    speed,
    pitch,
    reverse,
    normalize,
    mono,
    trimSilence,
    keepPitch: meta.id === "audio-tempo",
  };
  useEffect(
    () => () => {
      if (processed) URL.revokeObjectURL(processed);
    },
    [processed],
  );
  useEffect(() => {
    setProcessed("");
  }, [audioBuf, trimStart, trimEnd, gain, fade, speed, pitch, reverse, normalize, mono, trimSilence]);

  useEffect(() => {
    if (!audioBuf || !waveRef.current) return;
    const c = waveRef.current,
      ctx = c.getContext("2d")!;
    const data = audioBuf.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / c.width));
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#537bf5";
    for (let x = 0; x < c.width; x++) {
      let peak = 0;
      for (let j = 0; j < step; j++) peak = Math.max(peak, Math.abs(data[x * step + j] || 0));
      const h = Math.max(2, peak * c.height);
      ctx.fillRect(x, (c.height - h) / 2, 1, h);
    }
  }, [audioBuf]);

  useEffect(() => {
    setError("");
    setAudioBuf(null);
    setHexDump("");
    setComparison("");
    if (!files.length) return;
    const f = files[0];
    const url = URL.createObjectURL(f);
    setSource(url);
    let cancelled = false;

    if (isAudio) {
      setDecoding(true);
      const ctx = new OfflineAudioContext(1, 1, 44100);
      Promise.all(files.map(async (item) => ctx.decodeAudioData(await item.arrayBuffer())))
        .then((inputs) => {
          if (cancelled) return;
          const decoded = inputs.length === 1 ? inputs[0] : joinAudio(inputs, gap);
          setAudioBuf(decoded);
          setTrimStart(0);
          setTrimEnd(decoded.duration);
        })
        .catch(() => {
          if (!cancelled) setError("Cannot decode the audio track. Try a WAV or MP3 file.");
        })
        .finally(() => {
          if (!cancelled) setDecoding(false);
        });
      return () => {
        cancelled = true;
        URL.revokeObjectURL(url);
      };
    }
    if (impl === "file-compare") {
      const [a, b] = files;
      (async () => {
        if (files.length !== 2) return "Select exactly two files.";
        if (a.size !== b.size) return "Different sizes · " + a.size + " and " + b.size + " bytes";
        setComparison("Comparing…");
        const step = 1024 * 1024;
        for (let i = 0; i < a.size; i += step) {
          if (cancelled) return "";
          const [x, y] = await Promise.all(
            [a, b].map(async (file) => new Uint8Array(await file.slice(i, i + step).arrayBuffer())),
          );
          const j = x.findIndex((v, k) => v !== y[k]);
          if (j !== -1) return "Files differ at byte offset " + (i + j);
        }
        return "Identical · " + a.size + " bytes each";
      })()
        .then((msg) => {
          if (!cancelled) setComparison(msg);
        })
        .catch(() => {
          if (!cancelled) setComparison("File read failed.");
        });
      return () => {
        cancelled = true;
        URL.revokeObjectURL(url);
      };
    }

    if (impl === "duplicate-files" || impl === "file-size-analyzer") {
      (async () => {
        const seen = new Set<string>();
        const out: typeof dupRows = [];
        for (const item of files) {
          const digest = await crypto.subtle.digest("SHA-256", await item.arrayBuffer());
          const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0"))
            .join("")
            .slice(0, 16);
          const duplicate = seen.has(hex);
          seen.add(hex);
          out.push({ name: item.name, size: item.size, hash: hex, duplicate });
        }
        setDupRows(out);
      })();
    }

    f.slice(0, 512)
      .arrayBuffer()
      .then((buf) => {
        const bytes = new Uint8Array(buf);
        const lines: string[] = [];
        for (let i = 0; i < bytes.length; i += 16) {
          const slice = bytes.slice(i, i + 16);
          const hex = Array.from(slice, (b) => b.toString(16).padStart(2, "0"))
            .join(" ")
            .padEnd(48, " ");
          const ascii = Array.from(slice, (b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
          lines.push(`${i.toString(16).padStart(4, "0")}  ${hex}  |${ascii}|`);
        }
        setHexDump(lines.join("\n"));
      });

    if (f.name.toLowerCase().endsWith(".zip")) {
      f.arrayBuffer().then((buf) => {
        try {
          const unz = unzipSync(new Uint8Array(buf));
          setZipContents(Object.entries(unz).map(([name, u8]) => ({ name, size: u8.length })));
        } catch {
          setZipContents([]);
        }
      });
    }

    return () => URL.revokeObjectURL(url);
  }, [files, impl, gap, isAudio]);

  if (impl === "gif-frames") return <GifFrames initial={files[0]} />;
  if (impl === "file-compare")
    return (
      <div className="space-y-4">
        <FileDropZone multiple label="Select two files to compare" onFiles={setFiles} />
        {files.map((file, i) => (
          <StatTile key={i} label={file.name} value={file.size + " bytes"} />
        ))}
        <p role="status">{comparison}</p>
      </div>
    );

  if (isAudio) {
    const process = () => {
      try {
        const blob = audioBufferToWav(editAudio(audioBuf!, options));
        setProcessed(URL.createObjectURL(blob));
        setError("");
      } catch (e) {
        setError(String(e));
      }
    };
    return (
      <div className="studio-columns">
        <SectionCard title="Audio source & adjustments">
          <div className="voice-input">
            <FileDropZone
              accept={meta.id === "extract-audio" || meta.id === "audio-converter" ? "audio/*,video/*" : "audio/*"}
              multiple={impl === "audio-joiner"}
              label={
                files.length
                  ? files.map((f) => f.name).join(" · ")
                  : meta.id === "extract-audio"
                    ? "Choose a video"
                    : "Choose audio files"
              }
              hint="Decodes waveform locally with Web Audio API & exports clean WAV"
              onFiles={setFiles}
            />
            {error && <p role="alert">{error}</p>}
            {decoding && <p className="text-sm text-secondary">Decoding audio…</p>}
            {impl === "audio-joiner" && (
              <label className="block text-[12.5px] font-medium text-foreground">
                Gap between tracks · {gap}s
                <input
                  className={RANGE_CLS + " mt-1 block"}
                  type="range"
                  min={0}
                  max={5}
                  step={0.1}
                  value={gap}
                  onChange={(e) => setGap(+e.target.value)}
                />
              </label>
            )}
            {audioBuf && (
              <>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                  <label className="block text-[12px] font-medium text-foreground">
                    Trim Start ({trimStart.toFixed(1)}s)
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0.1, trimEnd - 0.1)}
                      step={0.1}
                      value={trimStart}
                      onChange={(e) => setTrimStart(Number(e.target.value))}
                      className={RANGE_CLS + " mt-1 block"}
                    />
                  </label>
                  <label className="block text-[12px] font-medium text-foreground">
                    Trim End ({trimEnd.toFixed(1)}s)
                    <input
                      type="range"
                      min={trimStart + 0.1}
                      max={audioBuf.duration}
                      step={0.1}
                      value={trimEnd}
                      onChange={(e) => setTrimEnd(Number(e.target.value))}
                      className={RANGE_CLS + " mt-1 block"}
                    />
                  </label>
                </div>
                <div className="grid gap-3 @lg:grid-cols-2 text-[12px] font-medium text-foreground">
                  {(
                    [
                      ["Volume", gain, setGain, 0, 3, 0.05],
                      ["Fade in/out (s)", fade, setFade, 0, 5, 0.1],
                      ["Speed", speed, setSpeed, 0.5, 2, 0.05],
                      ["Pitch (semitones)", pitch, setPitch, -12, 12, 1],
                    ] as const
                  ).map(([label, value, set, min, max, step]) => (
                    <label key={label} className="block">
                      {label} · {value}
                      <input
                        type="range"
                        className={RANGE_CLS + " mt-1 block"}
                        {...{ min, max, step, value }}
                        onChange={(e) => set(+e.target.value)}
                      />
                    </label>
                  ))}
                </div>
                <div className="flex flex-wrap gap-4 text-[12.5px]">
                  {(
                    [
                      ["Reverse", reverse, setReverse],
                      ["Normalize", normalize, setNormalize],
                      ["Mix to mono", mono, setMono],
                      ["Cut silence", trimSilence, setTrimSilence],
                    ] as const
                  ).map(([label, value, set]) => (
                    <label key={label} className="inline-flex items-center gap-1.5">
                      <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} /> {label}
                    </label>
                  ))}
                </div>
                <button className={BTN_PRIMARY} onClick={process}>
                  Generate WAV preview
                </button>
              </>
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Waveform & output preview"
          right={
            audioBuf ? (
              <DownloadButton
                label="Waveform PNG"
                onClick={() => waveRef.current?.toBlob((b) => b && downloadBlob(b, "waveform.png"))}
              />
            ) : null
          }
        >
          {audioBuf ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                <StatTile label="Duration" value={`${audioBuf.duration.toFixed(2)}s`} />
                <StatTile label="Sample Rate" value={`${audioBuf.sampleRate} Hz`} />
                <StatTile label="Channels" value={audioBuf.numberOfChannels} />
              </div>
              {impl === "audio-spectrogram" && <Spectrogram audio={audioBuf} />}
              <canvas
                ref={waveRef}
                width={520}
                height={84}
                className="w-full h-24 rounded-xl bg-black/5 dark:bg-white/5"
              />
              <div>
                <div className="mb-1 text-[12px] font-medium text-muted-foreground">Original Audio</div>
                <audio controls src={source} className="w-full" />
              </div>
              {processed && (
                <div className="space-y-2 rounded-xl border border-black/10 dark:border-white/10 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-foreground">Edited Audio</span>
                    <a className={BTN_SECONDARY} href={processed} download={meta.id + ".wav"}>
                      Download WAV
                    </a>
                  </div>
                  <audio controls src={processed} className="w-full" />
                </div>
              )}
            </div>
          ) : (
            <div className="editor-surface flex flex-1 min-h-[240px] items-center justify-center p-6 text-center text-[13px] text-secondary">
              Select an audio file on the left to inspect its waveform, apply edits, and export WAV.
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  if (impl === "batch-rename") {
    const renamed = files.map((f, i) => {
      const dot = f.name.lastIndexOf(".");
      const stem = (dot > 0 ? f.name.slice(0, dot) : f.name).split(renameSearch).join(renameReplace);
      const ext = dot > 0 ? f.name.slice(dot) : "";
      return {
        orig: f.name,
        next: `${renamePrefix}${stem}${renameSuffix}${renameSuffix ? "" : `-${i + 1}`}${ext}`,
        file: f,
      };
    });
    return (
      <div className="studio-columns">
        <SectionCard title="Files & rename pattern">
          <div className="voice-input">
            <FileDropZone
              multiple
              label={files.length ? `${files.length} files queued` : "Drop multiple files to batch rename"}
              hint="Exports all renamed files inside a single ZIP archive"
              onFiles={setFiles}
            />
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <label className="block text-[12px] font-medium text-muted-foreground">
                Prefix
                <input value={renamePrefix} onChange={(e) => setRenamePrefix(e.target.value)} className={INPUT_CLS + " mt-1.5"} />
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Suffix
                <input value={renameSuffix} onChange={(e) => setRenameSuffix(e.target.value)} className={INPUT_CLS + " mt-1.5"} />
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Find
                <input value={renameSearch} onChange={(e) => setRenameSearch(e.target.value)} className={INPUT_CLS + " mt-1.5"} />
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Replace With
                <input value={renameReplace} onChange={(e) => setRenameReplace(e.target.value)} className={INPUT_CLS + " mt-1.5"} />
              </label>
            </div>
          </div>
        </SectionCard>
        <SectionCard
          title="Renamed Preview"
          right={
            files.length > 0 ? (
              <DownloadButton
                label="Download Renamed ZIP"
                onClick={async () => {
                  const entries: Record<string, Uint8Array> = {};
                  for (const r of renamed) entries[r.next] = new Uint8Array(await r.file.arrayBuffer());
                  downloadBlob(
                    new Blob([zipSync(entries) as unknown as BlobPart], { type: "application/zip" }),
                    "renamed-files.zip",
                  );
                }}
              />
            ) : null
          }
        >
          {files.length > 0 ? (
            <div className="space-y-1 text-[12px] font-mono">
              {renamed.map((r) => (
                <div key={r.orig} className="flex flex-wrap justify-between gap-2 border-b border-black/5 py-1.5">
                  <span className="text-muted-foreground truncate">{r.orig}</span>
                  <span className="text-foreground font-semibold truncate">→ {r.next}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="editor-surface flex flex-1 min-h-[240px] items-center justify-center p-6 text-center text-[13px] text-secondary">
              Queue multiple files on the left to preview filename rules and download a ZIP.
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  if (impl === "duplicate-files" || impl === "file-size-analyzer") {
    return (
      <div className="studio-columns">
        <SectionCard title="Files to scan">
          <div className="voice-input">
            <FileDropZone
              multiple
              label={
                files.length ? `Scanned ${files.length} file(s)` : "Drop multiple files to find duplicates & analyze sizes"
              }
              hint="Computes local SHA-256 digests without uploading bytes"
              onFiles={setFiles}
            />
          </div>
        </SectionCard>
        <SectionCard title="SHA-256 Digest & Size Breakdown">
          {dupRows.length > 0 ? (
            <div className="space-y-1.5 text-[12px]">
              {dupRows.map((d, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-black/5 px-2.5 py-1.5"
                >
                  <span className="font-medium truncate">{d.name}</span>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span>{(d.size / 1024).toFixed(1)} KB</span>
                    <span className="text-muted-foreground">{d.hash}</span>
                    {d.duplicate && (
                      <span className="rounded bg-[var(--ios-orange)]/20 px-1.5 py-0.5 text-[var(--ios-orange)]">
                        DUPLICATE
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="editor-surface flex flex-1 min-h-[240px] items-center justify-center p-6 text-center text-[13px] text-secondary">
              Drop files on the left to compare SHA-256 hashes and detect duplicates.
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  return (
    <div className="studio-columns">
      <SectionCard title="File source">
        <div className="voice-input">
          <FileDropZone
            multiple={Boolean(meta.multiple) || impl === "zip-tool"}
            label={files.length ? `${files.length} file(s) loaded` : `Drop file(s) for ${meta.name}`}
            hint={meta.hint}
            onFiles={setFiles}
          />
          {files.length > 0 && (
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
              <StatTile label="Primary File" value={files[0].name} />
              <StatTile
                label="Size & Type"
                value={`${(files[0].size / 1024).toFixed(2)} KB · ${files[0].type || "binary"}`}
              />
            </div>
          )}
          {files.length > 0 && impl === "zip-tool" && (
            <DownloadButton
              label={`Create Archive.zip (${files.length} files)`}
              onClick={async () => {
                const map: Record<string, Uint8Array> = {};
                for (const f of files) map[f.name] = new Uint8Array(await f.arrayBuffer());
                downloadBlob(
                  new Blob([zipSync(map) as unknown as BlobPart], { type: "application/zip" }),
                  "dropmill-bundle.zip",
                );
              }}
            />
          )}
        </div>
      </SectionCard>

      <SectionCard
        title={files[0]?.type.startsWith("video/") ? "Video Studio" : zipContents.length ? `Archive Entries (${zipContents.length})` : "Inspector Output"}
        right={hexDump && !impl.startsWith("video") ? <CopyButton value={hexDump} /> : null}
      >
        {files.length > 0 ? (
          <div className="space-y-4">
            {zipContents.length > 0 && (
              <div className="space-y-1 text-[12px]">
                {zipContents.map((z) => (
                  <div key={z.name} className="flex justify-between border-b border-black/5 py-1">
                    <span>{z.name}</span>
                    <span className="tabular-nums text-muted-foreground">{z.size} B</span>
                  </div>
                ))}
              </div>
            )}
            {files[0].type.startsWith("video/") && source && (
              <VideoStudio key={source} src={source} id={meta.id} editor={impl === "video-editor"} />
            )}
            {hexDump && !impl.startsWith("video") && (
              <pre className="editor-surface overflow-x-auto font-mono text-[11px]">{hexDump}</pre>
            )}
          </div>
        ) : (
          <div className="editor-surface flex flex-1 min-h-[240px] items-center justify-center p-6 text-center text-[13px] text-secondary">
            Select a file on the left to inspect its bytes, unpack ZIP contents, or edit video locally.
          </div>
        )}
      </SectionCard>
    </div>
  );
}
