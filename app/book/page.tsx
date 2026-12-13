import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { allChapters, glossary, loadExercises, PARTS, GO_VERSION, type Exercise } from "@/lib/content";
import { renderChapterPrint } from "@/lib/mdx";
import { pad } from "@/lib/format";
import { pecita } from "@/lib/fonts";
import { PrintMode } from "@/components/print/PrintMode";
import { PCode, Paras, Inline } from "@/components/print/PrintProse";
import { Cover } from "@/components/print/Cover";
import "./book.css";

export const metadata: Metadata = { title: "The book" };

const KIND: Record<Exercise["kind"], { label: string }> = {
  predict: { label: "predict" },
  fix: { label: "fix" },
  build: { label: "build" },
  recall: { label: "recall" },
};

const LETTERS = "abcdefgh";

/** Running heads: each chapter is its own named page, so its title rides along at the top. */
function pageCss(chapters: { number: number; short: string }[]) {
  const mono = GeistMono.style.fontFamily;
  const head = `font-family: ${mono}; font-size: 7.5pt; color: #6b675f; letter-spacing: 0.02em;`;
  const folio = `font-family: ${mono}; font-size: 8pt; color: #3a3833;`;
  const pages = chapters
    .map(
      (c) => `
@page ch${pad(c.number)}:left { @top-left { content: "${pad(c.number)}  ·  ${c.short.toLowerCase()}"; ${head} } }
@page ch${pad(c.number)}:right { @top-right { content: "${c.short.toLowerCase()}  ·  ${pad(c.number)}"; ${head} } }
.chapter-${pad(c.number)} { page: ch${pad(c.number)}; }`,
    )
    .join("\n");
  return `
@page { size: A4; margin: 13mm 13mm 13mm 17mm; }
@page :left { margin-left: 13mm; margin-right: 17mm; @bottom-left { content: counter(page); ${folio} } }
@page :right { @bottom-right { content: counter(page); ${folio} } }
@page cover { size: A4; margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } }
@page plain { @bottom-left { content: none; } @bottom-right { content: none; } }
@page back:left { @top-left { content: "go, ground up"; ${head} } }
@page back:right { @top-right { content: "go, ground up"; ${head} } }
${pages}`;
}

function marker(id: string) {
  return (
    <span className="pmark" aria-hidden>
      {`@@${id}@@`}
    </span>
  );
}

function Folio({ id }: { id: string }) {
  return (
    <span className="pfolio" data-folio={id}>
      00
    </span>
  );
}

