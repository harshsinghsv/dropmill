import { useEffect, useState } from "react";
import { openPdf, renderPage } from "./forms/pdf.ts";

/** The first pages of a PDF, as pictures. */
export default function PdfPages({ blob, title }: { blob: Blob; title: string }) {
  const [shown, setShown] = useState<{ pages: string[]; total: number }>({ pages: [], total: 0 });
  const [error, setError] = useState("");
  useEffect(() => {
    let closed = false;
    setError("");
    openPdf(blob, async (doc) => {
      const pages: string[] = [];
      for (let n = 1; n <= Math.min(9, doc.numPages) && !closed; n++) pages.push((await renderPage(doc, n, 0.8)).c.toDataURL());
      if (!closed) setShown({ pages, total: doc.numPages });
    }).catch((e) => !closed && setError(e.message));
    return () => {
      closed = true;
    };
  }, [blob]);
  if (error) return <p role="status" className="text-[12px] text-secondary">{title}: {error} There is no preview.</p>;
  if (!shown.total) return null;
  return (
    <div className="space-y-2">
      <p className="text-[12px] text-secondary">
        {title}: {shown.total} page(s){shown.total > 9 ? ", first 9 shown" : ""}
      </p>
      <div className="grid grid-cols-2 @2xl:grid-cols-3 gap-3">
        {shown.pages.map((src, i) => (
          <figure key={i} className="rounded-xl border border-black/10 bg-white p-1.5 text-center">
            <img src={src} alt={`Page ${i + 1}`} className="mx-auto max-h-64 object-contain" />
            <figcaption className="mt-1 text-[10.5px] text-zinc-500">{i + 1}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
