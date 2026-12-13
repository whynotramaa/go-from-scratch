import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Cells, Mark } from "./kit";

export function TypeAndValue() {
  return (
    <Sketch
      h={330}
      alt="The value u, a User with Name Ana and Age 31. reflect.TypeOf(u) gives the description of its type: name User, kind struct, three fields, each with a type and a tag such as env USER_NAME. reflect.ValueOf(u) gives a handle to the value itself, whose fields read Ana, 31 and false."
      caption="TypeOf describes the shape. ValueOf holds the thing. The name is what you called it; the kind is what it is."
    >
      <Box x={300} y={20} w={200} h={60} label="u" sub={'User{"Ana", 31}'} tone="soft" />
      <Arrow from={[340, 84]} to={[200, 126]} label="TypeOf" at={[240, 96]} labelSize={20} anchor="end" />
      <Arrow from={[460, 84]} to={[600, 126]} label="ValueOf" at={[560, 96]} labelSize={20} anchor="start" />
      <Box x={30} y={130} w={360} h={180} tone="accent" />
      <Mono x={46} y={156} size={13}>name: User   kind: struct</Mono>
      {[["Name", "string", '"USER_NAME"'], ["Age", "int", '"USER_AGE"'], ["admin", "bool", '""']].map(([n, t, tag], i) => (
        <g key={n}>
          <Mono x={46} y={196 + i * 34} size={13}>{n}</Mono>
          <Mono x={126} y={196 + i * 34} size={13} tone="muted">{t}</Mono>
          <Mono x={206} y={196 + i * 34} size={13}>{`env:${tag}`}</Mono>
        </g>
      ))}
      <Box x={410} y={130} w={360} h={180} tone="soft" />
      <Mono x={426} y={156} size={13} tone="muted">a handle to the value</Mono>
      {["Ana", "31", "false"].map((v, i) => (
        <g key={v}>
          <Mono x={426} y={196 + i * 34} size={13}>{`Field(${i})`}</Mono>
          <Mono x={540} y={196 + i * 34} size={13}>{v}</Mono>
        </g>
      ))}
    </Sketch>
  );
}

export function SetThroughPointer() {
  return (
    <Sketch
      h={290}
      alt="Two attempts to set a field by reflection. reflect.ValueOf(c) holds a copy of c, so it isn't settable and Set panics. reflect.ValueOf(&c).Elem() follows the pointer to the real c, so it is settable and the change lands in the caller's variable."
      caption="Reflection follows the same rule as functions: to change the caller's variable, you need its address."
    >
      <Box x={330} y={110} w={140} h={60} label="c" sub="the real one" tone="soft" />
      <Mono x={30} y={40} size={14}>ValueOf(c)</Mono>
      <Box x={30} y={60} w={160} h={50} label="copy of c" size={13} tone="ghost" dashed />
      <Mark x={210} y={85} ok={false} s={12} />
      <Hand x={30} y={146} size={20} tone="bad">{"not settable:\nSet panics"}</Hand>
      <Mono x={560} y={40} size={14}>ValueOf(&c).Elem()</Mono>
      <Box x={560} y={60} w={200} h={50} label="&c" size={13} tone="accent" />
      <Arrow from={[600, 114]} to={[474, 140]} tone="ok" />
      <Mark x={780} y={85} s={12} />
      <Hand x={560} y={196} size={20} tone="ok">{"settable: Set\nchanges the real c"}</Hand>
    </Sketch>
  );
}

