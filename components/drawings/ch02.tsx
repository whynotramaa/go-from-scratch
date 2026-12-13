import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Cells, Brace, Mark, Path } from "./kit";

export function LabelsAndJars() {
  return (
    <Sketch
      h={300}
      alt="Left: in Python or JavaScript a name x is a tag on a string, which can be moved from the number 5 to the string five. Right: in Go, var count int is a jar shaped for whole numbers. 5 goes in; the string five is turned away."
      caption="A Python or JS name is a tag you can tie to anything. A Go variable is a jar made for one kind of thing."
    >
      <Mono x={40} y={36} caps size={14} tone="muted">python / js</Mono>
      <Box x={60} y={110} w={70} h={44} label="x" tone="soft" />
      <Arrow from={[135, 125]} to={[230, 85]} label="first" at={[180, 86]} labelSize={20} />
      <Circle cx={262} cy={78} r={28} label="5" />
      <Arrow from={[135, 140]} to={[230, 200]} dashed label="later" at={[170, 200]} labelSize={20} />
      <Box x={234} y={182} w={92} h={44} label={'"five"'} />
      <Hand x={70} y={275} size={24} tone="muted">the tag moves freely</Hand>
      <Line points={[[400, 30], [400, 280]]} tone="ghost" dashed />
      <Mono x={450} y={36} caps size={14} tone="muted">go</Mono>
      <Path d="M 500 90 L 500 230 Q 500 250 520 250 L 620 250 Q 640 250 640 230 L 640 90" tone="accent" />
      <Line points={[[490, 90], [650, 90]]} tone="accent" />
      <Mono x={570} y={80} anchor="middle" size={14}>var count int</Mono>
      <Circle cx={570} cy={205} r={28} label="5" tone="accent" />
      <Box x={680} y={110} w={92} h={44} label={'"five"'} tone="bad" />
      <Arrow from={[690, 160]} to={[655, 190]} bend={12} tone="bad" />
      <Mark x={668} y={210} ok={false} />
      <Hand x={570} y={286} size={24} anchor="middle" tone="accent">one jar, one kind</Hand>
    </Sketch>
  );
}

export function ZeroShelf() {
  const items: [string, string][] = [
    ["int", "0"],
    ["float64", "0"],
    ["bool", "false"],
    ["string", '""'],
    ["*User", "nil"],
    ["[]int", "nil"],
    ["map", "nil"],
  ];
  return (
    <Sketch
      h={250}
      alt="A shelf of seven fresh variables, each already holding its zero value: int 0, float64 0, bool false, string empty, pointer nil, slice nil, map nil."
      caption="Every variable comes off the shelf already holding something. Nothing is ever undefined."
    >
      {items.map(([t, z], i) => (
        <g key={t}>
          <Box x={30 + i * 106} y={70} w={96} h={80} label={z} tone={z === "nil" ? "ghost" : "soft"} size={17} />
          <Mono x={78 + i * 106} y={176} anchor="middle" size={13} tone="muted">{t}</Mono>
        </g>
      ))}
      <Line points={[[18, 152], [782, 152]]} width={2.2} />
      <Hand x={30} y={46} size={24}>var x T, and before you touch it:</Hand>
      <Hand x={560} y={222} size={22} tone="muted" anchor="middle">nil: points at nothing yet</Hand>
    </Sketch>
  );
}

export function IntWidths() {
  const rows: [string, number, string][] = [
    ["int8", 1, "-128 … 127"],
    ["int16", 2, "±32 thousand"],
    ["int32", 4, "±2.1 billion"],
    ["int64 / int", 8, "±9.2 quintillion"],
  ];
  return (
    <Sketch
      h={290}
      alt="Four rows of byte cells: int8 is one byte and holds -128 to 127, int16 is two bytes, int32 four, and int64, which is what int is on 64-bit machines, eight bytes."
      caption="Each size is a fixed number of bytes. More bytes, bigger range, and the range never stretches."
    >
      {rows.map(([n, b, r], i) => (
        <g key={n}>
          <Mono x={150} y={64 + i * 62} anchor="end" size={15}>{n}</Mono>
          <Cells x={170} y={38 + i * 62} items={Array(b).fill("")} cw={44} ch={40} hl={i === 3 ? [0, 1, 2, 3, 4, 5, 6, 7] : []} />
          <Hand x={170 + b * 44 + 18} y={66 + i * 62} size={22} tone="muted">{r}</Hand>
        </g>
      ))}
      <Hand x={560} y={60} size={24} tone="accent" rotate={-3}>{"use int and float64\nunless you need exact bytes"}</Hand>
    </Sketch>
  );
}

