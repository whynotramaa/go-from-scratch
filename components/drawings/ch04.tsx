import { Sketch, Box, Arrow, Hand, Mono, Line, Cells, Brace, Mark } from "./kit";

export function ShelfWindow() {
  return (
    <Sketch
      h={250}
      alt="A shelf of eight books, which is the array. A glass window, the slice, covers books two to four. You can only see what's behind the window, and you can slide it along."
      caption="The shelf is the array. The window is the slice. Most of the time you only touch the window."
    >
      <Cells x={80} y={90} items={["A", "B", "C", "D", "E", "F", "G", "H"]} cw={74} ch={80} hl={[2, 3, 4]} />
      <Line points={[[60, 172], [700, 172]]} width={2.4} />
      <Box x={222} y={70} w={236} h={120} dashed tone="accent" />
      <Mono x={340} y={60} anchor="middle" size={14} tone="accent">the slice</Mono>
      <Arrow from={[470, 216]} to={[560, 216]} tone="accent" label="slide it" at={[515, 244]} />
      <Hand x={70} y={216} size={22} tone="muted">the array: a fixed shelf</Hand>
    </Sketch>
  );
}

export function ArrayCopy() {
  return (
    <Sketch
      h={240}
      alt="primes holds 2, 3, 5, 7. copied := primes makes a second, separate array with the same four values. Setting copied[0] to 100 changes only the copy."
      caption="Assigning an array copies every element. Two shelves, not two names for one shelf."
    >
      <Mono x={60} y={64} size={15}>primes</Mono>
      <Cells x={160} y={40} items={["2", "3", "5", "7"]} cw={62} ch={46} />
      <Arrow from={[300, 92]} to={[300, 140]} label="copied := primes" at={[318, 124]} anchor="start" />
      <Mono x={60} y={174} size={15}>copied</Mono>
      <Cells x={160} y={150} items={["100", "3", "5", "7"]} cw={62} ch={46} hl={[0]} />
      <Hand x={500} y={70} size={23} tone="muted">{"a [4]int is a value,\nlike an int"}</Hand>
      <Hand x={450} y={180} size={23} tone="accent">only the copy changed</Hand>
    </Sketch>
  );
}

export function SliceHeaderSketch() {
  return (
    <Sketch
      h={280}
      alt="A slice header with three fields: ptr, len 3 and cap 6. ptr points at the first element of a backing array of six numbers, 2, 3, 5, 7, 11, 13. A bracket under the first three marks what len can see; a longer bracket marks the capacity."
      caption="A slice is three words: where to look, how much you can see, and how far the window could stretch."
    >
      <Mono x={40} y={44} caps size={14} tone="muted">slice header</Mono>
      <Cells x={40} y={60} items={["ptr", "len 3", "cap 6"]} cw={100} ch={50} vertical tone="accent" hl={[0]} />
      <Mono x={350} y={44} caps size={14} tone="muted">backing array</Mono>
      <Cells x={350} y={60} items={["2", "3", "5", "7", "11", "13"]} cw={66} ch={50} hl={[0, 1, 2]} />
      <Arrow from={[144, 85]} to={[346, 85]} tone="accent" />
      <Brace x1={350} x2={548} y={128} label="what len can see" tone="accent" />
      <Brace x1={350} x2={746} y={200} label="cap: room before a new array is needed" />
    </Sketch>
  );
}

export function Reslice() {
  return (
    <Sketch
      h={300}
      alt="Two slice headers point into one backing array of 2, 3, 5, 7, 11, 13. nums sees all six with cap 6. middle := nums[1:4] starts at the second element, sees 3, 5 and 7, and has cap 5."
      caption="Slicing makes a second header pointing into the same array. Nothing is copied."
    >
      <Cells x={230} y={120} items={["2", "3", "5", "7", "11", "13"]} cw={70} ch={54} hl={[1, 2, 3]} index />
      <Box x={40} y={30} w={160} h={56} label="nums" tone="soft" sub="len 6, cap 6" />
      <Arrow from={[204, 60]} to={[262, 116]} bend={-14} />
      <Box x={40} y={210} w={160} h={56} label="middle" tone="accent" sub="len 3, cap 5" />
      <Arrow from={[204, 236]} to={[332, 178]} bend={18} tone="accent" />
      <Mono x={600} y={250} size={15} tone="accent">nums[1:4]</Mono>
      <Hand x={600} y={56} size={22} tone="muted">{"one array,\ntwo windows"}</Hand>
    </Sketch>
  );
}

