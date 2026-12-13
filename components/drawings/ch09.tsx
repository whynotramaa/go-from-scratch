import { Sketch, Box, Arrow, Hand, Mono, Line, Ellipse, Brace, Mark, Cells } from "./kit";

export function TailorPattern() {
  return (
    <Sketch
      h={300}
      alt="A tailor's pattern for Map with two blank slots, T and U. Filling in int and string gives one finished version; filling in string and int gives another. The compiler checks each one."
      caption="One pattern with blanks for types. Each call fills them in, and the compiler checks the result."
    >
      <Box x={250} y={30} w={300} h={90} tone="accent" dashed />
      <Mono x={400} y={62} anchor="middle" size={16}>func Map[T, U any]</Mono>
      <Box x={320} y={78} w={60} h={30} label="T" size={14} tone="soft" />
      <Box x={420} y={78} w={60} h={30} label="U" size={14} tone="soft" />
      <Hand x={570} y={70} size={22} tone="accent">the pattern</Hand>
      <Arrow from={[330, 126]} to={[200, 190]} bend={-10} />
      <Arrow from={[470, 126]} to={[600, 190]} bend={10} />
      <Box x={60} y={196} w={290} h={60} label="Map[int, string]" tone="soft" />
      <Box x={450} y={196} w={290} h={60} label="Map[string, int]" tone="soft" />
      <Hand x={205} y={290} size={20} tone="muted" anchor="middle">nums → labels</Hand>
      <Hand x={595} y={290} size={20} tone="muted" anchor="middle">words → lengths</Hand>
    </Sketch>
  );
}

export function MapSignature() {
  return (
    <Sketch
      h={200}
      alt="The signature func Map[T, U any](xs []T, f func(T) U) []U, with brackets under its three parts: the type parameters in square brackets, the ordinary parameters, and the result."
      caption="Square brackets are new: they name the types. The round brackets work as they always have."
    >
      <Mono x={30} y={80} size={19}>func Map</Mono>
      <Mono x={128} y={80} size={19} tone="accent">[T, U any]</Mono>
      <Mono x={254} y={80} size={19}>(xs []T, f func(T) U)</Mono>
      <Mono x={512} y={80} size={19}>[]U</Mono>
      <Brace x1={128} x2={248} y={100} label="type parameters" tone="accent" />
      <Brace x1={254} x2={500} y={100} label="ordinary parameters" />
      <Brace x1={512} x2={552} y={100} label="result" />
      <Hand x={600} y={60} size={21} tone="muted">{"T, U are used\nlike real types"}</Hand>
    </Sketch>
  );
}

export function ConstraintGate() {
  return (
    <Sketch
      h={290}
      alt="A gate labelled Number that lets through ~int, ~int64 and ~float64, which all support plus. A string is turned away. Sum of a slice of Cents goes through and comes out as Cents, not plain int."
      caption="A constraint is a gate. Only types that can do what the function needs get through, and they keep their own type."
    >
      <Line points={[[380, 30], [380, 250]]} width={3} tone="accent" />
      <Line points={[[400, 30], [400, 250]]} width={3} tone="accent" />
      <Mono x={390} y={276} anchor="middle" size={14} tone="accent">Number: ~int | ~int64 | ~float64</Mono>
      {[["[]int", 50], ["[]float64", 120], ["[]Cents", 190]].map(([t, y]) => (
        <g key={t as string}>
          <Box x={60} y={y as number} w={170} h={46} label={t as string} tone="soft" size={14} />
          <Arrow from={[234, (y as number) + 23]} to={[470, (y as number) + 23]} />
        </g>
      ))}
      <Box x={476} y={50} w={110} h={46} label="6" size={14} />
      <Box x={476} y={120} w={110} h={46} label="3.75" size={14} />
      <Box x={476} y={190} w={150} h={46} label="449 Cents" tone="accent" size={14} />
      <Box x={620} y={40} w={150} h={46} label="[]string" tone="bad" size={14} />
      <Mark x={660} y={110} ok={false} />
      <Hand x={690} y={118} size={20} tone="bad">no +</Hand>
      <Hand x={640} y={226} size={20} tone="accent">{"still Cents,\nnot int"}</Hand>
    </Sketch>
  );
}

export function TildeFamily() {
  return (
    <Sketch
      h={260}
      alt="int on its own matches only the type int. ~int matches the whole family of types whose underlying type is int: int itself, Cents and Celsius, each standing on an int base."
      caption="int means exactly int. ~int means anything built on int, which is nearly always what you want."
    >
      <Mono x={40} y={44} size={16}>int</Mono>
      <Ellipse cx={130} cy={150} w={140} h={110} />
      <Mono x={130} y={156} anchor="middle" size={15}>int</Mono>
      <Line points={[[260, 30], [260, 240]]} tone="ghost" dashed />
      <Mono x={300} y={44} size={16} tone="accent">~int</Mono>
      <Ellipse cx={540} cy={146} w={440} h={170} tone="accent" />
      <Box x={360} y={120} w={100} h={46} label="int" size={14} tone="soft" />
      <Box x={480} y={120} w={110} h={46} label="Cents" size={14} tone="soft" />
      <Box x={610} y={120} w={120} h={46} label="Celsius" size={14} tone="soft" />
      <Hand x={540} y={200} size={20} anchor="middle" tone="muted">all with underlying type int</Hand>
    </Sketch>
  );
}

export function ConstraintRings() {
  return (
    <Sketch
      h={320}
      alt="Three nested rings. The outer ring, any, includes everything: slices, maps and functions. Inside it, comparable includes types that work with ==, such as structs and pointers. Inside that, cmp.Ordered holds numbers and strings, which also work with less-than."
      caption="Each ring lets your function do more and lets fewer types in. Ask for the smallest one you need."
    >
      <Ellipse cx={400} cy={160} w={740} h={290} />
      <Ellipse cx={460} cy={176} w={520} h={210} tone="accent" dashed />
      <Ellipse cx={520} cy={190} w={280} h={120} tone="accent" />
      <Mono x={70} y={70} size={16}>any</Mono>
      <Hand x={70} y={150} size={20} tone="muted">{"[]int, map,\nfunc"}</Hand>
      <Mono x={290} y={134} size={16} tone="accent">comparable</Mono>
      <Hand x={262} y={188} size={20} tone="muted">{"structs,\npointers"}</Hand>
      <Mono x={520} y={176} anchor="middle" size={16} tone="accent">cmp.Ordered</Mono>
      <Hand x={520} y={210} size={20} anchor="middle">ints, floats, strings</Hand>
    </Sketch>
  );
}

export function StackOfT() {
  return (
    <Sketch
      h={280}
      alt="A Stack of strings drawn as a pile. Push a, push b. Pop takes b off the top and returns b, true. Popping an empty stack returns the zero value of T, an empty string, and false."
      caption="Stack[T] works for any T. When it's empty, var zero T gives back the right kind of nothing."
    >
      <Mono x={60} y={40} size={15}>var s Stack[string]</Mono>
      <Cells x={100} y={100} items={['"b"', '"a"']} cw={110} ch={50} vertical hl={[0]} />
      <Line points={[[80, 204], [230, 204]]} width={2.4} />
      <Arrow from={[220, 124]} to={[350, 90]} bend={-14} tone="accent" />
      <Mono x={360} y={96} size={15} tone="accent">Pop() → "b", true</Mono>
      <Mono x={360} y={170} size={15} tone="muted">empty Pop() → "", false</Mono>
      <Hand x={360} y={226} size={21} tone="muted">{"\"\" is the zero value of string,\nfrom var zero T"}</Hand>
    </Sketch>
  );
}