export function UnsafeString() {
  return (
    <Sketch
      h={300}
      alt="A byte slice b holds h e l l o. unsafe.String makes a string s whose pointer goes to those same five bytes instead of a copy. When b[0] is set to j, the shared byte changes, and s now reads jello, breaking the rule that strings never change."
      caption="unsafe.String skips the copy by sharing the bytes. Write to the slice and the 'immutable' string changes under everyone's feet."
    >
      <Mono x={30} y={64} size={14}>b []byte</Mono>
      <Cells x={140} y={40} items={["ptr", "len", "cap"]} cw={70} ch={40} size={13} />
      <Mono x={30} y={230} size={14}>s string</Mono>
      <Cells x={140} y={206} items={["ptr", "len"]} cw={70} ch={40} size={13} tone="bad" hl={[0]} />
      <Cells x={480} y={120} items={["j", "e", "l", "l", "o"]} cw={52} ch={48} hl={[0]} size={16} />
      <Arrow from={[175, 84]} to={[490, 116]} bend={-20} />
      <Arrow from={[175, 250]} to={[490, 172]} bend={20} tone="bad" />
      <Hand x={506} y={100} size={20} tone="accent">b[0] = 'j'</Hand>
      <Hand x={480} y={226} size={21} tone="bad">{"s was \"hello\",\nnow reads \"jello\""}</Hand>
    </Sketch>
  );
}

export function CgoBoundary() {
  return (
    <Sketch
      h={330}
      alt="The boundary between Go and C. C.CString copies the Go string into memory from C's malloc. C.shout runs on a C-friendly stack after the runtime switches over. C.GoString copies the result back into a Go string. The C memory is yours to free, which the defer C.free does."
      caption="Every crossing copies or switches something. Memory on the C side is invisible to Go's GC, so you free it yourself."
    >
      <Mono x={30} y={30} caps size={13} tone="muted">go side</Mono>
      <Mono x={470} y={30} caps size={13} tone="muted">c side</Mono>
      <Line points={[[420, 20], [420, 310]]} tone="accent" width={2} dashed />
      <Box x={30} y={50} w={220} h={50} label={'"hello from go"'} size={13} tone="soft" />
      <Arrow from={[254, 75]} to={[466, 75]} label="C.CString: copy" at={[340, 62]} labelSize={19} />
      <Box x={470} y={50} w={290} h={50} label="malloc'd bytes" size={13} tone="accent" />
      <Box x={30} y={140} w={220} h={50} label="C.shout(cs)" size={13} tone="soft" />
      <Arrow from={[254, 165]} to={[466, 165]} label="switch stacks" at={[340, 152]} labelSize={19} />
      <Box x={470} y={140} w={290} h={50} label="shout: uppercases in place" size={13} />
      <Box x={30} y={230} w={220} h={50} label={'"HELLO FROM GO"'} size={13} tone="ok" />
      <Arrow from={[466, 255]} to={[254, 255]} label="C.GoString: copy" at={[340, 242]} labelSize={19} />
      <Box x={470} y={230} w={290} h={50} label="defer C.free(cs)" size={13} tone="bad" />
    </Sketch>
  );
}

export function YieldPingPong() {
  const rows: [string, string, string][] = [
    ["yield(5)", "print 5", "true"],
    ["yield(4)", "print 4", "true"],
    ["yield(3)", "print 3", "true"],
    ["yield(2)", "n == 2: break", "false"],
  ];
  return (
    <Sketch
      h={380}
      alt="Countdown's loop on the left and your loop body on the right. yield(5) runs the body, which prints 5 and returns true. The same for 4 and 3. yield(2) runs the body, which hits break, so yield returns false and Countdown returns."
      caption="Your loop body is the yield function. true means keep going, false means the loop ended, so the iterator must return."
    >
      <Mono x={60} y={30} caps size={13} tone="muted">countdown's loop</Mono>
      <Mono x={520} y={30} caps size={13} tone="muted">your loop body</Mono>
      {rows.map(([y1, body, ret], k) => {
        const y = 48 + k * 72;
        const last = ret === "false";
        return (
          <g key={y1}>
            <Box x={60} y={y} w={160} h={40} label={y1} size={13} tone="soft" />
            <Arrow from={[224, y + 14]} to={[516, y + 14]} />
            <Box x={520} y={y} w={220} h={40} label={body} size={13} tone={last ? "bad" : "soft"} />
            <Arrow from={[516, y + 34]} to={[224, y + 34]} tone={last ? "bad" : "ok"} dashed />
            <Hand x={370} y={y + 58} size={19} anchor="middle" tone={last ? "bad" : "ok"}>{ret}</Hand>
          </g>
        );
      })}
      <Box x={60} y={340} w={160} h={34} label="return" size={13} tone="accent" />
    </Sketch>
  );
}

