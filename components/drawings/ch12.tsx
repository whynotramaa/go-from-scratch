import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Cells, Mark } from "./kit";

export function ToolShed() {
  const tools: [string, string][] = [
    ["strings", "cut, split, build"],
    ["strconv", "text to numbers"],
    ["fmt", "print and format"],
    ["bufio", "line by line"],
    ["os", "files, env, args"],
    ["time", "moments, durations"],
    ["encoding/json", "structs to JSON"],
    ["log/slog", "key=value logs"],
    ["embed", "files in the binary"],
  ];
  return (
    <Sketch
      h={320}
      alt="A tool shed wall with nine tools hanging on pegs, each labelled with a package: strings, strconv, fmt, bufio, os, time, encoding/json, log/slog and embed, each with a short note on what it does."
      caption="The wall this chapter walks along. Nine packages, all in the standard library, no go get needed."
    >
      <Box x={30} y={20} w={740} h={280} tone="soft" />
      {tools.map(([name, what], i) => {
        const x = 60 + (i % 3) * 240;
        const y = 48 + Math.floor(i / 3) * 84;
        return (
          <g key={name}>
            <Circle cx={x + 100} cy={y - 8} r={4} tone="muted" />
            <Box x={x} y={y} w={200} h={64} label={name} sub={what} dashed size={14} />
          </g>
        );
      })}
    </Sketch>
  );
}

export function StringsCut() {
  const chars = ["p", "o", "r", "t", "=", "8", "0", "8", "0"];
  return (
    <Sketch
      h={270}
      alt="The string port=8080 drawn as nine cells. strings.Cut finds the first equals sign and returns three things: the part before it, port; the part after it, 8080; and found, true."
      caption="strings.Cut splits once, around the first separator, and tells you whether it found one."
      narrow
    >
      <Mono x={180} y={28} size={14} tone="muted">{'strings.Cut("port=8080", "=")'}</Mono>
      <Cells x={180} y={42} items={chars} cw={50} ch={50} hl={[4]} />
      <Arrow from={[280, 98]} to={[220, 156]} />
      <Arrow from={[530, 98]} to={[500, 156]} />
      <Arrow from={[405, 98]} to={[700, 156]} dashed tone="muted" bend={-20} />
      <Box x={120} y={160} w={200} h={50} label={'"port"'} tone="soft" />
      <Box x={400} y={160} w={200} h={50} label={'"8080"'} tone="soft" />
      <Box x={650} y={160} w={120} h={50} label="true" tone="ok" />
      <Hand x={220} y={246} size={22} anchor="middle">key</Hand>
      <Hand x={500} y={246} size={22} anchor="middle">value</Hand>
      <Hand x={710} y={246} size={22} anchor="middle">found</Hand>
    </Sketch>
  );
}

export function BuilderVsConcat() {
  const all = ["0;", "1;", "2;", "3;"];
  return (
    <Sketch
      h={330}
      alt="Left: building a string with plus-equals in a loop. Each round makes a new string and copies everything so far, so the copies grow: one piece, then two, three, four. Right: a strings.Builder appends each piece into one buffer that grows in place."
      caption="s += piece copies the whole string every round. A Builder appends to one buffer, so the work stays proportional to the result."
    >
      <Mono x={40} y={36} caps size={14} tone="muted">s += piece</Mono>
      {[0, 1, 2, 3].map((k) => (
        <g key={k}>
          <Cells x={40} y={58 + k * 54} items={all.slice(0, k + 1)} cw={44} ch={40} hl={[k]} size={13} dim={Array.from({ length: k }, (_, i) => i)} />
          <Hand x={40 + (k + 1) * 44 + 14} y={84 + k * 54} size={20} tone="muted">{`new string, ${k + 1} copied`}</Hand>
        </g>
      ))}
      <Hand x={40} y={300} size={21}>every round copies everything so far</Hand>
      <Line points={[[420, 30], [420, 300]]} tone="ghost" dashed />
      <Mono x={460} y={36} caps size={14} tone="muted">strings.builder</Mono>
      <Cells x={460} y={130} items={all} cw={60} ch={48} hl={[0, 1, 2, 3]} size={14} />
      <Box x={460} y={130} w={300} h={48} dashed tone="ghost" />
      <Hand x={460} y={220} size={21}>{"appends into one buffer,\ncopies only when it outgrows it"}</Hand>
      <Mono x={460} y={290} size={14}>b.String() → "0;1;2;3;"</Mono>
    </Sketch>
  );
}

