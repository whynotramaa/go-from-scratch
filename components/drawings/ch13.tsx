import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Mark, Brace } from "./kit";

export function TestFiles() {
  return (
    <Sketch
      h={300}
      alt="A package folder holds slug.go and slug_test.go side by side. go build takes only slug.go into the program. go test compiles both together and runs the tests."
      caption="Same folder, same package. The _test.go suffix is the only thing that decides who sees the file."
    >
      <Box x={250} y={30} w={300} h={130} dashed />
      <Mono x={266} y={52} size={13} tone="muted">package slug</Mono>
      <Box x={270} y={70} w={120} h={54} label="slug.go" size={14} tone="soft" />
      <Box x={410} y={70} w={130} h={54} label="slug_test.go" size={13} tone="accent" />
      <Arrow from={[330, 164]} to={[150, 222]} />
      <Box x={40} y={226} w={220} h={50} label="go build" sub="slug.go only" size={14} />
      <Arrow from={[330, 164]} to={[560, 222]} bend={-10} />
      <Arrow from={[475, 164]} to={[580, 222]} />
      <Box x={520} y={226} w={240} h={50} label="go test" sub="both, then runs TestXxx" size={14} tone="accent" />
    </Sketch>
  );
}

export function TableDriven() {
  const rows: [string, string, string][] = [
    ["simple", '"Hello World"', '"hello-world"'],
    ["punctuation", '"Go, Ground Up!"', '"go-ground-up"'],
    ["extra spaces", '"\u00a0\u00a0many\u00a0\u00a0\u00a0spaces\u00a0\u00a0"', '"many-spaces"'],
    ["accents", '"Crème Brûlée"', '"crème-brûlée"'],
    ["empty", '""', '""'],
  ];
  return (
    <Sketch
      h={360}
      alt="The test table drawn as rows: name, input and wanted output for simple, punctuation, extra spaces, accents and empty. One loop runs t.Run for each row, and each row becomes its own subtest with its own pass mark."
      caption="One table, one loop, one subtest per row. Adding a case is adding a line."
    >
      <Mono x={40} y={30} caps size={13} tone="muted">name</Mono>
      <Mono x={190} y={30} caps size={13} tone="muted">in</Mono>
      <Mono x={380} y={30} caps size={13} tone="muted">want</Mono>
      {rows.map(([n, i, w], k) => {
        const y = 42 + k * 52;
        return (
          <g key={n}>
            <Box x={30} y={y} w={520} h={44} tone={k % 2 ? "soft" : "ink"} />
            <Mono x={44} y={y + 27} size={13}>{n}</Mono>
            <Mono x={190} y={y + 27} size={13}>{i}</Mono>
            <Mono x={380} y={y + 27} size={13}>{w}</Mono>
            <Arrow from={[554, y + 22]} to={[606, y + 22]} tone="muted" />
            <Mono x={614} y={y + 27} size={12} tone="muted">{`/${n.replace(" ", "_")}`}</Mono>
            <Mark x={760} y={y + 20} s={11} />
          </g>
        );
      })}
      <Hand x={290} y={334} size={22} anchor="middle" tone="accent">{"for _, tt := range tests { t.Run(tt.name, ...) }"}</Hand>
    </Sketch>
  );
}

export function ErrorfVsFatalf() {
  return (
    <Sketch
      h={290}
      alt="Two test runs drawn as a row of checks. With t.Errorf, the second check fails, a mark is recorded, and the third and fourth checks still run. With t.Fatalf, the second check fails and the test stops there; the later checks never run."
      caption="Errorf writes it down and carries on. Fatalf writes it down and leaves the room."
    >
      <Mono x={40} y={78} size={14}>t.Errorf</Mono>
      <Mono x={40} y={198} size={14}>t.Fatalf</Mono>
      {[0, 1, 2, 3].map((i) => {
        const x = 200 + i * 140;
        return (
          <g key={i}>
            <Box x={x} y={52} w={100} h={44} label={`check ${i + 1}`} size={13} tone={i === 1 ? "bad" : "soft"} />
            {i < 3 ? <Arrow from={[x + 104, 74]} to={[x + 136, 74]} /> : null}
            <Box x={x} y={172} w={100} h={44} label={`check ${i + 1}`} size={13} tone={i === 1 ? "bad" : i > 1 ? "ghost" : "soft"} dashed={i > 1} />
            {i === 0 ? <Arrow from={[x + 104, 194]} to={[x + 136, 194]} /> : null}
          </g>
        );
      })}
      <Hand x={250} y={130} size={21} anchor="middle" tone="bad">failed, keep going</Hand>
      <Hand x={250} y={250} size={21} anchor="middle" tone="bad">failed, stop here</Hand>
      <Hand x={550} y={250} size={21} anchor="middle" tone="muted">never runs</Hand>
    </Sketch>
  );
}

