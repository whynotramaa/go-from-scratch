import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Mark, Note } from "./kit";

export function TwoKitchens() {
  const gadgets: [string, number, number, number][] = [
    ["npm", 40, 70, 90],
    ["webpack", 160, 58, 120],
    ["prettier", 60, 150, 120],
    ["eslint", 210, 140, 100],
    ["jest", 100, 228, 80],
    ["tsconfig", 205, 222, 120],
  ];
  const spokes: [string, number][] = [
    ["run", -150],
    ["build", -100],
    ["test", -40],
    ["vet", 20],
    ["fmt", 80],
    ["mod", 140],
  ];
  return (
    <Sketch
      h={330}
      alt="Left: six separate tools for a JavaScript project, npm, webpack, prettier, eslint, jest and tsconfig, tangled together with dashed lines. Right: one go command in the middle with run, build, test, vet, fmt and mod coming out of it."
      caption="A drawer of gadgets that each need their own config, against one tool with subcommands."
    >
      <Mono x={40} y={34} caps size={14} tone="muted">a JS project</Mono>
      <Line points={[[85, 95], [220, 85], [270, 165], [120, 175], [140, 250], [265, 248], [220, 85]]} tone="muted" dashed />
      {gadgets.map(([n, x, y, w]) => (
        <Box key={n} x={x} y={y} w={w} h={46} label={n} tone="soft" size={14} />
      ))}
      <Hand x={60} y={310} size={24} tone="muted">six tools, six configs</Hand>
      <Line points={[[400, 30], [400, 300]]} tone="ghost" dashed />
      <Mono x={450} y={34} caps size={14} tone="muted">a Go project</Mono>
      {spokes.map(([n, deg]) => {
        const a = (deg * Math.PI) / 180;
        const cx = 610, cy = 175;
        const x1 = cx + Math.cos(a) * 52, y1 = cy + Math.sin(a) * 52;
        const x2 = cx + Math.cos(a) * 112, y2 = cy + Math.sin(a) * 112;
        return (
          <g key={n}>
            <Arrow from={[x1, y1]} to={[x2, y2]} />
            <Mono x={cx + Math.cos(a) * 140} y={cy + Math.sin(a) * 140 + 5} anchor="middle" size={15}>{n}</Mono>
          </g>
        );
      })}
      <Circle cx={610} cy={175} r={44} label="go" tone="accent" size={20} />
      <Hand x={785} y={318} size={24} anchor="end" tone="accent">one tool</Hand>
    </Sketch>
  );
}

export function ExportedNames() {
  return (
    <Sketch
      h={290}
      alt="A dashed boundary marks package greet. Inside are Hello, with a capital H, and hello, lower case. From main.go outside, an arrow reaches Hello with a tick. Another arrow to hello is crossed out."
      caption="The capital letter is the whole access system. Upper case leaves the package; lower case stays home."
    >
      <Box x={40} y={40} w={420} h={210} dashed tone="muted" />
      <Mono x={60} y={72} caps size={14} tone="muted">package greet</Mono>
      <Box x={90} y={100} w={160} h={54} label="Hello()" tone="accent" />
      <Box x={90} y={178} w={160} h={54} label="hello()" tone="ghost" />
      <Hand x={300} y={162} size={22} tone="accent">exported</Hand>
      <Hand x={300} y={244} size={22} tone="muted">package-only</Hand>
      <Box x={590} y={110} w={160} h={70} label="main.go" tone="soft" />
      <Arrow from={[585, 128]} to={[258, 124]} bend={-24} />
      <Mark x={420} y={98} />
      <Arrow from={[585, 165]} to={[258, 204]} bend={18} dashed tone="bad" />
      <Mark x={440} y={222} ok={false} />
    </Sketch>
  );
}

export function ImportPath() {
  return (
    <Sketch
      h={210}
      alt="The module path example.com/hello plus the folder name greet gives the import path example.com/hello/greet."
      caption="An import path is the module path from go.mod with the folder stuck on the end."
    >
      <Box x={30} y={60} w={240} h={62} label="example.com/hello" tone="soft" />
      <Hand x={330} y={102} size={38} anchor="middle">+</Hand>
      <Box x={365} y={60} w={110} h={62} label="greet/" tone="soft" />
      <Hand x={505} y={102} size={38} anchor="middle">=</Hand>
      <Box x={535} y={60} w={240} h={62} label={'"example.com/hello/greet"'} tone="accent" size={13.5} />
      <Hand x={150} y={160} size={22} anchor="middle" tone="muted">module path, from go.mod</Hand>
      <Hand x={420} y={160} size={22} anchor="middle" tone="muted">the folder</Hand>
      <Hand x={655} y={160} size={22} anchor="middle" tone="accent">what you import</Hand>
    </Sketch>
  );
}

