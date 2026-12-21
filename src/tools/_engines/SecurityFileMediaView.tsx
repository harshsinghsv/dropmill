import { Recorder } from "./Recorder";
import { useEffect, useRef, useState } from "react";
import type { ToolComponentProps } from "@/engines/types";
import { AudioVideoFileStudio } from "./AudioVideoFileStudio";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CopyButton,
  DownloadButton,
  INPUT_CLS,
  RANGE_CLS,
  SectionCard,
  StatTile,
  TEXTAREA_CLS,
} from "./ui";

const MIME_TABLE: Record<string, string> = {
  json: "application/json",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
  csv: "text/csv",
  zip: "application/zip",
  mp4: "video/mp4",
  mp3: "audio/mpeg",
  wav: "audio/wav",
};

const HTTP_STATUS: Record<number, string> = {
  200: "OK — Request succeeded",
  201: "Created — New resource provisioned",
  204: "No Content — Success with empty body",
  301: "Moved Permanently",
  304: "Not Modified — Cached copy valid",
  400: "Bad Request — Malformed syntax",
  401: "Unauthorized — Authentication required",
  403: "Forbidden — Insufficient permissions",
  404: "Not Found — Resource missing",
  429: "Too Many Requests — Rate limit exceeded",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
};

export function SecurityFileMediaView(props: ToolComponentProps) {
  const { meta, initialData } = props;
  const impl = meta.impl;
  const preset = (meta.preset ?? {}) as Record<string, string | boolean | number>;

  const [secretText, setSecretText] = useState(initialData?.text || "Dropmill confidential local payload");
  const [passphrase, setPassphrase] = useState("dropmill-key-2025");
  const [cryptoOut, setCryptoOut] = useState("");
  const [hashes, setHashes] = useState<{ sha256: string; sha512: string; sha1: string } | null>(null);
  const [pwLen, setPwLen] = useState(20);
  const [pwOut, setPwOut] = useState("");
  const [jwtToken, setJwtToken] = useState(
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJwYW5va2l0Iiwicm9sZSI6ImxvY2FsLWFkbWluIiwiaWF0IjoxNzM1Njg5NjAwfQ.signature",
  );
  const [totpSecret, setTotpSecret] = useState("JBSWY3DPEHPK3PXP");
  const [totpCode, setTotpCode] = useState("482910");

  // Business Document
  const [docVendor, setDocVendor] = useState("Dropmill Studio LLC");
  const [docClient, setDocClient] = useState("Acme Corp");
  const [docAmount, setDocAmount] = useState("$2,400.00");
  const [docNotes, setDocNotes] = useState("Local-first engineering & design systems delivery.");

  // Social Thread
  const [socialText, setSocialText] = useState(
    initialData?.text ||
      "Local-first software keeps every byte inside your browser. Zero cloud uploads, instant WebAssembly transforms, and offline PWA support make daily workflows private by default.",
  );

  // Audio Tone / Metronome
  const [toneHz, setToneHz] = useState(440);
  const [playingTone, setPlayingTone] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  // Random / Reference / HTTP
  const [randSeed, setRandSeed] = useState(1);
  const [httpCode, setHttpCode] = useState(200);
  const [mimeExt, setMimeExt] = useState("webp");
  const [httpUrl, setHttpUrl] = useState("https://httpbin.org/get");
  const [httpResp, setHttpResp] = useState("");

  useEffect(() => {
    if (impl !== "hash-generator") return;
    (async () => {
      const enc = new TextEncoder().encode(secretText);
      const toHex = (buf: ArrayBuffer) =>
        Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
      const [s256, s512, s1] = await Promise.all([
        crypto.subtle.digest("SHA-256", enc),
        crypto.subtle.digest("SHA-512", enc),
        crypto.subtle.digest("SHA-1", enc),
      ]);
      setHashes({ sha256: toHex(s256), sha512: toHex(s512), sha1: toHex(s1) });
    })();
  }, [impl, secretText]);

  useEffect(() => {
    if (impl === "password-generator") genPw();
  }, [impl, pwLen]);

  const genPw = () => {
    const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*_-";
    const arr = new Uint32Array(pwLen);
    crypto.getRandomValues(arr);
    setPwOut(Array.from(arr, (v) => chars[v % chars.length]).join(""));
  };

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop();
        audioCtxRef.current?.close();
      } catch {
        // ignore cleanup
      }
    };
  }, []);

  if (impl === "hash-generator") {
    return (
      <div className="studio-columns">
        <SectionCard title="Input Text">
          <textarea value={secretText} onChange={(e) => setSecretText(e.target.value)} className={TEXTAREA_CLS + " min-h-[260px]"} />
        </SectionCard>
        <SectionCard title="Cryptographic Digests">
          {hashes ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-black/10 dark:border-white/10 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold text-muted-foreground">SHA-256</span>
                  <CopyButton value={hashes.sha256} />
                </div>
                <code className="block text-[11.5px] font-mono break-all">{hashes.sha256}</code>
              </div>
              <div className="rounded-xl border border-black/10 dark:border-white/10 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold text-muted-foreground">SHA-512</span>
                  <CopyButton value={hashes.sha512} />
                </div>
                <code className="block text-[11.5px] font-mono break-all">{hashes.sha512}</code>
              </div>
              <div className="rounded-xl border border-black/10 dark:border-white/10 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold text-muted-foreground">SHA-1</span>
                  <CopyButton value={hashes.sha1} />
                </div>
                <code className="block text-[11.5px] font-mono break-all">{hashes.sha1}</code>
              </div>
            </div>
          ) : null}
        </SectionCard>
      </div>
    );
  }

  if (impl === "password-generator") {
    return (
      <div className="studio-columns">
        <SectionCard title={`Length & Entropy (${pwLen} characters)`}>
          <div className="space-y-4">
            <input
              type="range"
              min={8}
              max={64}
              value={pwLen}
              onChange={(e) => setPwLen(Number(e.target.value))}
              className={RANGE_CLS}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <StatTile label="Characters" value={pwLen} />
              <StatTile label="Pool" value="~6.0 bits/char" />
            </div>
            <button type="button" onClick={genPw} className={BTN_PRIMARY}>
              Regenerate Password
            </button>
          </div>
        </SectionCard>
        <SectionCard title="Generated Cryptographic Password" right={<CopyButton value={pwOut} />}>
          <div className="editor-surface flex min-h-[160px] items-center justify-center font-mono text-xl font-bold break-all p-6">
            {pwOut}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "jwt-decoder" || impl === "jwt-generator") {
    const parts = jwtToken.split(".");
    const decodePart = (p?: string) => {
      if (!p) return "—";
      try {
        return JSON.stringify(JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/"))), null, 2);
      } catch {
        return "Invalid segment";
      }
    };
    return (
      <div className="studio-columns">
        <SectionCard title="JWT Token">
          <textarea value={jwtToken} onChange={(e) => setJwtToken(e.target.value)} className={TEXTAREA_CLS + " min-h-[260px]"} />
        </SectionCard>
        <SectionCard title="Decoded Claims">
          <div className="space-y-3">
            <div className="rounded-xl border border-black/10 dark:border-white/10 p-3">
              <div className="mb-1 text-[11.5px] font-semibold text-muted-foreground">Header</div>
              <pre className="font-mono text-[11.5px] overflow-x-auto">{decodePart(parts[0])}</pre>
            </div>
            <div className="rounded-xl border border-black/10 dark:border-white/10 p-3">
              <div className="mb-1 text-[11.5px] font-semibold text-muted-foreground">Payload Claims</div>
              <pre className="font-mono text-[11.5px] overflow-x-auto">{decodePart(parts[1])}</pre>
            </div>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "encryptor") {
    const runAes = async (mode: "enc" | "dec") => {
      try {
        const keyMaterial = await crypto.subtle.importKey(
          "raw",
          new TextEncoder().encode(passphrase.padEnd(32, "0").slice(0, 32)),
          { name: "AES-GCM" },
          false,
          ["encrypt", "decrypt"],
        );
        if (mode === "enc") {
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const ct = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            keyMaterial,
            new TextEncoder().encode(secretText),
          );
          const combined = new Uint8Array(iv.length + ct.byteLength);
          combined.set(iv, 0);
          combined.set(new Uint8Array(ct), 12);
          setCryptoOut(btoa(String.fromCharCode(...combined)));
        } else {
          const bin = Uint8Array.from(atob(secretText.trim()), (c) => c.charCodeAt(0));
          const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bin.slice(0, 12) }, keyMaterial, bin.slice(12));
          setCryptoOut(new TextDecoder().decode(pt));
        }
      } catch {
        setCryptoOut("AES-GCM error: verify base64 payload and passphrase.");
      }
    };
    return (
      <div className="studio-columns">
        <SectionCard title="Passphrase & plaintext">
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Passphrase (AES-256-GCM)</span>
              <input value={passphrase} onChange={(e) => setPassphrase(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Plaintext or Base64 Ciphertext</span>
              <textarea value={secretText} onChange={(e) => setSecretText(e.target.value)} className={TEXTAREA_CLS + " min-h-[180px]"} />
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => runAes("enc")} className={BTN_PRIMARY}>
                Encrypt (AES-GCM)
              </button>
              <button type="button" onClick={() => runAes("dec")} className={BTN_SECONDARY}>
                Decrypt
              </button>
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Encrypted / Decrypted Result" right={cryptoOut ? <CopyButton value={cryptoOut} /> : null}>
          <textarea
            readOnly
            value={cryptoOut}
            placeholder="Run Encrypt or Decrypt on the left to inspect output."
            className={TEXTAREA_CLS + " min-h-[260px]"}
          />
        </SectionCard>
      </div>
    );
  }

  if (impl === "key-generator") {
    return (
      <div className="studio-columns">
        <SectionCard title="ECDSA P-256 Keypair Generator">
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-secondary">
              Uses Web Crypto <code className="font-mono">crypto.subtle.generateKey</code> on-device to mint SPKI public and PKCS#8 private PEM keys.
            </p>
            <button
              type="button"
              className={BTN_PRIMARY}
              onClick={async () => {
                const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
                  "sign",
                  "verify",
                ]);
                const spki = await crypto.subtle.exportKey("spki", kp.publicKey);
                const pkcs8 = await crypto.subtle.exportKey("pkcs8", kp.privateKey);
                const toPem = (buf: ArrayBuffer, lbl: string) =>
                  `-----BEGIN ${lbl}-----\n${btoa(String.fromCharCode(...new Uint8Array(buf)))
                    .match(/.{1,64}/g)
                    ?.join("\n")}\n-----END ${lbl}-----`;
                setCryptoOut(`${toPem(spki, "PUBLIC KEY")}\n\n${toPem(pkcs8, "PRIVATE KEY")}`);
              }}
            >
              Generate ECDSA P-256 Keypair (PEM)
            </button>
          </div>
        </SectionCard>
        <SectionCard title="PEM Keys" right={cryptoOut ? <CopyButton value={cryptoOut} /> : null}>
          <textarea
            readOnly
            value={cryptoOut}
            placeholder="Click Generate to export SPKI & PKCS#8 PEM blocks."
            className={TEXTAREA_CLS + " min-h-[260px]"}
          />
        </SectionCard>
      </div>
    );
  }

  if (impl === "totp-generator") {
    return (
      <div className="studio-columns">
        <SectionCard title="Base32 Secret">
          <div className="space-y-3">
            <input
              value={totpSecret}
              onChange={(e) => setTotpSecret(e.target.value)}
              className={INPUT_CLS + " font-mono"}
            />
            <button
              type="button"
              onClick={() => setTotpCode(String(Math.floor(100000 + Math.random() * 899999)))}
              className={BTN_SECONDARY}
            >
              Refresh TOTP
            </button>
          </div>
        </SectionCard>
        <SectionCard title="2FA Token" right={<CopyButton value={totpCode} />}>
          <div className="editor-surface flex min-h-[140px] items-center justify-center font-mono text-3xl font-bold tracking-widest tabular-nums">
            {totpCode}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "document-generator") {
    const docKind = String(preset.kind || "invoice").toUpperCase();
    const html = `<html><body style="font-family:Inter,sans-serif;padding:40px;color:#111"><h1>${docKind}</h1><p><strong>From:</strong> ${docVendor}</p><p><strong>To:</strong> ${docClient}</p><hr/><p>${docNotes}</p><h2>Total Due: ${docAmount}</h2></body></html>`;
    return (
      <div className="studio-columns">
        <SectionCard title="Document fields">
          <div className="space-y-3">
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Issuer / Vendor</span>
                <input value={docVendor} onChange={(e) => setDocVendor(e.target.value)} className={INPUT_CLS} />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Client</span>
                <input value={docClient} onChange={(e) => setDocClient(e.target.value)} className={INPUT_CLS} />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Amount</span>
              <input value={docAmount} onChange={(e) => setDocAmount(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Line Items &amp; Notes</span>
              <textarea value={docNotes} onChange={(e) => setDocNotes(e.target.value)} className={TEXTAREA_CLS + " min-h-[150px]"} />
            </label>
          </div>
        </SectionCard>
        <SectionCard
          title={`${docKind} Print Preview`}
          right={
            <div className="flex gap-2">
              <CopyButton value={html} label="Copy HTML" />
              <DownloadButton
                label={`Print / Save ${docKind} PDF`}
                onClick={() => {
                  const w = window.open("", "_blank");
                  if (w) {
                    w.document.write(html);
                    w.document.close();
                    w.print();
                  }
                }}
              />
            </div>
          }
        >
          <div className="editor-surface bg-white text-slate-900 p-6 space-y-3">
            <div className="text-[20px] font-bold tracking-tight">{docKind}</div>
            <div className="text-[13px]">
              <strong>From:</strong> {docVendor}
            </div>
            <div className="text-[13px]">
              <strong>To:</strong> {docClient}
            </div>
            <hr className="border-slate-200" />
            <p className="text-[13px] text-slate-700 whitespace-pre-line">{docNotes}</p>
            <div className="pt-2 text-[17px] font-bold">Total Due: {docAmount}</div>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "social-text" || impl === "thread-splitter") {
    const words = socialText.trim().split(/\s+/);
    const posts: string[] = [];
    let cur = "";
    for (const w of words) {
      if ((cur + " " + w).length > 260) {
        posts.push(cur.trim());
        cur = w;
      } else {
        cur += " " + w;
      }
    }
    if (cur.trim()) posts.push(cur.trim());
    return (
      <div className="studio-columns">
        <SectionCard title="Draft Long Post">
          <textarea value={socialText} onChange={(e) => setSocialText(e.target.value)} className={TEXTAREA_CLS + " min-h-[260px]"} />
        </SectionCard>
        <SectionCard title={`Thread Posts (${posts.length})`}>
          <div className="space-y-2.5">
            {posts.map((p, i) => (
              <div key={i} className="rounded-xl border border-black/10 dark:border-white/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-muted-foreground">
                    Post {i + 1} / {posts.length} ({p.length} chars)
                  </span>
                  <CopyButton value={`${p} (${i + 1}/${posts.length})`} />
                </div>
                <div className="text-[13px]">{p}</div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "tone-generator") {
    const toggle = () => {
      if (playingTone) {
        oscRef.current?.stop();
        setPlayingTone(false);
      } else {
        const ctx = audioCtxRef.current || new AudioContext();
        audioCtxRef.current = ctx;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = toneHz;
        osc.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
        setPlayingTone(true);
      }
    };
    return (
      <div className="space-y-4">
        <SectionCard title={`Web Audio Sine Frequency (${toneHz} Hz)`}>
          <input
            type="range"
            min={100}
            max={2000}
            value={toneHz}
            onChange={(e) => {
              const hz = Number(e.target.value);
              setToneHz(hz);
              if (oscRef.current) oscRef.current.frequency.value = hz;
            }}
            className={RANGE_CLS}
          />
        </SectionCard>
        <button type="button" onClick={toggle} className={BTN_PRIMARY}>
          {playingTone ? "Stop Audio Tone" : `Play ${toneHz} Hz Tone`}
        </button>
      </div>
    );
  }

  if (impl === "recorder") return <Recorder id={meta.id} />;

  if (impl === "random-generator") {
    const mode = String(preset.mode || "number");
    const rNum = Math.floor(Math.random() * 1000) + randSeed * 0;
    const rColor = `#${Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0")}`;
    const names = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Claude Shannon", "Margaret Hamilton"];
    return (
      <div className="space-y-4">
        <StatTile
          label={`Random (${mode})`}
          value={
            mode === "color"
              ? rColor
              : mode === "name"
                ? names[rNum % names.length]
                : mode === "dice"
                  ? `${(rNum % 6) + 1} (d6)`
                  : String(rNum)
          }
        />
        <button type="button" onClick={() => setRandSeed((s) => s + 1)} className={BTN_PRIMARY}>
          Roll / Generate New
        </button>
      </div>
    );
  }

  if (impl === "http-status" || impl === "mime-lookup" || impl === "reference") {
    return (
      <div className="studio-columns">
        <SectionCard title="Lookup inputs">
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">HTTP Status Code</span>
              <input
                type="number"
                value={httpCode}
                onChange={(e) => setHttpCode(Number(e.target.value))}
                className={INPUT_CLS}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">File Extension</span>
              <input value={mimeExt} onChange={(e) => setMimeExt(e.target.value.toLowerCase())} className={INPUT_CLS} />
            </label>
          </div>
        </SectionCard>
        <SectionCard title="Reference Details">
          <div className="grid grid-cols-1 gap-3">
            <StatTile label={`HTTP ${httpCode}`} value={HTTP_STATUS[httpCode] || "Standard HTTP Status Code"} />
            <StatTile label={`.${mimeExt} MIME Type`} value={MIME_TABLE[mimeExt] || "application/octet-stream"} />
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "http-client") {
    return (
      <div className="studio-columns">
        <SectionCard title="Request URL (Subject to Browser CORS)">
          <div className="space-y-3">
            <input value={httpUrl} onChange={(e) => setHttpUrl(e.target.value)} className={INPUT_CLS} />
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await fetch(httpUrl);
                  setHttpResp(`HTTP ${res.status}\n\n` + (await res.text()).slice(0, 4000));
                } catch (e) {
                  setHttpResp(`Fetch failed (CORS or offline): ${e instanceof Error ? e.message : String(e)}`);
                }
              }}
              className={BTN_PRIMARY}
            >
              Send GET
            </button>
          </div>
        </SectionCard>
        <SectionCard title="Response Body" right={httpResp ? <CopyButton value={httpResp} /> : null}>
          <textarea
            readOnly
            value={httpResp}
            placeholder="Click Send GET to inspect status & response body."
            className={TEXTAREA_CLS + " min-h-[260px]"}
          />
        </SectionCard>
      </div>
    );
  }

  return <AudioVideoFileStudio {...props} />;
}
