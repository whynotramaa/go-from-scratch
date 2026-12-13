import Link from "next/link";
import { artPath, chapterMetas, GO_VERSION, PARTS } from "@/lib/content";
import { pad } from "@/lib/format";
import { ArtSlot } from "@/components/ArtSlot";
import { ChapterIndex, ContinueLink } from "@/components/ChapterIndex";
import { SettleHeading } from "@/components/Motion";

export default function Home() {
  const chapters = chapterMetas();
  const totalMinutes = chapters.reduce((s, c) => s + c.readTime, 0);
  const totalExercises = chapters.reduce((s, c) => s + c.exerciseCount, 0);

  // Only chapters that actually have artwork get an image slot.
  const art = chapters.map((c, i) =>
    artPath(c.number, "tall") ? (
    <ArtSlot
      key={c.slug}
      number={c.number}
      crop="tall"
      accent={c.accent}
      alt={`Chapter ${c.number} illustration: ${c.title}`}
      sizes="(min-width: 1024px) 600px, 72vw"
      priority={i < 3}
      className="h-full w-full"
    />
    ) : null,
  );

  return (
    <>
      <section className="frame pt-[calc(var(--header-h)+14vh)] pb-24 md:pb-32">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li className="label label-bracket">An interactive book</li>
          <li className="label label-bracket">{chapters.length} chapters</li>
          <li className="label label-bracket">{GO_VERSION.replace("go", "Go ")}</li>
        </ul>
        <SettleHeading
          as="h1"
          className="display mt-8 text-[clamp(48px,8vw,112px)] leading-[0.95] tracking-[-0.03em]"
        >
          Go, Ground Up
        </SettleHeading>
        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12">
          <p className="text-[clamp(19px,2vw,23px)] leading-[1.55] text-ink-2 md:col-span-7 lg:col-span-6">
            From your first <code className="font-mono text-[0.86em] text-ink">go run</code> to
            the scheduler underneath it. Written for people who already think in JavaScript and
            Python, and want to understand Go all the way down.
          </p>
          <div className="flex items-end md:col-span-5 md:justify-end lg:col-span-6">
            <ContinueLink chapters={chapters} />
          </div>
        </div>
      </section>

      <section aria-labelledby="index-title" className="frame">
        <h2 id="index-title" className="sr-only">
          Chapters
        </h2>
        <ChapterIndex chapters={chapters} art={art} />
      </section>

      <section className="frame mt-[var(--section-gap)]" aria-labelledby="contents-title">
        <div className="grid gap-y-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 id="contents-title" className="display text-[clamp(32px,3.4vw,44px)]">
              Contents
            </h2>
            <p className="mt-5 max-w-[30ch] text-[15.5px] leading-[1.65] text-ink-2">
              About {totalMinutes >= 90 ? `${Math.round(totalMinutes / 60)} hours` : `${totalMinutes} minutes`} of reading and {totalExercises} exercises.
              Every snippet compiles, and every output shown is the real one.
            </p>
          </div>
          <div className="md:col-span-8">
            {PARTS.map((part) => (
              <div key={part.id} className="border-t border-line pt-6 pb-12 first:pt-0 first:border-t-0 md:first:border-t md:first:pt-6">
                <p className="label">
                  Part {part.id} · {part.name}
                </p>
                <ol className="mt-4">
                  {chapters
                    .filter((c) => (part.chapters as readonly number[]).includes(c.number))
                    .map((c) => (
                      <li key={c.slug}>
                        <Link
                          href={`/chapters/${c.slug}`}
                          className="group grid grid-cols-[48px_1fr_auto] items-baseline gap-4 py-3"
                        >
                          <span className="font-mono text-[13px]" style={{ color: `color-mix(in oklab, ${c.accent} var(--atm), #000)` }}>
                            {pad(c.number)}
                          </span>
                          <span className="text-[19px] text-ink transition-transform duration-300 group-hover:translate-x-1">
                            {c.title}
                          </span>
                          <span className="label text-[10.5px]">{c.readTime} min</span>
                        </Link>
                      </li>
                    ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="frame mt-[var(--section-gap)] flex flex-wrap items-baseline justify-between gap-4 border-t border-line py-10">
        <p className="label">Go, Ground Up</p>
        <p className="label">
          Examples verified on {GO_VERSION} · Icons by Rune Icons
        </p>
      </footer>
    </>
  );
}
