import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Cells, Mark, Path } from "./kit";

export function ConcVsPar() {
  const row = (y: number, segs: [number, number, string][]) =>
    segs.map(([x, w, t], i) => <Box key={`${y}-${i}`} x={x} y={y} w={w} h={34} label={t} size={13} tone={t === "A" ? "accent" : t === "B" ? "soft" : "ink"} />);
  return (
    <Sketch
      h={330}
      alt="Top: concurrency on one core, where tasks A, B and C take turns in short slices on a single timeline. Bottom: parallelism on three cores, where A, B and C each run on their own core at the same time."
      caption="Concurrency is how you structure the work. Parallelism is whether the slices actually run at the same instant."
    >
      <Mono x={40} y={36} caps size={14} tone="muted">concurrency: one core, taking turns</Mono>
      <Mono x={40} y={86} size={13} tone="muted">core 1</Mono>
      {row(64, [[120, 70, "A"], [190, 60, "B"], [250, 80, "C"], [330, 60, "A"], [390, 90, "B"], [480, 60, "C"], [540, 80, "A"], [620, 60, "B"]])}
      <Mono x={40} y={156} caps size={14} tone="muted">parallelism: three cores, at once</Mono>
      {[["A", 180], ["B", 230], ["C", 280]].map(([t, y], i) => (
        <g key={t as string}>
          <Mono x={40} y={(y as number) + 22} size={13} tone="muted">core {i + 1}</Mono>
          <Box x={120} y={y as number} w={[300, 380, 260][i]} h={34} label={t as string} size={13} tone={t === "A" ? "accent" : t === "B" ? "soft" : "ink"} />
        </g>
      ))}
      <Arrow from={[120, 320]} to={[700, 320]} tone="muted" label="time" at={[720, 326]} anchor="start" labelSize={20} />
    </Sketch>
  );
}

export function WaitGroupFork() {
  return (
    <Sketch
      h={330}
      alt="main starts five goroutines with wg.Go. Each one writes into its own slot of results: 0, 1, 4, 9, 16. main waits at wg.Wait until all five are done, then prints the slice."
      caption="Fork five, join once. Each goroutine owns one slot, so nobody steps on anybody else."
    >
      <Box x={40} y={136} w={110} h={56} label="main" tone="soft" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Arrow from={[154, 164]} to={[266, 48 + i * 56]} bend={(i - 2) * -4} />
          <Box x={270} y={28 + i * 56} w={150} h={40} label={`go: i = ${i}`} size={13} tone="ink" />
          <Arrow from={[424, 48 + i * 56]} to={[516, 48 + i * 56]} />
        </g>
      ))}
      <Cells x={520} y={28} items={["0", "1", "4", "9", "16"]} cw={70} ch={56} vertical hl={[0, 1, 2, 3, 4]} />
      <Mono x={520} y={18} size={13} tone="muted">results</Mono>
      <Box x={640} y={136} w={130} h={56} label="wg.Wait()" tone="accent" size={14} />
      <Hand x={640} y={230} size={21} tone="muted">{"blocks until\nall five return"}</Hand>
    </Sketch>
  );
}

export function GoroutineSize() {
  return (
    <Sketch
      h={260}
      alt="An operating system thread drawn as a big block reserving about a megabyte of stack. Beside it, a goroutine is a tiny square of a few kilobytes, and hundreds of them fit in the same space."
      caption="A goroutine starts with a few kilobytes of stack and grows only if it needs to. That's why thousands of them are normal."
    >
      <Box x={40} y={40} w={240} h={180} tone="soft" />
      <Mono x={160} y={136} anchor="middle" size={15}>OS thread</Mono>
      <Hand x={160} y={248} size={21} anchor="middle" tone="muted">~1 MB reserved</Hand>
      <Line points={[[330, 30], [330, 240]]} tone="ghost" dashed />
      {Array.from({ length: 48 }).map((_, i) => (
        <Box key={i} x={380 + (i % 12) * 30} y={40 + Math.floor(i / 12) * 30} w={22} h={22} tone={i === 0 ? "accent" : "ink"} />
      ))}
      <Hand x={380} y={190} size={22}>each square: one goroutine, a few KB</Hand>
      <Hand x={380} y={226} size={20} tone="muted">this is 48. A server might run 100,000.</Hand>
    </Sketch>
  );
}

export function SelectRace() {
  return (
    <Sketch
      h={320}
      alt="A select statement waits on two channels at once: the lookup result and a 50 millisecond timer. The timer fires first, so select runs that case and gives up. The lookup goroutine later sends into its buffered channel of one and exits, so it doesn't leak."
      caption="select waits on several channels and takes whichever is ready first. The buffer of one lets the loser finish and go home."
    >
      <Box x={300} y={120} w={200} h={70} label="select" tone="accent" />
      <Box x={40} y={40} w={210} h={56} label="slowLookup()" tone="soft" sub="200ms" size={14} />
      <Box x={40} y={210} w={210} h={56} label="time.After(50ms)" tone="soft" size={14} />
      <Arrow from={[254, 68]} to={[296, 136]} dashed tone="muted" />
      <Arrow from={[254, 238]} to={[296, 172]} tone="accent" label="first!" at={[290, 236]} />
      <Arrow from={[504, 155]} to={[580, 155]} tone="accent" />
      <Mono x={590} y={160} size={14} tone="accent">"gave up after 50ms"</Mono>
      <Cells x={300} y={30} items={["found it"]} cw={110} ch={40} />
      <Mono x={420} y={56} size={12} tone="muted">cap 1</Mono>
      <Hand x={470} y={64} size={20} tone="muted">{"lands here later,\nnobody reads it, no leak"}</Hand>
    </Sketch>
  );
}

