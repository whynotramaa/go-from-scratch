import { Doodle, Box, Arrow, Hand, Mono, Line, Circle, Cells, Mark, Path } from "./kit";

const STRATA: [string, string, string][] = [
  ["types, loops", "01–03", "#F2A541"],
  ["slices, maps, pointers", "04–06", "#C9A2F0"],
  ["interfaces, errors", "07–09", "#6FA8FF"],
  ["goroutines, channels", "10–11", "#FF8A3D"],
  ["stdlib, tests, HTTP", "12–15", "#B388FF"],
  ["GC, scheduler, perf", "16–18", "#9AD1D4"],
];

const X0 = 20;
const X1 = 400;
const wave = (y: number, x: number) => y + 4 * Math.sin(x / 37 + y / 20);
const xs = Array.from({ length: 11 }, (_, i) => X0 + i * 38);

function stratum(top: number, bottom: number) {
  const t = xs.map((x) => `${x} ${wave(top, x).toFixed(1)}`);
  const b = [...xs].reverse().map((x) => `${x} ${wave(bottom, x).toFixed(1)}`);
  return `M ${t.join(" L ")} L ${b.join(" L ")} Z`;
}

/** The home hero: the book as a cross-section, from `go run` down to the machine. */
export function GroundUpHero() {
  const top = 130;
  const h = 66;
  const rock = top + STRATA.length * h;
  return (
    <Doodle
      w={440}
      h={610}
      intro
      alt="The book drawn as a cross-section of the ground. On the surface, a terminal runs go run. Below it are six layers, one per part of the book: types and loops in chapters 1 to 3, slices, maps and pointers in 4 to 6, interfaces and errors in 7 to 9, goroutines and channels in 10 and 11, the standard library, tests and HTTP in 12 to 15, and the garbage collector, scheduler and performance in 16 to 18. Under them all is the machine itself."
    >
      <g style={{ ["--d" as string]: "0s" }}>
        <Box x={110} y={24} w={220} h={60} tone="soft" />
        <Mono x={130} y={61} size={18}>
          $ go run .
        </Mono>
        <Hand x={100} y={60} size={23} anchor="end" tone="accent">
          start here
        </Hand>
        <Path d={`M ${X0} 118 Q 120 110 220 118 T 420 116`} tone="muted" />
        {[60, 92, 150, 352, 380].map((x) => (
          <Line key={x} points={[[x, 117], [x + 4, 106]]} tone="muted" />
        ))}
        <Hand x={344} y={108} size={18} tone="muted">
          19: idioms
        </Hand>
      </g>
      {STRATA.map(([what, ch, color], i) => {
        const y = top + i * h;
        return (
          <g key={ch} style={{ ["--accent" as string]: color, ["--d" as string]: `${0.15 + i * 0.12}s` }}>
            <Path d={stratum(y, y + h)} tone="accent" fill />
            <Mono x={40} y={y + h / 2 + 6} size={17}>
              {what}
            </Mono>
            <Hand x={388} y={y + h / 2 + 7} size={21} anchor="end" tone="accent">
              {ch}
            </Hand>
          </g>
        );
      })}
      <g style={{ ["--d" as string]: "0.9s" }}>
        <Path d={stratum(rock, rock + 50)} tone="hatch" fill />
        <Hand x={40} y={rock + 33} size={22}>
          the machine
        </Hand>
        <Arrow from={[424, top]} to={[424, rock + 44]} dashed tone="muted" />
        <Hand x={428} y={604} size={20} anchor="end" tone="muted">
          all the way down
        </Hand>
      </g>
    </Doodle>
  );
}

export function TileRun() {
  return (
    <Doodle w={260} h={150} alt="A code box with a play button; pressing it prints hello, gopher below.">
      <Box x={10} y={10} w={160} h={90} tone="soft" />
      <Mono x={24} y={38} size={12} tone="muted">
        func main() {"{"}
      </Mono>
      <Mono x={38} y={60} size={12}>
        fmt.Println(...)
      </Mono>
      <Mono x={24} y={82} size={12} tone="muted">
        {"}"}
      </Mono>
      <Circle cx={214} cy={55} r={24} tone="accent" />
      <Path d="M 206 43 L 226 55 L 206 67 Z" tone="accent" fill />
      <Arrow from={[214, 82]} to={[214, 108]} />
      <Box x={10} y={112} w={240} h={32} tone="ok" />
      <Mono x={24} y={133} size={12}>
        hello, gopher
      </Mono>
    </Doodle>
  );
}

export function TileStep() {
  return (
    <Doodle w={260} h={150} alt="A track of four numbered stations with the second one lit, labelled step 2 of 4.">
      <Line points={[[40, 62], [220, 62]]} tone="muted" dashed />
      <Line points={[[40, 62], [100, 62]]} tone="accent" width={2.2} />
      {[40, 100, 160, 220].map((x, i) => (
        <Circle key={x} cx={x} cy={62} r={16} label={String(i + 1)} size={13} tone={i === 1 ? "accent" : i === 0 ? "soft" : "ink"} />
      ))}
      <Hand x={130} y={124} size={24} anchor="middle" tone="accent">
        step 2 of 4
      </Hand>
    </Doodle>
  );
}

export function TileTest() {
  const rows: [string, boolean][] = [
    ["TestParse", true],
    ["TestEmpty", true],
    ["TestUnicode", false],
  ];
  return (
    <Doodle w={260} h={150} alt="Three tests in a list: two pass with ticks, one fails with a cross.">
      {rows.map(([t, ok], i) => (
        <g key={t}>
          <Box x={10} y={12 + i * 44} w={240} h={36} tone={ok ? "soft" : "bad"} />
          <Mono x={24} y={35 + i * 44} size={12}>
            {t}
          </Mono>
          <Mark x={226} y={30 + i * 44} ok={ok} s={10} />
        </g>
      ))}
    </Doodle>
  );
}

export function TileDraw() {
  return (
    <Doodle w={260} h={150} alt="A small sketch of a slice header pointing at its backing array.">
      <Cells x={10} y={20} items={["ptr", "len", "cap"]} cw={44} ch={34} size={11} hl={[0]} />
      <Arrow from={[32, 58]} to={[104, 100]} bend={14} />
      <Cells x={108} y={84} items={["1", "2", "3", "4"]} cw={36} ch={34} size={12} />
      <Hand x={152} y={30} size={20} tone="muted">
        {"drawn,\nnot described"}
      </Hand>
    </Doodle>
  );
}
