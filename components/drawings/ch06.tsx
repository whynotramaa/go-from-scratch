import { Sketch, Box, Arrow, Hand, Mono, Line, Ellipse, Mark } from "./kit";

export function KitchenLine() {
  return (
    <Sketch
      h={290}
      alt="A kitchen line of three cooks: chop, fry and plate, each a function passing its result to the next. Below, a station labelled Rect owns two methods, Area and Scale."
      caption="Functions are cooks on the line. Methods are cooks who belong to one station."
    >
      {["chop", "fry", "plate"].map((n, i) => (
        <g key={n}>
          <Box x={60 + i * 230} y={50} w={160} h={64} label={`${n}()`} tone="soft" />
          {i < 2 ? <Arrow from={[224 + i * 230, 82]} to={[286 + i * 230, 82]} /> : null}
        </g>
      ))}
      <Hand x={60} y={150} size={22} tone="muted">input in, result out, pass it on</Hand>
      <Box x={60} y={180} w={540} h={90} tone="accent" dashed />
      <Mono x={80} y={206} caps size={13} tone="accent">station: type Rect</Mono>
      <Box x={180} y={214} w={150} h={44} label="Area()" size={14} />
      <Box x={360} y={214} w={150} h={44} label="Scale(k)" size={14} />
      <Hand x={630} y={230} size={22} tone="accent">{"methods have\na home"}</Hand>
    </Sketch>
  );
}

export function TwoResults() {
  return (
    <Sketch
      h={260}
      alt="divmod(17, 5) drawn as a machine with two output pipes. One pipe gives q = 3, the other r = 2. Writing an underscore in place of q throws that result away on purpose."
      caption="Two results, two separate pipes. No tuple in between. Use _ to drop one on purpose."
    >
      <Mono x={60} y={60} size={16}>divmod(17, 5)</Mono>
      <Box x={60} y={80} w={210} h={90} label="a / b, a % b" tone="soft" size={14} />
      <Arrow from={[274, 105]} to={[420, 70]} />
      <Arrow from={[274, 145]} to={[420, 180]} />
      <Box x={426} y={46} w={120} h={50} label="q = 3" tone="accent" />
      <Box x={426} y={156} w={120} h={50} label="r = 2" tone="accent" />
      <Hand x={580} y={64} size={22} tone="muted">{"q, _ := … would\ndrop this one"}</Hand>
      
    </Sketch>
  );
}

export function ClosureBackpacks() {
  return (
    <Sketch
      h={300}
      alt="counter() is a factory. Each call makes a new n and a little function that carries it like a backpack. a carries an n that has reached 3. b carries its own n that has reached 1."
      caption="Each closure carries its own variable around. a and b never share an n."
    >
      <Box x={40} y={110} w={170} h={70} label="counter()" tone="soft" />
      <Arrow from={[214, 130]} to={[380, 70]} bend={-14} label="a :=" at={[290, 80]} />
      <Arrow from={[214, 160]} to={[380, 220]} bend={14} label="b :=" at={[290, 226]} />
      <Box x={386} y={40} w={150} h={60} label="a()" tone="accent" />
      <Box x={556} y={46} w={110} h={48} label="n = 3" tone="soft" />
      <Line points={[[536, 70], [556, 70]]} width={2} />
      <Box x={386} y={190} w={150} h={60} label="b()" tone="accent" />
      <Box x={556} y={196} w={110} h={48} label="n = 1" tone="soft" />
      <Line points={[[536, 220], [556, 220]]} width={2} />
      <Hand x={690} y={140} size={22} tone="muted" anchor="end">{"captured,\nnot copied"}</Hand>
    </Sketch>
  );
}

export function ReceiverCopy() {
  return (
    <Sketch
      h={310}
      alt="acc has a balance of 0. DepositWrong, with a value receiver, gets a copy, adds 50 to the copy and throws it away, so acc still shows 0. Deposit, with a pointer receiver, gets acc's address and adds 50 to the real balance."
      caption="A value receiver works on a photocopy. If the method changes the receiver, give it a pointer."
    >
      <Box x={300} y={30} w={200} h={64} label="acc  Balance 0 → 50" tone="soft" size={14} />
      <Mono x={185} y={258} size={13} anchor="middle">(a Account) DepositWrong</Mono>
      <Arrow from={[340, 98]} to={[180, 168]} bend={14} dashed label="copy" at={[230, 118]} />
      <Box x={100} y={176} w={170} h={56} label="Balance 50" tone="bad" size={14} />
      <Hand x={185} y={292} size={21} tone="bad" anchor="middle">copy thrown away</Hand>
      <Mono x={615} y={258} size={13} anchor="middle">(a *Account) Deposit</Mono>
      <Box x={530} y={176} w={170} h={56} label="&acc" tone="accent" size={14} />
      <Arrow from={[600, 172]} to={[480, 98]} bend={14} tone="accent" label="+50" at={[580, 116]} />
      <Mark x={720} y={204} />
    </Sketch>
  );
}

export function MethodSetSketch() {
  return (
    <Sketch
      h={290}
      alt="Two nested sets. The inner set, Rect, holds Area. The outer set, *Rect, holds Area and also Scale, which has a pointer receiver."
      caption="A pointer's method set includes everything. A plain value's set leaves out the pointer-receiver methods."
    >
      <Ellipse cx={290} cy={160} w={500} h={240} tone="accent" />
      <Ellipse cx={220} cy={170} w={240} h={130} />
      <Mono x={70} y={40} size={16} tone="accent">*Rect</Mono>
      <Mono x={150} y={140} size={15}>Rect</Mono>
      <Mono x={220} y={186} anchor="middle" size={15}>Area()</Mono>
      <Mono x={430} y={166} anchor="middle" size={15}>Scale(k)</Mono>
      <Hand x={575} y={110} size={21} tone="muted">{"func (r Rect) Area\nis in both"}</Hand>
      <Hand x={575} y={210} size={21} tone="accent">{"func (r *Rect) Scale\nonly the outer one"}</Hand>
    </Sketch>
  );
}