export function LostUpdate() {
  return (
    <Sketch
      h={330}
      alt="Two goroutines run count++ at the same time. Each reads 41, each adds one, each writes 42. Two increments happened, but count only went up by one."
      caption="count++ is three steps. Interleave two of them and one increment disappears."
    >
      <Mono x={70} y={40} size={14} tone="muted">goroutine 9</Mono>
      <Mono x={560} y={40} size={14} tone="muted">goroutine 15</Mono>
      <Box x={330} y={130} w={140} h={70} label="count" tone="soft" sub="41 → 42" />
      {[["read 41", 70], ["add 1", 140], ["write 42", 210]].map(([t, y], i) => (
        <g key={t as string}>
          <Box x={60} y={(y as number) + i * 6} w={150} h={44} label={t as string} size={13} tone={i === 2 ? "bad" : "ink"} />
          <Box x={590} y={(y as number) + 30 + i * 6} w={150} h={44} label={t as string} size={13} tone={i === 2 ? "bad" : "ink"} />
        </g>
      ))}
      <Arrow from={[214, 226]} to={[326, 180]} bend={-10} tone="bad" />
      <Arrow from={[586, 262]} to={[474, 186]} bend={10} tone="bad" />
      <Hand x={400} y={290} size={23} anchor="middle" tone="bad">two increments, one change</Hand>
      <Mono x={400} y={318} size={13} anchor="middle" tone="muted">go run -race finds this</Mono>
    </Sketch>
  );
}

export function ContextTree() {
  return (
    <Sketch
      h={300}
      alt="context.Background at the root. WithTimeout of 35 milliseconds makes a child context, passed to work. Every 10 milliseconds work does a step. At 35 milliseconds the Done channel closes and work returns context deadline exceeded."
      caption="A context is a signal passed down by hand. When it's cancelled, everything listening on Done() stops."
    >
      <Box x={40} y={40} w={200} h={52} label="Background()" tone="soft" size={14} />
      <Arrow from={[140, 96]} to={[140, 136]} />
      <Box x={40} y={140} w={200} h={52} label="WithTimeout 35ms" tone="accent" size={13.5} />
      <Arrow from={[244, 166]} to={[316, 166]} />
      <Box x={320} y={140} w={120} h={52} label="work" size={14} />
      {[0, 1, 2].map((i) => (
        <Box key={i} x={470 + i * 70} y={150} w={56} h={32} label={`${(i + 1) * 10}`} size={12} />
      ))}
      <Line points={[[700, 120], [700, 220]]} tone="bad" width={2.6} />
      <Mono x={710} y={140} size={13} tone="bad">35ms</Mono>
      <Mono x={470} y={240} size={14} tone="bad">ctx.Done() closes</Mono>
      <Hand x={470} y={276} size={21} tone="muted">stopped: context deadline exceeded</Hand>
      <Hand x={470} y={120} size={20} tone="muted">a step every 10ms</Hand>
    </Sketch>
  );
}

export function DeadlockSketch() {
  return (
    <Sketch
      h={250}
      alt="main is the only goroutine. It tries to send 1 on an unbuffered channel and waits for a receiver. The only code that could receive is the next line of main itself, which never runs. Every goroutine is asleep, so Go stops the program."
      caption="The sender waits for a receiver who is also the sender. Go spots that everyone is asleep and stops."
    >
      <Box x={60} y={70} w={180} h={70} label="main" tone="soft" sub="ch <- 1" />
      <Arrow from={[244, 105]} to={[400, 105]} dashed tone="bad" label="waiting for a receiver…" at={[322, 86]} labelSize={20} />
      <Circle cx={450} cy={105} r={44} label="ch" tone="ghost" />
      <Path d="M 450 155 C 450 210 150 210 150 146" tone="bad" dashed />
      <Hand x={300} y={234} size={21} anchor="middle" tone="bad">{"…who would be main, on the next line"}</Hand>
      <Mono x={540} y={96} size={13} tone="bad">fatal error: all goroutines</Mono>
      <Mono x={540} y={116} size={13} tone="bad">are asleep - deadlock!</Mono>
    </Sketch>
  );
}

export function HappensBefore() {
  return (
    <Sketch
      h={290}
      alt="Two goroutine timelines. Goroutine A writes data = 42, then sends on a channel. Goroutine B receives from the channel, then reads data and is guaranteed to see 42, because the send happens before the receive completes."
      caption="A channel send happens before the matching receive finishes, so whatever the sender wrote first is visible after."
    >
      <Mono x={40} y={70} size={14} tone="muted">goroutine A</Mono>
      <Line points={[[160, 64], [740, 64]]} tone="ghost" />
      <Box x={180} y={42} w={150} h={44} label="data = 42" size={13} />
      <Box x={380} y={42} w={120} h={44} label="ch <- x" tone="accent" size={13} />
      <Mono x={40} y={210} size={14} tone="muted">goroutine B</Mono>
      <Line points={[[160, 204], [740, 204]]} tone="ghost" />
      <Box x={420} y={182} w={120} h={44} label="<-ch" tone="accent" size={13} />
      <Box x={580} y={182} w={150} h={44} label="read data" tone="ok" size={13} />
      <Arrow from={[460, 90]} to={[470, 178]} tone="accent" label="happens before" at={[540, 140]} />
      <Mark x={656} y={256} />
      <Hand x={676} y={264} size={21} tone="ok">sees 42</Hand>
    </Sketch>
  );
}
