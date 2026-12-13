"use client";

import { motion } from "motion/react";
import { Figure, ArrowDefs, INK, INK2, INK3, LINE, SURFACE, MONO, ON_ACCENT } from "./Frame";

const spring = { type: "spring", stiffness: 260, damping: 30 } as const;

/* ================================================================== */
/* Slice header over a backing array                                    */
/* ================================================================== */

type SliceState = {
  code: string;
  a: (number | null)[];
  b: (number | null)[] | null;
  s: { arr: "a" | "b"; off: number; len: number; cap: number };
  t: { arr: "a" | "b"; off: number; len: number; cap: number } | null;
  hot?: { arr: "a" | "b"; i: number };
  note: string;
};

const SLICE_STEPS: SliceState[] = [
  { code: "s := make([]int, 3, 4)", a: [0, 0, 0, null], b: null, s: { arr: "a", off: 0, len: 3, cap: 4 }, t: null, note: "s sees 3 elements; there is room for 1 more in the same array." },
  { code: "s = append(s, 7)", a: [0, 0, 0, 7], b: null, s: { arr: "a", off: 0, len: 4, cap: 4 }, t: null, hot: { arr: "a", i: 3 }, note: "len < cap, so append writes in place. Same array, len is now 4." },
  { code: "t := s[1:3]", a: [0, 0, 0, 7], b: null, s: { arr: "a", off: 0, len: 4, cap: 4 }, t: { arr: "a", off: 1, len: 2, cap: 3 }, note: "Slicing copies no elements. t is a new header pointing into the same array." },
  { code: "t[0] = 9", a: [0, 9, 0, 7], b: null, s: { arr: "a", off: 0, len: 4, cap: 4 }, t: { arr: "a", off: 1, len: 2, cap: 3 }, hot: { arr: "a", i: 1 }, note: "t[0] is s[1]. One write, both slices see it." },
  { code: "s = append(s, 8)", a: [0, 9, 0, 7], b: [0, 9, 0, 7, 8, null, null, null], s: { arr: "b", off: 0, len: 5, cap: 8 }, t: { arr: "a", off: 1, len: 2, cap: 3 }, hot: { arr: "b", i: 4 }, note: "Full. append allocates a bigger array, copies, and returns a header that points there." },
  { code: "t[0] = 5", a: [0, 5, 0, 7], b: [0, 9, 0, 7, 8, null, null, null], s: { arr: "b", off: 0, len: 5, cap: 8 }, t: { arr: "a", off: 1, len: 2, cap: 3 }, hot: { arr: "a", i: 1 }, note: "s and t no longer share memory. The write through t does not reach s." },
];