export function HelperPointer() {
  return (
    <Sketch
      h={300}
      alt="Two code panels. The test calls assertEqual on line 12. Inside assertEqual, line 4 calls t.Errorf. Without t.Helper, the failure report points at line 4 inside the helper. With t.Helper, it points at line 12 in the test, where the bad value came from."
      caption="t.Helper() moves the finger. The failure points at the test line that called the helper, not at the helper's own Errorf."
    >
      <Box x={40} y={40} w={330} h={150} tone="soft" />
      <Mono x={56} y={66} size={13} tone="muted">slug_test.go</Mono>
      <Mono x={56} y={104} size={13}>11  got := Slugify(in)</Mono>
      <Mono x={56} y={134} size={13} tone="accent">12  assertEqual(t, got, want)</Mono>
      <Box x={440} y={40} w={320} h={150} tone="soft" />
      <Mono x={456} y={66} size={13} tone="muted">helpers_test.go</Mono>
      <Mono x={456} y={104} size={13}>3  t.Helper()</Mono>
      <Mono x={456} y={134} size={13}>4  t.Errorf("got %q...")</Mono>
      <Arrow from={[600, 250]} to={[600, 146]} tone="bad" dashed />
      <Hand x={612} y={240} size={20} anchor="start" tone="bad">without Helper</Hand>
      <Arrow from={[200, 250]} to={[200, 146]} tone="ok" />
      <Hand x={212} y={240} size={20} anchor="start" tone="ok">with Helper</Hand>
      <Mono x={400} y={284} size={13} anchor="middle" tone="muted">slug_test.go:12: got "a-b", want "a_b"</Mono>
    </Sketch>
  );
}

export function BenchLine() {
  const parts: [string, number, number, string][] = [
    ["BenchmarkSlugify-4", 30, 190, "name, 4 CPUs"],
    ["3385572", 250, 90, "loop ran this often"],
    ["370.9 ns/op", 380, 120, "time per call"],
    ["104 B/op", 530, 100, "bytes allocated"],
    ["4 allocs/op", 660, 110, "heap allocations"],
  ];
  return (
    <Sketch
      h={260}
      alt="One benchmark result line split into its five columns: the name with the CPU count, the number of iterations, nanoseconds per call, bytes allocated per call, and heap allocations per call. The last two don't depend on the machine."
      caption="Read a benchmark line left to right. The two memory columns are the same on every machine, so they're the ones to compare first."
    >
      {parts.map(([t, x, w, note], i) => (
        <g key={t}>
          <Box x={x} y={60} w={w} h={48} label={t} size={13} tone={i >= 3 ? "accent" : "soft"} />
          <Hand x={x + w / 2} y={i % 2 ? 160 : 140} size={20} anchor="middle" tone="muted">{note}</Hand>
        </g>
      ))}
      <Brace x1={530} x2={770} y={190} label="same on every machine" size={21} tone="accent" />
    </Sketch>
  );
}

