import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Mark } from "./kit";

export function MeasureLoop() {
  const steps: [string, string, number, number][] = [
    ["1. measure", "benchmark what matters", 280, 30],
    ["2. profile", "where time really goes", 530, 140],
    ["3. change", "one thing, the biggest", 280, 250],
    ["4. compare", "real, or noise?", 30, 140],
  ];
  return (
    <Sketch
      h={340}
      alt="A loop of four steps. Measure: benchmark the thing you care about. Profile: find where the time or memory actually goes. Change: one thing, the biggest. Compare: is the difference real or noise? Then back to measure, or stop."
      caption="The mechanic's loop. Every lap starts with a number and ends with a better-supported number, or with stopping."
    >
      {steps.map(([t, note, x, y]) => (
        <Box key={t} x={x} y={y} w={240} h={64} label={t} sub={note} size={15} tone={t.startsWith("2") ? "accent" : "soft"} />
      ))}
      <Arrow from={[524, 62]} to={[650, 136]} bend={-20} />
      <Arrow from={[650, 208]} to={[524, 282]} bend={-20} />
      <Arrow from={[276, 282]} to={[150, 208]} bend={-20} />
      <Arrow from={[150, 136]} to={[276, 62]} bend={-20} />
      <Hand x={400} y={170} size={24} anchor="middle" tone="muted">{"or stop:\nfast enough"}</Hand>
    </Sketch>
  );
}

export function AllocBars() {
  const rows: [string, number, number, number, string][] = [
    ["+=", 35450, 73240, 198, "bad"],
    ["Builder", 1373, 1912, 8, "ok"],
  ];
  const cols: [string, number, number][] = [
    ["ns/op", 1, 35450],
    ["B/op", 2, 73240],
    ["allocs/op", 3, 198],
  ];
  return (
    <Sketch
      h={330}
      alt="Bar chart comparing the two join benchmarks. The plus-equals version takes 35,450 nanoseconds, allocates 73,240 bytes and makes 198 allocations per call. The Builder version takes 1,373 nanoseconds, 1,912 bytes and 8 allocations."
      caption="Same output, very different bills. The allocation columns explain the time column."
    >
      {cols.map(([name, idx, max], c) => {
        const y = 30 + c * 98;
        return (
          <g key={name}>
            <Mono x={30} y={y + 40} size={14} tone="muted">{name}</Mono>
            {rows.map((r, k) => {
              const v = r[idx as 1 | 2 | 3] as number;
              const w = Math.max(6, (v / max) * 520);
              return (
                <g key={k}>
                  <Box x={150} y={y + k * 34} w={w} h={26} tone={r[4] as "ok" | "bad"} />
                  <Mono x={156 + w + 8} y={y + k * 34 + 18} size={13}>{`${v.toLocaleString("en-US")}  ${r[0]}`}</Mono>
                </g>
              );
            })}
          </g>
        );
      })}
    </Sketch>
  );
}

export function FlatVsCum() {
  return (
    <Sketch
      h={300}
      alt="A call stack drawn as nested bars. JoinPlus's bar is wide, because its cumulative time includes everything it calls, but almost none of that time is spent in JoinPlus itself. Underneath it, runtime.memmove and the garbage collector's functions have the time of their own: that's flat time."
      caption="cum is the width of a function's whole tower. flat is the part with nothing stacked on top of it: time spent in the function itself."
    >
      <Box x={60} y={40} w={680} h={46} label="BenchmarkJoinPlus" size={13} tone="soft" />
      <Box x={60} y={96} w={660} h={46} label="JoinPlus" size={13} tone="soft" />
      <Box x={60} y={152} w={300} h={46} label="runtime.memmove" size={13} tone="accent" />
      <Box x={370} y={152} w={300} h={46} label="GC: madvise, scanblock, ..." size={13} tone="accent" />
      <Line points={[[60, 222], [720, 222]]} tone="ink" />
      <Line points={[[60, 216], [60, 228]]} tone="ink" />
      <Line points={[[720, 216], [720, 228]]} tone="ink" />
      <Hand x={390} y={252} size={21} anchor="middle">cum for JoinPlus: everything under it</Hand>
      <Line points={[[674, 150], [720, 150]]} tone="bad" width={2} />
      <Hand x={697} y={184} size={19} anchor="middle" tone="bad">flat</Hand>
      <Hand x={390} y={286} size={20} anchor="middle" tone="accent">JoinPlus's own flat is that small gap. The leaves own the rest.</Hand>
    </Sketch>
  );
}

