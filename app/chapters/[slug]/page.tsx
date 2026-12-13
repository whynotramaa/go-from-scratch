import type { Metadata } from "next";
import { Chip } from "@/components/Chip";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allChapters, getChapter, loadExercises, GO_VERSION } from "@/lib/content";
import { artSrc, pad } from "@/lib/format";
import { renderChapter } from "@/lib/mdx";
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
  const plateTitle = /^## (.+)$/m.exec(chapter.body)?.[1] ?? chapter.title;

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
      <section
        className="frame relative pt-[calc(var(--header-h)+12vh)]"
      >
        {/* The chapter's print, pinned beside the title like a plate in an archive. */}
        <figure
          aria-hidden
          className="absolute right-[var(--gutter)] top-[calc(var(--header-h)+10vh)] hidden w-[190px] rotate-[2.2deg] rounded-[3px] bg-[#EFE6D2] p-[7px] pb-0 shadow-[0_18px_40px_-18px_rgba(0,0,0,.55)] xl:block 2xl:w-[230px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={artSrc(chapter.number)} alt="" className="block aspect-[2/3] w-full rounded-[2px] object-cover object-top" />
          <figcaption className="px-1 pb-2 pt-2 font-mono text-[9.5px] uppercase leading-[1.4] tracking-[0.12em] text-[#3a352c]">
            Plate {pad(chapter.number)} · {plateTitle}
          </figcaption>
        </figure>
        <div className="mx-auto max-w-[var(--measure)]">
          <p className="flex flex-wrap gap-2">
            <Chip icon="chapter">Chapter {pad(chapter.number)}</Chip>
            <Chip tone="neutral" icon="layers">Part {chapter.part.id} · {chapter.part.name}</Chip>
          </p>
          <SettleHeading as="h1" className="display mt-6 text-[clamp(40px,5.4vw,72px)] text-ink">
            {chapter.title}
          </SettleHeading>
          <p className="mt-8 text-[clamp(18px,2.2vw,24px)] leading-[1.5] text-ink-2">{chapter.hook}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            <li><Chip tone="neutral" icon="clock">{chapter.readTime} min read</Chip></li>
            <li><Chip tone="neutral" icon="list">{exercises.length} exercises</Chip></li>
            <li><Chip tone="neutral" icon="code">{GO_VERSION.replace("go", "Go ")}</Chip></li>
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
      <nav aria-label="Chapter navigation" className="frame mt-[var(--section-gap)] grid gap-3 md:grid-cols-2">
        {prev ? (
          <Link href={`/chapters/${prev.slug}`} className="group rounded-[16px] bg-fg/[0.04] p-7 transition-colors hover:bg-fg/[0.07] md:p-9">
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
          <span className="hidden md:block" />
        )}
        {next ? (
          <Link href={`/chapters/${next.slug}`} className="group rounded-[16px] bg-fg/[0.04] p-7 text-right transition-colors hover:bg-fg/[0.07] md:p-9">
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
