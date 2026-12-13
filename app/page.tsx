import Link from "next/link";
import { chapterMetas, GO_VERSION, PARTS } from "@/lib/content";
import { ChapterRoute, ContinueLink, type RoutePart } from "@/components/HomeRoute";
import { GroundUpHero, TileDraw, TileRun, TileStep, TileTest } from "@/components/drawings/home";
import { Icon } from "@/components/Icon";

const PART_NOTES: Record<string, string> = {
  I: "start here",
  II: "where values actually live",
  III: "Go's answer to classes",
  IV: "the reason you came",
  V: "shipping real things",
  VI: "the basement",
  VII: "sounding like a native",
};

const TILES = [
  { art: <TileRun />, title: "Every snippet runs", body: "Edit the code and press run. Every output printed in the book is the real one, checked against a real Go toolchain." },
  { art: <TileStep />, title: "Step through the machine", body: "Pipelines, the scheduler, the garbage collector: play them one step at a time instead of imagining them." },
  { art: <TileDraw />, title: "Drawn, not described", body: "Slice headers, interface boxes and goroutine timelines are sketched out where the prose would get abstract." },
  { art: <TileTest />, title: "Prove it with exercises", body: "Each chapter ends with exercises graded by real Go tests, right in the page. Progress stays in your browser." },
];

const FROM: { lang: string; rows: [string, string, string][] }[] = [
  {
    lang: "JavaScript",
    rows: [
      ["npm install x", "go get x", "14-modules-and-layout"],
      ["async / await", "goroutines, channels", "10-concurrency"],
      ["Promise.all", "errgroup", "11-concurrency-patterns"],
      ["try / catch", "if err != nil", "08-errors"],
      ["class extends", "embedding, interfaces", "07-interfaces"],
    ],
  },
  {
    lang: "Python",
    rows: [
      ["with open(...)", "defer f.Close()", "03-control-flow"],
      ["dict", "map[K]V", "04-composite-types"],
      ["raise / except", "return err", "08-errors"],
      ["pytest", "go test", "13-testing"],
      ["pip + venv", "go.mod", "14-modules-and-layout"],
    ],
  },
];

