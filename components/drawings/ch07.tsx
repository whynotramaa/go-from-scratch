import { Sketch, Box, Arrow, Hand, Mono, Brace, Mark, Line } from "./kit";

export function IfacePair() {
  return (
    <Sketch h={300} alt="An interface value drawn as a box with two slots: a type slot holding Circle, which points to Circle's method table, and a value slot holding R: 2." caption="An interface value is two slots. One says what's inside, the other holds it.">
      <Mono x={80} y={44} size={16} tone="muted">var s Shape = Circle&#123;R: 2&#125;</Mono>
      <Box x={80} y={70} w={150} h={70} label="type" tone="soft" />
      <Box x={230} y={70} w={150} h={70} label="Circle" tone="accent" />
      <Box x={80} y={140} w={150} h={70} label="value" tone="soft" />
      <Box x={230} y={140} w={150} h={70} label="{R: 2}" />
      <Brace x1={80} x2={380} y={232} label="the variable s" />
      <Arrow from={[390, 105]} to={[530, 80]} bend={-20} />
      <Box x={540} y={40} w={200} h={110} label="" />
      <Mono x={560} y={72} size={13} tone="muted" caps>Circle's methods</Mono>
      <Mono x={560} y={104} size={15}>Area()</Mono>
      <Mono x={560} y={132} size={15}>Name()</Mono>
      <Hand x={560} y={200} size={22} rotate={-3}>s.Area() looks here,{"\n"}then runs with {"{R: 2}"}</Hand>
    </Sketch>
  );
}

export function TypedNil() {
  return (
    <Sketch h={290} alt="Two interface values side by side. On the left, a nil interface: both slots empty, so err == nil is true. On the right, the type slot holds *NotFound and the value slot holds nil, so err == nil is false." caption="Only the left one is nil. The right one has an empty value but a type in its first slot.">
      <Mono x={90} y={40} size={13} caps tone="muted">return nil</Mono>
      <Box x={90} y={60} w={110} h={60} label="type" tone="soft" />
      <Box x={200} y={60} w={130} h={60} label="(empty)" tone="ghost" />
      <Box x={90} y={120} w={110} h={60} label="value" tone="soft" />
      <Box x={200} y={120} w={130} h={60} label="(empty)" tone="ghost" />
      <Mark x={110} y={226} />
      <Mono x={135} y={232} size={16}>err == nil</Mono>
      <Mono x={470} y={40} size={13} caps tone="muted">return err  (a nil *NotFound)</Mono>
      <Box x={470} y={60} w={110} h={60} label="type" tone="soft" />
      <Box x={580} y={60} w={150} h={60} label="*NotFound" tone="bad" />
      <Box x={470} y={120} w={110} h={60} label="value" tone="soft" />
      <Box x={580} y={120} w={150} h={60} label="nil" />
      <Mark x={490} y={226} ok={false} />
      <Mono x={515} y={232} size={16}>err != nil</Mono>
      <Arrow from={[700, 260]} to={[690, 190]} bend={20} tone="bad" />
      <Hand x={640} y={280} size={22} tone="bad" anchor="end">the type slot gives it away</Hand>
    </Sketch>
  );
}

export function ShapeSocket() {
  const plugs: [string, number, boolean][] = [
    ["Circle", 60, true],
    ["*Square", 300, true],
    ["Triangle", 540, false],
  ];
  return (
    <Sketch
      h={300}
      alt="A socket labelled Shape with two holes, Area and Name. Circle and *Square each have both prongs and plug in. A Triangle, added later in another package, has the same two prongs and would fit too, without anyone changing largest."
      caption="Shape is a socket with two holes. Anything with the right two prongs fits, including types written next week."
    >
      <Box x={180} y={190} w={440} h={80} tone="accent" />
      <Mono x={200} y={216} caps size={13} tone="accent">interface Shape</Mono>
      <Box x={330} y={222} w={70} h={30} label="Area" size={12} />
      <Box x={420} y={222} w={70} h={30} label="Name" size={12} />
      {plugs.map(([n, x, solid]) => (
        <g key={n}>
          <Box x={x} y={40} w={200} h={64} label={n} tone={solid ? "soft" : "ghost"} dashed={!solid} />
          <Line points={[[x + 70, 104], [x + 70, 128]]} width={2.4} tone={solid ? "ink" : "muted"} />
          <Line points={[[x + 130, 104], [x + 130, 128]]} width={2.4} tone={solid ? "ink" : "muted"} />
        </g>
      ))}
      <Arrow from={[200, 134]} to={[340, 184]} bend={-10} />
      <Arrow from={[400, 134]} to={[420, 184]} />
      <Arrow from={[620, 134]} to={[500, 184]} bend={10} dashed />
      <Hand x={640} y={30} size={20} tone="muted" anchor="middle">next week, another package</Hand>
    </Sketch>
  );
}

