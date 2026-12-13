import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Cells, Mark, Brace } from "./kit";

export function LanternFactory() {
  return (
    <Sketch
      h={320}
      alt="A lantern factory drawn as a line. Paper goes to a folding station, then a gluing station. The belt then splits into three painting tables, which merge back into one belt of finished lanterns."
      caption="One factory, most of the chapter: stations in a row are a pipeline, the split is fan-out, the merge is fan-in."
    >
      <Box x={20} y={120} w={100} h={54} label="paper" hand tone="soft" />
      <Arrow from={[124, 147]} to={[166, 147]} />
      <Box x={170} y={120} w={110} h={54} label="fold" hand />
      <Arrow from={[284, 147]} to={[326, 147]} />
      <Box x={330} y={120} w={110} h={54} label="glue" hand />
      {[40, 120, 200].map((y, i) => (
        <g key={y}>
          <Arrow from={[444, 147]} to={[506, y + 25]} bend={(i - 1) * -6} />
          <Box x={510} y={y} w={110} h={50} label="paint" hand tone="accent" />
          <Arrow from={[624, y + 25]} to={[676, 147]} bend={(i - 1) * 6} />
        </g>
      ))}
      <Box x={680} y={120} w={100} h={54} label="lanterns" hand size={23} tone="soft" />
      <Brace x1={20} x2={440} y={210} label="pipeline: one station after another" size={22} />
      <Hand x={470} y={290} size={22} anchor="middle" tone="accent">fan-out</Hand>
      <Hand x={652} y={290} size={22} anchor="middle" tone="accent">fan-in</Hand>
    </Sketch>
  );
}

export function PipelineClose() {
  const xs = [30, 220, 410, 600];
  const names = ["generate", "square", "square", "main"];
  const notes = ["1, 2, 3", "1, 4, 9", "1, 16, 81", "range, print"];
  return (
    <Sketch
      h={330}
      alt="Four stages in a row: generate, square, square, main, joined by channels. Closing ripples to the right: each stage closes its output once its input is closed. Cancellation goes the other way: one cancel on the context reaches every stage at once."
      caption="Two signals travel the line. close() ripples downstream one stage at a time. ctx cancellation reaches every stage at once."
    >
      {xs.map((x, i) => (
        <g key={x}>
          <Box x={x} y={50} w={160} h={64} label={names[i]} sub={notes[i]} tone={i === 3 ? "soft" : "ink"} />
          {i < 3 ? <Arrow from={[x + 164, 82]} to={[x + 186, 82]} /> : null}
          {i < 3 ? (
            <Arrow from={[x + 80, 120]} to={[x + 270, 120]} bend={30} tone="accent" dashed label="close" at={[x + 175, 168]} labelSize={20} />
          ) : null}
        </g>
      ))}
      <Line points={[[110, 250], [680, 250]]} tone="bad" dashed />
      {xs.slice(0, 3).map((x) => (
        <Arrow key={x} from={[x + 80, 248]} to={[x + 80, 196]} tone="bad" />
      ))}
      <Hand x={680} y={244} size={21} anchor="middle" tone="bad">cancel()</Hand>
      <Hand x={395} y={295} size={22} anchor="middle" tone="muted">every blocked send sees ctx.Done() and returns</Hand>
    </Sketch>
  );
}

