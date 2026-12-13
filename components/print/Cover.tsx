import { pad } from "@/lib/format";
import { Arrow, Hand } from "../drawings/kit";

type Part = { id: string; name: string; color: string; chapters: number[] };

/** One page, all type: the title, then the seven parts, each in its own colour. */
export function Cover({ parts, chapters }: { parts: Part[]; chapters: { number: number; short: string }[] }) {
  return (
    <section className="pcover">
      <p className="pcover-kicker">
        <span>an illustrated field guide</span>
        <span>{chapters.length} chapters</span>
        <span>vii parts</span>
      </p>
      <h1 className="pcover-title">
        <span>Go,</span>
        <span>Ground</span>
        <span>Up</span>
      </h1>
      <svg className="pcover-note" viewBox="0 0 300 140" aria-hidden>
        <Hand x={20} y={92} size={27} rotate={-5}>
          {"for people who already\nthink in JS and Python"}
        </Hand>
        <Arrow from={[40, 60]} to={[10, 10]} bend={14} tone="ink" />
      </svg>
      <p className="pcover-sub">From your first program to the runtime underneath it</p>
      <ol className="pcover-parts">
        {parts.map((p) => (
          <li key={p.id} style={{ ["--accent" as string]: p.color }}>
            <span className="pcover-part">{p.id.toLowerCase()}</span>
            <span className="pcover-name">{p.name}</span>
            <span className="pcover-chs">
              {p.chapters.map((n) => (
                <span key={n}>
                  {pad(n)} {chapters.find((c) => c.number === n)?.short.toLowerCase()}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
