import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Cells, Mark, Path } from "./kit";

export function TrainYard() {
  return (
    <Sketch
      h={290}
      alt="A train yard. One track comes in from the left and meets a switch, which splits it into three lines labelled case weekend, case weekday and default. A train is on the middle line only."
      caption="Control flow is a switch yard. Every train goes down exactly one line."
    >
      <Line points={[[30, 150], [250, 150]]} width={2} />
      <Line points={[[30, 162], [250, 162]]} width={2} />
      <Circle cx={270} cy={156} r={18} tone="soft" />
      <Path d="M 288 150 C 360 150 380 70 470 70 L 760 70" />
      <Path d="M 288 156 L 760 156" tone="accent" />
      <Path d="M 288 162 C 360 162 380 242 470 242 L 760 242" />
      <Mono x={490} y={56} size={14} tone="muted">case "sat", "sun":</Mono>
      <Mono x={490} y={142} size={14} tone="accent">case weekday:</Mono>
      <Mono x={490} y={228} size={14} tone="muted">default:</Mono>
      <Box x={650} y={136} w={110} h={40} label="train" tone="accent" size={13} />
      <Hand x={270} y={210} size={22} anchor="middle" tone="muted">the switch</Hand>
      <Hand x={60} y={120} size={22} tone="muted">program arrives</Hand>
    </Sketch>
  );
}

export function IfScope() {
  return (
    <Sketch
      h={290}
      alt="A dashed bubble surrounds an if statement and its else branch. Inside the bubble, n and err exist. Outside, after the closing brace, using n is an error."
      caption="Variables made in an if's short statement live in a bubble that ends at the closing brace."
    >
      <Path d="M 60 40 Q 40 40 40 70 L 40 200 Q 40 226 70 226 L 600 226 Q 630 226 630 196 L 630 70 Q 630 40 600 40 Z" tone="accent" dashed />
      <Mono x={70} y={80} size={15}>if n, err := strconv.Atoi(s); err != nil &#123;</Mono>
      <Mono x={100} y={114} size={15} tone="muted">    // n and err live here</Mono>
      <Mono x={70} y={148} size={15}>&#125; else &#123;</Mono>
      <Mono x={100} y={182} size={15} tone="muted">    // and here</Mono>
      <Mono x={70} y={212} size={15}>&#125;</Mono>
      <Mono x={70} y={268} size={15} tone="bad">fmt.Println(n)</Mono>
      <Mark x={232} y={262} ok={false} />
      <Hand x={260} y={270} size={22} tone="bad">undefined: n</Hand>
      <Hand x={660} y={120} size={23} tone="accent">{"the\nbubble"}</Hand>
    </Sketch>
  );
}

export function FourLoops() {
  return (
    <Sketch
      h={400}
      alt="Four small sketches of Go's one loop keyword. The three-part loop goes start, check, body, step and back to check. The condition-only loop goes check, body, back. The bare for loops forever until break leaves it. range 3 hands out 0, 1 and 2."
      caption="Four jobs, one keyword. Only the parts you write change."
    >
      <Mono x={40} y={36} size={15}>for i := 0; i &lt; 3; i++</Mono>
      <Box x={40} y={60} w={90} h={40} label="start" tone="soft" size={13} />
      <Box x={170} y={60} w={90} h={40} label="check" tone="accent" size={13} />
      <Box x={170} y={140} w={90} h={40} label="body" size={13} />
      <Box x={40} y={140} w={90} h={40} label="step" tone="soft" size={13} />
      <Arrow from={[132, 80]} to={[166, 80]} />
      <Arrow from={[215, 104]} to={[215, 136]} />
      <Arrow from={[166, 160]} to={[134, 160]} />
      <Arrow from={[85, 136]} to={[170, 96]} bend={-20} />
      <Line points={[[400, 20], [400, 380]]} tone="ghost" dashed />
      <Mono x={440} y={36} size={15}>for n &lt; 100</Mono>
      <Box x={440} y={60} w={90} h={40} label="check" tone="accent" size={13} />
      <Box x={600} y={60} w={90} h={40} label="body" size={13} />
      <Arrow from={[532, 74]} to={[596, 74]} />
      <Arrow from={[596, 92]} to={[532, 92]} bend={-26} />
      <Hand x={710} y={150} size={22} tone="muted" anchor="end">Go's while</Hand>
      <Line points={[[20, 210], [780, 210]]} tone="ghost" dashed />
      <Mono x={40} y={248} size={15}>for &#123; ... &#125;</Mono>
      <Circle cx={130} cy={318} r={44} tone="soft" />
      <Arrow from={[160, 286]} to={[176, 318]} bend={-10} />
      <Mono x={130} y={323} anchor="middle" size={13}>body</Mono>
      <Arrow from={[176, 330]} to={[290, 350]} bend={10} tone="accent" label="break" at={[240, 382]} />
      <Mono x={440} y={248} size={15}>for i := range 3</Mono>
      <Cells x={460} y={280} items={["0", "1", "2"]} cw={60} ch={48} hl={[0, 1, 2]} />
      <Hand x={660} y={312} size={22} tone="muted">then done</Hand>
    </Sketch>
  );
}