export function WorkerPool() {
  return (
    <Sketch
      h={370}
      alt="A feeder goroutine sends five jobs into the jobs channel. Three workers range over that one channel, each taking whichever job is next. All three send into a single results channel. A closer goroutine waits for the workers and closes results, while main collects counts by job id: 3 2 1 5 2."
      caption="Three workers share one jobs channel and one results channel. Results come back in any order, so each one carries its id."
    >
      <Box x={20} y={150} w={120} h={60} label="feeder" sub="5 jobs" tone="soft" />
      <Arrow from={[144, 180]} to={[176, 180]} />
      <Mono x={180} y={146} size={13} tone="muted">jobs</Mono>
      <Cells x={180} y={158} items={["0", "1", "2", "3", "4"]} cw={34} ch={44} size={13} />
      {[50, 150, 250].map((y, i) => (
        <g key={y}>
          <Arrow from={[354, 180]} to={[406, y + 27]} bend={(i - 1) * -6} />
          <Box x={410} y={y} w={130} h={54} label={`worker ${i + 1}`} size={14} tone="accent" />
          <Arrow from={[544, y + 27]} to={[616, 180]} bend={(i - 1) * 6} />
        </g>
      ))}
      <Mono x={700} y={140} size={13} anchor="middle" tone="muted">results</Mono>
      <Box x={620} y={150} w={160} h={60} label="main" sub="counts[id] = n" tone="soft" />
      <Mono x={700} y={240} size={14} anchor="middle">[3 2 1 5 2]</Mono>
      <Box x={600} y={290} w={180} h={50} label="closer" sub="Wait, then close" size={14} dashed />
      <Hand x={380} y={30} size={22} anchor="middle" tone="accent">fan-out</Hand>
      <Hand x={580} y={30} size={22} anchor="middle" tone="accent">fan-in</Hand>
      <Hand x={20} y={300} size={21} tone="muted">{"close(jobs) after the last send\nends every worker's range loop"}</Hand>
    </Sketch>
  );
}

export function ErrgroupCancel() {
  const x0 = 150;
  return (
    <Sketch
      h={330}
      alt="A timeline of three fetches in an errgroup. /broken fails at once with status 500. The group cancels the shared context right there, so /home and /about, which would have taken 30 milliseconds, stop early with a context error. g.Wait returns the first error."
      caption="The first error cancels the shared context. Everyone else is stopped mid-wait, and Wait hands you that first error."
    >
      {["/home", "/broken", "/about"].map((p, i) => {
        const y = 50 + i * 70;
        return (
          <g key={p}>
            <Mono x={40} y={y + 25} size={14}>{p}</Mono>
            {p === "/broken" ? (
              <>
                <Box x={x0} y={y} w={40} h={38} tone="bad" />
                <Mark x={x0 + 20} y={y + 19} ok={false} s={10} />
                <Hand x={x0 + 54} y={y + 27} size={21} tone="bad">status 500</Hand>
              </>
            ) : (
              <>
                <Box x={x0} y={y} w={40} h={38} tone="soft" />
                <Box x={x0 + 40} y={y} w={460} h={38} dashed tone="ghost" />
                <Hand x={x0 + 270} y={y + 26} size={20} anchor="middle" tone="muted">would have taken 30ms</Hand>
              </>
            )}
          </g>
        );
      })}
      <Line points={[[x0 + 40, 32], [x0 + 40, 262]]} tone="bad" width={2} />
      <Hand x={x0 + 48} y={26} size={21} tone="bad">ctx cancelled</Hand>
      <Arrow from={[x0, 284]} to={[700, 284]} tone="muted" label="time" at={[712, 290]} anchor="start" labelSize={20} />
      <Mono x={40} y={318} size={14}>g.Wait() → fetch /broken: status 500</Mono>
    </Sketch>
  );
}

export function SemaphoreTickets() {
  return (
    <Sketch
      h={330}
      alt="Ten goroutines want to work. A buffered channel with room for three tickets sits at the door. Three goroutines hold tickets and are working inside the room. The other seven are blocked on their send until someone finishes and receives a ticket back."
      caption="A buffered channel as a ticket booth. Three tickets, ten goroutines: seven of them wait at the door."
    >
      <Hand x={40} y={50} size={22}>waiting: send blocks</Hand>
      {Array.from({ length: 7 }).map((_, i) => (
        <Circle key={i} cx={64 + (i % 4) * 50} cy={i < 4 ? 110 : 170} r={20} label={`g${i + 4}`} size={12} tone="ghost" />
      ))}
      <Arrow from={[260, 150]} to={[318, 150]} dashed tone="muted" />
      <Mono x={367} y={62} size={13} anchor="middle" tone="muted">sem (cap 3)</Mono>
      <Cells x={322} y={76} items={["ticket", "ticket", "ticket"]} cw={90} ch={48} vertical hl={[0, 1, 2]} size={13} />
      <Arrow from={[416, 150]} to={[474, 150]} />
      <Box x={480} y={60} w={290} h={180} dashed />
      <Hand x={625} y={96} size={22} anchor="middle">inside: doing work</Hand>
      {[1, 2, 3].map((n, i) => (
        <Circle key={n} cx={540 + i * 85} cy={160} r={28} label={`g${n}`} tone="accent" size={14} />
      ))}
      <Arrow from={[625, 244]} to={[372, 234]} bend={-34} tone="muted" dashed />
      <Hand x={500} y={312} size={21} anchor="middle" tone="muted">{"finished: <-sem gives the ticket back"}</Hand>
    </Sketch>
  );
}

