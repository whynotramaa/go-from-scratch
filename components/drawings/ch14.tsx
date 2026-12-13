import { Sketch, Box, Arrow, Hand, Mono, Line, Mark } from "./kit";

export function ShippingLabel() {
  return (
    <Sketch
      h={320}
      alt="A shipping container standing for a module. Inside are its packages: cart, store and httpapi. Its label is go.mod, which says the module path github.com/ana/shop, the Go version it needs, and the modules it requires."
      caption="A module is the container, packages are what's inside, and go.mod is the label everyone reads instead of opening it."
    >
      <Box x={40} y={60} w={430} h={220} tone="soft" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <Line points={[[80 + i * 55, 70], [80 + i * 55, 96]]} tone="ghost" />
          <Line points={[[80 + i * 55, 244], [80 + i * 55, 270]]} tone="ghost" />
        </g>
      ))}
      <Box x={80} y={110} w={110} h={50} label="cart" size={14} />
      <Box x={210} y={110} w={110} h={50} label="store" size={14} />
      <Box x={340} y={110} w={110} h={50} label="httpapi" size={14} />
      <Hand x={255} y={206} size={22} anchor="middle" tone="muted">packages inside</Hand>
      <Line points={[[470, 110], [530, 90]]} tone="muted" />
      <Box x={530} y={40} w={240} h={170} tone="accent" />
      <Mono x={546} y={68} size={13} caps tone="muted">go.mod</Mono>
      <Mono x={546} y={100} size={13}>module github.com/</Mono>
      <Mono x={546} y={120} size={13}>       ana/shop</Mono>
      <Mono x={546} y={150} size={13}>go 1.27.5</Mono>
      <Mono x={546} y={180} size={13}>require pgx/v5 v5.7.4</Mono>
      <Hand x={650} y={250} size={21} anchor="middle" tone="muted">{"name, Go version,\nwhat it depends on"}</Hand>
    </Sketch>
  );
}

export function SumCheck() {
  return (
    <Sketch
      h={300}
      alt="go downloads x/sync v0.25.0 and computes its hash. The hash is compared with the line in go.sum and with the public checksum database. If they match, the build goes ahead. If a server handed over different code for the same version, the hashes differ and Go refuses."
      caption="Same version, same bytes, forever. go.sum and the checksum database both have to agree before the code is used."
    >
      <Box x={30} y={110} w={180} h={64} label="download" sub="x/sync v0.25.0" size={14} tone="soft" />
      <Arrow from={[214, 142]} to={[276, 142]} />
      <Box x={280} y={110} w={130} h={64} label="hash" sub="h1:..." size={14} />
      <Arrow from={[414, 130]} to={[486, 76]} />
      <Arrow from={[414, 154]} to={[486, 208]} />
      <Box x={490} y={44} w={170} h={56} label="go.sum" size={14} tone="accent" />
      <Box x={490} y={184} w={170} h={56} label="sum.golang.org" size={13} tone="accent" />
      <Mark x={700} y={72} s={12} />
      <Mark x={700} y={212} s={12} />
      <Hand x={410} y={286} size={21} anchor="middle" tone="muted">a different hash for the same version: Go refuses to build</Hand>
    </Sketch>
  );
}

export function SemverSteps() {
  return (
    <Sketch
      h={300}
      alt="A version climbing: v1.4.2 to v1.4.3 is a patch, a bug fix. To v1.5.0 is a minor release, new features. To v2.0.0 is a major release that breaks code, and in Go it also gets a new import path ending in /v2."
      caption="Patch fixes, minor adds, major breaks. Go adds one twist: a major bump changes the import path."
    >
      <Box x={30} y={200} w={140} h={54} label="v1.4.2" tone="soft" />
      <Box x={220} y={150} w={140} h={54} label="v1.4.3" tone="soft" />
      <Box x={410} y={100} w={140} h={54} label="v1.5.0" tone="soft" />
      <Box x={600} y={40} w={170} h={64} label="v2.0.0" sub=".../v2" tone="accent" />
      <Arrow from={[174, 220]} to={[216, 180]} label="patch" at={[194, 250]} labelSize={20} />
      <Arrow from={[364, 170]} to={[406, 130]} label="minor" at={[384, 200]} labelSize={20} />
      <Arrow from={[554, 120]} to={[596, 76]} tone="accent" label="major" at={[574, 150]} labelSize={20} />
      <Hand x={290} y={268} size={20} anchor="middle" tone="muted">bug fixes only</Hand>
      <Hand x={480} y={218} size={20} anchor="middle" tone="muted">new, nothing broken</Hand>
      <Hand x={685} y={170} size={20} anchor="middle" tone="accent">{"breaks callers,\nnew import path"}</Hand>
    </Sketch>
  );
}