export default async function BookPage() {
  const chapters = allChapters();
  const terms = glossary().sort((a, b) => a.term.localeCompare(b.term));
  const partColor = (chs: readonly number[]) => chapters.find((c) => c.number === chs[0])?.accent ?? "#9AD1D4";

  const bodies = await Promise.all(
    chapters.map(async (c) => {
      const exercises = loadExercises(c.slug);
      return { chapter: c, body: await renderChapterPrint(c.body, c.number, c.sections.map((s) => s.id)), exercises };
    }),
  );

  const parts = PARTS.map((p) => ({ ...p, color: partColor(p.chapters) }));
  const totalExercises = bodies.reduce((n, b) => n + b.exercises.length, 0);

  return (
    <div className={`book ${pecita.variable}`} data-theme="light">
      <style dangerouslySetInnerHTML={{ __html: pageCss(chapters) }} />
      <PrintMode>
        <Cover parts={parts.map((p) => ({ id: p.id, name: p.name, color: p.color, chapters: [...p.chapters] }))} chapters={chapters.map((c) => ({ number: c.number, short: c.short }))} />

        {/* About */}
        <section className="pfront pabout">
          {marker("about")}
          <h1 className="pfront-h">About this book</h1>
          <p className="ptitle-hand">for people who already think in JavaScript and Python</p>
          <p>
            This is the printed edition of <em>Go, Ground Up</em>. It has the same chapters, the same examples and the same drawings as the
            website, set for paper. Where the website lets you click through a diagram one step at a time, the book lays every step out
            as a row of frames, so you can see the whole story at once and flip back to any moment of it.
          </p>
          <p>
            It is written for people who already program. If you think in JavaScript or Python, most of Go will feel familiar within a
            day, and a handful of things will feel strange for a while: values that copy when you expected them to share, errors that come
            back as ordinary values, and concurrency that is built into the language instead of bolted on. The book spends its time on
            those strange parts.
          </p>
          <p>
            The order matters. Part I gets a program onto your machine. Parts II and III build the model of data, memory and
            abstraction that everything else leans on. Part IV is concurrency. Part V is the craft of real projects: the standard
            library, tests, modules and services. Part VI goes underneath, into the runtime and performance, and Part VII collects the
            judgement calls that make Go code read like Go.
          </p>
          <p>
            Every code sample compiles, and every output printed under a sample is the real output from {GO_VERSION.replace("go", "Go ")}.
            A script checks this before each edition.
          </p>

          <h2 className="pfront-h2">How to read the pages</h2>
          <dl className="pconv">
            <div>
              <dt>
                <span className="pside-label">js + python brain</span>
              </dt>
              <dd>
                A sidebar that maps the idea back to what you already know. Skip it if you come from neither language; nothing later
                depends on it.
              </dd>
            </div>
            <div>
              <dt>
                <span className="pconv-take">the takeaway</span>
              </dt>
              <dd>Each section ends with one sentence set in the chapter's colour. If you remember only that line, you remember the section.</dd>
            </div>
            <div>
              <dt>
                <span className="pcode-ann">1</span>
              </dt>
              <dd>A numbered circle in a code listing points to a note printed right under the listing.</dd>
            </div>
            <div>
              <dt>
                <span className="pstep-n">01</span>
              </dt>
              <dd>
                Numbered frames are the steps of one diagram, read top to bottom. The line of code above each frame is what just ran.
              </dd>
            </div>
            <div>
              <dt>
                <span className="pconv-hand">handwriting</span>
              </dt>
              <dd>Handwritten notes on a drawing are the bits you would scribble in the margin yourself.</dd>
            </div>
            <div>
              <dt>
                <span className="pterm">glossary terms</span>
              </dt>
              <dd>A term set like this is defined in the glossary at the back.</dd>
            </div>
          </dl>
          <p>
            Every chapter ends with exercises in four kinds. <strong>Predict</strong> asks what a program prints before you run it.{" "}
            <strong>Fix</strong> hands you broken code to repair. <strong>Build</strong> gives you a signature and a behaviour to write.{" "}
            <strong>Recall</strong> brings back an idea from an earlier chapter, because remembering is easier the second time. Worked
            solutions are at the back of the book, and the website has hints for every one.
          </p>
        </section>

        {/* Contents */}
        <nav className="pfront ptoc" aria-label="Contents">
          {marker("toc")}
          <h1 className="pfront-h">Contents</h1>
          <ol className="ptoc-front">
            <li>
              <span>About this book</span>
              <i />
              <Folio id="about" />
            </li>
          </ol>
          {parts.map((p) => (
            <section key={p.id} className="ptoc-part" style={{ ["--accent" as string]: p.color }}>
              <p className="ptoc-part-name">
                <span className="ptoc-swatch" />
                part {p.id.toLowerCase()} · {p.name.toLowerCase()}
              </p>
              <ol>
                {p.chapters.map((n) => {
                  const c = chapters.find((x) => x.number === n)!;
                  return (
                    <li key={n} className="ptoc-ch" style={{ ["--accent" as string]: c.accent }}>
                      <p className="ptoc-row">
                        <span className="ptoc-n">{pad(n)}</span>
                        <span className="ptoc-title">{c.title}</span>
                        <i />
                        <Folio id={`ch${pad(n)}`} />
                      </p>
                      <ol className="ptoc-sections">
                        {c.sections.map((s, k) => (
                          <li key={s.id}>
                            <span className="ptoc-sn">
                              {n}.{k + 1}
                            </span>
                            <span>{s.title}</span>
                            <i />
                            <Folio id={`s${pad(n)}x${pad(k + 1)}`} />
                          </li>
                        ))}
                        <li>
                          <span className="ptoc-sn">{n}.e</span>
                          <span>Exercises</span>
                          <i />
                          <Folio id={`ex${pad(n)}`} />
                        </li>
                      </ol>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
          <ol className="ptoc-front ptoc-back">
            <li>
              <span>Solutions</span>
              <i />
              <Folio id="solutions" />
            </li>
            <li>
              <span>Glossary</span>
              <i />
              <Folio id="glossary" />
            </li>
          </ol>
        </nav>

        {parts.map((p) => (
          <div key={p.id}>
            {/* Part opener */}
            <section className="ppart" style={{ ["--accent" as string]: p.color }}>
              <div className="ppart-band" />
              <p className="popen-kicker">
                <span>part {p.id.toLowerCase()}</span>
                <span>
                  {p.chapters.length} {p.chapters.length === 1 ? "chapter" : "chapters"}
                </span>
              </p>
              <p className="ppart-kicker">{PARTS.findIndex((x) => x.id === p.id) + 1}</p>
              <p className="ppart-name">{p.name}</p>
              <ol className="ppart-list">
                {p.chapters.map((n) => {
                  const c = chapters.find((x) => x.number === n)!;
                  return (
                    <li key={n} style={{ ["--accent" as string]: c.accent }}>
                      <span className="ppart-n">{pad(n)}</span>
                      <span>
                        <span className="ppart-title">{c.title}</span>
                        <span className="ppart-hook">{c.hook}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>

            {p.chapters.map((n) => {
              const { chapter: c, body, exercises } = bodies.find((b) => b.chapter.number === n)!;
              return (
                <article
                  key={c.slug}
                  className={`pchapter chapter-${pad(c.number)}`}
                  style={{ ["--accent" as string]: c.accent, ["--chn" as string]: `"${c.number}"` }}
                >
                  {/* Opener: one page */}
                  <header className="popen">
                    {marker(`ch${pad(c.number)}`)}
                    <p className="popen-kicker">
                      <span>chapter {pad(c.number)}</span>
                      <span>
                        part {c.part.id.toLowerCase()} · {c.part.name.toLowerCase()}
                      </span>
                    </p>
                    <span className="popen-num">{pad(c.number)}</span>
                    <h1 className="popen-title">{c.title}</h1>
                    <div className="popen-row">
                      <p className="popen-side">
                        {c.readTime} min
                        <br />
                        {exercises.length} exercises
                      </p>
                      <p className="popen-hook">{c.hook}</p>
                    </div>
                    <div className="popen-row popen-lower">
                      <p className="popen-side">you will</p>
                      <ol className="popen-out">
                        {c.outcomes.map((o, k) => (
                          <li key={o}>
                            <span>{pad(k + 1)}</span>
                            {o}
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="popen-row">
                      <p className="popen-side">inside</p>
                      <ol className="popen-sections">
                        {c.sections.map((s, k) => (
                          <li key={s.id}>
                            <span>
                              {c.number}.{k + 1}
                            </span>
                            {s.title}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </header>

                  <div className="pbody">
                    <div className="pprose" data-sections={c.sections.map((s) => s.id).join(" ")}>
                      {body}
                    </div>

                    {exercises.length ? (
                      <section className="pex">
                        {marker(`ex${pad(c.number)}`)}
                        <h2 className="pex-h">Exercises</h2>
                        <p className="pex-intro">
                          Try each one before you turn to the back. For fix and build, write the code in a package called{" "}
                          <code>kata</code> and check it with a small test of your own; the website runs the official tests for you.
                        </p>
                        <div className="pex-list">
                          {exercises.map((ex, i) => (
                            <ExerciseItem key={ex.id} ex={ex} n={`${c.number}.${i + 1}`} />
                          ))}
                        </div>
                      </section>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ))}

        {/* Solutions */}
        <section className="pback psolutions">
          {marker("solutions")}
          <h1 className="pfront-h">Solutions</h1>
          <p className="pback-intro">
            Each answer comes with the reason behind it. If you got an exercise right for a different reason, read the reason anyway.
          </p>
          {bodies.map(({ chapter: c, exercises }) =>
            exercises.length ? (
              <section key={c.slug} className="psol-ch" style={{ ["--accent" as string]: c.accent }}>
                <h2 className="psol-chh">
                  <span>{pad(c.number)}</span> {c.title}
                </h2>
                <div className="pex-list">
                  {exercises.map((ex, i) => (
                    <SolutionItem key={ex.id} ex={ex} n={`${c.number}.${i + 1}`} />
                  ))}
                </div>
              </section>
            ) : null,
          )}
        </section>

        {/* Glossary */}
        <section className="pback pglossary">
          {marker("glossary")}
          <h1 className="pfront-h">Glossary</h1>
          <dl className="pgloss">
            {terms.map((t) => {
              const c = chapters.find((x) => x.number === t.chapter);
              return (
                <div key={t.id} style={{ ["--accent" as string]: c?.accent }}>
                  <dt>
                    {t.term}
                    <span className="pgloss-ch">ch {pad(t.chapter)}</span>
                  </dt>
                  <dd>
                    <Inline text={t.definition} />
                  </dd>
                </div>
              );
            })}
          </dl>
        <div className="pcolophon">
            <p className="pcolophon-hand">go build something</p>
            <p>
              Set in Matter for the text and Geist Mono for the code. The drawings are hand-drawn with rough.js and annotated in
              Pecita. Every listing was compiled and run with {GO_VERSION.replace("go", "Go ")}.
            </p>
          </div>
        </section>


      </PrintMode>
    </div>
  );
}

async function ExerciseItem({ ex, n }: { ex: Exercise; n: string }) {
  const k = KIND[ex.kind];
  return (
    <div className="pex-item">
      <p className="pex-head">
        <span className="pex-n">{n}</span>
        <span className="pex-kind">{k.label}</span>
        <span className="pex-title">{ex.title}</span>
      </p>
      <Paras text={ex.prompt} className="pex-prompt" />
      {ex.kind === "predict" ? <PCode code={ex.code} lang="go" title="main.go" /> : null}
      {ex.kind === "fix" || ex.kind === "build" ? (
        <>
          <PCode code={ex.starter} lang="go" title={ex.kind === "fix" ? "broken.go" : "kata.go"} numbers={false} />
        </>
      ) : null}
      {(ex.kind === "predict" && ex.choices?.length) || ex.kind === "recall" ? (
        <ol className="pex-choices">
          {(ex.choices ?? []).map((c, i) => (
            <li key={i}>
              <span className="pex-letter">{LETTERS[i]}</span>
              <span>
                <Inline text={c} />
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

async function SolutionItem({ ex, n }: { ex: Exercise; n: string }) {
  const k = KIND[ex.kind];
  return (
    <div className="psol">
      <p className="pex-head">
        <span className="pex-n">{n}</span>
        <span className="pex-kind">{k.label}</span>
        <span className="pex-title">{ex.title}</span>
      </p>
      {ex.kind === "predict" && ex.choices?.length ? (
        <p className="psol-answer psol-pick">
          <span className="psol-label">answer</span>
          <span className="pex-letter">{LETTERS[Math.max(0, ex.choices.indexOf(ex.answer))]}</span>
          <span>
            <Inline text={ex.answer} />
          </span>
        </p>
      ) : ex.kind === "predict" ? (
        <div className="psol-answer">
          <span className="psol-label">prints</span>
          <pre>{ex.answer}</pre>
        </div>
      ) : null}
      {ex.kind === "recall" ? (
        <p className="psol-answer psol-pick">
          <span className="psol-label">answer</span>
          <span className="pex-letter">{LETTERS[ex.answer]}</span>
          <span>
            <Inline text={ex.choices[ex.answer]} />
          </span>
        </p>
      ) : null}
      <Paras text={ex.explanation} className="psol-why" />
      {ex.kind === "predict" && ex.trap ? (
        <p className="psol-trap">
          <span className="psol-label">the trap</span> <Inline text={ex.trap} />
        </p>
      ) : null}
      {ex.kind === "fix" || ex.kind === "build" ? <PCode code={ex.solution} lang="go" title="solution.go" numbers={false} /> : null}
    </div>
  );
}
