// Generates the chapter prints in public/art/NN.svg.
//
// Each print is a two-ink halftone, like a risograph: the chapter's accent and
// a cream ink on dark, grainy paper. Scenes come from the metaphor each chapter
// opens with. Halftone dots are bucketed by size into a few <path> elements
// (zero-length round-capped segments), so a print stays around 20-40 KB.
//
// Run: bun scripts/gen-art.ts
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 480;
const H = 720;
const CREAM = "#EFE6D2";

// ---------- colour ----------
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const mix = (a: string, b: string, t: number) => toHex(hex(a).map((v, i) => v * t + hex(b)[i] * (1 - t)));

// ---------- shapes ----------
type Pt = [number, number];
type Shape =
  | { k: "rect"; x: number; y: number; w: number; h: number }
  | { k: "circle"; cx: number; cy: number; r: number }
  | { k: "ellipse"; cx: number; cy: number; rx: number; ry: number }
  | { k: "poly"; pts: Pt[] };

const rect = (x: number, y: number, w: number, h: number): Shape => ({ k: "rect", x, y, w, h });
const circle = (cx: number, cy: number, r: number): Shape => ({ k: "circle", cx, cy, r });
const ellipse = (cx: number, cy: number, rx: number, ry: number): Shape => ({ k: "ellipse", cx, cy, rx, ry });
const poly = (...pts: Pt[]): Shape => ({ k: "poly", pts });

function inside(s: Shape, x: number, y: number): boolean {
  switch (s.k) {
    case "rect":
      return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
    case "circle":
      return (x - s.cx) ** 2 + (y - s.cy) ** 2 <= s.r ** 2;
    case "ellipse":
      return ((x - s.cx) / s.rx) ** 2 + ((y - s.cy) / s.ry) ** 2 <= 1;
    case "poly": {
      let c = false;
      const p = s.pts;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
      }
      return c;
    }
  }
}

function bbox(s: Shape): [number, number, number, number] {
  switch (s.k) {
    case "rect":
      return [s.x, s.y, s.x + s.w, s.y + s.h];
    case "circle":
      return [s.cx - s.r, s.cy - s.r, s.cx + s.r, s.cy + s.r];
    case "ellipse":
      return [s.cx - s.rx, s.cy - s.ry, s.cx + s.rx, s.cy + s.ry];
    case "poly": {
      const xs = s.pts.map((p) => p[0]);
      const ys = s.pts.map((p) => p[1]);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    }
  }
}

function svgShape(s: Shape, attrs: string): string {
  switch (s.k) {
    case "rect":
      return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" ${attrs}/>`;
    case "circle":
      return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" ${attrs}/>`;
    case "ellipse":
      return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" ${attrs}/>`;
    case "poly":
      return `<polygon points="${s.pts.map((p) => p.map((v) => +v.toFixed(1)).join(",")).join(" ")}" ${attrs}/>`;
  }
}

// ---------- density ----------
type Dens = number | ((x: number, y: number) => number);
const lin = (x0: number, y0: number, d0: number, x1: number, y1: number, d1: number): Dens => (x, y) => {
  const dx = x1 - x0, dy = y1 - y0;
  const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return d0 + (d1 - d0) * t;
};
const rad = (cx: number, cy: number, r: number, d0: number, d1: number): Dens => (x, y) => {
  const t = Math.min(1, Math.hypot(x - cx, y - cy) / r);
  return d0 + (d1 - d0) * t;
};

// ---------- a print ----------
type Ink = "accent" | "cream";

