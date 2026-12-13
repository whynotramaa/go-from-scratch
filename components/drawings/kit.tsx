import rough from "roughjs";
import type { Options } from "roughjs/bin/core";
import { DrawingFrame } from "./DrawingFrame";
import { DoodleFrame } from "./DoodleFrame";

/*
 * Hand-drawn diagrams, rendered on the server. Every shape goes through
 * roughjs with a seed taken from its coordinates, so a drawing looks the same
 * on every load and ships as plain SVG with no client code.
 */

const gen = rough.generator();

export type Tone = "ink" | "accent" | "soft" | "muted" | "ok" | "bad" | "ghost" | "hatch";

const INK = "var(--ink)";
const INK2 = "var(--ink-2)";
const INK3 = "var(--ink-3)";
const ACC = "var(--accent)";
const OK = "#5FCFB4";
const BAD = "#F2766B";
const OK_TEXT = "color-mix(in oklab, #5FCFB4 var(--chip-ink), var(--chip-mix))";
const BAD_TEXT = "color-mix(in oklab, #F2766B var(--chip-ink), var(--chip-mix))";

function strokeOf(t: Tone) {
  return t === "accent" || t === "hatch" ? ACC : t === "ok" ? OK : t === "bad" ? BAD : t === "muted" || t === "ghost" ? INK3 : INK2;
}

function fillOf(t: Tone): Options {
  switch (t) {
    case "accent":
      return { fill: "color-mix(in srgb, var(--accent) 20%, var(--bg))", fillStyle: "solid" };
    case "ok":
      return { fill: "color-mix(in srgb, #5FCFB4 18%, var(--bg))", fillStyle: "solid" };
    case "bad":
      return { fill: "color-mix(in srgb, #F2766B 18%, var(--bg))", fillStyle: "solid" };
    case "hatch":
      return { fill: "color-mix(in srgb, var(--accent) 60%, transparent)", fillStyle: "hachure", hachureGap: 7, fillWeight: 1.1 };
    case "soft":
      return { fill: "color-mix(in srgb, var(--fg) 8%, var(--bg))", fillStyle: "solid" };
    case "ink":
    case "ghost":
      return { fill: "color-mix(in srgb, var(--fg) 3%, var(--bg))", fillStyle: "solid" };
    default:
      return {};
  }
}

function seedOf(...n: number[]) {
  let h = 2166136261;
  for (const v of n) {
    h ^= Math.round(v * 10);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 2147483646) + 1;
}

const round = (d: string) => d.replace(/-?\d+\.\d+/g, (m) => String(Math.round(Number(m) * 10) / 10));

type Drawable = ReturnType<typeof gen.rectangle>;

function Rough({ drawable, dashed, width }: { drawable: Drawable; dashed?: boolean; width?: number }) {
  return (
    <>
      {gen.toPaths(drawable).map((p, i) => (
        <path
          key={i}
          d={round(p.d)}
          stroke={p.stroke === "none" ? "none" : p.stroke}
          strokeWidth={width ?? p.strokeWidth}
          fill={p.fill ?? "none"}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={dashed ? "6 7" : undefined}
          pathLength={dashed ? undefined : 1}
          data-draw={dashed ? undefined : ""}
        />
      ))}
    </>
  );
}

function base(t: Tone, seed: number, extra: Options = {}): Options {
  return {
    seed,
    stroke: strokeOf(t),
    strokeWidth: t === "ghost" ? 1.1 : 1.5,
    roughness: 1.15,
    bowing: 0.9,
    ...fillOf(t),
    ...extra,
  };
}

/* ------------------------------------------------------------------ */
/* Frame                                                               */
/* ------------------------------------------------------------------ */

export function Sketch({
  w = 800,
  h,
  alt,
  caption,
  children,
  narrow,
}: {
  w?: number;
  h: number;
  alt: string;
  caption?: string;
  children: React.ReactNode;
  narrow?: boolean;
}) {
  return (
    <DrawingFrame caption={caption} narrow={narrow}>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={alt} style={{ maxWidth: w }}>
        {children}
      </svg>
    </DrawingFrame>
  );
}

