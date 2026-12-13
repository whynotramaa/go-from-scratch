"use client";

import { motion } from "motion/react";
import { Figure, SketchDefs, INK, INK2, INK3, MONO, ON_ACCENT } from "./Frame";

const HAND = "var(--font-display)";
const spring = { type: "spring", stiffness: 260, damping: 26 } as const;
const stroke = { stroke: INK2, strokeWidth: 1.6, fill: "none" } as const;

/* ------------------------------------------------------------------ */
/* defer: a stack of sticky notes, peeled last-in first-out             */
/* ------------------------------------------------------------------ */

const DEFER_STEPS = [
  { label: "defer fmt.Println(\"close file\")", stack: ["close file"], out: [] as string[], note: "Note 1 goes on the pile. Nothing runs yet." },
  { label: "defer fmt.Println(\"unlock\")", stack: ["close file", "unlock"], out: [], note: "Note 2 goes on top." },
  { label: "defer fmt.Println(\"log done\")", stack: ["close file", "unlock", "log done"], out: [], note: "Note 3 on top. The function body keeps running." },
  { label: "return", stack: ["close file", "unlock"], out: ["log done"], note: "On return, peel from the top: the last defer runs first." },
  { label: "", stack: ["close file"], out: ["log done", "unlock"], note: "Then the next one down." },
  { label: "", stack: [], out: ["log done", "unlock", "close file"], note: "The first defer runs last. Pile empty, function finished." },
];

