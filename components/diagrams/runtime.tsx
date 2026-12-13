"use client";

import { motion } from "motion/react";
import { Figure, ArrowDefs, INK, INK2, INK3, LINE, SURFACE, MONO, ON_ACCENT } from "./Frame";

const spring = { type: "spring", stiffness: 240, damping: 30 } as const;

/* ================================================================== */
/* GMP scheduler                                                        */
/* ================================================================== */

type Proc = { m: string; running: string | null; queue: string[] };
type GmpState = { code: string; ps: Proc[]; global: string[]; blocked: { m: string; g: string } | null; note: string };

const GMP: GmpState[] = [
  { code: "GOMAXPROCS=2", ps: [{ m: "M0", running: "G1", queue: ["G3", "G4", "G5", "G6"] }, { m: "M1", running: "G2", queue: ["G7"] }], global: [], blocked: null, note: "Two Ps, each owned by an OS thread (M) running one goroutine (G), each with a local run queue." },
  { code: "G1: os.ReadFile(...) // slow syscall", ps: [{ m: "M2", running: "G3", queue: ["G4", "G5", "G6"] }, { m: "M1", running: "G2", queue: ["G7"] }], global: [], blocked: { m: "M0", g: "G1" }, note: "M0 is stuck in the kernel with G1. The runtime hands P0 to another thread, M2, which keeps running Go code." },
  { code: "G2 finishes, G7 finishes", ps: [{ m: "M2", running: "G3", queue: ["G4", "G5", "G6"] }, { m: "M1", running: null, queue: [] }], global: [], blocked: { m: "M0", g: "G1" }, note: "P1 has nothing left to do." },
  { code: "P1 steals work", ps: [{ m: "M2", running: "G3", queue: ["G4"] }, { m: "M1", running: "G5", queue: ["G6"] }], global: [], blocked: { m: "M0", g: "G1" }, note: "An idle P steals half of another P's queue instead of going to sleep." },
  { code: "G1's syscall returns", ps: [{ m: "M2", running: "G3", queue: ["G4"] }, { m: "M1", running: "G5", queue: ["G6"] }], global: ["G1"], blocked: null, note: "G1 is runnable again. With no P free, it goes on the global queue and M0 parks." },
];

