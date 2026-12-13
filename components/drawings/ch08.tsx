import { Sketch, Box, Arrow, Hand, Mono, Line, Mark, Path } from "./kit";

export function ThrowVsReturn() {
  const frames = ["main", "handler", "loadProfile", "findUser"];
  return (
    <Sketch
      h={330}
      alt="Two call stacks. Left, with exceptions: findUser throws, and the exception flies past loadProfile and handler, unseen, to a catch in main. Right, in Go: findUser returns an error to loadProfile, which adds context and returns it to handler, step by step."
      caption="An exception jumps over the frames in between. A Go error climbs back one frame at a time, in plain sight."
    >
      <Mono x={40} y={34} caps size={14} tone="muted">exceptions</Mono>
      {frames.map((f, i) => (
        <Box key={f} x={40} y={50 + i * 66} w={190} h={52} label={f} tone={i === 0 ? "soft" : i === 3 ? "bad" : "ghost"} size={14} />
      ))}
      <Path d="M 236 284 C 330 250 330 100 236 76" tone="bad" dashed />
      <Arrow from={[250, 84]} to={[236, 76]} tone="bad" />
      <Hand x={330} y={180} size={21} tone="bad">{"throw…\nskips these"}</Hand>
      <Line points={[[410, 20], [410, 310]]} tone="ghost" dashed />
      <Mono x={450} y={34} caps size={14} tone="muted">go</Mono>
      {frames.map((f, i) => (
        <Box key={f} x={450} y={50 + i * 66} w={190} h={52} label={f} tone={i === 3 ? "soft" : "ink"} size={14} />
      ))}
      {[2, 1, 0].map((i) => (
        <Arrow key={i} from={[650, 76 + (i + 1) * 66]} to={[650, 80 + i * 66]} bend={-22} tone="accent" />
      ))}
      <Hand x={690} y={160} size={20} tone="accent">{"return err,\nwith context,\nat every step"}</Hand>
    </Sketch>
  );
}

export function WrapDolls() {
  return (
    <Sketch
      h={330}
      alt="Three nested boxes like Russian dolls. The outer box says load profile, inside it user 7, and inside that the sentinel ErrNotFound. errors.Is opens each layer until it finds ErrNotFound. An error made with %v instead is a single flat box with the same text and nothing inside."
      caption="%w keeps the original error inside the new one. errors.Is opens the layers until it finds what it's looking for."
    >
      <Box x={40} y={40} w={460} h={240} tone="soft" />
      <Mono x={60} y={68} size={13.5}>"load profile: …"</Mono>
      <Box x={80} y={86} w={380} h={170} tone="ink" />
      <Mono x={100} y={114} size={13.5}>"user 7: …"</Mono>
      <Box x={120} y={134} w={300} h={100} label="ErrNotFound" tone="accent" sub={'"not found"'} />
      <Mono x={560} y={68} size={15}>errors.Is(err, ErrNotFound)</Mono>
      <Arrow from={[580, 82]} to={[430, 160]} bend={30} tone="accent" label="opens each layer" at={[640, 140]} />
      <Mark x={600} y={190} />
      <Mono x={560} y={250} size={14} tone="muted">%v instead of %w:</Mono>
      <Box x={560} y={262} w={200} h={46} label="flat text only" tone="ghost" size={13} />
    </Sketch>
  );
}

export function SentinelOrType() {
  return (
    <Sketch
      h={290}
      alt="Left: a sentinel error is one fixed value, like a stamp, and callers check it with errors.Is. Right: an error type is a form with fields such as Op, Path and Err, and errors.As fills in your variable so you can read those fields."
      caption="A sentinel answers which thing happened. An error type also tells you the details."
    >
      <Mono x={40} y={36} caps size={14} tone="muted">sentinel</Mono>
      <Box x={60} y={70} w={220} h={70} label="ErrNotFound" tone="accent" />
      <Hand x={60} y={176} size={22}>{"one value, made once.\nCheck with errors.Is"}</Hand>
      <Line points={[[380, 20], [380, 270]]} tone="ghost" dashed />
      <Mono x={420} y={36} caps size={14} tone="muted">error type</Mono>
      <Box x={420} y={56} w={240} h={150} tone="soft" />
      <Mono x={440} y={84} size={14}>*fs.PathError</Mono>
      <Mono x={456} y={116} size={13.5} tone="muted">Op   "open"</Mono>
      <Mono x={456} y={144} size={13.5} tone="muted">Path "/nope.txt"</Mono>
      <Mono x={456} y={172} size={13.5} tone="accent">Err  fs.ErrNotExist</Mono>
      <Hand x={420} y={244} size={22}>{"errors.As gives you\nthe whole form"}</Hand>
    </Sketch>
  );
}

export function FourChoices() {
  const opts: [string, string, number][] = [
    ["return with context", "most of the time", 24],
    ["handle and carry on", "cache miss? use the db", 216],
    ["retry", "flaky network", 408],
    ["log and stop", "only at the very top", 600],
  ];
  return (
    <Sketch
      h={290}
      alt="From if err != nil, four paths branch out: return it with context, which is the usual choice; handle it and carry on; retry; or log it and stop, which belongs only at the top of the program."
      caption="Four good things to do with an error. Ignoring it and logging-then-returning aren't on the list."
    >
      <Box x={290} y={30} w={220} h={56} label="if err != nil" tone="accent" />
      {opts.map(([t, n, x], i) => (
        <g key={t}>
          <Arrow from={[400, 90]} to={[x + 88, 166]} bend={i < 2 ? -12 : 12} tone={i === 0 ? "accent" : "ink"} />
          <Box x={x} y={170} w={176} h={56} label={t} tone={i === 0 ? "accent" : "soft"} size={12.5} />
          <Hand x={x + 88} y={262} size={19} anchor="middle" tone="muted">{n}</Hand>
        </g>
      ))}
    </Sketch>
  );
}

export function PanicUnwind() {
  return (
    <Sketch
      h={330}
      alt="A call stack: main calls safeDivide, which has a deferred function. Inside safeDivide, a / b with b = 0 panics. The panic unwinds upward, running deferred calls. In safeDivide's deferred function, recover catches it and turns it into an error. Without recover, the panic would reach the top and crash the program."
      caption="A panic climbs the stack running defers. recover, inside a deferred function, is the only net."
    >
      <Box x={60} y={40} w={240} h={52} label="main" tone="soft" size={14} />
      <Box x={60} y={110} w={240} h={52} label="safeDivide" size={14} />
      <Box x={320} y={110} w={200} h={52} label="defer: recover()" tone="ok" size={13} />
      <Box x={60} y={180} w={240} h={52} label="a / b   (b is 0)" tone="bad" size={14} />
      <Mono x={60} y={268} size={14} tone="bad">runtime error: integer divide by zero</Mono>
      <Arrow from={[310, 206]} to={[400, 168]} bend={-20} tone="bad" label="unwinds" at={[390, 216]} />
      <Arrow from={[524, 136]} to={[620, 136]} tone="ok" />
      <Box x={626} y={110} w={140} h={52} label="err" tone="ok" size={14} />
      <Hand x={560} y={60} size={20} tone="muted">{"no recover?\ncrash, exit status 2"}</Hand>
      <Hand x={430} y={290} size={21} tone="ok">caught here, returned as a value</Hand>
    </Sketch>
  );
}