export function TwoMajors() {
  return (
    <Sketch
      h={300}
      alt="Your program imports pgx v4. One of your dependencies imports pgx v5. Because the major version is part of the import path, they are two different modules, and both are built into the same program without a conflict."
      caption="Different major, different path, different module. Both live in one binary and never fight."
    >
      <Box x={300} y={30} w={200} h={56} label="your program" tone="soft" />
      <Arrow from={[340, 90]} to={[170, 190]} />
      <Arrow from={[460, 90]} to={[560, 130]} />
      <Box x={560} y={110} w={200} h={50} label="a dependency" size={14} />
      <Arrow from={[660, 164]} to={[630, 190]} />
      <Box x={60} y={194} w={240} h={56} label="jackc/pgx/v4" size={14} tone="accent" />
      <Box x={500} y={194} w={240} h={56} label="jackc/pgx/v5" size={14} tone="accent" />
      <Hand x={400} y={232} size={22} anchor="middle" tone="ok">both fine</Hand>
      <Hand x={400} y={286} size={20} anchor="middle" tone="muted">two import paths, so two separate modules</Hand>
    </Sketch>
  );
}

export function InternalFence() {
  return (
    <Sketch
      h={320}
      alt="The shop module drawn as a fenced yard. Inside it, cmd/shop-api imports internal/cart, which is allowed. Outside the fence, someone else's module tries to import shop/internal/cart and the compiler refuses."
      caption="internal/ is a fence the compiler guards. Anything inside the yard can use it; nobody outside can."
    >
      <Box x={30} y={30} w={500} h={260} dashed />
      <Mono x={46} y={56} size={13} tone="muted">module shop</Mono>
      <Box x={60} y={90} w={190} h={56} label="cmd/shop-api" size={14} tone="soft" />
      <Box x={300} y={190} w={200} h={64} label="internal/cart" size={14} tone="accent" />
      <Arrow from={[200, 150]} to={[330, 186]} tone="ok" />
      <Mark x={250} y={196} s={12} />
      <Box x={590} y={100} w={180} h={56} label="other module" size={14} tone="ghost" />
      <Arrow from={[640, 160]} to={[504, 214]} tone="bad" dashed />
      <Mark x={560} y={200} ok={false} s={12} />
      <Hand x={680} y={250} size={20} anchor="middle" tone="bad">{"use of internal\npackage not allowed"}</Hand>
    </Sketch>
  );
}

export function ImportCycle() {
  return (
    <Sketch
      h={290}
      alt="Left: package cart imports store and store imports cart, a cycle the compiler rejects. Right: the shared piece moves into a small third package, money, that both import. The arrows now only point one way."
      caption="Two packages importing each other won't compile. Pull the shared piece into a third package and the arrows all point one way."
    >
      <Box x={40} y={50} w={130} h={54} label="cart" tone="soft" />
      <Box x={230} y={50} w={130} h={54} label="store" tone="soft" />
      <Arrow from={[174, 66]} to={[226, 66]} tone="bad" />
      <Arrow from={[226, 90]} to={[174, 90]} tone="bad" />
      <Mark x={200} y={150} ok={false} s={13} />
      <Hand x={200} y={200} size={21} anchor="middle" tone="bad">import cycle not allowed</Hand>
      <Line points={[[400, 30], [400, 260]]} tone="ghost" dashed />
      <Box x={450} y={50} w={130} h={54} label="cart" tone="soft" />
      <Box x={640} y={50} w={130} h={54} label="store" tone="soft" />
      <Box x={545} y={190} w={130} h={54} label="money" tone="accent" />
      <Arrow from={[530, 108]} to={[590, 186]} tone="ok" />
      <Arrow from={[690, 108]} to={[630, 186]} tone="ok" />
      <Arrow from={[584, 77]} to={[636, 77]} tone="ok" />
      <Hand x={610} y={274} size={20} anchor="middle" tone="muted">the shared piece, on its own</Hand>
    </Sketch>
  );
}

export function WorkspaceLink() {
  return (
    <Sketch
      alt="A folder holds two modules, shop and shoplib, and a go.work file that uses both. When shop imports shoplib, the import resolves to the local folder next to it instead of the published version on the module proxy."
      caption="go.work reroutes the import to the folder next door. Edit shoplib and shop sees it on the next build, with nothing published."
      h={330}
    >
      <Box x={30} y={30} w={520} h={240} dashed />
      <Mono x={46} y={56} size={13} tone="muted">~/code/</Mono>
      <Box x={60} y={80} w={160} h={56} label="go.work" size={14} tone="accent" />
      <Box x={60} y={180} w={160} h={60} label="shop/" size={14} tone="soft" />
      <Box x={340} y={180} w={170} h={60} label="shoplib/" size={14} tone="soft" />
      <Arrow from={[224, 210]} to={[336, 210]} tone="accent" label="import" at={[280, 196]} labelSize={20} />
      <Line points={[[220, 108], [425, 108], [425, 176]]} tone="ghost" dashed />
      <Box x={610} y={180} w={160} h={60} label="proxy" sub="shoplib v1.2.0" size={14} tone="ghost" />
      <Arrow from={[140, 244]} to={[690, 244]} bend={44} dashed tone="ghost" />
      <Mark x={430} y={306} ok={false} s={10} />
      <Hand x={450} y={312} size={19} tone="muted">skipped while go.work is there</Hand>
    </Sketch>
  );
}