export function ScannerLoop() {
  return (
    <Sketch
      h={320}
      alt="Any io.Reader, such as standard input, feeds a bufio.Scanner, which reads in chunks and cuts them into lines. Each call to Scan moves to the next line and Text returns it. When Scan returns false, you check sc.Err to tell the end of input from a real error."
      caption="Scan moves forward one line, Text hands it to you. When Scan says false, sc.Err() tells you why."
    >
      <Box x={30} y={110} w={150} h={64} label="os.Stdin" sub="any io.Reader" tone="soft" />
      <Arrow from={[184, 142]} to={[226, 142]} />
      <Box x={230} y={104} w={180} h={76} label="Scanner" sub="cuts into lines" tone="accent" />
      <Arrow from={[414, 142]} to={[466, 106]} />
      <Cells x={470} y={40} items={["line 1", "line 2", "line 3"]} cw={130} ch={44} vertical hl={[1]} size={13} />
      <Arrow from={[604, 106]} to={[646, 106]} />
      <Box x={650} y={80} w={130} h={52} label="sc.Text()" size={14} />
      <Hand x={715} y={162} size={20} anchor="middle" tone="muted">{"for sc.Scan()\nloops line by line"}</Hand>
      <Arrow from={[320, 184]} to={[320, 240]} label="Scan() == false" at={[334, 218]} anchor="start" labelSize={20} />
      <Box x={230} y={244} w={180} h={50} label="if sc.Err() != nil" size={13} tone="soft" />
      <Hand x={430} y={276} size={20} tone="muted">end of input, or a real error?</Hand>
    </Sketch>
  );
}

export function ReferenceDate() {
  const toks: [string, number, string | null][] = [
    ["Mon", 80, null],
    ["Jan", 80, "1"],
    ["2", 60, "2"],
    ["15", 66, "3"],
    ["04", 66, "4"],
    ["05", 66, "5"],
    ["MST", 80, null],
    ["2006", 96, "6"],
  ];
  let x = 72;
  return (
    <Sketch
      h={250}
      alt="Go's reference time, Mon Jan 2 15:04:05 MST 2006, split into its parts. Under each part is its number: January is 1, day 2, hour 15 which is 3 in the afternoon, minute 4, second 5, year 6."
      caption="Layouts are written as this one moment. Read it as 1, 2, 3, 4, 5, 6 and the codes stop looking random."
      narrow
    >
      {toks.map(([t, w, n]) => {
        const bx = x;
        x += w + 10;
        return (
          <g key={t}>
            <Box x={bx} y={50} w={w} h={56} label={t} size={18} tone={n ? "accent" : "ghost"} />
            {n ? (
              <Hand x={bx + w / 2} y={150} size={34} anchor="middle" tone="accent">
                {n}
              </Hand>
            ) : null}
          </g>
        );
      })}
      <Hand x={400} y={214} size={22} anchor="middle" tone="muted">month 1, day 2, hour 3 (15:00), minute 4, second 5, year 6</Hand>
    </Sketch>
  );
}

