import { chapterMetas, PARTS } from "@/lib/content";
import { Contents, ContinueLink, type ContentsPart } from "@/components/HomeRoute";

export default function Home() {
  const chapters = chapterMetas();
  const parts: ContentsPart[] = PARTS.map((p) => ({
    id: p.id,
    name: p.name,
    color: chapters.find((c) => c.number === p.chapters[0])?.accent ?? "#9AD1D4",
    chapters: [...p.chapters],
  }));

  return (
    <section className="frame pt-[calc(var(--header-h)+48px)] pb-24" aria-labelledby="contents-title">
      <h1 id="contents-title" className="sr-only">
        Contents
      </h1>
      <div className="mx-auto max-w-[920px]">
        <div className="mb-12">
          <ContinueLink chapters={chapters} />
        </div>
        <Contents chapters={chapters} parts={parts} />
      </div>
    </section>
  );
}