export function NoiseVsSignal() {
  const runs = (cx: number, spread: number, n: number, seed: number) =>
    Array.from({ length: n }).map((_, i) => cx + Math.sin(i * 2.3 + seed) * spread);
  return (
    <Sketch
      h={320}
      alt="Two comparisons, each with six runs of the old and new code drawn as dots on a time axis. In the first, the dots overlap heavily: benchstat prints a tilde, meaning no real difference. In the second, the two clusters are far apart: a real speed-up, p equals 0.002."
      caption="Six runs each, drawn as dots. Overlapping clouds mean benchstat prints ~. Clouds far apart are a real change."
    >
      <Mono x={30} y={40} caps size={13} tone="muted">5% faster?</Mono>
      {runs(420, 60, 6, 0).map((x, i) => (
        <Circle key={`a${i}`} cx={x} cy={80} r={8} tone="soft" />
      ))}
      {runs(400, 60, 6, 1).map((x, i) => (
        <Circle key={`b${i}`} cx={x} cy={110} r={8} tone="accent" />
      ))}
      <Hand x={560} y={104} size={22} tone="muted">~ just noise</Hand>
      <Mono x={30} y={180} caps size={13} tone="muted">preallocated</Mono>
      {runs(560, 40, 6, 2).map((x, i) => (
        <Circle key={`c${i}`} cx={x} cy={220} r={8} tone="soft" />
      ))}
      {runs(170, 14, 6, 3).map((x, i) => (
        <Circle key={`d${i}`} cx={x} cy={250} r={8} tone="accent" />
      ))}
      <Hand x={250} y={256} size={21} tone="ok">-75.62% (p=0.002)</Hand>
      <Hand x={620} y={226} size={20} tone="muted">old</Hand>
      <Arrow from={[120, 296]} to={[760, 296]} tone="muted" label="sec/op" at={[760, 318]} anchor="end" labelSize={19} />
    </Sketch>
  );
}

export function AppendGrowth() {
  return (
    <Sketch
      h={330}
      alt="Without a size, append starts with a small array and, each time it fills up, allocates a bigger one and copies everything over: many arrays, many copies, nineteen allocations for ten thousand ints. With make and a capacity of 10,000, there is one array of exactly 80 KB and no copying."
      caption="append without a size climbs a staircase of bigger arrays. One make with the right capacity skips the stairs."
    >
      <Mono x={30} y={34} caps size={13} tone="muted">append, no size</Mono>
      {[1, 2, 4, 8, 16].map((n, i) => (
        <g key={n}>
          <Box x={30} y={50 + i * 34} w={n * 22} h={24} tone={i === 4 ? "soft" : "ghost"} dashed={i < 4} />
        </g>
      ))}
      <Hand x={420} y={110} size={21} tone="bad">{"full? allocate bigger, copy it all.\n19 allocations, ~350 KB"}</Hand>
      <Mono x={30} y={252} caps size={13} tone="muted">make([]int, 0, 10_000)</Mono>
      <Box x={30} y={266} w={352} h={30} tone="accent" />
      <Hand x={420} y={290} size={21} tone="ok">one allocation, exactly 80 KB</Hand>
    </Sketch>
  );
}

export function PoolCycle() {
  return (
    <Sketch
      h={340}
      alt="The sync.Pool cycle. Get takes a buffer from the pool, or makes a new one with New if the pool is empty. You Reset it, use it, then Put it back. The garbage collector can empty the pool at any moment, so it's a cache, not storage."
      caption="Get, Reset, use, Put. Forget the Reset and you inherit the last caller's bytes; touch it after Put and someone else is writing into it."
    >
      <Box x={300} y={120} w={200} h={90} tone="soft" />
      <Mono x={316} y={144} size={13} tone="muted">bufPool</Mono>
      {[0, 1, 2].map((i) => (
        <Box key={i} x={322 + i * 54} y={160} w={44} h={32} tone="accent" />
      ))}
      <Arrow from={[504, 140]} to={[600, 80]} label="Get()" at={[560, 92]} labelSize={21} />
      <Box x={600} y={40} w={170} h={50} label="buf.Reset()" size={13} tone="accent" />
      <Arrow from={[685, 94]} to={[685, 230]} />
      <Box x={600} y={234} w={170} h={50} label="write, String()" size={13} />
      <Arrow from={[596, 260]} to={[504, 196]} label="Put(buf)" at={[560, 254]} labelSize={21} />
      <Box x={40} y={40} w={170} h={50} label="New()" sub="if the pool is empty" size={14} tone="ghost" dashed />
      <Arrow from={[214, 66]} to={[296, 132]} dashed tone="muted" />
      <Box x={40} y={234} w={170} h={50} label="GC" sub="may empty it anytime" size={14} tone="bad" />
      <Arrow from={[214, 258]} to={[296, 196]} tone="bad" dashed />
      <Mark x={250} y={318} ok={false} s={9} />
      <Hand x={266} y={324} size={20} tone="muted">never keep buf.Bytes() past Put</Hand>
    </Sketch>
  );
}