export function JsonTags() {
  const rows: [string, string | null, string][] = [
    ['ID     json:"id"', '"id": 1', ""],
    ['Name   json:"name"', '"name": "Ana"', ""],
    ['Email  ,omitempty', null, "empty, so left out"],
    ['Password  json:"-"', null, "never encoded"],
    ['Tags   json:"tags"', '"tags": null', ""],
    ["internal", null, "lower-case: invisible"],
  ];
  return (
    <Sketch
      h={380}
      alt="The User struct's six fields on the left and the JSON they produce on the right. ID, Name and Tags appear as id, name and tags, with tags null because the slice is nil. Email is empty and has omitempty, so it is left out. Password has the dash tag and is never encoded. internal is lower-case, so the json package can't see it."
      caption="What json.Marshal makes of Ana. Three fields make it out; three are dropped, each for a different reason."
    >
      <Mono x={40} y={26} caps size={13} tone="muted">go struct</Mono>
      <Mono x={500} y={26} caps size={13} tone="muted">json</Mono>
      {rows.map(([go, js, why], k) => {
        const y = 40 + k * 54;
        return (
          <g key={go}>
            <Box x={40} y={y} w={300} h={40} label={go} align="start" size={13} tone={js ? "soft" : "ghost"} />
            {js ? (
              <>
                <Arrow from={[344, y + 20]} to={[496, y + 20]} />
                <Box x={500} y={y} w={260} h={40} label={js} align="start" size={13} tone="ok" />
              </>
            ) : (
              <>
                <Arrow from={[344, y + 20]} to={[400, y + 20]} dashed tone="bad" head={false} />
                <Mark x={414} y={y + 20} ok={false} s={9} />
                <Hand x={500} y={y + 27} size={21} tone="muted">{why}</Hand>
              </>
            )}
          </g>
        );
      })}
      <Hand x={500} y={370} size={20} tone="muted">a nil slice encodes as null, not []</Hand>
    </Sketch>
  );
}

export function SlogHandlers() {
  return (
    <Sketch
      h={320}
      alt="One slog call with a message and key-value pairs goes into either a TextHandler, which writes level=INFO msg and key=value pairs, or a JSONHandler, which writes the same fields as one JSON object per line."
      caption="You write the call once. The handler decides whether a human or a log system is the reader."
    >
      <Box x={20} y={118} w={250} h={70} label={'Info("user signed in",'} sub={'"user", "ana", ...'} size={13} tone="soft" />
      <Arrow from={[274, 140]} to={[326, 80]} />
      <Arrow from={[274, 168]} to={[326, 222]} />
      <Box x={330} y={52} w={160} h={54} label="TextHandler" size={14} tone="accent" />
      <Box x={330} y={196} w={160} h={54} label="JSONHandler" size={14} tone="accent" />
      <Arrow from={[494, 79]} to={[526, 79]} />
      <Arrow from={[494, 223]} to={[526, 223]} />
      <Mono x={532} y={74} size={13}>{'level=INFO msg="user'}</Mono>
      <Mono x={532} y={94} size={13}>{'signed in" user=ana'}</Mono>
      <Mono x={532} y={204} size={13}>{'{"level":"INFO",'}</Mono>
      <Mono x={532} y={224} size={13}>{'"msg":"user signed in",'}</Mono>
      <Mono x={532} y={244} size={13}>{'"user":"ana",...}'}</Mono>
      <Hand x={400} y={300} size={21} anchor="middle" tone="muted">same call, the handler picks the format</Hand>
    </Sketch>
  );
}

export function EmbedBinary() {
  return (
    <Sketch
      h={310}
      alt="A project folder holds main.go, a VERSION file and a static folder with index.html. go build produces one binary that contains the compiled code and, inside it, the VERSION file and the static folder."
      caption="//go:embed packs the files into the binary at build time. Deploying is copying one file."
    >
      <Box x={30} y={40} w={220} h={210} dashed />
      <Mono x={56} y={82} size={14}>main.go</Mono>
      <Mono x={56} y={122} size={14} tone="accent">VERSION</Mono>
      <Mono x={56} y={162} size={14} tone="accent">static/</Mono>
      <Mono x={80} y={196} size={14} tone="muted">index.html</Mono>
      <Hand x={140} y={290} size={21} anchor="middle" tone="muted">your project</Hand>
      <Arrow from={[260, 145]} to={[450, 145]} label="go build" at={[355, 130]} />
      <Box x={460} y={40} w={300} h={210} tone="soft" />
      <Box x={490} y={70} w={240} h={50} label="compiled code" size={14} />
      <Box x={490} y={140} w={110} h={50} label="VERSION" size={13} tone="accent" />
      <Box x={620} y={140} w={110} h={50} label="static/" size={13} tone="accent" />
      <Hand x={610} y={290} size={21} anchor="middle">one binary, nothing else to ship</Hand>
    </Sketch>
  );
}
