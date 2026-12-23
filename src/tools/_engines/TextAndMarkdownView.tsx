import { useEffect, useMemo, useState } from "react";
import { cleanText, convertCase, fancyTransform, generateLorem, redactPii } from "@/engines/text-transforms";
import type { ToolComponentProps } from "@/engines/types";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CopyButton,
  DownloadButton,
  downloadBlob,
  INPUT_CLS,
  PipeBar,
  SectionCard,
  StatTile,
  TEXTAREA_CLS,
} from "./ui";

import DOMPurify from "dompurify";
import { marked } from "marked";
import TurndownService from "turndown";
import { SourceActions, useTextFile } from "./ui";

const toMarkdown = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
function simpleMarkdownToHtml(md: string) {
  return DOMPurify.sanitize(marked.parse(md, { async: false }), {
    FORBID_TAGS: ["style", "img", "video", "audio", "iframe", "form"],
    FORBID_ATTR: ["style"],
  });
}

const withoutCode = (text: string) => text.replace(/^ {0,3}(```|~~~)[\s\S]*?^ {0,3}\1.*$/gm, "");
/** Anchors follow GitHub: punctuation goes, each space becomes a dash, and repeats get -1, -2. */
function markdownToc(text: string) {
  const seen = new Map<string, number>();
  const found = [...withoutCode(text).matchAll(/^(#{1,6})[ \t]+(.+?)[ \t#]*$/gm)];
  const top = Math.min(...found.map((m) => m[1].length));
  return found
    .map(([, hash, raw]) => {
      const name = raw.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]|(?<!\w)_|_(?!\w)/g, "");
      const slug = name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, "").replace(/ /g, "-");
      const n = seen.get(slug) ?? 0;
      seen.set(slug, n + 1);
      return `${"  ".repeat(hash.length - top)}- [${name}](#${slug}${n ? "-" + n : ""})`;
    })
    .join("\n");
}
function markdownLinks(text: string) {
  const body = withoutCode(text);
  const inline = [...body.matchAll(/(!?)\[([^\]]*)\]\(<?((?:[^\s()<>]|\([^\s()]*\))+)>?(?:\s+["'(][^)]*)?\)/g)].map((m) => `${m[1] ? "Image" : "Link"}\t${m[3]}\t${m[2]}`);
  const refs = [...body.matchAll(/^ {0,3}\[([^\]]+)\]:\s*<?(\S+?)>?(?:\s|$)/gm)].map((m) => `Reference\t${m[2]}\t${m[1]}`);
  const bare = [...body.matchAll(/(?<![(<"\w]|\]:\s?)https?:\/\/[^\s<>)]+|<(https?:\/\/[^>\s]+)>/g)].map((m) => `Link\t${m[1] ?? m[0]}\t`);
  return [...inline, ...refs, ...bare].join("\n");
}

export function TextAndMarkdownView({ meta, initialData, onPipe }: ToolComponentProps) {
  const impl = meta.impl;
  const preset = (meta.preset ?? {}) as Record<string, string | number | boolean>;

  const fromHtml = meta.id === "html-to-markdown";
  const [text, setText] = useState(
    initialData?.text ??
      (fromHtml
        ? "<h1>Project notes</h1>\n<p>Bring the <strong>latest draft</strong> to the review.</p>\n<ul>\n  <li>Check the figures</li>\n  <li>Share feedback</li>\n</ul>"
        : impl === "latex-editor"
          ? "f(x) = \\int_{-\\infty}^{\\infty} \\hat{f}(\\xi)\\,e^{2 \\pi i \\xi x}\\,d\\xi"
          : impl === "markdown-editor" || impl === "markdown-tools"
            ? "# Dropmill Document\n\nLocal-first **markdown studio** with *live preview* and `code` support.\n\n- Zero server uploads\n- Runs offline via PWA"
            : "Dropmill Local-First Toolbox\nBuilt with Panora Design Tokens\njohn.doe@example.com\nhttps://dropmill.cv/tools"),
  );
  const fileError = useTextFile(initialData?.files?.[0], setText);
  const [caseMode, setCaseMode] = useState(String(preset.mode || "camel"));
  const [cleanMode, setCleanMode] = useState(String(preset.op || preset.mode || "dedupe"));
  const [fancyMode, setFancyMode] = useState(String(preset.style || "bold"));
  const [repeatCount, setRepeatCount] = useState(3);
  const [repeatSep, setRepeatSep] = useState("\n");
  const [findStr, setFindStr] = useState("local");
  const [replaceStr, setReplaceStr] = useState("offline");
  const [useRegex, setUseRegex] = useState(false);
  const [loremParas, setLoremParas] = useState(3);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const lines = text ? text.split(/\r?\n/).length : 0;
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length;
    const readingMin = Math.max(1, Math.ceil(words / 225));
    return { words, chars, charsNoSpaces, lines, sentences, readingMin };
  }, [text]);

  const [katexHtml, setKatexHtml] = useState("");
  useEffect(() => {
    if (impl !== "latex-editor") return;
    let cancelled = false;
    Promise.all([import("katex"), import("katex/dist/katex.min.css")]).then(([mod]) => {
      if (cancelled) return;
      try {
        setKatexHtml(mod.default.renderToString(text, { displayMode: true, throwOnError: false }));
      } catch {
        setKatexHtml("Invalid LaTeX");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [impl, text]);

  if (impl === "latex-editor") {
    return (
      <div className="editor-pair">
        <SectionCard title="LaTeX / KaTeX Source">
          <textarea value={text} onChange={(e) => setText(e.target.value)} className={TEXTAREA_CLS} />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              "E = mc^2",
              "\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
              "\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}",
            ].map((sample) => (
              <button key={sample} type="button" onClick={() => setText(sample)} className={BTN_SECONDARY}>
                Sample
              </button>
            ))}
          </div>
        </SectionCard>
        <SectionCard
          title="Rendered Equation (Offline KaTeX)"
          right={
            <div className="flex gap-2">
              <CopyButton value={text} label="Copy LaTeX" />
              <DownloadButton
                label="Print / PDF"
                onClick={() => {
                  const win = window.open("", "_blank");
                  if (!win) return;
                  win.document.write(
                    `<!doctype html><html><head><title>LaTeX Export</title></head><body style="padding:40px;font-family:serif;font-size:22px">${katexHtml}</body></html>`,
                  );
                  win.document.close();
                  win.print();
                }}
              />
            </div>
          }
        >
          <div
            className="editor-surface overflow-x-auto py-4 text-center text-foreground"
            dangerouslySetInnerHTML={{ __html: katexHtml }}
          />
        </SectionCard>
      </div>
    );
  }

  if (impl === "lorem-ipsum") {
    const out = generateLorem(loremParas);
    return (
      <div className="studio-columns">
        <SectionCard title="Placeholder controls">
          <div className="space-y-4">
            <label className="block text-[12.5px] font-medium text-foreground">
              Paragraphs ({loremParas})
              <input
                type="range"
                min={1}
                max={15}
                value={loremParas}
                onChange={(e) => setLoremParas(Number(e.target.value))}
                className="mt-2 block min-w-0 w-full accent-[var(--ios-blue)] cursor-pointer"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <StatTile label="Paragraphs" value={loremParas} />
              <StatTile label="Words" value={out.trim().split(/\s+/).length} />
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Generated Placeholder Copy" right={<CopyButton value={out} />}>
          <textarea readOnly value={out} className={TEXTAREA_CLS + " min-h-[280px]"} />
        </SectionCard>
      </div>
    );
  }

  const markdown = impl === "markdown-editor" || impl === "markdown-tools";
  const preview = markdown && ["markdown-editor", "markdown-preview"].includes(meta.id);
  let output = text;
  if (fromHtml)
    output = toMarkdown.turndown(
      DOMPurify.sanitize(text, { FORBID_TAGS: ["style", "script", "iframe", "form"], FORBID_ATTR: ["style"] }),
    );
  else if (meta.id === "markdown-to-html") output = simpleMarkdownToHtml(text);
  else if (meta.id === "markdown-formatter") output = toMarkdown.turndown(simpleMarkdownToHtml(text));
  else if (meta.id === "markdown-link-extractor")
    output = markdownLinks(text);
  else if (meta.id === "markdown-toc") output = markdownToc(text);
  const ext =
    fromHtml || meta.id === "markdown-formatter" || meta.id === "markdown-toc"
      ? "md"
      : meta.id === "markdown-to-html"
        ? "html"
        : "txt";
  if (impl === "case-converter") output = convertCase(text, caseMode);
  else if (impl === "text-cleaner") output = cleanText(text, cleanMode);
  else if (impl === "fancy-text") output = fancyTransform(text, fancyMode);
  else if (impl === "text-repeats")
    output = Array.from({ length: Math.min(500, Math.max(1, repeatCount)) }, () => text).join(repeatSep);
  else if (impl === "find-replace") {
    try {
      const rx = useRegex ? new RegExp(findStr, "g") : new RegExp(findStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      output = text.replace(rx, replaceStr);
    } catch {
      output = text;
    }
  } else if (impl === "line-numbers") {
    output = text
      .split(/\r?\n/)
      .map((l, i) => `${String(i + 1).padStart(3, " ")} | ${l}`)
      .join("\n");
  } else if (impl === "slug-generator") {
    output = text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  } else if (impl === "whitespace-visualizer") {
    output = text.replace(/ /g, "·").replace(/\t/g, "→   ").replace(/\n/g, "↵\n");
  } else if (impl === "text-redactor") {
    output = redactPii(text);
  }

  return (
    <div className="space-y-4">
      {impl === "case-converter" && (
        <div className="flex flex-wrap gap-1.5">
          {["camel", "pascal", "snake", "kebab", "constant", "title", "sentence", "upper", "lower", "dot", "path"].map(
            (m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCaseMode(m)}
                className={caseMode === m ? BTN_PRIMARY : BTN_SECONDARY}
              >
                {m}
              </button>
            ),
          )}
        </div>
      )}

      {impl === "text-cleaner" && (
        <div className="flex flex-wrap gap-1.5">
          {[
            "dedupe",
            "sort",
            "reverse",
            "empty",
            "trim",
            "spaces",
            "strip-html",
            "urls",
            "emails",
            "phones",
            "hashtags",
            "mentions",
            "numbers",
            "shuffle",
          ].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setCleanMode(m)}
              className={cleanMode === m ? BTN_PRIMARY : BTN_SECONDARY}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      {impl === "fancy-text" && (
        <div className="flex flex-wrap gap-1.5">
          {["bold", "italic", "cursive", "bubble", "small-caps", "upside-down", "strikethrough", "plain"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFancyMode(m)}
              className={fancyMode === m ? BTN_PRIMARY : BTN_SECONDARY}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      {impl === "text-repeats" && (
        <div className="grid grid-cols-2 gap-3">
          <SectionCard title="Repeat Count">
            <input
              type="number"
              min={1}
              max={500}
              value={repeatCount}
              onChange={(e) => setRepeatCount(Number(e.target.value))}
              className={INPUT_CLS}
            />
          </SectionCard>
          <SectionCard title="Separator">
            <input value={repeatSep} onChange={(e) => setRepeatSep(e.target.value)} className={INPUT_CLS} />
          </SectionCard>
        </div>
      )}

      {impl === "find-replace" && (
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <SectionCard title="Find">
            <input value={findStr} onChange={(e) => setFindStr(e.target.value)} className={INPUT_CLS} />
          </SectionCard>
          <SectionCard title="Replace With">
            <input value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} className={INPUT_CLS} />
          </SectionCard>
          <SectionCard title="Options">
            <label className="flex items-center gap-2 text-[12px]">
              <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} /> Regex Mode
            </label>
          </SectionCard>
        </div>
      )}

      {fileError && <p role="alert">{fileError}</p>}
      <div className="editor-pair">
        <SectionCard
          title={fromHtml ? "HTML source" : markdown ? "Markdown source" : "Input text"}
          right={<SourceActions value={text} onChange={setText} />}
        >
          <textarea
            aria-label="Source"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={TEXTAREA_CLS}
          />
        </SectionCard>

        {preview ? (
          <SectionCard
            title="Live HTML Preview"
            right={
              <div className="flex gap-2">
                <CopyButton value={simpleMarkdownToHtml(text)} label="Copy HTML" />
                <DownloadButton
                  label="Save .md"
                  onClick={() => downloadBlob(new Blob([text], { type: "text/markdown" }), "document.md")}
                />
              </div>
            }
          >
            <div
              className="editor-surface rich-preview"
              dangerouslySetInnerHTML={{ __html: simpleMarkdownToHtml(text) }}
            />
          </SectionCard>
        ) : (
          <SectionCard
            title={fromHtml ? "Markdown output" : meta.id === "markdown-to-html" ? "HTML output" : "Output"}
            right={
              <div className="flex gap-2">
                <CopyButton value={output} />
                <DownloadButton
                  label={"Save ." + ext}
                  onClick={() => downloadBlob(new Blob([output], { type: "text/plain" }), meta.id + "." + ext)}
                />
              </div>
            }
          >
            <textarea aria-label="Output" readOnly value={output} className={TEXTAREA_CLS} />
          </SectionCard>
        )}
      </div>

      <div className="text-stats">
        <StatTile label="Words" value={stats.words} />
        <StatTile label="Chars" value={stats.chars} />
        <StatTile label="No Spaces" value={stats.charsNoSpaces} />
        <StatTile label="Lines" value={stats.lines} />
        <StatTile label="Sentences" value={stats.sentences} />
        <StatTile label="Read Time" value={`${stats.readingMin} min`} />
      </div>

      <PipeBar
        targets={[
          { id: "word-counter", label: "Word Counter" },
          { id: "text-to-pdf", label: "Text to PDF" },
          { id: "local-summarizer", label: "AI Summarize" },
        ]}
        onPipe={onPipe}
        getPayload={() => ({ text: output })}
      />
    </div>
  );
}
