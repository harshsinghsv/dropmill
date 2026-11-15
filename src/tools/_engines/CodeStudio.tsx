import { useEffect, useRef, useState } from "react";
import { BTN_SECONDARY, CopyButton, FileDropZone, INPUT_CLS, SectionCard, TEXTAREA_CLS } from "./ui";

export function Barcode({ format, initial }: { format: string; initial?: string }) {
  const [kind, setKind] = useState(format === "upca" ? "UPC" : format.toUpperCase() || "CODE128");
  const [text, setText] = useState(
    initial || (kind === "UPC" ? "12345678901" : kind === "EAN13" ? "123456789012" : "DROPMILL-128"),
  );
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let disposed = false;
    setImage("");
    setError("");
    import("jsbarcode")
      .then(({ default: encode }) => {
        if (disposed) return;
        if (!text.trim() || text.length > 160) throw Error();
        const c = document.createElement("canvas");
        encode(c, text, { format: kind, margin: 24, height: 120 });
        setImage(c.toDataURL());
      })
      .catch(() => {
        if (!disposed) setError("Check the length, characters and check digit for " + kind + ".");
      });
    return () => {
      disposed = true;
    };
  }, [kind, text]);
  return (
    <div className="studio-columns">
      <SectionCard title="Barcode data">
        <input aria-label="Barcode data" className={INPUT_CLS} value={text} onChange={(e) => setText(e.target.value)} />
        <select aria-label="Symbology" className="studio-select" value={kind} onChange={(e) => setKind(e.target.value)}>
          {["CODE128", "EAN13", "UPC", "EAN8", "CODE39"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <p role="alert">{error}</p>
      </SectionCard>
      <SectionCard
        title="Preview"
        right={
          image && (
            <a href={image} download="barcode.png" className={BTN_SECONDARY}>
              Save PNG
            </a>
          )
        }
      >
        {image && <img src={image} className="mx-auto" alt="Barcode" />}
      </SectionCard>
    </div>
  );
}

export function QrReader({ file }: { file?: File }) {
  const [source, setSource] = useState(file);
  const [result, setResult] = useState("");
  const [message, setMessage] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!live && !source) return;
    let closed = false,
      stream: MediaStream | undefined,
      timer = 0;
    setResult("");
    setMessage("Scanning…");
    (async () => {
      const { default: decode } = await import("jsqr");
      if (closed) return;
      const canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      function scan(img: CanvasImageSource, w: number, h: number) {
        const scale = Math.min(1, 2400 / Math.max(w, h));
        canvas.width = w * scale;
        canvas.height = h * scale;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const match = decode(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
        if (match) {
          setResult(match.data);
          setMessage("QR code found");
          setLive(false);
        }
        return !!match;
      }
      if (live) {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } });
        if (closed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        if (closed) return;
        timer = window.setInterval(() => {
          if (v.videoWidth) scan(v, v.videoWidth, v.videoHeight);
        }, 350);
      } else if (source) {
        const img = await createImageBitmap(source);
        try {
          if (!closed && !scan(img, img.width, img.height)) setMessage("No QR code found. Try a sharper image.");
        } finally {
          img.close();
        }
      }
    })().catch((e) => {
      if (!closed) {
        setMessage(String(e));
        setLive(false);
      }
    });
    return () => {
      closed = true;
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [source, live]);
  return (
    <div className="studio-columns">
      <SectionCard title="Scan a QR code">
        {live ? (
          <video ref={video} muted playsInline />
        ) : (
          <FileDropZone accept="image/*" label={source?.name || "Choose an image"} onFiles={(f) => setSource(f[0])} />
        )}
        <button
          className={BTN_SECONDARY + " mt-3"}
          onClick={() => {
            setSource(undefined);
            setMessage("");
            setLive(!live);
          }}
        >
          {live ? "Stop camera" : "Scan with camera"}
        </button>
      </SectionCard>
      <SectionCard title="Decoded text" right={result && <CopyButton value={result} />}>
        <p role="status" className="text-sm mb-2">
          {message}
        </p>
        <textarea readOnly aria-label="Decoded text" className={TEXTAREA_CLS} value={result} />
      </SectionCard>
    </div>
  );
}
