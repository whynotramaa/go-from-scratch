import { Sketch, Box, Arrow, Hand, Mono, Line, Circle, Mark } from "./kit";

export function RequestLifecycle() {
  return (
    <Sketch
      h={310}
      alt="Clients send requests to a Go server. The server gives each request its own goroutine. Inside, the request passes through middleware, the router picks a handler, and the handler writes the response that travels back to the client."
      caption="One request's trip. Every request gets its own goroutine, so a slow one never holds up the rest."
    >
      {[60, 130, 200].map((y, i) => (
        <g key={y}>
          <Circle cx={60} cy={y + 20} r={22} label={`c${i + 1}`} size={13} tone="soft" />
          <Arrow from={[86, y + 20]} to={[166, y + 20]} />
        </g>
      ))}
      <Hand x={60} y={290} size={20} anchor="middle" tone="muted">clients</Hand>
      <Box x={170} y={40} w={600} h={220} dashed />
      <Mono x={186} y={64} size={13} tone="muted">http.Server: one goroutine per request</Mono>
      {[90, 150, 210].map((y, i) => (
        <g key={y}>
          <Box x={200} y={y - 6} w={150} h={40} label="middleware" size={13} tone={i === 1 ? "accent" : "soft"} />
          <Arrow from={[354, y + 14]} to={[396, y + 14]} />
          <Box x={400} y={y - 6} w={110} h={40} label="mux" size={13} tone={i === 1 ? "accent" : "soft"} />
          <Arrow from={[514, y + 14]} to={[556, y + 14]} />
          <Box x={560} y={y - 6} w={130} h={40} label="handler" size={13} tone={i === 1 ? "accent" : "soft"} />
        </g>
      ))}
      <Arrow from={[694, 164]} to={[740, 164]} tone="muted" head={false} />
      <Arrow from={[740, 164]} to={[740, 290]} tone="muted" head={false} />
      <Arrow from={[740, 290]} to={[110, 290]} tone="muted" dashed />
      <Hand x={430} y={282} size={20} anchor="middle" tone="muted">response rides back</Hand>
    </Sketch>
  );
}

export function MuxRoutes() {
  const rows: [string, string, string, string, string][] = [
    ["GET /users/42", "GET /users/{id}", "200", "ok", "user 42"],
    ["DELETE /users/42", "(path exists)", "405", "bad", "wrong method"],
    ["GET /files/docs/a.txt", "GET /files/{path...}", "200", "ok", "file docs/a.txt"],
    ["GET /", "GET /{$}", "200", "ok", "home"],
    ["GET /nope", "(nothing)", "404", "bad", "not found"],
  ];
  return (
    <Sketch
      h={340}
      alt="Five requests on the left matched against ServeMux patterns. GET /users/42 matches GET /users/{id} and gets 200. DELETE /users/42 finds the path but not the method and gets 405. GET /files/docs/a.txt matches the rest-of-path wildcard. GET / matches only /{$}. GET /nope matches nothing and gets 404."
      caption="The router reads method and path together. A right path with the wrong method is a 405, not a 404."
    >
      <Mono x={30} y={28} caps size={13} tone="muted">request</Mono>
      <Mono x={300} y={28} caps size={13} tone="muted">pattern</Mono>
      <Mono x={560} y={28} caps size={13} tone="muted">status</Mono>
      {rows.map(([req, pat, code, tone, note], k) => {
        const y = 42 + k * 58;
        return (
          <g key={req}>
            <Box x={30} y={y} w={220} h={42} label={req} size={13} align="start" tone="soft" />
            <Arrow from={[254, y + 21]} to={[296, y + 21]} tone="muted" />
            <Box x={300} y={y} w={210} h={42} label={pat} size={13} align="start" tone={pat.startsWith("(") ? "ghost" : "accent"} dashed={pat.startsWith("(")} />
            <Arrow from={[514, y + 21]} to={[556, y + 21]} tone="muted" />
            <Box x={560} y={y} w={60} h={42} label={code} size={14} tone={tone as "ok" | "bad"} />
            <Hand x={636} y={y + 28} size={20} tone="muted">{note}</Hand>
          </g>
        );
      })}
    </Sketch>
  );
}