export function SliceDiagram() {
  const CW = 58;
  const CH = 50;
  const AX = 300;
  const AY = 52;
  const BY = 262;
  return (
    <Figure
      caption="A slice is a small header (pointer, length, capacity) that looks into an array. Step through to watch append share memory, then stop sharing it."
      description="Six steps. make creates a slice of length 3 and capacity 4 over a 4-element array. append(s, 7) writes into the spare slot in place. t := s[1:3] creates a second header pointing at index 1 of the same array, so writing t[0] = 9 changes s[1] too. append(s, 8) exceeds capacity, so Go allocates a new 8-element array, copies the 4 values, appends 8, and s now points to the new array while t still points to the old one. Writing t[0] = 5 then changes only the old array."
      steps={SLICE_STEPS.map((s) => ({ label: s.code, state: s.note }))}
    >
      {(i) => {
        const st = SLICE_STEPS[i];
        const arrY = (k: "a" | "b") => (k === "a" ? AY : BY);
        const header = (name: string, h: NonNullable<SliceState["t"]>, y: number) => {
          const tx = AX + h.off * CW + 6;
          const ty = arrY(h.arr) - 2;
          return (
            <motion.g key={name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={spring}>
              <text x={20} y={y - 12} fill={INK} fontFamily={MONO} fontSize="15">
                {name}
              </text>
              {(["ptr", "len", "cap"] as const).map((k, r) => (
                <g key={k}>
                  <rect x={20} y={y + r * 34} width={150} height={34} fill={SURFACE} stroke={LINE} />
                  <text x={32} y={y + r * 34 + 22} fill={INK3} fontFamily={MONO} fontSize="12">
                    {k}
                  </text>
                  <text x={158} y={y + r * 34 + 22} fill={INK} fontFamily={MONO} fontSize="14" textAnchor="end">
                    {k === "ptr" ? "●" : k === "len" ? h.len : h.cap}
                  </text>
                </g>
              ))}
              <motion.path
                animate={{ d: `M 164 ${y + 17} C 230 ${y + 17}, ${tx - 40} ${ty - 30}, ${tx} ${ty}` }}
                transition={spring}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
                markerEnd="url(#arrow-accent)"
              />
            </motion.g>
          );
        };
        const array = (k: "a" | "b", vals: (number | null)[]) => {
          const y = arrY(k);
          const owners = [st.s, st.t].filter((h) => h && h.arr === k) as NonNullable<SliceState["t"]>[];
          return (
            <motion.g key={k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
              <text x={AX} y={y - 16} fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">
                {k === "a" ? "BACKING ARRAY [4]int" : "NEW ARRAY [8]int"}
              </text>
              {vals.map((v, j) => {
                const inLen = owners.some((h) => j >= h.off && j < h.off + h.len);
                const hot = st.hot && st.hot.arr === k && st.hot.i === j;
                return (
                  <g key={j}>
                    <motion.rect
                      x={AX + j * CW}
                      y={y + 8}
                      width={CW - 6}
                      height={CH}
                      rx={4}
                      animate={{
                        fill: hot ? "var(--accent)" : inLen ? SURFACE : "transparent",
                        stroke: inLen ? "color-mix(in srgb, var(--fg) 22%, transparent)" : "color-mix(in srgb, var(--fg) 12%, transparent)",
                      }}
                      strokeDasharray={inLen ? undefined : "3 4"}
                      transition={{ duration: 0.3 }}
                    />
                    <text x={AX + j * CW + (CW - 6) / 2} y={y + 8 + CH / 2 + 5} textAnchor="middle" fontFamily={MONO} fontSize="15" fill={hot ? ON_ACCENT : v === null ? INK3 : INK}>
                      {v === null ? "·" : v}
                    </text>
                    <text x={AX + j * CW + (CW - 6) / 2} y={y + CH + 28} textAnchor="middle" fontFamily={MONO} fontSize="10.5" fill={INK3}>
                      {j}
                    </text>
                  </g>
                );
              })}
            </motion.g>
          );
        };
        return (
          <svg viewBox="0 0 800 380" className="w-full" role="presentation">
            <ArrowDefs />
            <text x={20} y={20} fill="var(--accent-text)" fontFamily={MONO} fontSize="14">
              {st.code}
            </text>
            {header("s", st.s, 80)}
            {st.t ? header("t", st.t, 252) : null}
            {array("a", st.a)}
            {st.b ? array("b", st.b) : null}
          </svg>
        );
      }}
    </Figure>
  );
}

/* ================================================================== */
/* Interface value: (type, value)                                       */
/* ================================================================== */

const IFACE_STEPS = [
  { code: "var err error", type: "nil", value: "nil", isNil: true, note: "Both words empty. err == nil is true." },
  { code: "var p *NotFound // nil pointer", type: "nil", value: "nil", isNil: true, p: true, note: "p is a nil *NotFound. err is untouched." },
  { code: "err = p", type: "*NotFound", value: "nil", isNil: false, p: true, note: "The type word is now filled in. err == nil is false, even though the pointer inside is nil." },
  { code: "return nil // the fix", type: "nil", value: "nil", isNil: true, note: "Return a literal nil when there is no error. Both words empty again." },
];

export function InterfaceDiagram() {
  return (
    <Figure
      caption="An interface value holds two words: which concrete type is inside, and the value itself. It equals nil only when both are empty."
      description="Four steps. A fresh error variable has a nil type and nil value, so it equals nil. Declaring a nil pointer of type *NotFound does not change err. Assigning that pointer to err sets the type word to *NotFound while the value word stays nil, so err == nil is false. Returning a literal nil instead keeps both words empty."
      steps={IFACE_STEPS.map((s) => ({ label: s.code, state: s.note }))}
    >
      {(i) => {
        const st = IFACE_STEPS[i];
        return (
          <svg viewBox="0 0 800 300" className="w-full" role="presentation">
            <text x={40} y={28} fill="var(--accent-text)" fontFamily={MONO} fontSize="14">
              {st.code}
            </text>
            <text x={40} y={84} fill={INK} fontFamily={MONO} fontSize="15">
              err
            </text>
            <text x={86} y={84} fill={INK3} fontFamily={MONO} fontSize="12">
              error
            </text>
            {(["type", "value"] as const).map((k, j) => {
              const v = st[k];
              const filled = v !== "nil";
              return (
                <g key={k}>
                  <motion.rect
                    x={40 + j * 220}
                    y={100}
                    width={200}
                    height={84}
                    rx={8}
                    animate={{ fill: filled ? "var(--accent)" : SURFACE }}
                    stroke={LINE}
                    transition={{ duration: 0.35 }}
                  />
                  <text x={56 + j * 220} y={126} fill={filled ? ON_ACCENT : INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">
                    {k.toUpperCase()}
                  </text>
                  <text x={56 + j * 220} y={162} fill={filled ? ON_ACCENT : INK} fontFamily={MONO} fontSize="19">
                    {v}
                  </text>
                </g>
              );
            })}
            <g>
              <rect x={520} y={100} width={240} height={84} rx={8} fill="transparent" stroke={LINE} strokeDasharray="4 5" />
              <text x={540} y={126} fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">
                err == nil
              </text>
              <motion.text
                key={String(st.isNil)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                x={540}
                y={164}
                fill={st.isNil ? INK : "var(--accent)"}
                fontFamily={MONO}
                fontSize="22"
              >
                {String(st.isNil)}
              </motion.text>
            </g>
            {"p" in st && st.p ? (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <text x={40} y={240} fill={INK} fontFamily={MONO} fontSize="15">
                  p
                </text>
                <text x={66} y={240} fill={INK3} fontFamily={MONO} fontSize="12">
                  *NotFound
                </text>
                <rect x={170} y={220} width={110} height={34} rx={6} fill={SURFACE} stroke={LINE} />
                <text x={186} y={242} fill={INK2} fontFamily={MONO} fontSize="14">
                  nil
                </text>
              </motion.g>
            ) : null}
          </svg>
        );
      }}
    </Figure>
  );
}

/* ================================================================== */
/* Stack, heap and escape analysis                                      */
/* ================================================================== */

type Frame = { name: string; vars: string[] };
const SH_STEPS: { code: string; stack: Frame[]; heap: { label: string; live: boolean } | null; ptr: boolean; note: string }[] = [
  { code: "func main() { ... }", stack: [{ name: "main", vars: ["n int", "p *User"] }], heap: null, ptr: false, note: "main's frame holds its locals." },
  { code: "n = add(2, 3)", stack: [{ name: "main", vars: ["n int", "p *User"] }, { name: "add", vars: ["a 2", "b 3"] }], heap: null, ptr: false, note: "Calling add pushes a frame. Nothing outlives the call, so everything stays here." },
  { code: "// add returns 5", stack: [{ name: "main", vars: ["n 5", "p *User"] }], heap: null, ptr: false, note: "The frame is popped. Freeing it cost nothing: the stack pointer just moved." },
  { code: "p = newUser(\"ana\")", stack: [{ name: "main", vars: ["n 5", "p *User"] }, { name: "newUser", vars: ["name \"ana\""] }], heap: { label: "User{Name: \"ana\"}", live: true }, ptr: false, note: "newUser returns &u. The compiler proved u outlives the frame, so u is allocated on the heap." },
  { code: "// newUser returns &u", stack: [{ name: "main", vars: ["n 5", "p ●"] }], heap: { label: "User{Name: \"ana\"}", live: true }, ptr: true, note: "The frame is gone but the User survives, reachable through p." },
  { code: "p = nil", stack: [{ name: "main", vars: ["n 5", "p nil"] }], heap: { label: "User{Name: \"ana\"}", live: false }, ptr: false, note: "Nothing points at the User now. The garbage collector will reclaim it later." },
];

export function StackHeapDiagram() {
  return (
    <Figure
      caption="Stack frames come and go with each call for free. Values the compiler can't prove are short-lived escape to the heap, where the garbage collector looks after them."
      description="Six steps. main's frame sits on the stack. Calling add pushes a frame which is popped when add returns. Calling newUser pushes a frame, but because it returns the address of a local User, the compiler allocates that User on the heap. After newUser returns, main's pointer p still reaches the heap User. Setting p to nil leaves the User unreachable, so the garbage collector can free it."
      steps={SH_STEPS.map((s) => ({ label: s.code, state: s.note }))}
    >
      {(i) => {
        const st = SH_STEPS[i];
        return (
          <svg viewBox="0 0 800 340" className="w-full" role="presentation">
            <ArrowDefs id="sh" />
            <text x={40} y={24} fill="var(--accent-text)" fontFamily={MONO} fontSize="14">
              {st.code}
            </text>
            <text x={40} y={66} fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">
              STACK (grows down)
            </text>
            <text x={470} y={66} fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">
              HEAP
            </text>
            <line x1={430} y1={50} x2={430} y2={320} stroke={LINE} strokeDasharray="2 5" />
            {st.stack.map((f, j) => (
              <motion.g key={f.name} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
                <rect x={40} y={80 + j * 112} width={320} height={100} rx={8} fill={SURFACE} stroke={j === st.stack.length - 1 ? "var(--accent)" : LINE} />
                <text x={58} y={106 + j * 112} fill={INK} fontFamily={MONO} fontSize="14">
                  {f.name}()
                </text>
                {f.vars.map((v, k) => (
                  <text key={v} x={58 + k * 150} y={150 + j * 112} fill={INK2} fontFamily={MONO} fontSize="13">
                    {v}
                  </text>
                ))}
              </motion.g>
            ))}
            {st.heap ? (
              <motion.g initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: st.heap.live ? 1 : 0.35, scale: 1 }} transition={spring}>
                <rect x={470} y={110} width={290} height={70} rx={8} fill={st.heap.live ? SURFACE : "transparent"} stroke={st.heap.live ? "var(--accent)" : LINE} strokeDasharray={st.heap.live ? undefined : "4 5"} />
                <text x={490} y={152} fill={st.heap.live ? INK : INK3} fontFamily={MONO} fontSize="14">
                  {st.heap.label}
                </text>
                {!st.heap.live ? (
                  <text x={490} y={210} fill={INK3} fontFamily={MONO} fontSize="12">
                    unreachable: garbage
                  </text>
                ) : null}
              </motion.g>
            ) : null}
            {st.ptr ? (
              <motion.path initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} d="M 300 146 C 380 146, 400 145, 466 145" fill="none" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#sh-accent)" />
            ) : null}
          </svg>
        );
      }}
    </Figure>
  );
}