export function SchedulerDiagram() {
  return (
    <Figure
      caption="The Go scheduler multiplexes many goroutines (G) onto a few OS threads (M) through processors (P). Each P has its own run queue, and idle Ps steal work."
      description="Five steps. Two processors each run a goroutine on a thread and hold a local run queue. When G1 enters a slow system call, its thread M0 blocks, and the runtime hands processor P0 to a new thread M2 so other goroutines keep running. When P1 runs out of work it steals half of P0's queue. When G1's system call returns, G1 is placed on the global run queue."
      steps={GMP.map((s) => ({ label: s.code, state: s.note }))}
      playMs={2400}
    >
      {(i) => {
        const st = GMP[i];
        const G = (g: string, x: number, y: number, hot = false) => (
          <motion.g key={g} layoutId={g} initial={false} animate={{ x, y }} transition={spring}>
            <circle cx={0} cy={0} r={17} fill={hot ? "var(--accent)" : SURFACE} stroke={hot ? "none" : "color-mix(in srgb, var(--fg) 25%, transparent)"} />
            <text x={0} y={4.5} textAnchor="middle" fontFamily={MONO} fontSize="12" fill={hot ? ON_ACCENT : INK}>
              {g}
            </text>
          </motion.g>
        );
        const all: React.ReactNode[] = [];
        st.ps.forEach((p, j) => {
          const x0 = 40 + j * 380;
          if (p.running) all.push(G(p.running, x0 + 170, 120, true));
          p.queue.forEach((g, k) => all.push(G(g, x0 + 60 + k * 44, 260)));
        });
        st.global.forEach((g, k) => all.push(G(g, 330 + k * 44, 352)));
        if (st.blocked) all.push(G(st.blocked.g, 760, 60));
        return (
          <svg viewBox="0 0 820 390" className="w-full" role="presentation">
            <text x={40} y={22} fill="var(--accent-text)" fontFamily={MONO} fontSize="14">
              {st.code}
            </text>
            {st.ps.map((p, j) => {
              const x0 = 40 + j * 380;
              return (
                <g key={j}>
                  <rect x={x0} y={70} width={340} height={100} rx={10} fill="transparent" stroke={LINE} />
                  <text x={x0 + 16} y={96} fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">
                    P{j}
                  </text>
                  <motion.text key={p.m} initial={{ opacity: 0 }} animate={{ opacity: 1 }} x={x0 + 16} y={150} fill={INK} fontFamily={MONO} fontSize="14">
                    {p.m}
                  </motion.text>
                  <text x={x0 + 50} y={150} fill={INK3} fontFamily={MONO} fontSize="11">
                    thread
                  </text>
                  {!p.running ? (
                    <text x={x0 + 150} y={125} fill={INK3} fontFamily={MONO} fontSize="12">
                      idle
                    </text>
                  ) : null}
                  <text x={x0 + 16} y={222} fill={INK3} fontFamily={MONO} fontSize="11" letterSpacing="1.2">
                    LOCAL RUN QUEUE
                  </text>
                  <rect x={x0 + 30} y={236} width={310} height={48} rx={24} fill="transparent" stroke={LINE} strokeDasharray="3 5" />
                </g>
              );
            })}
            <text x={40} y={357} fill={INK3} fontFamily={MONO} fontSize="11" letterSpacing="1.2">
              GLOBAL RUN QUEUE
            </text>
            <rect x={300} y={328} width={240} height={48} rx={24} fill="transparent" stroke={LINE} strokeDasharray="3 5" />
            {st.blocked ? (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <text x={660} y={30} fill={INK2} fontFamily={MONO} fontSize="12">
                  {st.blocked.m} in syscall
                </text>
              </motion.g>
            ) : null}
            {all}
          </svg>
        );
      }}
    </Figure>
  );
}

/* ================================================================== */
/* Channels                                                             */
/* ================================================================== */

type ChanState = { code: string; buf: (number | null)[]; sender: "running" | "blocked" | "done"; receiver: "running" | "blocked" | "waiting" | "got"; got?: number; moving?: number; note: string };

const UNBUFFERED: ChanState[] = [
  { code: "ch := make(chan int)", buf: [], sender: "running", receiver: "waiting", note: "No buffer at all. A send needs a receiver standing at the other end." },
  { code: "ch <- 1  // sender", buf: [], sender: "blocked", receiver: "waiting", moving: 1, note: "The sender arrives first and blocks, holding the value." },
  { code: "v := <-ch  // receiver", buf: [], sender: "done", receiver: "got", got: 1, note: "The receiver arrives. The value is handed over directly, and both goroutines carry on." },
];

const BUFFERED: ChanState[] = [
  { code: "ch := make(chan int, 2)", buf: [null, null], sender: "running", receiver: "waiting", note: "Two empty slots." },
  { code: "ch <- 1", buf: [1, null], sender: "running", receiver: "waiting", note: "Room in the buffer, so the send completes at once." },
  { code: "ch <- 2", buf: [1, 2], sender: "running", receiver: "waiting", note: "Still room. Buffer is now full." },
  { code: "ch <- 3", buf: [1, 2], sender: "blocked", receiver: "waiting", moving: 3, note: "Full. The sender blocks until someone receives." },
  { code: "v := <-ch", buf: [2, 3], sender: "done", receiver: "got", got: 1, note: "The receiver takes 1 from the front. That frees a slot, so the blocked send of 3 completes." },
];