export function TreeWalk() {
  return (
    <Sketch
      h={320}
      alt="The tree from the example: 5 at the root, 2 on its left with 3 as 2's right child, and 8 on the root's right. An in-order walk visits left, node, right, giving 2, 3, 5, 8. iter.Pull turns the same walk into a next function that hands out 2, then 3, on demand."
      caption="All() walks left, node, right and yields as it goes. iter.Pull turns the same walk into next(), called whenever you like."
    >
      <Circle cx={300} cy={60} r={28} label="5" tone="soft" />
      <Circle cx={180} cy={150} r={28} label="2" tone="soft" />
      <Circle cx={420} cy={150} r={28} label="8" tone="soft" />
      <Circle cx={250} cy={240} r={28} label="3" tone="soft" />
      <Line points={[[282, 82], [198, 128]]} />
      <Line points={[[318, 82], [402, 128]]} />
      <Line points={[[196, 173], [236, 216]]} />
      {[[140, 150, "1"], [290, 240, "2"], [340, 60, "3"], [460, 150, "4"]].map(([x, y, n]) => (
        <Hand key={n as string} x={x as number} y={(y as number) + 6} size={22} anchor="middle" tone="accent">{n as string}</Hand>
      ))}
      <Mono x={540} y={80} size={14}>range t.All()</Mono>
      <Cells x={540} y={96} items={["2", "3", "5", "8"]} cw={50} ch={42} hl={[0, 1, 2, 3]} size={14} />
      <Mono x={540} y={204} size={14}>next, stop := iter.Pull(...)</Mono>
      <Cells x={540} y={220} items={["2", "3"]} cw={50} ch={42} hl={[0, 1]} size={14} />
      <Hand x={650} y={248} size={20} tone="muted">on demand</Hand>
    </Sketch>
  );
}

export function ToolLadder() {
  const rungs: [string, string][] = [
    ["iterators", "a custom loop over your type"],
    ["build tags", "code per OS, slow tests"],
    ["go generate", "repetitive boilerplate"],
    ["reflect", "arbitrary types, after generics fail"],
    ["cgo", "a C library, after pure Go fails"],
    ["unsafe", "zero-copy in a measured hot path"],
  ];
  return (
    <Sketch
      h={400}
      alt="A ladder of six tools from everyday at the top to sharpest at the bottom: iterators for custom loops, build tags for per-platform code, go generate for boilerplate, reflect for arbitrary types after generics fail, cgo for a C library after pure Go fails, and unsafe for zero-copy in a measured hot path. Further down, you give up more of the language's guarantees."
      caption="Further down the ladder, more power and fewer guarantees. Climb down deliberately, one rung at a time."
    >
      {rungs.map(([t, why], i) => {
        const y = 24 + i * 60;
        const tone = i < 2 ? "ok" : i < 4 ? "soft" : "bad";
        return (
          <g key={t}>
            <Box x={60} y={y} w={180} h={44} label={t} size={14} tone={tone} />
            <Hand x={264} y={y + 30} size={21}>{why}</Hand>
          </g>
        );
      })}
      <Arrow from={[30, 30]} to={[30, 370]} tone="muted" />
      <Hand x={690} y={50} size={20} anchor="middle" tone="ok">everyday</Hand>
      <Hand x={690} y={360} size={20} anchor="middle" tone="bad">{"guarantees\ntraded away"}</Hand>
    </Sketch>
  );
}
