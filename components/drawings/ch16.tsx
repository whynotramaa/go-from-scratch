import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Cells } from "./kit";

export function Basement() {
  return (
    <Sketch
      h={340}
      alt="An office building. Upstairs, your code does its work: handlers, loops and functions. Below the ground line is the basement, where the runtime crew works unseen: the garbage collector, the stack manager, the scheduler and the map code."
      caption="Upstairs is your code. Downstairs is the runtime, compiled into every binary, doing the chores you never write."
    >
      <Box x={200} y={20} w={400} h={175} tone="soft" />
      {Array.from({ length: 12 }).map((_, i) => (
        <Box key={i} x={230 + (i % 4) * 92} y={40 + Math.floor(i / 4) * 50} w={60} h={32} tone={i === 5 || i === 10 ? "accent" : "ink"} />
      ))}
      <Line points={[[40, 200], [760, 200]]} tone="muted" width={2} />
      <Box x={200} y={212} w={400} h={110} tone="hatch" />
      {["GC", "stacks", "scheduler", "maps"].map((t, i) => (
        <Box key={t} x={216 + i * 96} y={246} w={84} h={42} label={t} size={13} tone="ink" />
      ))}
      <Hand x={620} y={110} size={22}>{"your code:\nhandlers, loops"}</Hand>
      <Hand x={620} y={262} size={22} tone="accent">{"the runtime,\nin every binary"}</Hand>
      <Hand x={180} y={196} size={18} anchor="end" tone="muted">ground floor</Hand>
    </Sketch>
  );
}

export function WriteBarrier() {
  return (
    <Sketch
      h={300}
      alt="Two panels. Without a write barrier: the collector has finished with A, which is black. Your code then stores a pointer to white object C inside A. The collector never looks at A again, so C would be freed while still in use. With the write barrier: the same store greys C, so the collector still visits it."
      caption="Marking runs while your code runs. The write barrier is the small check on every pointer store that keeps the two from disagreeing."
    >
      <Mono x={30} y={34} caps size={13} tone="bad">without a barrier</Mono>
      <Circle cx={100} cy={130} r={36} label="A" tone="soft" />
      <Hand x={100} y={196} size={20} anchor="middle" tone="muted">black, done</Hand>
      <Circle cx={300} cy={130} r={36} label="C" tone="ghost" />
      <Hand x={300} y={196} size={20} anchor="middle" tone="muted">white</Hand>
      <Arrow from={[138, 130]} to={[262, 130]} label="A.next = C" at={[200, 112]} labelSize={20} />
      <Hand x={200} y={256} size={20} anchor="middle" tone="bad">{"nobody revisits A:\nC freed while in use"}</Hand>
      <Line points={[[400, 30], [400, 280]]} tone="ghost" dashed />
      <Mono x={430} y={34} caps size={13} tone="ok">with the write barrier</Mono>
      <Circle cx={500} cy={130} r={36} label="A" tone="soft" />
      <Hand x={500} y={196} size={20} anchor="middle" tone="muted">black, done</Hand>
      <Circle cx={700} cy={130} r={36} label="C" tone="accent" />
      <Hand x={700} y={196} size={20} anchor="middle" tone="accent">greyed</Hand>
      <Arrow from={[538, 130]} to={[662, 130]} label="A.next = C" at={[600, 112]} labelSize={20} />
      <Hand x={600} y={256} size={20} anchor="middle" tone="ok">{"the store greys C,\nso it still gets marked"}</Hand>
    </Sketch>
  );
}

export function GogcSawtooth() {
  const base = 290;
  const y = (mb: number) => base - mb * 1.6;
  const tooth = (period: number, peak: number) => {
    const pts: [number, number][] = [[90, y(50)]];
    for (let x = 90; x + period <= 760; x += period) {
      pts.push([x + period, y(peak)], [x + period, y(50)]);
    }
    return pts;
  };
  return (
    <Sketch
      h={320}
      alt="Heap size over time as a sawtooth. 50 MB is live after each collection. With GOGC at 100, the heap grows to 100 MB before the next collection drops it back to 50. With GOGC at 200, it grows to 150 MB, so collections are half as frequent but the heap is bigger."
      caption="GOGC sets how far the heap may climb above what's live before the next cycle. Taller teeth, fewer cycles, more memory."
    >
      <Line points={[[90, 20], [90, base], [770, base]]} tone="muted" />
      <Mono x={80} y={y(50) + 5} size={12} anchor="end" tone="muted">50 MB</Mono>
      <Mono x={80} y={y(100) + 5} size={12} anchor="end" tone="muted">100</Mono>
      <Mono x={80} y={y(150) + 5} size={12} anchor="end" tone="muted">150</Mono>
      <Line points={[[90, y(50)], [770, y(50)]]} tone="ghost" dashed />
      <Line points={tooth(240, 150)} tone="muted" dashed />
      <Line points={tooth(120, 100)} tone="accent" width={2} />
      <Hand x={735} y={y(100) - 12} size={21} anchor="middle" tone="accent">GOGC=100</Hand>
      <Hand x={330} y={y(150) - 10} size={21} anchor="middle" tone="muted">GOGC=200</Hand>
      <Hand x={110} y={y(50) + 36} size={20} tone="muted">live after each cycle</Hand>
      <Hand x={770} y={base + 26} size={19} anchor="end" tone="muted">time</Hand>
    </Sketch>
  );
}