export default function Home() {
  const chapters = chapterMetas();
  const hours = Math.round(chapters.reduce((s, c) => s + c.readTime, 0) / 60);
  const exercises = chapters.reduce((s, c) => s + c.exerciseCount, 0);
  const parts: RoutePart[] = PARTS.map((p) => ({
    id: p.id,
    name: p.name,
    note: PART_NOTES[p.id] ?? "",
    color: chapters.find((c) => c.number === p.chapters[0])?.accent ?? "#9AD1D4",
    chapters: [...p.chapters],
  }));

  return (
    <>
      <section className="frame grid items-center gap-x-16 gap-y-14 pt-[calc(var(--header-h)+8vh)] pb-20 lg:min-h-[100svh] lg:grid-cols-[1.05fr_1fr] lg:pb-12">
        <div>
          <p className="hand -rotate-2 text-[26px] leading-none" style={{ color: "var(--accent-text)" }}>
            an interactive book
          </p>
          <h1 className="display mt-5 text-[clamp(52px,7.4vw,108px)] leading-[0.94] tracking-[-0.035em]">
            Go,
            <br />
            Ground Up
          </h1>
          <p className="mt-8 max-w-[34ch] text-[clamp(19px,1.9vw,22px)] leading-[1.55] text-ink-2">
            From your first <code className="font-mono text-[0.86em] text-ink">go run</code> down to the scheduler
            underneath it. For people who already think in JavaScript or Python and want Go all the way down.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ContinueLink chapters={chapters} />
            <a href="#route" className="group inline-flex items-center gap-2 text-[15px] text-ink-2 transition-colors hover:text-ink">
              See the whole route
              <Icon name="arrowRight" size={15} className="rotate-90 transition-transform duration-200 group-hover:translate-y-0.5" />
            </a>
          </div>
          <dl className="mt-14 grid max-w-[520px] grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
            {[
              [String(chapters.length), "chapters"],
              [`~${hours}`, "hours"],
              [String(exercises), "exercises"],
              [GO_VERSION.replace("go", ""), "verified on"],
            ].map(([n, l]) => (
              <div key={l} className="flex flex-col-reverse gap-1">
                <dt className="label text-[10.5px]">{l}</dt>
                <dd className="font-mono text-[20px] text-ink">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mx-auto w-full max-w-[460px] lg:max-w-[520px]">
          <GroundUpHero />
        </div>
      </section>

      <section className="frame mt-[var(--section-gap)]" aria-labelledby="how-title">
        <div className="max-w-[640px]">
          <p className="label">How a chapter works</p>
          <h2 id="how-title" className="display mt-3 text-[clamp(32px,3.6vw,48px)] leading-[1.05]">
            Read a little, run it, break it, fix it.
          </h2>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {TILES.map((t) => (
            <li key={t.title} className="flex flex-col rounded-[22px] p-6" style={{ background: "color-mix(in srgb, var(--fg) 3.5%, transparent)" }}>
              <div className="mx-auto w-full max-w-[260px]">{t.art}</div>
              <h3 className="mt-6 text-[19px] font-medium text-ink">{t.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-ink-3">{t.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="route" className="frame mt-[var(--section-gap)] scroll-mt-[calc(var(--header-h)+16px)]" aria-labelledby="route-title">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[640px]">
            <p className="label">The route</p>
            <h2 id="route-title" className="display mt-3 text-[clamp(32px,3.6vw,48px)] leading-[1.05]">
              Seven parts, nineteen chapters, one direction: down.
            </h2>
          </div>
          <p className="max-w-[34ch] text-[15px] leading-[1.6] text-ink-3">
            Read top to bottom the first time. After that, dig straight into whichever layer you need.
          </p>
        </div>
        <ChapterRoute chapters={chapters} parts={parts} />
      </section>

      <section className="frame mt-[var(--section-gap)]" aria-labelledby="from-title">
        <div className="max-w-[640px]">
          <p className="label">Already know another language?</p>
          <h2 id="from-title" className="display mt-3 text-[clamp(32px,3.6vw,48px)] leading-[1.05]">
            You know more Go than you think.
          </h2>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {FROM.map((f) => (
            <div key={f.lang} className="rounded-[22px] p-6 sm:p-8" style={{ background: "color-mix(in srgb, var(--fg) 3.5%, transparent)" }}>
              <p className="hand text-[26px] leading-none" style={{ color: "var(--accent-text)" }}>
                coming from {f.lang}
              </p>
              <ul className="mt-6 flex flex-col">
                {f.rows.map(([from, to, slug]) => (
                  <li key={from} className="border-t border-line first:border-t-0">
                    <Link href={`/chapters/${slug}`} className="group flex flex-wrap items-center gap-x-3 gap-y-1 py-3.5">
                      <code className="font-mono text-[14px] text-ink-3">{from}</code>
                      <span aria-hidden className="hand text-[22px] leading-none text-ink-3">
                        ⟶
                      </span>
                      <code className="font-mono text-[14px] text-ink">{to}</code>
                      <span className="label ml-auto text-[10.5px] opacity-70 transition-opacity group-hover:opacity-100">ch {slug.slice(0, 2)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="frame mt-[var(--section-gap)] text-center">
        <p className="hand text-[28px]" style={{ color: "var(--accent-text)" }}>
          grab a shovel
        </p>
        <h2 className="display mx-auto mt-3 max-w-[16ch] text-[clamp(36px,4.6vw,64px)] leading-[1.02]">Start at the surface.</h2>
        <div className="mt-10 flex justify-center">
          <ContinueLink chapters={chapters} />
        </div>
      </section>

      <footer className="frame mt-[var(--section-gap)] flex flex-wrap items-baseline justify-between gap-4 border-t border-line py-10">
        <p className="label">Go, Ground Up</p>
        <p className="label">Examples verified on {GO_VERSION} · Icons by Rune Icons</p>
      </footer>
    </>
  );
}