export function MiddlewareOnion() {
  const layers: [string, number][] = [
    ["logging", 0],
    ["recoverer", 1],
    ["requireKey", 2],
    ["ServeMux", 3],
  ];
  return (
    <Sketch
      h={360}
      alt="Middleware drawn as nested layers. The outermost is logging, inside it recoverer, inside that requireKey, then the ServeMux, and the handler at the centre. The request arrow goes in through every layer; the response arrow comes back out through them in reverse. A bad key is turned away at requireKey and never reaches the centre."
      caption="logging(recoverer(requireKey(mux))). In through every layer, back out in reverse. A layer can also send the request home early."
    >
      {layers.map(([name, i]) => (
        <g key={name}>
          <Box x={140 + i * 50} y={30 + i * 36} w={520 - i * 100} h={300 - i * 72} tone={i === 0 ? "soft" : "ink"} />
          <Mono x={156 + i * 50} y={54 + i * 36} size={13} tone="muted">{name}</Mono>
        </g>
      ))}
      <Box x={340} y={174} w={120} h={46} label="handler" size={14} tone="accent" />
      <Arrow from={[30, 180]} to={[336, 190]} label="request" at={[70, 168]} labelSize={20} anchor="start" />
      <Arrow from={[464, 206]} to={[770, 214]} tone="ok" label="response" at={[700, 244]} labelSize={20} />
      <Arrow from={[236, 250]} to={[40, 250]} tone="bad" dashed />
      <Hand x={30} y={236} size={20} tone="bad">bad key: 401</Hand>
      <Hand x={30} y={280} size={20} tone="bad">turned away</Hand>
    </Sketch>
  );
}

export function WriteOrder() {
  return (
    <Sketch
      h={280}
      alt="Three steps in order: set headers with w.Header().Set, then call WriteHeader with the status, then write the body. Once the body starts, the headers and status have already gone out on the wire, so changing them afterwards does nothing."
      caption="Headers, status, body, in that order. Once the first byte of the body leaves, the first two are already sent."
    >
      <Box x={30} y={70} w={210} h={64} label='Header().Set(...)' sub="1. headers" size={13} tone="soft" />
      <Arrow from={[244, 102]} to={[286, 102]} />
      <Box x={290} y={70} w={200} h={64} label="WriteHeader(201)" sub="2. status" size={13} tone="soft" />
      <Arrow from={[494, 102]} to={[536, 102]} />
      <Box x={540} y={70} w={220} h={64} label="Encode(body)" sub="3. body" size={13} tone="accent" />
      <Line points={[[515, 40], [515, 200]]} tone="bad" dashed />
      <Hand x={505} y={34} size={20} anchor="end" tone="bad">sent on the wire</Hand>
      <Box x={290} y={190} w={200} h={46} label="Header().Set late" size={13} tone="ghost" dashed />
      <Mark x={510} y={213} ok={false} s={10} />
      <Hand x={530} y={220} size={20} tone="muted">too late: ignored</Hand>
    </Sketch>
  );
}

export function DbPool() {
  return (
    <Sketch
      h={330}
      alt="Many request goroutines share one sql.DB, which is a pool of connections to the database. A query borrows a connection and gives it back when done. SetMaxOpenConns of 20 caps how many connections exist; when they are all busy, the next query waits."
      caption="*sql.DB is a pool, opened once. Queries borrow a connection and return it; the cap keeps the database from drowning."
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Circle cx={60} cy={50 + i * 56} r={20} label={`r${i + 1}`} size={12} tone="soft" />
          <Arrow from={[84, 50 + i * 56]} to={[226, 165]} tone={i === 4 ? "muted" : "ink"} dashed={i === 4} />
        </g>
      ))}
      <Hand x={60} y={328} size={19} anchor="middle" tone="muted">requests</Hand>
      <Box x={230} y={60} w={300} h={210} tone="accent" />
      <Mono x={246} y={86} size={13}>*sql.DB</Mono>
      <Mono x={246} y={106} size={12} tone="muted">SetMaxOpenConns(20)</Mono>
      {Array.from({ length: 20 }).map((_, i) => (
        <Box key={i} x={252 + (i % 5) * 54} y={124 + Math.floor(i / 5) * 34} w={40} h={24} tone={i < 4 ? "ok" : "ink"} />
      ))}
      <Arrow from={[534, 165]} to={[606, 165]} both />
      <Box x={610} y={110} w={150} h={110} label="Postgres" size={14} tone="soft" />
      <Hand x={380} y={300} size={20} anchor="middle" tone="muted">{"green: borrowed right now. All 20 busy? The next query waits."}</Hand>
    </Sketch>
  );
}