export function WhatShips() {
  const col = (x: number, title: string, blocks: [string, "soft" | "accent" | "ink"][]) => (
    <g>
      <Mono x={x + 90} y={46} caps size={14} anchor="middle" tone="muted">{title}</Mono>
      {blocks.map(([b, t], i) => (
        <Box key={b} x={x} y={290 - (blocks.length - i) * 52} w={180} h={50} label={b} tone={t} size={14} />
      ))}
      <Box x={x - 6} y={292} w={192} h={40} label="the OS" tone="ghost" size={13} />
    </g>
  );
  return (
    <Sketch
      h={350}
      alt="Three stacks. A Python app needs your .py files, pip packages and the Python interpreter on top of the OS. A Node app needs your .js files, node_modules and Node. A Go app is one binary sitting on the OS."
      caption="What has to be on the server before your code can run."
    >
      {col(40, "python", [["your .py files", "ink"], ["pip packages", "soft"], ["python 3.x", "soft"]])}
      {col(310, "node", [["your .js files", "ink"], ["node_modules", "soft"], ["node", "soft"]])}
      {col(580, "go", [["hello", "accent"]])}
      <Hand x={680} y={170} size={26} anchor="middle" tone="accent" rotate={-4}>{"one file,\nthat's it"}</Hand>
      <Arrow from={[680, 200]} to={[672, 232]} tone="accent" />
    </Sketch>
  );
}

export function CrossCompile() {
  const outs: [string, string, number][] = [
    ["hello-linux-arm64", "GOOS=linux GOARCH=arm64", 40],
    ["hello-mac", "GOOS=darwin GOARCH=arm64", 135],
    ["hello.exe", "GOOS=windows GOARCH=amd64", 230],
  ];
  return (
    <Sketch
      h={320}
      alt="One main.go goes through go build three times with different GOOS and GOARCH values and comes out as three binaries: one for Linux on ARM, one for macOS and one for Windows."
      caption="Same source, same laptop, three targets. GOOS and GOARCH are just environment variables."
    >
      <Box x={30} y={128} w={140} h={64} label="main.go" tone="soft" />
      <Circle cx={260} cy={160} r={46} label="go build" size={14} />
      <Arrow from={[174, 160]} to={[210, 160]} />
      {outs.map(([name, env, y]) => (
        <g key={name}>
          <Arrow from={[306, 160]} to={[468, y + 30]} bend={y === 135 ? 0 : y < 135 ? -18 : 18} />
          <Box x={475} y={y} w={290} h={60} label={name} tone={y === 135 ? "accent" : "ink"} />
          <Mono x={620} y={y + 82} size={12} anchor="middle" tone="muted">{env}</Mono>
        </g>
      ))}
    </Sketch>
  );
}

export function DailyLoop() {
  const st: [string, number, number][] = [
    ["edit", 400, 60],
    ["save: gofmt", 640, 130],
    ["go vet", 590, 255],
    ["go test", 210, 255],
    ["commit", 160, 130],
  ];
  return (
    <Sketch
      h={320}
      alt="A loop of five steps: edit, save (which runs gofmt), go vet, go test, commit, and back to edit."
      caption="The loop you'll run a hundred times a day. Only the first step is yours; the editor and the go command do the rest."
    >
      {st.map(([n, x, y], i) => {
        const [nx, ny] = st[(i + 1) % st.length].slice(1) as number[];
        return <Arrow key={n} from={[x + (nx > x ? 62 : -62) * 0.9, y + (ny > y ? 18 : ny < y ? -18 : 0)]} to={[nx + (nx > x ? -66 : 66), ny + (ny > y ? -20 : ny < y ? 20 : 0)]} bend={-26} />;
      })}
      {st.map(([n, x, y], i) => (
        <Box key={n} x={x - 72} y={y - 26} w={144} h={52} label={n} tone={i === 0 ? "accent" : "soft"} size={14} />
      ))}
      <Hand x={400} y={170} size={28} anchor="middle">the everyday loop</Hand>
      <Note x={36} y={22} w={170} h={58} rotate={-4} size={21}>{"editors run\ngofmt on save"}</Note>
    </Sketch>
  );
}