export function TickerVsBucket() {
  const even = [220, 330, 440, 550, 660];
  const burst = [220, 258, 296, 400, 500, 600, 700];
  return (
    <Sketch
      h={330}
      alt="Two timelines. The ticker lets one request through every 20 milliseconds, perfectly evenly. The token bucket lets a burst through at once while it has saved tokens, then settles into a steady rate as tokens refill."
      caption="A ticker is a metronome. A token bucket saves up unused turns, so a quiet moment buys you a short burst later."
    >
      <Mono x={30} y={78} size={14}>Ticker(20ms)</Mono>
      <Hand x={30} y={104} size={20} tone="muted">even, never faster</Hand>
      <Line points={[[200, 100], [770, 100]]} tone="ghost" />
      {even.map((x, i) => (
        <Box key={x} x={x - 18} y={62} w={36} h={34} label={"abcde"[i]} size={13} tone="soft" />
      ))}
      <Mono x={30} y={208} size={14}>rate.Limiter</Mono>
      <Hand x={30} y={234} size={20} tone="muted">bursts, then steady</Hand>
      <Line points={[[200, 230], [770, 230]]} tone="ghost" />
      {burst.map((x, i) => (
        <Box key={x} x={x - 18} y={192} w={36} h={34} tone={i < 3 ? "accent" : "soft"} />
      ))}
      <Brace x1={202} x2={314} y={180} up label="saved tokens" size={20} tone="accent" />
      <Arrow from={[200, 290]} to={[760, 290]} tone="muted" label="time" at={[770, 296]} anchor="start" labelSize={20} />
    </Sketch>
  );
}

export function DeadlineBudget() {
  const dl = 700;
  return (
    <Sketch
      h={320}
      alt="An HTTP handler sets a five second deadline and passes the context down. A database query and an API call both finish inside it. A slow service call runs past the deadline line and is cut off there, because it shares the same context."
      caption="Set the budget once at the edge, pass the context down. Every call underneath shares the same finish line."
    >
      <Box x={200} y={40} w={500} h={46} label="handler: WithTimeout(5s)" tone="accent" size={14} />
      <Mono x={30} y={150} size={14}>db query</Mono>
      <Box x={220} y={126} w={120} h={38} tone="soft" />
      <Mark x={356} y={145} s={11} />
      <Mono x={30} y={210} size={14}>api call</Mono>
      <Box x={350} y={186} w={240} h={38} tone="soft" />
      <Mark x={606} y={205} s={11} />
      <Mono x={30} y={270} size={14}>slow service</Mono>
      <Box x={600} y={246} w={100} h={38} tone="soft" />
      <Box x={700} y={246} w={80} h={38} dashed tone="ghost" />
      <Mark x={700} y={265} ok={false} s={11} />
      <Line points={[[dl, 24], [dl, 300]]} tone="bad" width={2} />
      <Hand x={dl - 8} y={22} size={21} anchor="end" tone="bad">deadline</Hand>
      <Line points={[[190, 86], [190, 265]]} tone="ghost" dashed />
      {[[145, 216], [205, 346], [265, 596]].map(([y, x]) => (
        <Arrow key={y} from={[190, y]} to={[x, y]} tone="ghost" dashed />
      ))}
    </Sketch>
  );
}