export function ChannelDiagram({ buffered = 0 }: { buffered?: number }) {
  const steps = buffered ? BUFFERED : UNBUFFERED;
  return (
    <Figure
      caption={
        buffered
          ? "A buffered channel is a small queue. Sends only block when it is full; receives only block when it is empty."
          : "An unbuffered channel has no storage. Every send waits for a receive, so the handoff is also a moment of synchronisation."
      }
      description={steps.map((s, i) => `Step ${i + 1}: ${s.code}. ${s.note}`).join(" ")}
      steps={steps.map((s) => ({ label: s.code, state: s.note }))}
    >
      {(i) => {
        const st = steps[i];
        const statusColor = (s: string) => (s === "blocked" ? "var(--accent)" : s === "waiting" ? INK3 : INK2);
        return (
          <svg viewBox="0 0 800 230" className="w-full" role="presentation">
            <ArrowDefs id="ch" />
            <text x={40} y={24} fill="var(--accent-text)" fontFamily={MONO} fontSize="14">
              {st.code}
            </text>
            {/* sender */}
            <rect x={40} y={80} width={150} height={92} rx={10} fill={SURFACE} stroke={st.sender === "blocked" ? "var(--accent)" : LINE} />
            <text x={58} y={108} fill={INK} fontFamily={MONO} fontSize="14">sender</text>
            <text x={58} y={152} fill={statusColor(st.sender)} fontFamily={MONO} fontSize="12">{st.sender}</text>
            {/* receiver */}
            <rect x={610} y={80} width={150} height={92} rx={10} fill={SURFACE} stroke={LINE} />
            <text x={628} y={108} fill={INK} fontFamily={MONO} fontSize="14">receiver</text>
            <text x={628} y={152} fill={statusColor(st.receiver)} fontFamily={MONO} fontSize="12">
              {st.receiver === "got" ? `v = ${st.got}` : st.receiver}
            </text>
            {/* the pipe */}
            <path d="M 200 126 L 600 126" stroke={LINE} strokeWidth="1" strokeDasharray="3 5" markerEnd="url(#ch)" />
            {buffered ? (
              st.buf.map((v, j) => (
                <g key={j}>
                  <rect x={330 + j * 74} y={98} width={62} height={56} rx={6} fill={v === null ? "var(--code)" : SURFACE} stroke="color-mix(in srgb, var(--fg) 20%, transparent)" />
                  <motion.text key={`${j}-${v}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={spring} x={361 + j * 74} y={132} textAnchor="middle" fill={v === null ? INK3 : INK} fontFamily={MONO} fontSize="16">
                    {v === null ? "·" : v}
                  </motion.text>
                </g>
              ))
            ) : (
              <text x={400} y={112} textAnchor="middle" fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">
                NO BUFFER
              </text>
            )}
            {st.moving !== undefined ? (
              <motion.g key={`m${i}`} initial={{ x: 0, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                <circle cx={232} cy={126} r={16} fill="var(--accent)" />
                <text x={232} y={131} textAnchor="middle" fill={ON_ACCENT} fontFamily={MONO} fontSize="13">{st.moving}</text>
              </motion.g>
            ) : null}
            {st.receiver === "got" ? (
              <motion.g initial={{ x: -200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={spring}>
                <circle cx={570} cy={126} r={16} fill="var(--accent)" />
                <text x={570} y={131} textAnchor="middle" fill={ON_ACCENT} fontFamily={MONO} fontSize="13">{st.got}</text>
              </motion.g>
            ) : null}
          </svg>
        );
      }}
    </Figure>
  );
}

/* ================================================================== */
/* Tri-colour mark and sweep                                            */
/* ================================================================== */

const NODES: Record<string, [number, number]> = { roots: [80, 150], A: [250, 90], B: [430, 50], C: [430, 170], E: [610, 170], D: [610, 60], F: [700, 260] };
const EDGES: [string, string][] = [["roots", "A"], ["A", "B"], ["A", "C"], ["C", "E"], ["D", "F"]];
type Color = "white" | "grey" | "black" | "freed";
const GC_STEPS: { label: string; colors: Record<string, Color>; note: string }[] = [
  { label: "Start: everything white", colors: { A: "white", B: "white", C: "white", D: "white", E: "white", F: "white" }, note: "White means not yet known to be reachable." },
  { label: "Shade the roots' targets grey", colors: { A: "grey", B: "white", C: "white", D: "white", E: "white", F: "white" }, note: "Grey means reachable, but its pointers haven't been scanned yet." },
  { label: "Scan A", colors: { A: "black", B: "grey", C: "grey", D: "white", E: "white", F: "white" }, note: "A is done (black). Everything it points to turns grey." },
  { label: "Scan B and C", colors: { A: "black", B: "black", C: "black", D: "white", E: "grey", F: "white" }, note: "B points nowhere. C's child E turns grey." },
  { label: "Scan E", colors: { A: "black", B: "black", C: "black", D: "white", E: "black", F: "white" }, note: "No grey objects left. Marking is finished." },
  { label: "Sweep", colors: { A: "black", B: "black", C: "black", D: "freed", E: "black", F: "freed" }, note: "Whatever is still white was never reached. D and F are freed, even though D points to F." },
];

export function GCDiagram() {
  return (
    <Figure
      caption="Go's collector marks live objects with three colours while your program keeps running, then sweeps away whatever stayed white."
      description="Six steps of tri-colour marking. All objects start white. Objects referenced by roots turn grey. Scanning a grey object turns it black and its children grey. When no grey objects remain, marking ends, and the remaining white objects, D and F, are freed even though D points to F, because nothing reachable points to D."
      steps={GC_STEPS.map((s) => ({ label: s.label, state: s.note }))}
    >
      {(i) => {
        const st = GC_STEPS[i];
        const fill = (c: Color) => (c === "black" ? INK : c === "grey" ? "var(--accent)" : c === "freed" ? "transparent" : SURFACE);
        const text = (c: Color) => (c === "black" ? "var(--bg)" : c === "grey" ? ON_ACCENT : c === "freed" ? INK3 : INK);
        return (
          <svg viewBox="0 0 800 320" className="w-full" role="presentation">
            <ArrowDefs id="gc" />
            {EDGES.map(([a, b]) => {
              const [x1, y1] = NODES[a];
              const [x2, y2] = NODES[b];
              const ang = Math.atan2(y2 - y1, x2 - x1);
              const r = 30;
              return (
                <line key={a + b} x1={x1 + Math.cos(ang) * (a === "roots" ? 46 : r)} y1={y1 + Math.sin(ang) * r} x2={x2 - Math.cos(ang) * (r + 4)} y2={y2 - Math.sin(ang) * (r + 4)} stroke={INK3} strokeWidth="1.3" markerEnd="url(#gc)" />
              );
            })}
            <rect x={34} y={128} width={92} height={44} rx={8} fill="transparent" stroke={LINE} />
            <text x={80} y={155} textAnchor="middle" fill={INK2} fontFamily={MONO} fontSize="12">roots</text>
            {Object.entries(NODES)
              .filter(([k]) => k !== "roots")
              .map(([k, [x, y]]) => {
                const c = st.colors[k];
                return (
                  <g key={k}>
                    <motion.circle cx={x} cy={y} r={28} animate={{ fill: fill(c), opacity: c === "freed" ? 0.5 : 1 }} stroke={c === "freed" ? INK3 : "color-mix(in srgb, var(--fg) 25%, transparent)"} strokeDasharray={c === "freed" ? "3 4" : undefined} transition={{ duration: 0.35 }} />
                    <text x={x} y={y + 5} textAnchor="middle" fill={text(c)} fontFamily={MONO} fontSize="15">{k}</text>
                  </g>
                );
              })}
            <g fontFamily={MONO} fontSize="11.5">
              {([["white", SURFACE], ["grey", "var(--accent)"], ["black", INK]] as const).map(([n, c], j) => (
                <g key={n} transform={`translate(${40 + j * 110}, 292)`}>
                  <circle cx={6} cy={-4} r={6} fill={c} stroke="color-mix(in srgb, var(--fg) 25%, transparent)" />
                  <text x={20} y={0} fill={INK3}>{n}</text>
                </g>
              ))}
            </g>
          </svg>
        );
      }}
    </Figure>
  );
}

/* ================================================================== */
/* Swiss table map lookup (Go 1.24+)                                    */
/* ================================================================== */

const CTRL = ["0x12", "empty", "0x5a", "0x33", "0x5a", "empty", "del", "0x07"];
const MAP_STEPS = [
  { label: "m[\"gopher\"]", note: "Hash the key once with the map's seeded hash function." },
  { label: "split the hash", note: "High 57 bits (h1) pick where to start probing. Low 7 bits (h2) are a tiny fingerprint." },
  { label: "match control word", note: "Each group has 8 slots and an 8-byte control word. All 8 bytes are compared with h2 at once." },
  { label: "check candidates", note: "Two slots match 0x5a. Compare the full key only for those. Slot 4 is \"gopher\"." },
  { label: "found", note: "Return the value. Had there been an empty slot and no match, the key is absent." },
];

export function MapDiagram() {
  return (
    <Figure
      caption="Since Go 1.24, maps are Swiss tables: slots are grouped in eights, and a one-byte fingerprint per slot lets the lookup reject most slots without touching the keys."
      description="Five steps of a map lookup. The key is hashed. The hash is split into h1, which selects the group to probe, and h2, a 7-bit fingerprint. The group's control word holds one byte per slot, and all eight are compared against h2 at once. Only slots whose byte matches have their full key compared. The matching slot's value is returned."
      steps={MAP_STEPS.map((s) => ({ label: s.label, state: s.note }))}
    >
      {(i) => (
        <svg viewBox="0 0 800 300" className="w-full" role="presentation">
          <text x={40} y={40} fill={INK} fontFamily={MONO} fontSize="15">&quot;gopher&quot;</text>
          <motion.g animate={{ opacity: i >= 0 ? 1 : 0 }}>
            <text x={160} y={40} fill={INK3} fontFamily={MONO} fontSize="13">hash →</text>
            <text x={232} y={40} fill={i >= 1 ? INK2 : INK} fontFamily={MONO} fontSize="14">
              0x9c41…e3<tspan fill={i >= 1 ? "var(--accent)" : INK}>da</tspan>
            </text>
          </motion.g>
          {i >= 1 ? (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <text x={470} y={28} fill={INK3} fontFamily={MONO} fontSize="12">h1 → group 3</text>
              <text x={470} y={50} fill="var(--accent-text)" fontFamily={MONO} fontSize="12">h2 = 0x5a</text>
            </motion.g>
          ) : null}
          <text x={40} y={112} fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">GROUP 3 · CONTROL WORD</text>
          {CTRL.map((c, j) => {
            const match = c === "0x5a";
            const lit = (i === 2 || i === 3) && match;
            const found = i >= 3 && j === 4;
            return (
              <g key={j}>
                <motion.rect x={40 + j * 90} y={124} width={80} height={40} rx={5} animate={{ fill: lit || found ? "var(--accent)" : SURFACE }} stroke={LINE} />
                <text x={80 + j * 90} y={149} textAnchor="middle" fill={lit || found ? ON_ACCENT : c === "empty" || c === "del" ? INK3 : INK} fontFamily={MONO} fontSize="12.5">{c}</text>
                <rect x={40 + j * 90} y={176} width={80} height={70} rx={5} fill="transparent" stroke={found ? "var(--accent)" : LINE} />
                <text x={80 + j * 90} y={204} textAnchor="middle" fill={INK3} fontFamily={MONO} fontSize="11">slot {j}</text>
                <text x={80 + j * 90} y={228} textAnchor="middle" fill={c === "empty" || c === "del" ? INK3 : INK2} fontFamily={MONO} fontSize="11">
                  {c === "empty" || c === "del" ? "·" : j === 4 ? "\"gopher\"" : j === 2 ? "\"golang\"" : "k" + j}
                </text>
              </g>
            );
          })}
          {i >= 4 ? (
            <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} x={40} y={282} fill="var(--accent-text)" fontFamily={MONO} fontSize="13">
              → value found in slot 4, one key comparison after the fingerprint filter
            </motion.text>
          ) : null}
        </svg>
      )}
    </Figure>
  );
}
