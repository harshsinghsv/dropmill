import { useState, useEffect } from "react";
import { BTN_PRIMARY, FileDropZone, SectionCard } from "./ui";

export function ImageStudio({ cutout, file }: { cutout: boolean; file?: File }) {
  const [source, setSource] = useState(file);
  const [amount, setAmount] = useState(cutout ? 42 : 2);
  const [sample, setSample] = useState<string>("");
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState("");
  const [size, setSize] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!source) return;
    const url = URL.createObjectURL(source);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [source]);
  useEffect(() => {
    if (!preview) return;
    let aborted = false,
      output = "";
    setError("");
    setResult("");
    const img = new Image();
    img.src = preview;
    const timer = setTimeout(async () => {
      try {
        await img.decode();
        if (aborted) return;
        const c = document.createElement("canvas");
        const scale = Math.min(
          cutout ? 1 : amount,
          8192 / Math.max(img.width, img.height),
          Math.sqrt(16777216 / (img.width * img.height)),
        );
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, c.width, c.height);
        if (cutout) {
          const pixels = ctx.getImageData(0, 0, c.width, c.height),
            d = pixels.data;
          const [r, g, b] = sample ? [1, 3, 5].map((i) => parseInt(sample.slice(i, i + 2), 16)) : [d[0], d[1], d[2]];
          for (let i = 0; i < d.length; i += 4) {
            const distance = Math.sqrt((d[i] - r) ** 2 + (d[i + 1] - g) ** 2 + (d[i + 2] - b) ** 2);
            d[i + 3] *= Math.max(0, Math.min(1, (distance - amount) / 12));
          }
          ctx.putImageData(pixels, 0, 0);
        }
        setSize(c.width + " × " + c.height + (scale < (cutout ? 1 : amount) ? " · limited to 16 MP / 8192 px" : ""));
        c.toBlob((blob) => {
          if (aborted) return;
          if (!blob) {
            setError("Image export failed. Try a smaller image.");
            return;
          }
          output = URL.createObjectURL(blob);
          setResult(output);
        });
      } catch {
        if (!aborted) setError("Cannot read this image. Try a PNG or JPEG.");
      }
    }, 160);
    return () => {
      clearTimeout(timer);
      aborted = true;
      if (output) URL.revokeObjectURL(output);
    };
  }, [preview, amount, cutout, sample]);
  return (
    <div className="studio-columns">
      <SectionCard title="Original">
        <FileDropZone
          label={source?.name || "Choose an image"}
          accept="image/*"
          onFiles={(files) => {
            setSource(files[0]);
            setSample("");
          }}
        />
        {preview && <img alt="Original" src={preview} className="block max-h-72 mx-auto my-4" />}
        <label className="block text-sm mt-4">
          {cutout ? "Color tolerance" : "Scale"} · {amount}
          {!cutout && "×"}
          <input
            type="range"
            className="block w-full my-3"
            min={cutout ? 0 : 1}
            max={cutout ? 200 : 4}
            value={amount}
            onChange={(e) => setAmount(+e.target.value)}
          />
        </label>
        {cutout && (
          <div className="flex items-center gap-2 text-sm">
            <input
              type="color"
              aria-label="Background color"
              value={sample || "#ffffff"}
              onChange={(e) => setSample(e.target.value)}
            />
            <button onClick={() => setSample("")}>{sample ? "Use top left pixel" : "Using top left pixel"}</button>
          </div>
        )}
      </SectionCard>
      <SectionCard
        title={result ? size : "Preview"}
        right={
          result && (
            <a className={BTN_PRIMARY} href={result} download="result.png">
              Save PNG
            </a>
          )
        }
      >
        {result ? (
          <img alt="Processed" className="checkerboard mx-auto max-h-[55vh]" src={result} />
        ) : (
          <p className="text-sm">{error || (preview ? "Processing…" : "Select an image to preview the result.")}</p>
        )}
      </SectionCard>
    </div>
  );
}