export function StackGrow() {
  const sizes = [24, 48, 96, 192];
  const xs = [60, 230, 400, 570];
  const bottom = 236;
  return (
    <Sketch
      h={300}
      alt="A goroutine stack starts tiny. When a function's frame doesn't fit, the runtime allocates a stack twice as big, copies the old one in, and fixes every pointer into it. The drawing shows four stacks, each double the height of the last, the first three full."
      caption="When the next frame won't fit, the runtime copies the whole stack into one twice the size. Deep recursion just keeps doubling."
    >
      {sizes.map((h, i) => (
        <g key={h}>
          <Box x={xs[i]} y={bottom - h} w={120} h={h} tone={i < 3 ? "accent" : "soft"} />
          {i === 3 ? <Box x={xs[i]} y={bottom - h / 2} w={120} h={h / 2} tone="accent" /> : null}
          <Mono x={xs[i] + 60} y={bottom + 24} size={13} anchor="middle" tone="muted">{["start", "x2", "x4", "x8"][i]}</Mono>
          {i < 3 ? <Arrow from={[xs[i] + 124, bottom - h / 2]} to={[xs[i + 1] - 4, bottom - h / 2]} label="copy" at={[xs[i] + 147, bottom - h / 2 - 12]} labelSize={19} /> : null}
        </g>
      ))}
      <Hand x={60} y={60} size={21}>{"full: the frame check fails,\nso grow and copy"}</Hand>
      <Hand x={400} y={288} size={20} anchor="middle" tone="muted">pointers into the old stack are rewritten to the new one</Hand>
    </Sketch>
  );
}

export function HeaderShapes() {
  const rows: [string, string[], string][] = [
    ["slice", ["ptr", "len", "cap"], "3 words = 24 bytes"],
    ["string", ["ptr", "len"], "2 words = 16 bytes"],
    ["interface", ["type", "data"], "2 words = 16 bytes"],
    ["map", ["ptr"], "1 word = 8 bytes"],
    ["chan", ["ptr"], "1 word = 8 bytes"],
  ];
  return (
    <Sketch
      h={360}
      alt="The headers of Go's built-in types on a 64-bit machine. A slice is three words: pointer, length and capacity, 24 bytes. A string is pointer and length, 16 bytes. An interface is type and data, 16 bytes. A map and a channel are a single pointer, 8 bytes. An empty struct is zero bytes."
      caption="What unsafe.Sizeof measures: the header, never the data behind it. Copying a slice copies these three words."
    >
      {rows.map(([name, cells, size], k) => {
        const y = 26 + k * 56;
        return (
          <g key={name}>
            <Mono x={140} y={y + 27} size={14} anchor="end">{name}</Mono>
            <Cells x={160} y={y} items={cells} cw={90} ch={42} hl={[0]} size={13} />
            <Hand x={460} y={y + 28} size={21} tone="muted">{size}</Hand>
          </g>
        );
      })}
      <Mono x={140} y={26 + 5 * 56 + 27} size={14} anchor="end">{"struct{}"}</Mono>
      <Box x={160} y={26 + 5 * 56 + 6} w={14} h={30} dashed tone="ghost" />
      <Hand x={460} y={26 + 5 * 56 + 28} size={21} tone="muted">0 bytes</Hand>
    </Sketch>
  );
}