export function TypeSorter() {
  return (
    <Sketch
      h={290}
      alt="A type switch drawn as a sorting machine. Values arrive in an any box. The machine reads the type half and drops each value down one chute: int, string, or default for anything else."
      caption="A type switch reads the type half of the interface and sends the value down the matching chute, already converted."
    >
      <Box x={40} y={40} w={140} h={60} label="v any" tone="soft" />
      <Arrow from={[184, 70]} to={[270, 70]} />
      <Box x={276} y={30} w={250} h={80} label="switch x := v.(type)" tone="accent" size={14} />
      {[["case int", 120, "x is an int"], ["case string", 380, "x is a string"], ["default", 640, "x is still any"]].map(([c, x, note]) => (
        <g key={c as string}>
          <Arrow from={[400, 114]} to={[(x as number), 186]} bend={x === 380 ? 0 : x === 120 ? -16 : 16} />
          <Box x={(x as number) - 80} y={190} w={160} h={50} label={c as string} size={14} tone={c === "default" ? "ghost" : "soft"} />
          <Hand x={x as number} y={270} size={20} anchor="middle" tone="muted">{note as string}</Hand>
        </g>
      ))}
    </Sketch>
  );
}

export function ReaderPipe() {
  return (
    <Sketch
      h={330}
      alt="Three sources, a file, a network connection and strings.NewReader, all plug into the same io.Reader socket. Data flows through upper, our own Reader that capitalises each chunk, and on to countBytes or io.Copy, four bytes at a time."
      caption="Anything with a Read method is a Reader, so tiny pieces like upper snap between any source and any consumer."
    >
      {["os.File", "net.Conn", "strings.NewReader"].map((n, i) => (
        <g key={n}>
          <Box x={30} y={40 + i * 80} w={200} h={54} label={n} tone={i === 2 ? "accent" : "soft"} size={14} />
          <Arrow from={[234, 67 + i * 80]} to={[316, 147]} bend={i === 1 ? 0 : i === 0 ? -10 : 10} dashed={i !== 2} />
        </g>
      ))}
      <Box x={320} y={112} w={170} h={70} label="upper" tone="accent" sub="Read(p)" />
      <Arrow from={[494, 147]} to={[580, 147]} label="4 bytes" at={[537, 130]} labelSize={20} />
      <Box x={586} y={112} w={180} h={70} label="io.Copy" tone="soft" />
      <Mono x={586} y={216} size={14} tone="accent">QUIET WORDS</Mono>
      <Hand x={320} y={260} size={22} tone="muted">{"everything here speaks one method:\nRead(p []byte) (n int, err error)"}</Hand>
    </Sketch>
  );
}

export function ConsumerInterface() {
  return (
    <Sketch
      h={290}
      alt="Two packages. The db package has a big concrete type with many methods. The signup package, which only needs to save users, declares its own one-method interface, userSaver. The db type satisfies it without knowing it exists."
      caption="The interface lives with the code that calls it, and asks only for what that code uses."
    >
      <Box x={40} y={40} w={300} h={220} tone="soft" dashed />
      <Mono x={60} y={68} caps size={13} tone="muted">package db</Mono>
      <Box x={70} y={84} w={240} h={150} tone="ink" />
      <Mono x={86} y={110} size={14}>type Postgres struct</Mono>
      {["SaveUser", "GetUser", "DeleteUser", "Migrate", "Ping …"].map((m, i) => (
        <Mono key={m} x={100} y={136 + i * 20} size={12.5} tone={i === 0 ? "accent" : "muted"}>{m}()</Mono>
      ))}
      <Box x={440} y={40} w={320} h={220} tone="soft" dashed />
      <Mono x={460} y={68} caps size={13} tone="muted">package signup</Mono>
      <Box x={470} y={90} w={260} h={70} label="userSaver interface" tone="accent" sub="SaveUser(u) error" size={14} />
      <Arrow from={[230, 136]} to={[466, 126]} bend={-16} tone="accent" label="fits" at={[390, 168]} labelSize={22} />
      <Hand x={470} y={210} size={21} tone="muted">{"tests pass a tiny fake\nthat fits too"}</Hand>
    </Sketch>
  );
}
