import { Sketch, Box, Arrow, Hand, Mono, Line, Cells, Mark } from "./kit";

export function AmpStar() {
  return (
    <Sketch
      h={290}
      alt="x is a box at address 0xc000 holding 10, then 20. p is a separate box holding the address 0xc000, with an arrow to x. &x makes the card, *p follows it, and *p = 20 writes into x."
      caption="& writes the address on a card. * walks to the address on the card."
    >
      <Mono x={80} y={60} size={15}>p := &amp;x</Mono>
      <Box x={80} y={80} w={160} h={64} label="0xc000" tone="accent" />
      <Mono x={80} y={170} size={13} tone="muted">p  (type *int)</Mono>
      <Arrow from={[246, 112]} to={[456, 112]} tone="accent" label="*p follows the card" at={[350, 92]} />
      <Box x={460} y={80} w={160} h={64} label="10 → 20" />
      <Mono x={460} y={170} size={13} tone="muted">x  at 0xc000</Mono>
      <Mono x={80} y={232} size={15}>*p = 20</Mono>
      <Hand x={190} y={234} size={22} tone="muted">writes into x. There's only one x.</Hand>
      <Hand x={640} y={60} size={20} tone="muted">{"in a type, * means\n\"pointer to\""}</Hand>
    </Sketch>
  );
}

export function ValueVsPointer() {
  return (
    <Sketch
      h={330}
      alt="Left: doubleValue(n) gets a copy of n. The copy becomes 10 inside the function and is thrown away when it returns, so main's n stays 5. Right: doublePointer(&n) gets the address of main's n and writes through it, so main's n becomes 10."
      caption="A function always gets copies. Copy the value and the change dies with the call; copy the address and the change lands at home."
    >
      <Mono x={40} y={36} caps size={14} tone="muted">doubleValue(n)</Mono>
      <Box x={40} y={60} w={300} h={90} tone="soft" />
      <Mono x={56} y={84} size={13} tone="muted">main</Mono>
      <Box x={150} y={84} w={110} h={48} label="n = 5" />
      <Box x={40} y={190} w={300} h={90} tone="ghost" dashed />
      <Mono x={56} y={214} size={13} tone="muted">doubleValue</Mono>
      <Box x={150} y={214} w={110} h={48} label="n = 10" tone="bad" />
      <Arrow from={[205, 136]} to={[205, 208]} dashed label="copy" at={[240, 176]} />
      <Hand x={190} y={310} size={21} tone="bad" anchor="middle">gone when it returns</Hand>
      <Line points={[[400, 20], [400, 310]]} tone="ghost" dashed />
      <Mono x={460} y={36} caps size={14} tone="muted">doublePointer(&amp;n)</Mono>
      <Box x={460} y={60} w={300} h={90} tone="soft" />
      <Mono x={476} y={84} size={13} tone="muted">main</Mono>
      <Box x={570} y={84} w={110} h={48} label="n = 10" tone="accent" />
      <Box x={460} y={190} w={300} h={90} tone="soft" />
      <Mono x={476} y={214} size={13} tone="muted">doublePointer</Mono>
      <Box x={570} y={214} w={110} h={48} label="&n" />
      <Arrow from={[625, 210]} to={[625, 138]} tone="accent" label="*n *= 2" at={[690, 180]} />
    </Sketch>
  );
}

export function SliceArgument() {
  return (
    <Sketch
      h={310}
      alt="main's nums header says len 3 and points at an array holding 99, 2, 3 and a spare slot. Inside addOne, the copied header s is changed to len 4 after appending 1, but main's header still says len 3, so main never sees the 1."
      caption="Passing a slice copies the header, not the array. Element writes are shared; a longer length is not."
    >
      <Box x={40} y={40} w={170} h={64} label="nums" tone="soft" sub="len 3" />
      <Box x={40} y={200} w={170} h={64} label="s (in addOne)" tone="accent" sub="len 4" size={13} />
      <Cells x={330} y={110} items={["99", "2", "3", "1"]} cw={70} ch={54} hl={[0]} dim={[3]} index />
      <Arrow from={[214, 72]} to={[334, 112]} bend={-12} />
      <Arrow from={[214, 232]} to={[334, 162]} bend={12} tone="accent" />
      <Hand x={630} y={80} size={22}>{"s[0] = 99\nmain sees this"}</Hand>
      <Hand x={630} y={220} size={22} tone="muted">{"append(s, 1)\nmain's len is\nstill 3"}</Hand>
    </Sketch>
  );
}

export function EscapeTwoWays() {
  return (
    <Sketch
      h={330}
      alt="Two functions. In sum, the point p lives in sum's stack frame and disappears when sum returns. In newPoint, the compiler sees that &p is returned, so p is moved to the heap, and the caller's pointer refers to it there."
      caption="The compiler decides. If a value can outlive its function, it moves to the heap and the garbage collector looks after it."
    >
      <Mono x={40} y={36} caps size={14} tone="muted">stack</Mono>
      <Box x={40} y={50} w={300} h={70} tone="soft" />
      <Mono x={56} y={74} size={13} tone="muted">main</Mono>
      <Box x={170} y={66} w={150} h={40} label="p *point" size={13} />
      <Box x={40} y={130} w={300} h={70} tone="ghost" dashed />
      <Mono x={56} y={154} size={13} tone="muted">sum</Mono>
      <Box x={170} y={146} w={150} h={40} label="p {1 2}" tone="ok" size={13} />
      <Hand x={56} y={232} size={21} tone="ok">{"stays here, freed\nfor free on return"}</Hand>
      <Mono x={470} y={36} caps size={14} tone="muted">heap</Mono>
      <Box x={470} y={50} w={290} h={250} tone="soft" dashed />
      <Box x={540} y={120} w={150} h={50} label="p {1 2}" tone="accent" size={13} />
      <Arrow from={[324, 86]} to={[536, 136]} bend={-16} tone="accent" />
      <Mono x={490} y={220} size={13} tone="accent">moved to heap: p</Mono>
      <Hand x={490} y={260} size={21} tone="muted">{"newPoint returned &p,\nso p must outlive it"}</Hand>
    </Sketch>
  );
}

export function NoFootguns() {
  const items: [string, string][] = [
    ["p + 1", "no pointer arithmetic"],
    ["free(p)", "no manual freeing"],
    ["dangling", "values live while pointed at"],
    ["s[10]", "bounds checked: panic, not garbage"],
  ];
  return (
    <Sketch
      h={250}
      alt="Four things C allows that Go doesn't: pointer arithmetic, manual freeing, dangling pointers and unchecked indexing. Each is crossed out with a note on what Go does instead."
      caption="Go kept the address card and threw away the sharp edges."
    >
      {items.map(([code, note], i) => (
        <g key={code}>
          <Box x={30 + i * 192} y={60} w={170} h={70} label={code} tone="ghost" />
          <Mark x={30 + i * 192 + 150} y={62} ok={false} s={16} />
          <Hand x={30 + i * 192 + 85} y={170} size={20} anchor="middle" tone="muted">
            {note.length > 18 ? note.replace(/^(.{0,18}\S*)\s/, "$1\n") : note}
          </Hand>
        </g>
      ))}
    </Sketch>
  );
}