export function InterfaceAlloc() {
  return (
    <Sketch
      h={330}
      alt="Two interface values. any(1000): the type word points to the int type, and the data word points to a fresh heap copy of 1000, which is an allocation. any(7): the type word points to the same int type, and the data word points into a static table of the numbers 0 to 255 the runtime keeps, so nothing is allocated."
      caption="An interface's data word needs something to point at. A big int gets a fresh heap box; 0 to 255 point into a table the runtime already has."
    >
      <Mono x={40} y={50} size={14}>any(1000)</Mono>
      <Cells x={40} y={62} items={["type", "data"]} cw={90} ch={44} size={13} />
      <Mono x={40} y={206} size={14}>any(7)</Mono>
      <Cells x={40} y={218} items={["type", "data"]} cw={90} ch={44} size={13} />
      <Box x={300} y={136} w={150} h={46} label="int type" size={13} tone="soft" />
      <Arrow from={[85, 110]} to={[296, 150]} tone="muted" />
      <Arrow from={[85, 214]} to={[296, 172]} tone="muted" />
      <Arrow from={[176, 70]} to={[536, 62]} />
      <Box x={540} y={36} w={200} h={58} label="1000" sub="heap: 1 alloc" tone="accent" />
      <Arrow from={[176, 252]} to={[638, 252]} bend={-12} />
      <Cells x={500} y={230} items={["0", "1", "…", "7", "…", "255"]} cw={44} ch={44} hl={[3]} size={12} />
      <Hand x={630} y={306} size={20} anchor="middle" tone="ok">static table: no allocation</Hand>
    </Sketch>
  );
}

export function StructPadding() {
  const loose = ["A", ".", ".", ".", ".", ".", ".", ".", "ID", "ID", "ID", "ID", "ID", "ID", "ID", "ID", "a", ".", ".", ".", ".", ".", ".", "."];
  const tight = ["ID", "ID", "ID", "ID", "ID", "ID", "ID", "ID", "A", "a", ".", ".", ".", ".", ".", "."];
  const pad = (xs: string[]) => xs.map((c, i) => (c === "." ? i : -1)).filter((i) => i >= 0);
  const id = (xs: string[]) => xs.map((c, i) => (c === "ID" ? i : -1)).filter((i) => i >= 0);
  return (
    <Sketch
      h={280}
      alt="Byte by byte layout. Loose has Active, then seven padding bytes so ID starts at a multiple of 8, then ID's eight bytes, then Admin and seven more padding bytes: 24 bytes. Tight puts ID first, then Active and Admin side by side, then six padding bytes: 16 bytes."
      caption="Same three fields, different order. Big fields first and the padding shrinks from 14 bytes to 6."
    >
      <Mono x={20} y={76} size={14}>Loose</Mono>
      <Cells x={96} y={50} items={loose} cw={28} ch={40} hl={id(loose)} dim={pad(loose)} size={11} />
      <Hand x={768} y={120} size={21} anchor="end" tone="bad">24 bytes</Hand>
      <Mono x={20} y={186} size={14}>Tight</Mono>
      <Cells x={96} y={160} items={tight} cw={28} ch={40} hl={id(tight)} dim={pad(tight)} size={11} />
      <Hand x={560} y={186} size={21} tone="ok">16 bytes</Hand>
      <Hand x={96} y={256} size={20} tone="muted">A = Active, a = Admin, dots = padding the compiler inserts</Hand>
    </Sketch>
  );
}

export function SyscallHandoff() {
  return (
    <Sketch
      h={330}
      alt="Left: goroutine G1 runs on thread M1, which holds processor P, and enters a blocking read system call. Right: M1 and G1 are stuck in the kernel, so the runtime hands P to another thread, M2, which keeps running other goroutines such as G2."
      caption="A thread stuck in the kernel doesn't take its P with it. The P moves to another thread and Go code keeps running."
    >
      <Mono x={30} y={20} caps size={13} tone="muted">g1 calls read()</Mono>
      <Box x={50} y={80} w={110} h={50} label="M1" />
      <Box x={170} y={80} w={70} h={50} label="P" tone="accent" />
      <Circle cx={105} cy={180} r={24} label="G1" size={13} tone="soft" />
      <Arrow from={[105, 206]} to={[105, 240]} tone="bad" />
      <Box x={40} y={244} w={300} h={44} label="kernel: blocked" size={13} tone="ghost" dashed />
      <Line points={[[390, 30], [390, 300]]} tone="ghost" dashed />
      <Mono x={420} y={20} caps size={13} tone="muted">runtime hands off p</Mono>
      <Box x={430} y={80} w={100} h={50} label="M1" tone="ghost" />
      <Circle cx={480} cy={180} r={24} label="G1" size={13} tone="ghost" />
      <Box x={420} y={244} w={140} h={44} label="still waiting" size={13} tone="ghost" dashed />
      <Box x={590} y={80} w={100} h={50} label="M2" />
      <Box x={700} y={80} w={66} h={50} label="P" tone="accent" />
      <Circle cx={640} cy={180} r={24} label="G2" size={13} tone="ok" />
      <Hand x={680} y={236} size={20} tone="ok">{"keeps running\nGo code"}</Hand>
      <Arrow from={[240, 76]} to={[730, 76]} bend={-34} tone="accent" label="P handed off" at={[560, 50]} labelSize={20} />
    </Sketch>
  );
}