export function Placeholders() {
  return (
    <Sketch
      h={320}
      alt="Two ways to put user input in SQL. Gluing strings: the input ' OR 1=1 -- becomes part of the SQL text and changes the query. Placeholders: the query text stays fixed with $1, and the input travels separately as a value, so it can only ever be compared as data."
      caption="With placeholders, the SQL and the data travel separately. Input can't rewrite a query it was never part of."
    >
      <Mono x={30} y={40} caps size={13} tone="bad">gluing strings</Mono>
      <Box x={30} y={56} w={740} h={50} tone="soft" />
      <Mono x={46} y={86} size={13}>
        {"SELECT ... WHERE email = '"}
        <tspan fill="color-mix(in oklab, #F2766B var(--chip-ink), var(--chip-mix))">{"' OR 1=1 --"}</tspan>
        {"'"}
      </Mono>
      <Hand x={420} y={140} size={21} tone="bad">the input became SQL: every row comes back</Hand>
      <Mark x={400} y={132} ok={false} s={10} />
      <Mono x={30} y={196} caps size={13} tone="ok">placeholder</Mono>
      <Box x={30} y={212} w={400} h={50} tone="soft" />
      <Mono x={46} y={242} size={13}>{"SELECT ... WHERE email = $1"}</Mono>
      <Box x={520} y={212} w={250} h={50} tone="accent" />
      <Mono x={536} y={242} size={13}>{"$1 = \"' OR 1=1 --\""}</Mono>
      <Arrow from={[434, 237]} to={[516, 237]} dashed tone="muted" />
      <Hand x={430} y={300} size={21} anchor="middle" tone="ok">just a strange email address. No match.</Hand>
    </Sketch>
  );
}

export function ShutdownTimeline() {
  return (
    <Sketch
      h={330}
      alt="A timeline of graceful shutdown. Requests run as normal. SIGTERM arrives. Shutdown closes the listener, so a new request is refused. A request already in flight keeps running to the end. When it finishes, Shutdown returns and the process exits, all within the 20 second deadline."
      caption="SIGTERM closes the door, not the room. In-flight requests finish, new ones are refused, and the 20s deadline caps the wait."
    >
      <Arrow from={[40, 280]} to={[770, 280]} tone="muted" label="time" at={[760, 306]} labelSize={20} />
      <Line points={[[300, 30], [300, 280]]} tone="bad" width={2} />
      <Hand x={300} y={24} size={21} anchor="middle" tone="bad">SIGTERM</Hand>
      <Box x={60} y={60} w={180} h={40} label="request 1" size={13} tone="soft" />
      <Mark x={256} y={80} s={10} />
      <Box x={200} y={130} w={300} h={40} label="request 2, in flight" size={13} tone="accent" />
      <Mark x={516} y={150} s={10} />
      <Box x={380} y={200} w={160} h={40} label="request 3" size={13} tone="ghost" dashed />
      <Mark x={366} y={220} ok={false} s={10} />
      <Hand x={560} y={228} size={20} tone="muted">refused: listener closed</Hand>
      <Line points={[[540, 110], [540, 280]]} tone="ok" dashed />
      <Hand x={550} y={104} size={20} tone="ok">Shutdown returns</Hand>
      <Line points={[[300, 262], [740, 262]]} tone="ghost" dashed />
      <Mono x={740} y={256} size={12} anchor="end" tone="muted">at most 20s</Mono>
    </Sketch>
  );
}