export function RangeCopy() {
  return (
    <Sketch
      h={290}
      alt="A slice nums holds 1, 2, 3. On each round range copies the current element into v. Multiplying v by ten changes only the copy. Writing nums[i] instead reaches into the slice itself."
      caption="v is a photocopy of the element. Scribbling on the copy leaves the original alone."
    >
      <Mono x={60} y={52} size={15}>nums</Mono>
      <Cells x={60} y={68} items={["1", "2", "3"]} cw={70} ch={54} hl={[1]} index />
      <Arrow from={[165, 152]} to={[180, 200]} dashed label="copy" at={[214, 182]} />
      <Box x={140} y={204} w={100} h={50} label="v = 2" tone="soft" />
      <Hand x={256} y={224} size={21} tone="muted">{"v *= 10 changes\nonly the copy"}</Hand>
      <Line points={[[420, 30], [420, 270]]} tone="ghost" dashed />
      <Mono x={460} y={52} size={15}>nums</Mono>
      <Cells x={460} y={68} items={["10", "20", "30"]} cw={70} ch={54} hl={[0, 1, 2]} index />
      <Mono x={460} y={222} size={15} tone="accent">nums[i] *= 10</Mono>
      <Arrow from={[530, 206]} to={[530, 128]} tone="accent" />
      <Hand x={600} y={226} size={22} tone="accent">writes through</Hand>
    </Sketch>
  );
}

export function LoopVarRounds() {
  return (
    <Sketch
      h={300}
      alt="Before Go 1.22, three closures made in a loop all point at one shared variable name, which ends up holding the last value, cy. Since Go 1.22, each closure points at its own variable from its own round: ana, bo and cy."
      caption="Before 1.22 every round shared one variable. Now each round gets its own."
    >
      <Mono x={40} y={36} caps size={14} tone="muted">before go 1.22</Mono>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Box x={40} y={64 + i * 70} w={110} h={46} label={`func ${i + 1}`} tone="soft" size={13} />
          <Arrow from={[154, 87 + i * 70]} to={[244, 157]} bend={i === 1 ? 0 : i === 0 ? -10 : 10} />
        </g>
      ))}
      <Box x={250} y={130} w={110} h={54} label={'"cy"'} tone="bad" />
      <Hand x={250} y={220} size={22} tone="bad">{"one shared name,\nlast value wins"}</Hand>
      <Line points={[[410, 30], [410, 280]]} tone="ghost" dashed />
      <Mono x={450} y={36} caps size={14} tone="muted">go 1.22 and later</Mono>
      {["ana", "bo", "cy"].map((n, i) => (
        <g key={n}>
          <Box x={450} y={64 + i * 70} w={110} h={46} label={`func ${i + 1}`} tone="soft" size={13} />
          <Arrow from={[564, 87 + i * 70]} to={[630, 87 + i * 70]} />
          <Box x={636} y={64 + i * 70} w={110} h={46} label={`"${n}"`} tone="accent" size={14} />
        </g>
      ))}
    </Sketch>
  );
}

export function BreakLabel() {
  const rows = [
    ["1", "2", "3"],
    ["4", "-1", "6"],
    ["7", "-8", "9"],
  ];
  return (
    <Sketch
      h={290}
      alt="A grid of three rows of numbers. The search loop walks row by row. When it meets -1 in the second row, break search jumps out of both loops at once, so -8 is never reached."
      caption="A plain break leaves the inner loop. break search leaves the loop named search, and everything inside it."
    >
      <Mono x={60} y={40} size={15}>search:</Mono>
      {rows.map((r, i) => (
        <g key={i}>
          <Mono x={60} y={92 + i * 64} size={13} tone="muted">row {i}</Mono>
          <Cells x={130} y={66 + i * 64} items={r} cw={64} ch={46} hl={i === 1 ? [1] : []} dim={i === 2 ? [0, 1, 2] : i === 1 ? [2] : []} tone="bad" />
        </g>
      ))}
      <Path d="M 290 154 C 380 154 420 120 540 120" tone="accent" />
      <Arrow from={[530, 120]} to={[560, 120]} tone="accent" />
      <Box x={566} y={96} w={190} h={50} label="after both loops" tone="accent" size={13} />
      <Mono x={350} y={190} size={14} tone="accent">break search</Mono>
      <Hand x={566} y={210} size={22} tone="muted">{"-8 is never\nlooked at"}</Hand>
    </Sketch>
  );
}
