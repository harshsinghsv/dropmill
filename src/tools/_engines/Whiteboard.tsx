import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Pencil, Eraser, MoveUpRight, Minus, Square, Circle, Type, Undo2, Redo2, Trash2 } from "lucide-react";
import { downloadBlob, DownloadButton, INPUT_CLS } from "./ui";

const modes = { Pen: Pencil, Eraser, Line: Minus, Arrow: MoveUpRight, Rectangle: Square, Ellipse: Circle, Text: Type };
type Point = { x: number; y: number };
type Mark = { mode: keyof typeof modes | "Clear"; points: Point[]; color: string; size: number; text: string };

function draw(ctx: CanvasRenderingContext2D, mark: Mark) {
  const { mode, points, color, size, text } = mark;
  if (mode === "Clear") {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    return;
  }
  const a = points[0],
    b = points[points.length - 1];
  const dx = b.x - a.x,
    dy = b.y - a.y;
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = size;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.beginPath();
  if (mode === "Text") {
    ctx.font = "600 " + (24 + size * 2) + "px system-ui";
    ctx.fillText(text, b.x, b.y);
  } else if (mode === "Rectangle") ctx.rect(a.x, a.y, dx, dy);
  else if (mode === "Ellipse")
    ctx.ellipse(a.x + dx / 2, a.y + dy / 2, Math.abs(dx / 2), Math.abs(dy / 2), 0, 0, Math.PI * 2);
  else {
    if (mode === "Eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = size * 4;
    }
    ctx.moveTo(a.x, a.y);
    if (mode === "Line" || mode === "Arrow") {
      ctx.lineTo(b.x, b.y);
      if (mode === "Arrow") {
        const angle = Math.atan2(dy, dx);
        for (const r of [angle - 0.5, angle + 0.5]) {
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x - (16 + size) * Math.cos(r), b.y - (16 + size) * Math.sin(r));
        }
      }
    } else {
      for (const p of points) ctx.lineTo(p.x, p.y);
      if (points.length === 1) ctx.lineTo(a.x + 0.01, a.y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

export function Whiteboard() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<Mark | null>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [cursor, setCursor] = useState(0);
  const [mode, setMode] = useState<keyof typeof modes>("Pen");
  const [color, setColor] = useState("#315ce2");
  const [size, setSize] = useState(5);
  const [text, setText] = useState("");
  const [transparent, setTransparent] = useState(false);

  function paint() {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < cursor; i++) draw(ctx, marks[i]);
    if (active.current) draw(ctx, active.current);
  }
  useEffect(paint, [marks, cursor]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || !(e.ctrlKey || e.metaKey))
        return;
      const k = e.key.toLowerCase();
      if (k !== "z" && k !== "y") return;
      e.preventDefault();
      setCursor((n) => Math.min(marks.length, Math.max(0, n + (k === "y" || e.shiftKey ? 1 : -1))));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [marks]);
  function add(mark: Mark) {
    setMarks([...marks.slice(0, cursor), mark]);
    setCursor(cursor + 1);
  }
  function point(e: PointerEvent<HTMLCanvasElement>) {
    const c = e.currentTarget,
      r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * c.width) / r.width, y: ((e.clientY - r.top) * c.height) / r.height };
  }
  function start(e: PointerEvent<HTMLCanvasElement>) {
    if (!e.isPrimary || e.button !== 0 || (mode === "Text" && !text.trim())) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    active.current = { mode, color, size, text, points: [point(e)] };
    paint();
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const m = active.current;
    if (!m || !e.isPrimary) return;
    if (m.mode === "Pen" || m.mode === "Eraser") m.points.push(point(e));
    else m.points[1] = point(e);
    paint();
  }
  function finish(e: PointerEvent<HTMLCanvasElement>) {
    if (!active.current || !e.isPrimary) return;
    move(e);
    add(active.current);
    active.current = null;
  }
  function save() {
    const c = canvas.current!,
      out = document.createElement("canvas");
    out.width = c.width;
    out.height = c.height;
    const ctx = out.getContext("2d")!;
    if (!transparent) {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.drawImage(c, 0, 0);
    out.toBlob((b) => b && downloadBlob(b, "whiteboard.png"));
  }
  return (
    <section className="board">
      <div className="board-bar">
        {(Object.keys(modes) as (keyof typeof modes)[]).map((key) => {
          const Icon = modes[key];
          return (
            <button key={key} title={key} aria-label={key} aria-pressed={key === mode} onClick={() => setMode(key)}>
              <Icon />
              {key === mode && key}
            </button>
          );
        })}
        <input
          type="color"
          aria-label="Ink color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="size-8 mx-2"
        />
        <input
          aria-label="Stroke width"
          type="range"
          min={1}
          max={30}
          value={size}
          onChange={(e) => setSize(+e.target.value)}
          className="w-24"
        />
        <span className="mr-auto">{mode === "Eraser" ? 4 * size : size}px</span>
        <button aria-label="Undo" title="Undo" disabled={!cursor} onClick={() => setCursor(cursor - 1)}>
          <Undo2 />
        </button>
        <button aria-label="Redo" title="Redo" disabled={cursor === marks.length} onClick={() => setCursor(cursor + 1)}>
          <Redo2 />
        </button>
        <button
          aria-label="Clear board"
          title="Clear board"
          disabled={!cursor}
          onClick={() => add({ mode: "Clear", points: [], color, size, text })}
        >
          <Trash2 />
        </button>
      </div>
      {mode === "Text" && (
        <input
          className={INPUT_CLS + " mb-4"}
          aria-label="Label text"
          placeholder="Type a label, then tap the board to place it"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      )}
      <canvas
        ref={canvas}
        width={1600}
        height={900}
        aria-label="Drawing canvas"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={() => {
          active.current = null;
          paint();
        }}
      />
      <div className="mt-4 flex flex-wrap gap-3 justify-between items-center text-xs text-secondary">
        <span>1600 × 900 · {cursor} actions</span>
        <label className="flex gap-2 items-center">
          <input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} />
          Transparent background
        </label>
        <DownloadButton label="Save PNG" onClick={save} />
      </div>
    </section>
  );
}