export function FuzzLoop() {
  return (
    <Sketch
      h={340}
      alt="The fuzz loop. Seed inputs go into the fuzzer, which mutates them into new strings. Each one runs through the property checks. Passing inputs feed back into mutation. A failing input is saved under testdata/fuzz, and from then on it is one of the seeds that every plain go test runs."
      caption="go test -fuzz mutates the seeds, checks the property, and keeps any input that breaks it, so the bug stays caught."
    >
      <Box x={30} y={50} w={170} h={70} label="seeds" sub={'"Hello World", "  --  "'} size={14} tone="soft" />
      <Arrow from={[204, 85]} to={[276, 85]} />
      <Circle cx={340} cy={85} r={60} label="mutate" tone="accent" size={14} />
      <Arrow from={[404, 85]} to={[486, 85]} label={'"H\\x00-  é"'} at={[445, 70]} labelSize={18} />
      <Box x={490} y={50} w={270} h={70} label="no stray dash, stable" sub="the property" size={13} />
      <Arrow from={[560, 124]} to={[380, 140]} bend={-30} tone="ok" label="pass: keep mutating" at={[470, 176]} labelSize={20} />
      <Arrow from={[700, 124]} to={[700, 220]} tone="bad" label="fail" at={[712, 180]} anchor="start" labelSize={21} />
      <Box x={520} y={224} w={240} h={60} label="testdata/fuzz/" sub="FuzzSlugify/a1b2c3" size={13} tone="bad" />
      <Arrow from={[516, 254]} to={[120, 124]} bend={-40} dashed tone="muted" />
      <Hand x={260} y={300} size={21} tone="muted">now a seed on every plain go test</Hand>
    </Sketch>
  );
}

export function HttptestCall() {
  return (
    <Sketch
      h={300}
      alt="The test builds a request with httptest.NewRequest for /hello?name=ana and a ResponseRecorder, then calls the Hello handler directly. The handler writes into the recorder: code 200 and body hello, ana. No server and no network are involved."
      caption="A handler is a function. The test builds the two arguments, calls it, and reads what it wrote."
    >
      <Box x={30} y={40} w={230} h={56} label="NewRequest" sub="GET /hello?name=ana" size={14} tone="soft" />
      <Box x={30} y={150} w={230} h={56} label="NewRecorder" sub="w that remembers" size={14} tone="soft" />
      <Arrow from={[264, 68]} to={[346, 112]} />
      <Arrow from={[264, 178]} to={[346, 136]} />
      <Box x={350} y={94} w={180} h={60} label="Hello(rec, req)" size={14} tone="accent" />
      <Arrow from={[534, 124]} to={[586, 124]} />
      <Box x={590} y={70} w={180} h={110} tone="soft" />
      <Mono x={606} y={102} size={13} tone="muted">rec.Code</Mono>
      <Mono x={754} y={102} size={14} anchor="end">200</Mono>
      <Mono x={606} y={136} size={13} tone="muted">rec.Body</Mono>
      <Mono x={754} y={162} size={13} anchor="end">"hello, ana"</Mono>
      <Box x={300} y={226} w={280} h={44} dashed tone="ghost" label="server, port, network" size={13} />
      <Line points={[[300, 248], [580, 248]]} tone="bad" />
      <Hand x={600} y={256} size={21} tone="muted">none of it</Hand>
    </Sketch>
  );
}

export function FakeMailer() {
  return (
    <Sketch
      h={320}
      alt="Service holds a Mailer, a one-method interface with Send. In production, a real SMTP mailer fills that slot and talks to a mail server. In the test, a fakeMailer of ten lines fills it instead: it records what was sent and can be told to return an error."
      caption="The slot is a one-method interface. Production plugs in the real mailer, the test plugs in ten lines that remember and can fail on cue."
    >
      <Box x={40} y={110} w={170} h={70} label="Service" sub="Register(email)" tone="soft" />
      <Arrow from={[214, 145]} to={[296, 145]} />
      <Box x={300} y={110} w={180} h={70} label="Mailer" sub="Send(to, subject)" tone="accent" dashed />
      <Arrow from={[484, 130]} to={[556, 70]} dashed tone="muted" />
      <Arrow from={[484, 160]} to={[556, 220]} />
      <Box x={560} y={36} w={200} h={64} label="smtpMailer" sub="in production" size={14} tone="ghost" />
      <Box x={560} y={190} w={200} h={90} tone="ok" />
      <Mono x={576} y={216} size={14}>fakeMailer</Mono>
      <Mono x={576} y={244} size={13} tone="muted">sent []string</Mono>
      <Mono x={576} y={266} size={13} tone="muted">err  error</Mono>
      <Hand x={660} y={308} size={20} anchor="middle" tone="muted">in the test</Hand>
    </Sketch>
  );
}