export function SharedArrayBug() {
  return (
    <Sketch
      h={400}
      alt="a is 1, 20, 3, 4, 5. b := a[1:3] sees 20 and 3 and has spare capacity. append(b, 99) writes 99 into the next slot, which is a[3], overwriting the 4. With c := a[1:3:3] the capacity stops at the window, so append has to move c to a new array."
      caption="append fills spare capacity, and spare capacity can belong to someone else. A third index puts up a fence."
    >
      <Mono x={40} y={86} size={15}>a</Mono>
      <Cells x={90} y={60} items={["1", "20", "3", "99", "5"]} cw={76} ch={52} hl={[3]} tone="bad" index />
      <Box x={162} y={48} w={156} h={76} dashed tone="accent" />
      <Mono x={240} y={40} anchor="middle" size={14} tone="accent">b := a[1:3]</Mono>
      <Arrow from={[440, 200]} to={[356, 120]} bend={-20} tone="bad" />
      <Mono x={450} y={208} size={14} tone="bad">b = append(b, 99)</Mono>
      <Hand x={450} y={240} size={22} tone="bad">{"overwrote a[3], which was 4"}</Hand>
      <Line points={[[20, 268], [780, 268]]} tone="ghost" dashed />
      <Mono x={40} y={326} size={14} tone="accent">c := a[1:3:3]</Mono>
      <Cells x={200} y={300} items={["20", "3"]} cw={60} ch={46} />
      <Line points={[[322, 290], [322, 356]]} tone="ok" width={3} />
      <Hand x={300} y={384} size={20} tone="ok" anchor="middle">cap fence</Hand>
      <Arrow from={[336, 323]} to={[460, 323]} label="append(c, 7)" at={[398, 306]} labelSize={20} />
      <Cells x={470} y={300} items={["20", "3", "7"]} cw={60} ch={46} hl={[2]} />
      <Hand x={660} y={330} size={21} tone="muted">{"a new array;\na is safe"}</Hand>
    </Sketch>
  );
}

export function MapLookup() {
  return (
    <Sketch
      h={290}
      alt="A map drawn as labelled drawers: ana holds 31 and bo holds 25. Looking up zed, which isn't there, gives 0, the zero value. The comma ok form gives 0 and false."
      caption="A missing key isn't an error. You get the zero value, and comma ok tells you it wasn't really there."
    >
      <Mono x={60} y={40} caps size={14} tone="muted">ages map[string]int</Mono>
      <Box x={60} y={60} w={110} h={54} label={'"ana"'} tone="soft" />
      <Box x={170} y={60} w={80} h={54} label="31" />
      <Box x={60} y={114} w={110} h={54} label={'"bo"'} tone="soft" />
      <Box x={170} y={114} w={80} h={54} label="25" />
      <Box x={60} y={168} w={110} h={54} label={'"zed"'} tone="ghost" dashed />
      <Box x={170} y={168} w={80} h={54} label="?" tone="ghost" dashed />
      <Mono x={380} y={92} size={16}>ages["zed"]</Mono>
      <Arrow from={[530, 86]} to={[590, 86]} />
      <Mono x={604} y={92} size={16} tone="accent">0</Mono>
      <Mono x={380} y={176} size={16}>age, ok := ages["zed"]</Mono>
      <Arrow from={[620, 170]} to={[660, 170]} />
      <Mono x={672} y={176} size={16} tone="accent">0, false</Mono>
      <Hand x={380} y={250} size={22} tone="muted">no KeyError, no undefined</Hand>
    </Sketch>
  );
}

export function EmbedPerson() {
  return (
    <Sketch
      h={300}
      alt="A Person box contains a Name field and a whole Address struct with City and Country. p.City is a shortcut arrow that reaches straight into the embedded Address's City field, the same as p.Address.City."
      caption="Embedding keeps the inner struct whole and lets you skip a step. Has-a, with a shortcut."
    >
      <Box x={60} y={40} w={430} h={230} tone="soft" />
      <Mono x={80} y={70} caps size={14} tone="muted">Person</Mono>
      <Box x={80} y={84} w={180} h={48} label={'Name "Ana"'} size={14} />
      <Box x={80} y={148} w={390} h={104} tone="ink" />
      <Mono x={98} y={174} caps size={13} tone="muted">Address</Mono>
      <Box x={98} y={186} w={180} h={50} label={'City "Lisbon"'} tone="accent" size={13.5} />
      <Box x={290} y={186} w={164} h={50} label="Country" size={13.5} />
      <Mono x={560} y={90} size={16} tone="accent">p.City</Mono>
      <Arrow from={[580, 104]} to={[280, 200]} bend={30} tone="accent" />
      <Mono x={560} y={250} size={15} tone="muted">p.Address.City</Mono>
      <Hand x={560} y={150} size={22}>same field</Hand>
      <Mark x={540} y={242} />
    </Sketch>
  );
}
