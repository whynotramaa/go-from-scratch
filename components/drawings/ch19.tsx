import { Sketch, Box, Arrow, Hand, Mono, Line, Cells, Mark } from "./kit";

export function AcceptReturn() {
  return (
    <Sketch
      h={290}
      alt="A function drawn as a box. On the way in, it asks for the smallest interface it needs, an io.Reader, so a file, a network connection or a strings.Reader can all be passed. On the way out, it returns a concrete *Store, so the caller gets every method."
      caption="Narrow on the way in, so many things fit. Concrete on the way out, so the caller loses nothing."
    >
      {["*os.File", "net.Conn", "strings.Reader"].map((t, i) => (
        <g key={t}>
          <Box x={20} y={40 + i * 66} w={170} h={44} label={t} size={13} tone="soft" />
          <Arrow from={[194, 62 + i * 66]} to={[276, 140]} tone="muted" />
        </g>
      ))}
      <Box x={280} y={110} w={130} h={60} label="io.Reader" size={14} tone="accent" dashed />
      <Box x={410} y={90} w={160} h={100} label="Load(r)" size={15} tone="soft" />
      <Arrow from={[574, 140]} to={[616, 140]} />
      <Box x={620} y={70} w={150} h={140} tone="ok" />
      <Mono x={636} y={98} size={14}>*Store</Mono>
      {["Get", "Put", "Delete", "Len"].map((m, i) => (
        <Mono key={m} x={636} y={126 + i * 20} size={12} tone="muted">{`.${m}()`}</Mono>
      ))}
      <Hand x={200} y={268} size={21} anchor="middle" tone="accent">accept the smallest interface</Hand>
      <Hand x={640} y={258} size={21} anchor="middle" tone="ok">return the real thing</Hand>
    </Sketch>
  );
}

export function ConsumerSide() {
  return (
    <Sketch
      h={300}
      alt="Two packages. The store package has a concrete Store type with twenty methods and never mentions billing. The billing package declares its own one-method interface, userFinder, with just FindUser. Store satisfies it without knowing, and billing's tests can pass a tiny fake instead."
      caption="The interface lives with the code that needs it, sized to what it needs. The big type never hears about it."
    >
      <Box x={30} y={30} w={330} h={240} dashed />
      <Mono x={46} y={56} size={13} tone="muted">package billing</Mono>
      <Box x={60} y={80} w={260} h={60} label="userFinder" sub="FindUser(ctx, id)" size={14} tone="accent" />
      <Box x={60} y={180} w={260} h={50} label="Charge(ctx, users, ...)" size={13} tone="soft" />
      <Arrow from={[190, 176]} to={[190, 144]} tone="muted" />
      <Box x={440} y={30} w={330} h={240} dashed />
      <Mono x={456} y={56} size={13} tone="muted">package store</Mono>
      <Box x={470} y={76} w={270} h={170} tone="soft" />
      <Mono x={486} y={102} size={14}>*Store</Mono>
      {["FindUser", "SaveUser", "ListOrders", "...17 more"].map((m, i) => (
        <Mono key={m} x={486} y={134 + i * 26} size={12} tone={i === 0 ? "accent" : "muted"}>{m}</Mono>
      ))}
      <Arrow from={[466, 130]} to={[324, 112]} tone="ok" dashed label="fits" at={[395, 104]} labelSize={20} />
    </Sketch>
  );
}

export function TwoAppends() {
  return (
    <Sketch
      h={300}
      alt="base has length 3 and capacity 4, so its array has one spare slot. a := append(base, 1) writes 1 into that slot and shares the array. b := append(base, 2) writes 2 into the same slot. a and b now both read 0 0 0 2."
      caption="Both appends found the same spare slot. The second one overwrote the first, and a changed without anyone touching it."
    >
      <Mono x={30} y={50} size={14}>base</Mono>
      <Mono x={30} y={132} size={14} tone="accent">a</Mono>
      <Mono x={30} y={214} size={14} tone="bad">b</Mono>
      <Cells x={100} y={30} items={["ptr", "3", "4"]} cw={56} ch={34} size={12} />
      <Cells x={100} y={112} items={["ptr", "4", "4"]} cw={56} ch={34} size={12} />
      <Cells x={100} y={194} items={["ptr", "4", "4"]} cw={56} ch={34} size={12} />
      {[47, 129, 211].map((y) => (
        <Arrow key={y} from={[272, y]} to={[426, 134]} bend={y < 130 ? -10 : y > 130 ? 10 : 0} tone="muted" />
      ))}
      <Cells x={430} y={110} items={["0", "0", "0", "2"]} cw={64} ch={50} hl={[3]} tone="bad" size={16} index />
      <Hand x={622} y={90} size={20} anchor="middle" tone="muted">{"was 1, now 2"}</Hand>
      <Hand x={430} y={250} size={21} tone="bad">{"one spare slot, two owners"}</Hand>
    </Sketch>
  );
}

