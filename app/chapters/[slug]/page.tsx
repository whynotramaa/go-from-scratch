import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allChapters, artPath, getChapter, loadExercises, GO_VERSION } from "@/lib/content";
import { pad } from "@/lib/format";
import { renderChapter } from "@/lib/mdx";
import { ArtSlot } from "@/components/ArtSlot";
import { Parallax } from "@/components/Parallax";
import { SettleHeading } from "@/components/Motion";
import { Outcomes } from "@/components/Prose";
import { Playground } from "@/components/playground/Playground";
import { ReadMarker } from "@/components/ReadMarker";
import { Icon } from "@/components/Icon";
import { CodeBlock } from "@/components/CodeBlock";

export function generateStaticParams() {
  return allChapters().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getChapter(slug);
  if (!c) return {};
  return { title: `${pad(c.number)} ${c.title}`, description: c.hook };
}

export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = getChapter(slug);
  if (!chapter) notFound();

  const chapters = allChapters();
  const next = chapters.find((c) => c.number === chapter.number + 1);
  const prev = chapters.find((c) => c.number === chapter.number - 1);
  const body = await renderChapter(chapter.body);
  const exercises = loadExercises(slug);
  const hasArt = !!artPath(chapter.number, "wide");

  // Code in exercises is highlighted on the server, like everywhere else.
  const rendered = Object.fromEntries(
    await Promise.all(
      exercises.map(async (ex) => {
        const code = ex.kind === "predict" ? ex.code : ex.kind === "recall" ? null : ex.starter;
        const node = code ? await CodeBlock({ code, lang: "go", title: ex.kind === "predict" ? "main.go" : undefined }) : null;
        const solution =
          ex.kind === "fix" || ex.kind === "build" ? await CodeBlock({ code: ex.solution, lang: "go", title: "solution.go" }) : null;
        return [ex.id, { code: node, solution }] as const;
      }),
    ),
  );

  return (
    <div style={{ ["--accent" as string]: chapter.accent }}>
      {/* Opener */}
      {hasArt ? (
      <header className="relative">
          <Parallax className="relative h-[78svh] min-h-[520px] w-full overflow-hidden md:h-auto md:min-h-0 md:aspect-[21/9] md:max-h-[86vh]">
            <ArtSlot
              number={chapter.number}
              crop="wide"
              accent={chapter.accent}
              alt={`Chapter ${chapter.number} key art: ${chapter.title}`}
              sizes="100vw"
              priority
              className="absolute inset-0 h-full w-full"
            />
          </Parallax>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
            style={{ background: "linear-gradient(to top, #0e0e0e 0%, rgb(14 14 14 / 0.7) 40%, transparent 100%)" }}
          />
        </header>
      ) : null}

      <section
        className={`frame relative ${hasArt ? "-mt-[22svh] md:-mt-[18vw] lg:-mt-[14vw]" : "pt-[calc(var(--header-h)+12vh)]"}`}
      >
        <div className="mx-auto max-w-[var(--measure)]">
          <p className="label">
            <span style={{ color: "var(--accent-text)" }}>[ Chapter {pad(chapter.number)} ]</span>
            <span className="ml-4">[ Part {chapter.part.id} · {chapter.part.name} ]</span>
          </p>
          <SettleHeading as="h1" className="display mt-6 text-[clamp(40px,5.4vw,72px)] text-ink">
            {chapter.title}
          </SettleHeading>
          <p className="mt-8 text-[clamp(20px,2.2vw,24px)] leading-[1.5] text-ink-2">{chapter.hook}</p>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            <li className="label label-bracket">{chapter.readTime} min read</li>
            <li className="label label-bracket">{exercises.length} exercises</li>
            <li className="label label-bracket">{GO_VERSION.replace("go", "Go ")}</li>
          </ul>
          <div className="mt-16 border-t border-line pt-8">
            <p className="label mb-5 text-[10.5px]">By the end you will be able to</p>
            <Outcomes items={chapter.outcomes} />
          </div>
        </div>
      </section>

      {/* Body */}
      <article className="ruled frame mt-[var(--section-gap)]">
        <div className="prose">{body}</div>
      </article>

      <ReadMarker slug={chapter.slug} />

      {/* Playground */}
      {exercises.length ? (
        <Playground
          chapter={{ slug: chapter.slug, number: chapter.number, title: chapter.short, accent: chapter.accent }}
          exercises={exercises}
          rendered={rendered}
          goVersion={GO_VERSION}
          chapterTitles={Object.fromEntries(chapters.map((c) => [c.number, c.short]))}
        />
      ) : null}

      {/* Next / previous */}
      <nav aria-label="Chapter navigation" className="frame mt-[var(--section-gap)] grid gap-px overflow-hidden border-y border-line md:grid-cols-2">
        {prev ? (
          <Link href={`/chapters/${prev.slug}`} className="group py-10 md:pr-10">
            <span className="label flex items-center gap-2">
              <Icon name="arrowLeft" size={13} /> Previous
            </span>
            <span className="display mt-3 block text-[26px] text-ink-2 transition-colors group-hover:text-ink">
              <span className="font-mono text-[15px]" style={{ color: `color-mix(in oklab, ${prev.accent} var(--atm), #000)` }}>
                {pad(prev.number)}
              </span>{" "}
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/chapters/${next.slug}`} className="group border-t border-line py-10 text-right md:border-t-0 md:border-l md:pl-10">
            <span className="label flex items-center justify-end gap-2">
              Next <Icon name="arrowRight" size={13} />
            </span>
            <span className="display mt-3 block text-[26px] text-ink transition-colors group-hover:text-[var(--next-accent)]" style={{ ["--next-accent" as string]: next.accent }}>
              <span className="font-mono text-[15px]" style={{ color: `color-mix(in oklab, ${next.accent} var(--atm), #000)` }}>
                {pad(next.number)}
              </span>{" "}
              {next.title}
            </span>
          </Link>
        ) : null}
      </nav>
      <div className="h-24" />
    </div>
  );
}