/** A drawing with no frame or caption, for page furniture like the home hero. */
export function Doodle({
  w,
  h,
  alt,
  intro,
  className,
  children,
}: {
  w: number;
  h: number;
  alt: string;
  intro?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <DoodleFrame intro={intro} className={className}>
      <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label={alt}>
        {children}
      </svg>
    </DoodleFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */

type Anchor = "start" | "middle" | "end";

function lines(children: React.ReactNode): React.ReactNode[] {
  const parts = Array.isArray(children) ? children : [children];
  if (parts.every((p) => typeof p === "string" || typeof p === "number")) return parts.join("").split("\n");
  return [children];
}

/** Handwritten annotation. Use "\n" for line breaks. */
export function Hand({
  x,
  y,
  children,
  size = 26,
  anchor = "start",
  tone = "ink",
  rotate = 0,
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  anchor?: Anchor;
  tone?: Tone;
  rotate?: number;
}) {
  const fill = tone === "accent" ? "var(--accent-text)" : tone === "muted" ? INK3 : tone === "ok" ? OK_TEXT : tone === "bad" ? BAD_TEXT : INK;
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontFamily="var(--font-hand)"
      fontSize={size}
      fontWeight={500}
      textAnchor={anchor}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      data-fade=""
    >
      {lines(children).map((l, i) => (
        <tspan key={i} x={x} dy={i ? size * 1.05 : 0}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

/** Code or a small caps label. */
export function Mono({
  x,
  y,
  children,
  size = 15,
  anchor = "start",
  tone = "ink",
  caps,
  weight,
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  anchor?: Anchor;
  tone?: Tone;
  caps?: boolean;
  weight?: number;
}) {
  const fill = tone === "accent" ? "var(--accent-text)" : tone === "muted" ? INK3 : tone === "ok" ? OK_TEXT : tone === "bad" ? BAD_TEXT : INK;
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontFamily="var(--font-mono)"
      fontSize={caps ? size * 0.78 : size}
      letterSpacing={caps ? "0.12em" : undefined}
      textAnchor={anchor}
      fontWeight={weight}
      style={caps ? { textTransform: "uppercase" } : undefined}
      data-fade=""
    >
      {lines(children).map((l, i) => (
        <tspan key={i} x={x} dy={i ? size * 1.45 : 0}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

/* ------------------------------------------------------------------ */
/* Shapes                                                              */
/* ------------------------------------------------------------------ */

export function Box({
  x,
  y,
  w,
  h,
  label,
  sub,
  tone = "ink",
  hand,
  size,
  dashed,
  align = "middle",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  sub?: string;
  tone?: Tone;
  hand?: boolean;
  size?: number;
  dashed?: boolean;
  align?: Anchor;
}) {
  const d = gen.rectangle(x, y, w, h, base(tone, seedOf(x, y, w, h), dashed ? { fill: undefined } : {}));
  const tx = align === "middle" ? x + w / 2 : align === "start" ? x + 16 : x + w - 16;
  const fs = size ?? (hand ? 27 : 15);
  const cy = y + h / 2 + (sub ? -fs * 0.25 : fs * 0.34);
  return (
    <g>
      <Rough drawable={d} dashed={dashed} />
      {label ? (
        hand ? (
          <Hand x={tx} y={cy + (sub ? 0 : 2)} anchor={align} size={fs}>
            {label}
          </Hand>
        ) : (
          <Mono x={tx} y={cy} anchor={align} size={fs} tone={tone === "ghost" ? "muted" : "ink"}>
            {label}
          </Mono>
        )
      ) : null}
      {sub ? (
        <Hand x={tx} y={cy + fs + 8} anchor={align} size={21} tone="muted">
          {sub}
        </Hand>
      ) : null}
    </g>
  );
}

export function Circle({
  cx,
  cy,
  r,
  label,
  tone = "ink",
  hand,
  size,
}: {
  cx: number;
  cy: number;
  r: number;
  label?: string;
  tone?: Tone;
  hand?: boolean;
  size?: number;
}) {
  const d = gen.circle(cx, cy, r * 2, base(tone, seedOf(cx, cy, r)));
  const fs = size ?? (hand ? 25 : 14);
  return (
    <g>
      <Rough drawable={d} />
      {label ? (
        hand ? (
          <Hand x={cx} y={cy + fs * 0.32} anchor="middle" size={fs}>
            {label}
          </Hand>
        ) : (
          <Mono x={cx} y={cy + fs * 0.34} anchor="middle" size={fs}>
            {label}
          </Mono>
        )
      ) : null}
    </g>
  );
}

export function Ellipse({ cx, cy, w, h, tone = "ink", dashed }: { cx: number; cy: number; w: number; h: number; tone?: Tone; dashed?: boolean }) {
  return <Rough drawable={gen.ellipse(cx, cy, w, h, base(tone, seedOf(cx, cy, w, h), { fill: undefined }))} dashed={dashed} />;
}

export function Line({
  points,
  tone = "ink",
  dashed,
  width,
}: {
  points: [number, number][];
  tone?: Tone;
  dashed?: boolean;
  width?: number;
}) {
  const d = gen.linearPath(points, base(tone, seedOf(...points.flat()), { fill: undefined }));
  return <Rough drawable={d} dashed={dashed} width={width} />;
}

export function Path({ d, tone = "ink", dashed, fill }: { d: string; tone?: Tone; dashed?: boolean; fill?: boolean }) {
  const opts = base(fill ? tone : "ink", seedOf(d.length, d.charCodeAt(2) || 0), fill ? {} : { fill: undefined });
  opts.stroke = strokeOf(tone);
  return <Rough drawable={gen.path(d, opts)} dashed={dashed} />;
}

/** Arrow from one point to another, optionally bent into a curve. */
export function Arrow({
  from,
  to,
  bend = 0,
  tone = "ink",
  dashed,
  label,
  at,
  labelSize = 24,
  head = true,
  both,
  anchor = "middle",
}: {
  from: [number, number];
  to: [number, number];
  bend?: number;
  tone?: Tone;
  dashed?: boolean;
  label?: string;
  at?: [number, number];
  labelSize?: number;
  head?: boolean;
  both?: boolean;
  anchor?: Anchor;
}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  const seed = seedOf(x1, y1, x2, y2, bend);
  const opts = base(tone, seed, { fill: undefined, roughness: 0.9, bowing: 0.4 });
  const body = bend ? gen.path(`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`, opts) : gen.line(x1, y1, x2, y2, opts);
  const headAt = (px: number, py: number, fx: number, fy: number, k: number) => {
    const a = Math.atan2(py - fy, px - fx);
    const s = 11;
    const p1: [number, number] = [px - s * Math.cos(a - 0.45), py - s * Math.sin(a - 0.45)];
    const p2: [number, number] = [px - s * Math.cos(a + 0.45), py - s * Math.sin(a + 0.45)];
    return <Rough key={k} drawable={gen.linearPath([p1, [px, py], p2], { ...opts, seed: seed + k })} />;
  };
  const end = bend ? [cx, cy] : [x1, y1];
  const start = bend ? [cx, cy] : [x2, y2];
  const lx = at?.[0] ?? cx + nx * 14;
  const ly = at?.[1] ?? cy + ny * 14;
  return (
    <g>
      <Rough drawable={body} dashed={dashed} />
      {head ? headAt(x2, y2, end[0], end[1], 1) : null}
      {both ? headAt(x1, y1, start[0], start[1], 2) : null}
      {label ? (
        <Hand x={lx} y={ly} anchor={anchor} size={labelSize} tone={tone === "accent" ? "accent" : "ink"}>
          {label}
        </Hand>
      ) : null}
    </g>
  );
}

/** A row (or column) of memory cells, like an array or a stack of frames. */
export function Cells({
  x,
  y,
  items,
  cw = 58,
  ch = 50,
  hl = [],
  dim = [],
  index,
  vertical,
  tone = "accent",
  size = 15,
}: {
  x: number;
  y: number;
  items: string[];
  cw?: number;
  ch?: number;
  hl?: number[];
  dim?: number[];
  index?: boolean | string[];
  vertical?: boolean;
  tone?: Tone;
  size?: number;
}) {
  return (
    <g>
      {items.map((it, i) => {
        const bx = vertical ? x : x + i * cw;
        const by = vertical ? y + i * ch : y;
        const t: Tone = hl.includes(i) ? tone : dim.includes(i) ? "ghost" : "ink";
        return (
          <g key={i}>
            <Rough drawable={gen.rectangle(bx, by, cw, ch, base(t, seedOf(bx, by, cw, ch, i)))} />
            <Mono x={bx + cw / 2} y={by + ch / 2 + size * 0.34} anchor="middle" size={size} tone={dim.includes(i) ? "muted" : "ink"}>
              {it}
            </Mono>
            {index ? (
              <Mono
                x={vertical ? bx - 12 : bx + cw / 2}
                y={vertical ? by + ch / 2 + 5 : by + ch + 22}
                anchor={vertical ? "end" : "middle"}
                size={13}
                tone="muted"
              >
                {Array.isArray(index) ? index[i] : String(i)}
              </Mono>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/** A square bracket under (or over) a span, with a label. */
export function Brace({
  x1,
  x2,
  y,
  label,
  up,
  tone = "ink",
  size = 24,
}: {
  x1: number;
  x2: number;
  y: number;
  label?: string;
  up?: boolean;
  tone?: Tone;
  size?: number;
}) {
  const k = up ? -10 : 10;
  return (
    <g>
      <Line points={[[x1, y - k], [x1, y], [x2, y], [x2, y - k]]} tone={tone} />
      {label ? (
        <Hand x={(x1 + x2) / 2} y={up ? y - 14 : y + size + 6} anchor="middle" size={size} tone={tone === "accent" ? "accent" : "ink"}>
          {label}
        </Hand>
      ) : null}
    </g>
  );
}

/** A sticky note with handwriting on it. */
export function Note({
  x,
  y,
  w,
  h,
  children,
  rotate = -2,
  size = 25,
  tone = "accent",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  children: string;
  rotate?: number;
  size?: number;
  tone?: Tone;
}) {
  const d = gen.rectangle(x, y, w, h, {
    seed: seedOf(x, y, w),
    stroke: "none",
    fill: tone === "accent" ? "color-mix(in srgb, var(--accent) 26%, transparent)" : "color-mix(in srgb, var(--fg) 9%, transparent)",
    fillStyle: "solid",
    roughness: 1.4,
  });
  return (
    <g transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
      <Rough drawable={d} />
      <Hand x={x + 14} y={y + size + 8} size={size}>
        {children}
      </Hand>
    </g>
  );
}

/** A small hand-drawn check or cross. */
export function Mark({ x, y, ok = true, s = 14 }: { x: number; y: number; ok?: boolean; s?: number }) {
  return ok ? (
    <Line points={[[x - s * 0.7, y], [x - s * 0.15, y + s * 0.6], [x + s * 0.8, y - s * 0.7]]} tone="ok" width={2.2} />
  ) : (
    <g>
      <Line points={[[x - s * 0.6, y - s * 0.6], [x + s * 0.6, y + s * 0.6]]} tone="bad" width={2.2} />
      <Line points={[[x + s * 0.6, y - s * 0.6], [x - s * 0.6, y + s * 0.6]]} tone="bad" width={2.2} />
    </g>
  );
}