export function MapCopy() {
  return (
    <Sketch
      h={290}
      alt={'m["a"] hands back a copy of the counter struct, not the one stored in the map. Incrementing a field of that temporary copy would be pointless, so the compiler refuses. The fix is to read it into a variable, change it, and store it back.'}
      caption={'m["a"] is a copy that vanishes at the end of the statement. Read it out, change it, put it back.'}
    >
      <Box x={30} y={50} w={200} h={110} tone="soft" />
      <Mono x={46} y={76} size={13} tone="muted">map</Mono>
      <Cells x={50} y={92} items={['"a"', "{n: 0}"]} cw={84} ch={44} size={13} />
      <Arrow from={[234, 114]} to={[316, 114]} label="copy" at={[275, 100]} labelSize={20} />
      <Box x={320} y={90} w={140} h={48} label="{n: 0}" size={13} tone="ghost" dashed />
      <Mark x={486} y={114} ok={false} s={12} />
      <Hand x={510} y={110} size={20} tone="bad">{"m[\"a\"].n++\ncannot assign"}</Hand>
      <Mono x={30} y={208} size={13}>{'c := m["a"]'}</Mono>
      <Mono x={250} y={208} size={13}>c.n++</Mono>
      <Mono x={400} y={208} size={13}>{'m["a"] = c'}</Mono>
      <Arrow from={[150, 204]} to={[240, 204]} tone="muted" head />
      <Arrow from={[310, 204]} to={[390, 204]} tone="muted" />
      <Mark x={560} y={202} s={12} />
      <Hand x={30} y={262} size={20} tone="muted">or store pointers: map[string]*counter</Hand>
    </Sketch>
  );
}

export function ShadowedErr() {
  return (
    <Sketch
      h={320}
      alt="Two nested scopes. The outer one is lookup's body, holding the named results name and err. Inside the if block, name, err := find(id) declares two brand-new variables with the same names. They get ana and nil, then disappear at the closing brace. The outer name and err were never touched, so lookup returns an empty string."
      caption=":= inside a block makes new variables that hide the outer ones. Their values die at the closing brace."
    >
      <Box x={30} y={30} w={740} h={260} tone="soft" />
      <Mono x={46} y={56} size={13} tone="muted">func lookup(id int) (name string, err error)</Mono>
      <Cells x={60} y={76} items={['name ""', "err nil"]} cw={130} ch={40} size={13} tone="accent" hl={[0, 1]} />
      <Box x={330} y={90} w={410} h={170} tone="ink" dashed />
      <Mono x={346} y={116} size={13} tone="muted">{"if id > 0 {"}</Mono>
      <Mono x={346} y={150} size={13}>{"name, err := find(id)"}</Mono>
      <Cells x={360} y={170} items={['name "ana"', "err nil"]} cw={150} ch={40} size={13} tone="bad" hl={[0]} />
      <Hand x={360} y={246} size={20} tone="bad">new variables, gone at the brace</Hand>
      <Hand x={60} y={170} size={20} tone="muted">{"never assigned:\nreturns \"\""}</Hand>
      <Arrow from={[322, 190]} to={[262, 110]} dashed tone="bad" label="hides" at={[316, 240]} labelSize={19} anchor="end" />
    </Sketch>
  );
}

export function DeferStack() {
  return (
    <Sketch
      h={320}
      alt="During the loop, each defer pushes a call onto a stack: deferred 0, then 1, then 2 on top. The loop prints loop done. When the function returns, the stack is popped from the top: deferred 2, deferred 1, deferred 0."
      caption="Each defer goes on a stack, with its argument already evaluated. At function exit, the stack empties from the top."
    >
      <Mono x={30} y={40} caps size={13} tone="muted">during the loop</Mono>
      {["3rd defer, i=2", "2nd defer, i=1", "1st defer, i=0"].map((t, i) => (
        <g key={t}>
          <Mono x={30} y={126 + i * 46} size={13}>{t}</Mono>
          <Arrow from={[176, 121 + i * 46]} to={[236, 121 + i * 46]} tone="muted" />
        </g>
      ))}
      <Hand x={30} y={270} size={19} tone="muted">pushed from the bottom up</Hand>
      <Cells x={240} y={98} items={['Println("deferred", 2)', 'Println("deferred", 1)', 'Println("deferred", 0)']} cw={250} ch={46} vertical size={12} hl={[0]} />
      <Box x={240} y={98} w={250} h={138} dashed tone="ghost" />
      <Mono x={540} y={60} size={13}>loop done</Mono>
      <Mono x={540} y={40} caps size={13} tone="muted">at return</Mono>
      {["deferred 2", "deferred 1", "deferred 0"].map((t, i) => (
        <Mono key={t} x={560} y={130 + i * 46} size={13} tone={i === 0 ? "accent" : "ink"}>{t}</Mono>
      ))}
      <Arrow from={[494, 121]} to={[550, 126]} tone="accent" />
      <Hand x={600} y={286} size={21} anchor="middle" tone="muted">last in, first out</Hand>
    </Sketch>
  );
}

export function ToolNet() {
  const tools: [string, string][] = [
    ["gofmt", "formatting arguments, forever"],
    ["go vet", "copied locks, bad Printf verbs, struct tags"],
    ["go test -race", "data races your tests exercise"],
    ["staticcheck", "shadowing, deprecated APIs, dead code"],
    ["govulncheck", "known vulnerabilities in code you call"],
  ];
  return (
    <Sketch
      h={380}
      alt="Five tools drawn as safety nets stacked one under another. gofmt catches formatting arguments. go vet catches copied locks, bad Printf verbs and struct tag mistakes. go test -race catches data races your tests exercise. staticcheck catches shadowing, deprecated APIs and dead code. govulncheck catches known vulnerabilities in code you actually call."
      caption="Five nets, each with its own mesh. Hang them all in CI and in the editor; they cost nothing and catch most of this chapter."
    >
      {tools.map(([t, what], i) => {
        const y = 30 + i * 66;
        return (
          <g key={t}>
            <Box x={40} y={y} w={190} h={46} label={t} size={14} tone={i === 2 ? "accent" : "soft"} />
            <Line points={[[240, y + 23], [760, y + 23]]} tone="ghost" dashed />
            <Hand x={260} y={y + 16} size={20}>{what}</Hand>
          </g>
        );
      })}
      <Mark x={740} y={53} s={10} />
      <Mark x={740} y={185} s={10} />
      <Mark x={740} y={317} s={10} />
    </Sketch>
  );
}