class Print {
  parts: string[] = [];
  constructor(public accent: string, public seed: number) {}
  rnd() {
    // mulberry32
    let t = (this.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  color(ink: Ink | string) {
    return ink === "accent" ? this.accent : ink === "cream" ? CREAM : ink;
  }
  /** Halftone dots inside a shape; density 0..1 sets dot area. */
  tone(s: Shape, d: Dens, ink: Ink = "accent", cell = 9, angle = 45, opacity = 1) {
    const [x0, y0, x1, y1] = bbox(s);
    const a = (angle * Math.PI) / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    const buckets = new Map<number, string[]>();
    // Walk a rotated grid that covers the bbox.
    const R = Math.hypot(W, H);
    for (let u = -R; u <= R; u += cell) {
      for (let v = -R; v <= R; v += cell) {
        const x = W / 2 + u * ca - v * sa;
        const y = H / 2 + u * sa + v * ca;
        if (x < x0 - 1 || x > x1 + 1 || y < y0 - 1 || y > y1 + 1) continue;
        if (!inside(s, x, y)) continue;
        const dv = typeof d === "number" ? d : d(x, y);
        if (dv <= 0.02) continue;
        // Dot diameter so dot area ~ density * cell area, capped so dots just touch.
        const dia = Math.min(cell * 1.08, Math.sqrt((4 * Math.min(1, dv) * cell * cell) / Math.PI));
        if (dia < 1.1) continue;
        const q = Math.round(dia * 2) / 2;
        const list = buckets.get(q) ?? [];
        list.push(`M${x.toFixed(1)} ${y.toFixed(1)}h0`);
        buckets.set(q, list);
      }
    }
    const col = this.color(ink);
    const op = opacity < 1 ? ` opacity="${opacity}"` : "";
    for (const [dia, segs] of buckets) {
      this.parts.push(`<path d="${segs.join("")}" stroke="${col}" stroke-width="${dia}" stroke-linecap="round"${op}/>`);
    }
    return this;
  }
  fill(s: Shape, ink: Ink | string, opacity = 1) {
    this.parts.push(svgShape(s, `fill="${this.color(ink)}"${opacity < 1 ? ` opacity="${opacity}"` : ""}`));
    return this;
  }
  line(d: string, ink: Ink | string = "cream", w = 2, extra = "") {
    this.parts.push(`<path d="${d}" fill="none" stroke="${this.color(ink)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`);
    return this;
  }
  outline(s: Shape, ink: Ink | string = "cream", w = 2, extra = "") {
    this.parts.push(svgShape(s, `fill="none" stroke="${this.color(ink)}" stroke-width="${w}" stroke-linejoin="round" ${extra}`));
    return this;
  }
  raw(s: string) {
    this.parts.push(s);
    return this;
  }
  render(n: number) {
    const paper = mix(this.accent, "#0a0a0a", 0.1);
    const paperLow = mix(this.accent, "#070707", 0.04);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${paper}"/><stop offset="1" stop-color="${paperLow}"/></linearGradient>
<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${n}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.94 0 0 0 0 0.9 0 0 0 0 0.82 0 0 0 0.09 0"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#p)"/>
<g style="mix-blend-mode:screen">${this.parts.join("\n")}</g>
<rect width="${W}" height="${H}" filter="url(#g)"/>
</svg>
`;
  }
}

// ---------- helpers for scenes ----------
const gear = (cx: number, cy: number, r: number, teeth: number, depth: number): Shape => {
  const pts: Pt[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r - depth;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return poly(...pts);
};
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${p(a0)}A${r} ${r} 0 ${large} 1 ${p(a1)}`;
};
// A soft glow behind the subject, and a ground that stays dark under the text.
const sky = (p: Print, cy = 230, r = 330, d = 0.32) =>
  p.tone(rect(0, 0, W, H), (x, y) => d * (1 - Math.min(1, Math.hypot(x - W / 2, y - cy) / r)) ** 1.6, "accent", 10, 45);

// ---------- scenes ----------
const SCENES: Record<number, (p: Print) => void> = {
  // One good knife, a board, a few cut rounds.
  1: (p) => {
    sky(p, 220, 300, 0.3);
    p.tone(poly([70, 330], [410, 300], [430, 360], [90, 392]), lin(0, 300, 0.75, 0, 392, 0.35), "accent", 8, 30);
    p.line("M70 330L410 300L430 360L90 392Z", "cream", 1.5, 'opacity="0.5"');
    // A chef's knife: flat spine, curved edge to the tip, riveted handle.
    p.raw(`<g transform="translate(150 236) rotate(-24)">
<rect x="-120" y="-15" width="118" height="30" rx="9" fill="${p.accent}"/>
<circle cx="-96" cy="0" r="3.2" fill="${CREAM}"/><circle cx="-62" cy="0" r="3.2" fill="${CREAM}"/><circle cx="-28" cy="0" r="3.2" fill="${CREAM}"/>
<rect x="-4" y="-19" width="12" height="38" rx="2" fill="${CREAM}" opacity="0.75"/>
<path d="M8 -19H200Q250 -17 296 6Q230 34 8 36Z" fill="${CREAM}"/>
<path d="M14 28Q200 30 288 8" fill="none" stroke="#0a0a0a" stroke-width="1.2" opacity="0.35"/>
<path d="M8 -12H190" stroke="#0a0a0a" stroke-width="1" opacity="0.25"/>
</g>`);
    for (const [x, y, r] of [[176, 336, 20], [222, 330, 16], [262, 326, 18], [300, 322, 14]] as const) {
      p.tone(circle(x, y, r), 0.85, "cream", 5, 0).outline(circle(x, y, r), "cream", 1.2);
    }
  },
  // Apothecary shelves of labelled jars.
  2: (p) => {
    sky(p, 200, 340, 0.22);
    const rows = [140, 260, 380];
    for (const y of rows) p.line(`M40 ${y}H440`, "cream", 2);
    let i = 0;
    for (const y of rows) {
      let x = 52;
      while (x < 420) {
        const w = 34 + Math.round(p.rnd() * 26);
        const h = 54 + Math.round(p.rnd() * 40);
        if (x + w > 432) break;
        const round = i++ % 3 === 0;
        if (round) {
          p.tone(circle(x + w / 2, y - w / 2 - 2, w / 2), 0.25 + p.rnd() * 0.6, "accent", 6, 45).outline(circle(x + w / 2, y - w / 2 - 2, w / 2), "cream", 1.4);
        } else {
          p.tone(rect(x, y - h, w, h - 2), lin(0, y - h, 0.15, 0, y, 0.25 + p.rnd() * 0.7), "accent", 6, 45).outline(rect(x, y - h, w, h - 2), "cream", 1.4);
          p.fill(rect(x + 4, y - h - 8, w - 8, 8), "cream");
        }
        p.fill(rect(x + w / 2 - 9, y - (round ? w / 2 + 8 : h / 2 + 6), 18, 10), "cream", 0.9);
        x += w + 10;
      }
    }
  },
  // A train yard at night: rails splitting at one switch.
  3: (p) => {
    p.tone(circle(340, 120, 54), rad(340, 120, 54, 0.95, 0.5), "cream", 6, 0);
    sky(p, 120, 260, 0.2);
    p.tone(rect(0, 300, W, 420), lin(0, 300, 0.03, 0, 600, 0.12), "accent", 10, 45);
    const v: Pt = [240, 250];
    p.line(`M150 720L${v[0] - 6} ${v[1]}M330 720L${v[0] + 6} ${v[1]}`, "cream", 2.5);
    p.line(`M150 720C190 560 300 480 420 420M330 720C350 600 410 520 480 470`, "cream", 2);
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      const y = 700 - t * t * 430;
      const half = 100 - t * 88;
      p.line(`M${240 - half} ${y}H${240 + half}`, "accent", 1.5 + (1 - t) * 2.5, `opacity="${0.35 + t * 0.4}"`);
    }
    p.fill(rect(372, 330, 6, 90), "cream").fill(circle(375, 326, 9), "accent").tone(circle(375, 326, 34), rad(375, 326, 34, 0.6, 0), "accent", 5, 0);
  },
  // A shelf of books and the sliding window in front of part of it.
  4: (p) => {
    sky(p, 240, 320, 0.2);
    p.line("M30 400H450", "cream", 2.5);
    let x = 40;
    while (x < 430) {
      const w = 16 + Math.round(p.rnd() * 18);
      const h = 120 + Math.round(p.rnd() * 110);
      if (x + w > 440) break;
      p.tone(rect(x, 400 - h, w, h), 0.2 + p.rnd() * 0.75, "accent", 5, 90);
      p.line(`M${x + 3} ${400 - h + 14}H${x + w - 3}`, "cream", 1.2, 'opacity="0.7"');
      x += w + 3;
    }
    p.outline(rect(150, 140, 170, 280), "cream", 3).line("M150 120H320M150 440H320", "cream", 1.5, 'stroke-dasharray="4 6"');
    p.line("M160 130L170 120M310 130L300 120", "cream", 1.5);
  },
  // A card with an address, pointing at one house in a row.
  5: (p) => {
    sky(p, 300, 330, 0.18);
    const houses = [40, 120, 200, 280, 360];
    houses.forEach((x, i) => {
      const lit = i === 3;
      p.tone(poly([x, 420], [x, 340], [x + 36, 300], [x + 72, 340], [x + 72, 420]), lit ? 0.75 : 0.28, "accent", 6, 45);
      p.fill(rect(x + 26, 360, 20, 22), lit ? "cream" : mix(p.accent, "#000", 0.25));
    });
    p.fill(poly([96, 120], [300, 96], [316, 222], [112, 246]), "cream");
    p.line("M126 160L270 143M130 186L240 173M134 212L210 203", p.accent, 3);
    p.line("M300 220C330 250 336 280 318 330", "cream", 2, 'stroke-dasharray="2 7"');
    p.line("M310 322L318 334L330 322", "cream", 2);
  },
  // A kitchen line: three stations, steam rising.
  6: (p) => {
    sky(p, 200, 330, 0.22);
    p.tone(rect(20, 360, 440, 40), 0.7, "accent", 6, 0).line("M20 360H460", "cream", 2);
    [100, 240, 380].forEach((x, i) => {
      p.tone(ellipse(x, 330, 54, 30), lin(0, 300, 0.3, 0, 360, 0.9), "accent", 6, 45).outline(ellipse(x, 312, 54, 10), "cream", 2);
      p.line(`M${x - 54} 312V340Q${x} 372 ${x + 54} 340V312`, "cream", 2);
      for (let k = -1; k <= 1; k++) p.line(`M${x + k * 18} 290C${x + k * 18 - 14} 250 ${x + k * 18 + 14} 230 ${x + k * 18} 190`, "cream", 1.6, `opacity="${0.4 + 0.2 * i}"`);
    });
    p.line("M150 150L200 150M290 150L340 150", "cream", 1.5, 'stroke-dasharray="3 6"').line("M196 144L204 150L196 156M336 144L344 150L336 156", "cream", 1.5);
  },
  // Masks at a festival.
  7: (p) => {
    sky(p, 240, 330, 0.25);
    const mask = (cx: number, cy: number, s: number, d: number, ink: Ink) => {
      const sh = poly([cx - 70 * s, cy - 20 * s], [cx, cy - 46 * s], [cx + 70 * s, cy - 20 * s], [cx + 60 * s, cy + 30 * s], [cx, cy + 22 * s], [cx - 60 * s, cy + 30 * s]);
      p.tone(sh, d, ink, 6, 45).outline(sh, "cream", 1.6);
      p.fill(ellipse(cx - 28 * s, cy - 4 * s, 16 * s, 9 * s), "#0a0a0a").fill(ellipse(cx + 28 * s, cy - 4 * s, 16 * s, 9 * s), "#0a0a0a");
    };
    mask(160, 180, 1, 0.35, "accent");
    mask(320, 230, 1.1, 0.7, "accent");
    mask(220, 330, 1.25, 0.9, "cream");
    p.line("M90 150C60 120 70 90 100 80M390 200C430 170 420 140 395 130", "cream", 1.4, 'opacity="0.6"');
  },
  // Climbers on a cliff, a rope clipped through anchors.
  8: (p) => {
    sky(p, 160, 300, 0.2);
    const cliff = poly([0, 0], [250, 0], [232, 90], [276, 150], [250, 230], [300, 300], [262, 380], [244, 470], [300, 720], [0, 720]);
    p.tone(cliff, lin(0, 0, 0.42, 300, 0, 0.12), "accent", 7, 60);
    p.line("M250 0L232 90L276 150L250 230L300 300L262 380L244 470L300 720", "cream", 1.6, 'opacity="0.7"');
    for (const [x0, y0, x1] of [[170, 160, 230], [120, 330, 220], [60, 520, 180]] as const) p.line(`M${x0} ${y0}L${x1} ${y0 - 18}`, "cream", 1.2, 'opacity="0.35"');
    const anchors: Pt[] = [[262, 380], [292, 300], [266, 210], [262, 120]];
    p.line(`M236 480C240 440 250 410 ${anchors[0].join(" ")}S292 330 ${anchors[1].join(" ")}S262 240 ${anchors[2].join(" ")}S256 150 ${anchors[3].join(" ")}`, "cream", 2);
    for (const [x, y] of anchors) p.outline(circle(x, y, 6), "cream", 2).fill(circle(x, y, 2.5), "cream");
    const climber = (x: number, y: number) => p.fill(circle(x, y - 22, 7), "cream").line(`M${x} ${y - 14}V${y + 6}M${x} ${y + 6}L${x - 8} ${y + 22}M${x} ${y + 6}L${x + 9} ${y + 20}M${x} ${y - 8}L${x + 12} ${y - 20}M${x} ${y - 6}L${x - 10} ${y + 2}`, "cream", 3);
    climber(276, 112);
    climber(236, 480);
  },
  // A tailor's pattern piece with adjustable marks.
  9: (p) => {
    sky(p, 240, 330, 0.18);
    // A jacket laid flat on cloth, chalk lines for the adjustable seams.
    p.tone(rect(30, 50, 420, 420), lin(30, 50, 0.12, 450, 470, 0.3), "accent", 7, 30);
    const jacket = poly([200, 110], [280, 110], [360, 150], [420, 330], [388, 342], [340, 222], [338, 430], [142, 430], [140, 222], [92, 342], [60, 330], [120, 150]);
    p.tone(jacket, lin(0, 110, 0.85, 0, 430, 0.55), "accent", 5, 45);
    p.line("M200 110L280 110L360 150L420 330L388 342L340 222L338 430L142 430L140 222L92 342L60 330L120 150Z", "cream", 2.2);
    p.line("M200 110L240 220L280 110M240 220V430", "cream", 1.8);
    for (const y of [270, 320, 370]) p.fill(circle(252, y, 4.5), "cream");
    p.line("M140 222L340 222M142 430L338 430", "cream", 1.2, 'stroke-dasharray="5 6" opacity="0.8"');
    p.line("M120 150L90 128M360 150L392 128", "cream", 1.4, 'stroke-dasharray="3 5"');
    // A tape measure across the bottom.
    p.fill(poly([40, 470], [440, 452], [442, 474], [42, 492]), "cream", 0.95);
    for (let i = 0; i <= 20; i++) {
      const x = 50 + i * 19, y = 470 - i * 0.9;
      p.line(`M${x} ${y}V${y + (i % 5 === 0 ? 12 : 6)}`, "#0a0a0a", 1.2, 'opacity="0.7"');
    }
  },
  // A ramen shop: noren curtains, a lantern, a steaming bowl.
  10: (p) => {
    sky(p, 260, 330, 0.24);
    for (let i = 0; i < 5; i++) p.tone(rect(40 + i * 82, 40, 74, 150), lin(0, 40, 0.9, 0, 190, 0.5), "accent", 6, 0);
    p.line("M30 40H450", "cream", 3);
    p.tone(ellipse(390, 260, 34, 46), rad(390, 260, 46, 0.95, 0.5), "cream", 5, 0).line("M390 206V214M380 306H400", "cream", 2);
    p.tone(circle(390, 260, 90), rad(390, 260, 90, 0.35, 0), "accent", 6, 45);
    p.tone(poly([130, 340], [330, 340], [300, 410], [160, 410]), lin(0, 340, 0.4, 0, 410, 0.95), "accent", 5, 45);
    p.outline(ellipse(230, 340, 100, 14), "cream", 2).line("M175 338C200 330 230 346 280 334", "cream", 1.5);
    p.line("M180 300L262 240M200 300L282 240", "cream", 2.5);
    for (const x of [200, 236, 270]) p.line(`M${x} 316C${x - 12} 290 ${x + 12} 276 ${x} 250`, "cream", 1.4, 'opacity="0.6"');
  },
  // A lantern factory: a belt and lanterns at each stage.
  11: (p) => {
    sky(p, 200, 340, 0.2);
    for (const [x, y, r] of [[120, 110, 30], [250, 80, 24], [370, 130, 34]] as const) {
      p.line(`M${x} 0V${y - r}`, "cream", 1.2).tone(ellipse(x, y, r * 0.8, r), rad(x, y, r, 0.95, 0.55), "accent", 5, 0).tone(circle(x, y, r * 2.4), rad(x, y, r * 2.4, 0.3, 0), "accent", 7, 45);
    }
    p.line("M30 360H450M30 384H450", "cream", 2);
    for (let x = 40; x <= 440; x += 30) p.fill(circle(x, 372, 5), "cream", 0.7);
    const stages: [number, number][] = [[80, 0.25], [190, 0.5], [300, 0.75], [400, 0.95]];
    for (const [x, d] of stages) {
      p.tone(rect(x - 26, 290, 52, 66), d, "accent", 5, 0).outline(rect(x - 26, 290, 52, 66), "cream", 1.4).line(`M${x - 26} 312H${x + 26}M${x - 26} 334H${x + 26}`, "cream", 1, 'opacity="0.6"');
    }
  },
  // A tool shed at golden hour: outlines on the wall, a beam of sun.
  12: (p) => {
    // Pegboard wall, a low sun beam, and tools hanging in their painted outlines.
    p.tone(rect(30, 50, 420, 400), 0.1, "accent", 10, 0);
    for (let x = 50; x < 440; x += 30) for (let y = 70; y < 440; y += 30) p.fill(circle(x, y, 2), "cream", 0.3);
    p.tone(poly([330, 0], [480, 0], [480, 90], [130, 470], [40, 470]), lin(480, 0, 0.55, 60, 470, 0.06), "accent", 8, 45);
    // hammer
    p.fill(rect(84, 120, 76, 30), "cream").fill(rect(114, 150, 16, 170), "accent").outline(rect(114, 150, 16, 170), "cream", 1.4);
    // saw
    p.fill(poly([190, 140], [270, 150], [270, 330], [190, 360]), "cream", 0.95);
    for (let y = 152; y < 330; y += 12) p.fill(poly([270, y], [280, y + 6], [270, y + 12]), "cream", 0.95);
    p.fill(rect(214, 104, 34, 40), "accent").outline(rect(222, 112, 18, 22), "#0a0a0a", 3);
    // wrench
    p.line("M330 170L330 330", "cream", 14);
    p.fill(circle(330, 150, 26), "cream").fill(rect(320, 116, 20, 34), mix(p.accent, "#0a0a0a", 0.1));
    p.fill(circle(330, 344, 16), "cream").fill(circle(330, 344, 7), mix(p.accent, "#0a0a0a", 0.1));
    // screwdriver
    p.fill(rect(386, 130, 26, 80), "accent").line("M399 210V330", "cream", 6).line("M393 330H405", "cream", 3);
    // workbench edge
    p.line("M20 450H460", "cream", 2.5);
  },
  // A dojo: the wooden dummy and an ink circle.
  13: (p) => {
    sky(p, 220, 320, 0.2);
    p.line(arc(240, 230, 150, -60, 250), "cream", 9, 'opacity="0.9"').line(arc(240, 230, 150, -64, -54), "cream", 5);
    p.tone(rect(214, 120, 52, 290), lin(214, 0, 0.95, 266, 0, 0.45), "accent", 5, 0).outline(rect(214, 120, 52, 290), "cream", 1.4);
    p.fill(rect(150, 190, 70, 12), "cream").fill(rect(260, 220, 70, 12), "cream").fill(rect(210, 300, 60, 12), "cream");
    p.line("M40 410H440M70 430H410", "cream", 1.5, 'opacity="0.6"');
  },
  // A harbour: stacked containers and a crane.
  14: (p) => {
    sky(p, 160, 300, 0.18);
    p.line("M330 400V70H130M330 70L380 120M150 70V160", "cream", 3).line("M150 160V200", "cream", 1.2);
    p.fill(rect(130, 200, 40, 20), "cream");
    const cols = 6, rows = 5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r < 2 && c > 3) continue;
        const x = 40 + c * 66, y = 390 - r * 34;
        p.tone(rect(x, y - 30, 62, 30), 0.2 + ((r * 7 + c * 3) % 9) / 11, "accent", 5, 90).outline(rect(x, y - 30, 62, 30), "cream", 1);
      }
    }
    for (let i = 0; i < 6; i++) p.line(`M${20 + (i % 2) * 30} ${420 + i * 14}H${460 - (i % 3) * 40}`, "cream", 1.2, `opacity="${0.6 - i * 0.08}"`);
  },
  // A city at night from a high window.
  15: (p) => {
    p.tone(circle(360, 100, 42), 0.95, "cream", 5, 0);
    sky(p, 120, 300, 0.22);
    const blds: [number, number, number][] = [[20, 70, 230], [94, 60, 300], [158, 84, 200], [246, 56, 330], [306, 76, 250], [386, 80, 280]];
    for (const [x, w, h] of blds) {
      p.tone(rect(x, 420 - h, w, h), lin(0, 420 - h, 0.35, 0, 420, 0.75), "accent", 5, 45);
      for (let y = 420 - h + 14; y < 404; y += 18) {
        for (let wx = x + 8; wx < x + w - 10; wx += 14) if (p.rnd() < 0.3) p.fill(rect(wx, y, 6, 8), "cream", 0.9);
      }
    }
    p.line("M0 420H480", "cream", 1.5);
  },
  // An office building in section, the basement crew at work.
  16: (p) => {
    sky(p, 360, 300, 0.18);
    p.outline(rect(80, 60, 320, 260), "cream", 2).line("M80 125H400M80 190H400M80 255H400", "cream", 1.4, 'opacity="0.7"');
    for (let y = 75; y < 320; y += 65) for (let x = 100; x < 390; x += 46) p.fill(rect(x, y, 26, 34), "accent", 0.35);
    p.line("M40 320H440", "cream", 3);
    p.tone(rect(80, 330, 320, 110), lin(0, 330, 0.95, 0, 440, 0.5), "accent", 5, 45);
    p.fill(gear(180, 385, 34, 10, 8), "cream").fill(circle(180, 385, 10), mix(p.accent, "#000", 0.6));
    p.fill(gear(250, 400, 22, 8, 6), "cream", 0.8);
    p.line("M320 440L320 410L345 410L345 385L370 385L370 360L395 360", "cream", 2);
  },
  // A mechanic's gauge and an engine's gears.
  17: (p) => {
    sky(p, 220, 300, 0.2);
    p.tone(circle(240, 220, 130), rad(240, 220, 130, 0.15, 0.6), "accent", 6, 45).outline(circle(240, 220, 130), "cream", 2.5);
    for (let i = 0; i <= 20; i++) {
      const a = ((140 + i * 13) * Math.PI) / 180;
      const r0 = i % 5 === 0 ? 100 : 110;
      p.line(`M${240 + r0 * Math.cos(a)} ${220 + r0 * Math.sin(a)}L${240 + 120 * Math.cos(a)} ${220 + 120 * Math.sin(a)}`, "cream", i % 5 === 0 ? 3 : 1.5);
    }
    p.line(arc(240, 220, 112, 350, 400), p.accent, 8);
    p.line("M240 220L330 160", "cream", 4).fill(circle(240, 220, 12), "cream");
    p.tone(gear(110, 400, 46, 12, 9), 0.85, "accent", 5, 0).fill(circle(110, 400, 12), "#0a0a0a");
    p.outline(gear(370, 410, 36, 10, 8), "cream", 2);
  },
  // The workshop's back room: pegboard, a saw blade, a hanging lamp.
  18: (p) => {
    for (let x = 40; x < 450; x += 24) for (let y = 60; y < 420; y += 24) p.fill(circle(x, y, 2.2), "cream", 0.25);
    p.line("M240 0V70", "cream", 1.5).fill(poly([210, 70], [270, 70], [290, 100], [190, 100]), "cream");
    p.tone(poly([190, 100], [290, 100], [420, 440], [60, 440]), lin(0, 100, 0.55, 0, 440, 0.05), "accent", 7, 45);
    p.tone(gear(240, 300, 80, 24, 9), rad(240, 300, 80, 0.4, 0.9), "accent", 5, 0).outline(gear(240, 300, 80, 24, 9), "cream", 1.4).fill(circle(240, 300, 14), "cream");
    p.line("M90 140L130 260M84 150L96 146", "cream", 3).line("M380 130V250M366 130H394M372 250H388", "cream", 3);
  },
  // Learning the accent: two speech bubbles.
  19: (p) => {
    sky(p, 220, 320, 0.22);
    p.tone(poly([60, 90], [330, 90], [330, 240], [150, 240], [110, 290], [116, 240], [60, 240]), lin(60, 90, 0.85, 330, 240, 0.45), "accent", 6, 45);
    p.line("M60 90H330V240H150L110 290L116 240H60Z", "cream", 1.6);
    p.fill(poly([160, 280], [420, 280], [420, 410], [380, 410], [390, 455], [340, 410], [160, 410]), "cream", 0.95);
    p.line("M190 320H380M190 350H350M190 380H300", p.accent, 4);
    p.raw(`<text x="92" y="190" font-family="Georgia,serif" font-size="110" fill="${CREAM}">“</text>`);
  },
};

// ---------- main ----------
const chapters = readdirSync("content/chapters").filter((f) => /^\d\d-.*\.mdx$/.test(f)).sort();
mkdirSync("public/art", { recursive: true });
for (const f of chapters) {
  const n = parseInt(f.slice(0, 2), 10);
  const accent = /accent:\s*"(#[0-9A-Fa-f]{6})"/.exec(readFileSync(join("content/chapters", f), "utf8"))![1];
  const scene = SCENES[n];
  if (!scene) throw new Error(`no scene for chapter ${n}`);
  const p = new Print(accent, n * 7919);
  scene(p);
  const svg = p.render(n);
  writeFileSync(`public/art/${String(n).padStart(2, "0")}.svg`, svg);
  console.log(f, (svg.length / 1024).toFixed(1) + " KB");
}