export function DeferSketch() {
  return (
    <Figure
      caption="defer sticks a note on a pile. When the function returns, Go peels the notes off from the top: last in, first out."
      description="Three deferred calls are pushed in order: close file, unlock, log done. When the function returns they run in reverse: log done, unlock, close file."
      steps={DEFER_STEPS.map((s, i) => ({ label: s.label || `peel note ${DEFER_STEPS.length - i}`, state: s.note }))}
    >
      {(i) => {
        const st = DEFER_STEPS[i];
        return (
          <svg viewBox="0 0 800 320" className="sketch w-full" role="presentation">
            <SketchDefs />
            <g filter="url(#sketchy)">
              <path d="M 120 290 L 360 290" {...stroke} />
              <path d="M 470 60 L 470 290" stroke={INK3} strokeWidth="1.2" strokeDasharray="4 7" fill="none" />
            </g>
            <text x={120} y={36} fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">DEFER PILE</text>
            <text x={520} y={36} fill={INK3} fontFamily={MONO} fontSize="11.5" letterSpacing="1.2">RAN, IN ORDER</text>
            {st.stack.map((n, j) => (
              <motion.g key={n} initial={{ y: -60, opacity: 0, rotate: 0 }} animate={{ y: 0, opacity: 1, rotate: j % 2 ? 2 : -2 }} exit={{ opacity: 0 }} transition={spring} style={{ originX: "240px", originY: `${250 - j * 62}px` }}>
                <g filter="url(#sketchy)">
                  <rect x={140} y={222 - j * 62} width={200} height={56} rx={3} fill={j === st.stack.length - 1 ? "var(--accent)" : "var(--surface)"} stroke={j === st.stack.length - 1 ? "none" : INK3} strokeWidth="1.2" />
                </g>
                <text x={160} y={256 - j * 62} fill={j === st.stack.length - 1 ? ON_ACCENT : INK} fontFamily={HAND} fontSize="21">
                  {j + 1}. {n}
                </text>
              </motion.g>
            ))}
            {st.out.map((n, j) => (
              <motion.text key={n} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={spring} x={520} y={92 + j * 46} fill={INK} fontFamily={HAND} fontSize="22">
                {["1st", "2nd", "3rd"][j]} {n}
              </motion.text>
            ))}
          </svg>
        );
      }}
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Goroutines as cooks, the channel as the order window                 */
/* ------------------------------------------------------------------ */

const COOK_STEPS = [
  { label: "orders := make(chan Ticket)", note: "One order window. Three cooks (goroutines) wait behind it.", tickets: 0 },
  { label: "go cook(orders) × 3", note: "Each cook blocks on <-orders until a ticket comes through.", tickets: 0 },
  { label: "orders <- t1; orders <- t2", note: "The waiter pushes tickets through. Whichever cook is free takes the next one.", tickets: 2 },
  { label: "close(orders)", note: "No more tickets. Each cook's range loop ends and they go home.", tickets: -1 },
];

export function CooksSketch() {
  return (
    <Figure
      caption="Think of goroutines as cooks and a channel as the order window between them and the waiter. Nobody shares a notepad; tickets pass through the window."
      description="A sketch of a ramen kitchen. Three cooks are goroutines waiting at an order window, which is a channel. The waiter sends tickets through the window and a free cook takes each one. When the waiter closes the window, the cooks' loops end."
      steps={COOK_STEPS.map((s) => ({ label: s.label, state: s.note }))}
    >
      {(i) => {
        const st = COOK_STEPS[i];
        const closed = st.tickets === -1;
        return (
          <svg viewBox="0 0 800 300" className="sketch w-full" role="presentation">
            <SketchDefs />
            <g filter="url(#sketchy)">
              {/* counter + window */}
              <path d="M 40 230 L 760 230" {...stroke} />
              <path d="M 360 70 L 360 230 M 440 70 L 440 230 M 360 70 L 440 70" {...stroke} />
              <rect x={372} y={120} width={56} height={60} fill={closed ? "var(--surface)" : "transparent"} stroke={INK3} strokeWidth="1.2" />
              {/* cooks */}
              {[0, 1, 2].map((k) => (
                <g key={k} transform={`translate(${470 + k * 100}, 0)`} opacity={i === 0 ? 0.35 : 1}>
                  <circle cx={40} cy={120} r={20} {...stroke} />
                  <path d="M 22 104 Q 40 80 58 104" {...stroke} />
                  <path d="M 40 140 L 40 196 M 40 156 L 16 176 M 40 156 L 64 176 M 40 196 L 26 228 M 40 196 L 54 228" {...stroke} />
                </g>
              ))}
              {/* waiter */}
              <g transform="translate(120, 0)">
                <circle cx={40} cy={120} r={20} {...stroke} />
                <path d="M 40 140 L 40 196 M 40 156 L 72 150 M 40 156 L 16 176 M 40 196 L 26 228 M 40 196 L 54 228" {...stroke} />
              </g>
            </g>
            <text x={400} y={60} textAnchor="middle" fill={INK3} fontFamily={MONO} fontSize="11" letterSpacing="1.2">
              {closed ? "CLOSED" : "chan Ticket"}
            </text>
            <text x={160} y={268} textAnchor="middle" fill={INK2} fontFamily={HAND} fontSize="18">waiter</text>
            <text x={610} y={268} textAnchor="middle" fill={INK2} fontFamily={HAND} fontSize="18">cooks (goroutines)</text>
            {st.tickets > 0
              ? [0, 1].map((k) => (
                  <motion.g key={k} initial={{ x: 200, y: 140 }} animate={{ x: 500 + k * 100, y: 210 - 92 }} transition={{ ...spring, delay: k * 0.35 }}>
                    <rect x={0} y={0} width={34} height={26} rx={2} fill="var(--accent)" />
                    <text x={17} y={18} textAnchor="middle" fill={ON_ACCENT} fontFamily={MONO} fontSize="11">t{k + 1}</text>
                  </motion.g>
                ))
              : null}
            {i === 1 ? <text x={610} y={70} textAnchor="middle" fill={INK3} fontFamily={HAND} fontSize="18">waiting…</text> : null}
            {closed ? <text x={610} y={70} textAnchor="middle" fill={INK3} fontFamily={HAND} fontSize="18">home time</text> : null}
          </svg>
        );
      }}
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Errors as a relay baton                                              */
/* ------------------------------------------------------------------ */

const BATON = [
  { label: "data, err := os.ReadFile(path)", note: "Runner 1 hands over a value and a baton (err).", at: 0, dropped: false },
  { label: "if err != nil { return err }", note: "Runner 2 checks the baton before running on. It's clean.", at: 1, dropped: false },
  { label: "cfg, err := parse(data)", note: "Runner 2 hands over a new baton. This one has a problem written on it.", at: 2, dropped: true },
  { label: "return fmt.Errorf(\"load config: %w\", err)", note: "Runner 3 sees it, adds context, and runs it back to the caller. Nobody pretends it isn't there.", at: 3, dropped: true },
];

export function BatonSketch() {
  return (
    <Figure
      caption="In Go, errors are a baton passed with every result. Each runner checks it at the handoff and either carries on or brings it back with a note attached."
      description="A relay race with four positions. Each function returns a value and an error. At every handoff the next runner checks the error. When parsing fails, the next runner wraps the error with context and returns it to the caller."
      steps={BATON.map((s) => ({ label: s.label, state: s.note }))}
    >
      {(i) => {
        const st = BATON[i];
        return (
          <svg viewBox="0 0 800 260" className="sketch w-full" role="presentation">
            <SketchDefs />
            <g filter="url(#sketchy)">
              <path d="M 30 210 C 200 200, 600 220, 770 205" {...stroke} />
              {[0, 1, 2, 3].map((k) => (
                <g key={k} transform={`translate(${70 + k * 180}, 0)`} opacity={k <= st.at ? 1 : 0.3}>
                  <circle cx={40} cy={96} r={18} {...stroke} />
                  <path d="M 40 114 L 36 160 M 36 128 L 64 140 M 36 128 L 12 148 M 36 160 L 58 200 M 36 160 L 18 200" {...stroke} />
                </g>
              ))}
            </g>
            <motion.g animate={{ x: 70 + st.at * 180 + 64, y: 130 }} transition={spring}>
              <rect x={0} y={0} width={46} height={14} rx={7} fill={st.dropped ? "var(--accent)" : INK} />
            </motion.g>
            {st.dropped ? (
              <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} x={70 + st.at * 180 + 54} y={118} fill="var(--accent-text)" fontFamily={HAND} fontSize="17">
                {i === 3 ? "load config: …" : "bad syntax!"}
              </motion.text>
            ) : null}
            {["ReadFile", "check", "parse", "wrap + return"].map((n, k) => (
              <text key={n} x={110 + k * 180} y={240} textAnchor="middle" fill={k <= st.at ? INK : INK3} fontFamily={HAND} fontSize="18">
                {n}
              </text>
            ))}
          </svg>
        );
      }}
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Interfaces as masks                                                  */
/* ------------------------------------------------------------------ */

export function MasksSketch() {
  const dancers = [
    { name: "*os.File", has: true },
    { name: "*bytes.Buffer", has: true },
    { name: "strings.Reader", has: false, note: "value, not pointer" },
    { name: "*strings.Reader", has: true },
    { name: "int", has: false },
  ];
  return (
    <Figure
      caption="An interface is a mask with a shape cut into it. Anyone whose methods fit the shape can wear it and join the dance. Nobody has to apply for membership."
      description="A sketch of a festival. The mask is labeled io.Reader and needs a Read method. *os.File, *bytes.Buffer and *strings.Reader all have Read and join the dance. A strings.Reader value does not, because Read is defined on the pointer, and int has no Read method at all."
    >
      {(_i, entered) => (
        <svg viewBox="0 0 800 300" className="sketch w-full" role="presentation">
          <SketchDefs />
          <g filter="url(#sketchy)">
            <path d="M 320 30 Q 400 10 480 30 Q 500 80 470 110 Q 400 140 330 110 Q 300 80 320 30 Z" fill="var(--accent)" stroke="none" />
            <ellipse cx={372} cy={64} rx={16} ry={10} fill={ON_ACCENT} />
            <ellipse cx={428} cy={64} rx={16} ry={10} fill={ON_ACCENT} />
          </g>
          <text x={400} y={156} textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="14">io.Reader</text>
          <text x={400} y={178} textAnchor="middle" fill={INK3} fontFamily={MONO} fontSize="12">Read(p []byte) (n int, err error)</text>
          {dancers.map((d, k) => (
            <motion.g key={d.name} initial={false} animate={{ opacity: entered ? 1 : 0, y: entered ? 0 : 10 }} transition={{ ...spring, delay: entered ? 0.1 * k : 0 }}>
              <g filter="url(#sketchy)">
                <circle cx={90 + k * 155} cy={226} r={14} stroke={d.has ? "var(--accent)" : INK3} strokeWidth="1.6" fill="none" />
              </g>
              <text x={90 + k * 155} y={262} textAnchor="middle" fill={d.has ? INK : INK3} fontFamily={MONO} fontSize="12">{d.name}</text>
              <text x={90 + k * 155} y={284} textAnchor="middle" fill={d.has ? "var(--accent)" : INK3} fontFamily={HAND} fontSize="16">
                {d.has ? "dances" : (d.note ?? "no Read")}
              </text>
            </motion.g>
          ))}
        </svg>
      )}
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Pointers as address cards                                            */
/* ------------------------------------------------------------------ */

const ADDR = [
  { label: "h := House{Paint: \"blue\"}", note: "A house on the hill. h is the house itself.", card: false, paint: "blue", copy: false },
  { label: "c := h  // copy", note: "Copying a struct builds a second, identical house.", card: false, paint: "blue", copy: true },
  { label: "p := &h", note: "&h writes the address of the first house on a card. The card is small; the house stays where it is.", card: true, paint: "blue", copy: true },
  { label: "p.Paint = \"orange\"", note: "Following the card and painting changes the real house. The copy is untouched.", card: true, paint: "orange", copy: true },
];

export function AddressSketch() {
  return (
    <Figure
      caption="A pointer is an address card, not the house. Copying a card is cheap, and everyone holding it reaches the same house."
      description="A house h is painted blue. c := h builds a separate copy. p := &h is an address card that points to the original house. Painting through p.Paint changes the original house to orange while the copy stays blue."
      steps={ADDR.map((s) => ({ label: s.label, state: s.note }))}
    >
      {(i) => {
        const st = ADDR[i];
        const house = (x: number, fill: string, label: string) => (
          <g>
            <g filter="url(#sketchy)">
              <path d={`M ${x} 200 L ${x} 130 L ${x + 60} 90 L ${x + 120} 130 L ${x + 120} 200 Z`} fill={fill} stroke={INK2} strokeWidth="1.6" />
              <rect x={x + 48} y={160} width={24} height={40} fill="var(--bg)" stroke={INK2} strokeWidth="1.2" />
            </g>
            <text x={x + 60} y={232} textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="13">{label}</text>
          </g>
        );
        return (
          <svg viewBox="0 0 800 270" className="sketch w-full" role="presentation">
            <SketchDefs />
            <g filter="url(#sketchy)">
              <path d="M 20 205 C 200 185, 500 215, 780 195" {...stroke} />
            </g>
            <motion.g animate={{ opacity: 1 }}>{house(80, st.paint === "orange" ? "var(--accent)" : "#3a5b8c", "h")}</motion.g>
            {st.copy ? <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{house(300, "#3a5b8c", "c")}</motion.g> : null}
            {st.card ? (
              <motion.g initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
                <g filter="url(#sketchy)">
                  <rect x={560} y={60} width={180} height={100} rx={4} fill={INK} />
                  <path d="M 556 120 C 420 60, 280 40, 206 92" stroke="var(--accent)" strokeWidth="1.6" fill="none" strokeDasharray="5 6" />
                </g>
                <text x={580} y={98} fill="var(--bg)" fontFamily={HAND} fontSize="20">p</text>
                <text x={580} y={130} fill="var(--bg)" fontFamily={MONO} fontSize="13">0xc000010030</text>
              </motion.g>
            ) : null}
          </svg>
        );
      }}
    </Figure>
  );
}