export function OverflowDial() {
  const cx = 220, cy = 160, r = 110;
  const marks: [string, number][] = [
    ["0", 90],
    ["64", 0],
    ["126", -68],
    ["127", -90],
    ["-128", -112],
    ["-64", 180],
  ];
  return (
    <Sketch
      h={320}
      alt="An int8 drawn as a dial like a car odometer. Counting up goes 126, 127, and the next tick is -128, so 127 plus 1 wraps around to -128."
      caption="An int8 is a dial with 256 positions. Turn one past 127 and you land on -128, with no error."
    >
      <Circle cx={cx} cy={cy} r={r} tone="soft" />
      {marks.map(([t, deg]) => {
        const a = (deg * Math.PI) / 180;
        return (
          <g key={t}>
            <Line points={[[cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10)], [cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8)]]} />
            <Mono x={cx + Math.cos(a) * (r + 32)} y={cy + Math.sin(a) * (r + 32) + 5} anchor="middle" size={14} tone={t === "127" || t === "-128" ? "accent" : "ink"}>
              {t}
            </Mono>
          </g>
        );
      })}
      <Arrow from={[cx + 34, cy - r + 34]} to={[cx - 34, cy - r + 34]} bend={16} tone="accent" />
      <Hand x={cx} y={cy - 30} size={22} anchor="middle" tone="accent">+1</Hand>
      <Mono x={cx} y={cy + 30} anchor="middle" size={16}>int8</Mono>
      <Mono x={440} y={110} size={16}>var b int8 = 127</Mono>
      <Mono x={440} y={146} size={16}>b++</Mono>
      <Mono x={440} y={182} size={16} tone="accent">fmt.Println(b)  // -128</Mono>
      <Hand x={440} y={250} size={26}>{"the hardware wraps;\nGo doesn't hide it"}</Hand>
    </Sketch>
  );
}

export function HelloBytes() {
  return (
    <Sketch
      h={300}
      alt="The string héllo laid out as six bytes: h is 68, é takes two bytes c3 and a9, then l, l and o. len(s) is 6. s[1] points at c3, which is only half of é. range gives five runes."
      caption="Five characters, six bytes. Indexing grabs a byte; range hands you whole runes."
    >
      {["h", "é", "l", "l", "o"].map((c, i) => {
        const x = [130, 220, 330, 400, 470][i];
        return (
          <Mono key={i} x={x} y={62} anchor="middle" size={26} tone={c === "é" ? "accent" : "ink"}>
            {c}
          </Mono>
        );
      })}
      <Cells x={95} y={100} items={["68", "c3", "a9", "6c", "6c", "6f"]} cw={70} ch={52} hl={[1, 2]} index />
      <Brace x1={165} x2={305} y={88} up tone="accent" />
      <Arrow from={[200, 250]} to={[200, 180]} tone="bad" />
      <Mono x={200} y={276} anchor="middle" size={14} tone="bad">s[1] = 195</Mono>
      <Hand x={300} y={276} size={22} tone="bad">half a character</Hand>
      <Mono x={560} y={120} size={15}>len(s)  = 6</Mono>
      <Mono x={560} y={152} size={15}>runes   = 5</Mono>
      <Hand x={560} y={200} size={23} tone="accent">{"range s decodes\nfor you"}</Hand>
    </Sketch>
  );
}

export function NamedTypes() {
  return (
    <Sketch
      h={270}
      alt="Meters and Feet are both built on float64, drawn as two boxes on the same base. An arrow trying to pass Feet into a function that wants Meters is crossed out."
      caption="Same bytes underneath, different types on top. The compiler won't let them mix."
    >
      <Box x={140} y={180} w={520} h={50} label="float64" tone="ghost" />
      <Hand x={400} y={256} size={22} anchor="middle" tone="muted">the underlying type</Hand>
      <Box x={160} y={90} w={200} h={70} label="Meters" tone="accent" />
      <Box x={440} y={90} w={200} h={70} label="Feet" tone="soft" />
      <Line points={[[260, 160], [260, 180]]} />
      <Line points={[[540, 160], [540, 180]]} />
      <Arrow from={[460, 86]} to={[340, 86]} bend={44} tone="bad" dashed />
      <Mark x={400} y={36} ok={false} />
      <Hand x={430} y={40} size={22} tone="bad">can't pass Feet as Meters</Hand>
    </Sketch>
  );
}
