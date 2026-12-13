"use client";

import { Chip } from "../Chip";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Exercise } from "@/lib/content";
import { pad } from "@/lib/format";
import { markPassed, passedIn, saveDraft, useProgress } from "@/lib/progress";
import { gofmt, runTests, RunnerOffline, RUNNER_URL, type RunResult } from "@/lib/runner";
import { Icon } from "../Icon";
import { Editor } from "./Editor";

type Rendered = Record<string, { code: React.ReactNode; solution: React.ReactNode }>;

const PASS_TONE = "#5FCFB4";

// Each kind of exercise gets its own chip colour and icon.
const KIND = {
  predict: { name: "Predict", tone: "#6FA8FF", icon: "eye" },
  fix: { name: "Fix", tone: "#F28C5B", icon: "pencil" },
  build: { name: "Build", tone: "#9BCB8F", icon: "puzzle" },
  recall: { name: "Recall", tone: "#C9A2F0", icon: "history" },
} as const;

const GROUPS = [
  { kind: "predict", title: "Predict", blurb: "Read the code. Commit to an exact output. Then run it." },
  { kind: "fix", title: "Fix", blurb: "Something is broken and a test proves it. Make the test pass." },
  { kind: "build", title: "Build", blurb: "A small spec and hidden tests. Write it cold." },
  { kind: "recall", title: "Recall", blurb: "Quick questions from earlier chapters, so they stick." },
] as const;

export function Playground({
  chapter,
  exercises,
  rendered,
  goVersion,
  chapterTitles,
}: {
  chapter: { slug: string; number: number; title: string; accent: string };
  exercises: Exercise[];
  rendered: Rendered;
  goVersion: string;
  chapterTitles: Record<number, string>;
}) {
  const progress = useProgress();
  const passed = passedIn(progress, chapter.slug);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section
      id="playground"
      aria-labelledby="playground-title"
      className="relative mt-[var(--section-gap)] scroll-mt-[var(--header-h)]"
      style={{ background: "linear-gradient(to bottom, var(--bg) 0px, var(--sunken) 240px)" }}
    >
      <div className="frame pt-24 pb-[var(--section-gap)] md:pt-32">
        <div className="mx-auto max-w-[1040px]">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p>
                <Chip icon="puzzle">Playground · Chapter {pad(chapter.number)}</Chip>
              </p>
              <h2 id="playground-title" className="display mt-5 text-[clamp(34px,4.2vw,52px)]">
                Your turn
              </h2>
            </div>
            <ul className="flex flex-wrap gap-2">
              <li><Chip tone="neutral" icon="code">{goVersion.replace("go", "Go ")}</Chip></li>
              <li aria-live="polite"><Chip tone={PASS_TONE} icon="pass">{mounted ? passed : 0}/{exercises.length} passed</Chip></li>
            </ul>
          </div>

          {GROUPS.map((g, gi) => {
            const items = exercises.filter((e) => e.kind === g.kind);
            if (!items.length) return null;
            return (
              <div key={g.kind} className="mt-24 md:mt-32">
                <div className="grid gap-3 border-b border-line pb-6 md:grid-cols-[120px_1fr] md:gap-8">
                  <span className="font-mono text-[13px]" style={{ color: "var(--accent-text)" }}>
                    {pad(gi + 1)}
                  </span>
                  <div>
                    <h3 className="text-[22px] font-medium tracking-[-0.01em] text-ink">{g.title}</h3>
                    <p className="mt-1 text-[16px] text-ink-3">{g.blurb}</p>
                  </div>
                </div>
                <div className="mt-12 space-y-20">
                  {items.map((ex, i) => (
                    <ExerciseCard
                      key={ex.id}
                      ex={ex}
                      index={i}
                      rendered={rendered[ex.id]}
                      passed={mounted && !!progress.passed[ex.id]}
                      draft={mounted ? progress.drafts[ex.id] : undefined}
                      chapterTitles={chapterTitles}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ExerciseCard({
  ex,
  index,
  rendered,
  passed,
  draft,
  chapterTitles,
}: {
  ex: Exercise;
  index: number;
  rendered: Rendered[string];
  passed: boolean;
  draft?: string;
  chapterTitles: Record<number, string>;
}) {
  return (
    <article className="grid gap-6 md:grid-cols-[120px_1fr] md:gap-8" aria-labelledby={`${ex.id}-title`}>
      <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-4">
        <Chip size="sm" tone={KIND[ex.kind].tone} icon={KIND[ex.kind].icon}>
          {KIND[ex.kind].name} {index + 1}
        </Chip>
        <StatusPill passed={passed} />
      </div>
      <div className="min-w-0">
        <h4 id={`${ex.id}-title`} className="text-[20px] font-medium leading-[1.35] text-ink">
          {ex.title}
        </h4>
        {ex.kind === "recall" ? (
          <p className="label mt-2 text-[10.5px]">
            From chapter {pad(ex.from)} · {chapterTitles[ex.from]}
          </p>
        ) : null}
        <p className="mt-3 max-w-[64ch] text-[16.5px] leading-[1.65] text-ink-2 [&_code]:rounded [&_code]:bg-fg/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.86em] [&_code]:text-ink">
          <InlineCode text={ex.prompt} />
        </p>
        <div className="mt-6">
          {ex.kind === "predict" ? (
            <Predict ex={ex} code={rendered.code} passed={passed} />
          ) : ex.kind === "recall" ? (
            <Recall ex={ex} passed={passed} />
          ) : (
            <CodeExercise ex={ex} solution={rendered.solution} passed={passed} draft={draft} />
          )}
        </div>
      </div>
    </article>
  );
}

/** Backticks in exercise prompts become inline code. */
function InlineCode({ text }: { text: string }) {
  const parts = text.trim().split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith("`") ? <code key={i}>{p.slice(1, -1)}</code> : <span key={i}>{p}</span>))}
    </>
  );
}

function StatusPill({ passed }: { passed: boolean }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {passed ? (
        <motion.span
          key="pass"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 25 }}
          className="inline-flex"
        >
          <Chip size="sm" tone={PASS_TONE} icon="pass">Passed</Chip>
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Hints: up to three, revealed one at a time                           */
/* ------------------------------------------------------------------ */

function Hints({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0);
  if (!hints.length) return null;
  return (
    <div className="mt-6">
      <ol className="space-y-3">
        <AnimatePresence initial={false}>
          {hints.slice(0, shown).map((h, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex gap-3 overflow-hidden text-[15px] leading-[1.6] text-ink-2"
            >
              <span className="label mt-[3px] flex-none text-[10px]" style={{ color: "var(--accent-text)" }}>
                Hint {i + 1}
              </span>
              <span className="[&_code]:font-mono [&_code]:text-[0.88em] [&_code]:text-ink">
                <InlineCode text={h} />
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
      {shown < hints.length ? (
        <button
          type="button"
          onClick={() => setShown((s) => s + 1)}
          className="mt-3 inline-flex rounded-[9px] transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.98]"
        >
          <Chip size="sm" tone="#F2C14E" icon="hint">
            {shown === 0 ? "Need a hint?" : `Another hint (${shown + 1} of ${hints.length})`}
          </Chip>
        </button>
      ) : null}
    </div>
  );
}

function SecondaryButton({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] text-ink-2 transition-colors hover:bg-fg/5 hover:text-ink disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function PrimaryButton({
  children,
  onClick,
  busy,
  disabled,
  kbd,
}: {
  children: React.ReactNode;
  onClick: () => void;
  busy?: boolean;
  disabled?: boolean;
  kbd?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!busy) onClick();
      }}
      disabled={disabled}
      aria-busy={busy}
      className="inline-flex h-10 items-center gap-2.5 rounded-full bg-button pl-4 pr-4 text-[14px] font-medium text-on-button transition-[opacity,transform] duration-150 enabled:hover:opacity-90 enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-transparent disabled:text-ink-3 disabled:shadow-[inset_0_0_0_1px_var(--line-strong)]"
    >
      <span className="grid h-4 w-4 place-items-center">
        {busy ? (
          <span className="h-3.5 w-3.5 rounded-full border-[1.5px] border-on-button/30 border-t-on-button" style={{ animation: "spin 700ms linear infinite" }} />
        ) : (
          <Icon name="play" size={14} />
        )}
      </span>
      {busy ? "Running" : children}
      {kbd && !busy ? <kbd className="hidden font-mono text-[11px] text-on-button/50 sm:inline">{kbd}</kbd> : null}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Predict                                                              */
/* ------------------------------------------------------------------ */

const norm = (s: string) =>
  s
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .trim();

function Predict({ ex, code, passed }: { ex: Extract<Exercise, { kind: "predict" }>; code: React.ReactNode; passed: boolean }) {
  const [guess, setGuess] = useState("");
  const [state, setState] = useState<"idle" | "running" | "done">("idle");
  const correct = norm(guess) === norm(ex.answer);

  function run() {
    if (!guess.trim()) return;
    setState("running");
    // Graded in the browser: the real output was captured from Go when the book was built.
    setTimeout(() => {
      setState("done");
      if (norm(guess) === norm(ex.answer)) markPassed(ex.id);
    }, 450);
  }

  return (
    <div>
      {code}
      <fieldset className="mt-2" disabled={state === "running"}>
        <legend className="label mb-4 text-[10.5px]">Your prediction</legend>
        {ex.choices ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {ex.choices.map((c) => {
              const checked = guess === c;
              return (
                <label
                  key={c}
                  className="flex cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 transition-colors"
                  style={{
                    borderColor: checked ? "var(--accent)" : "var(--line-strong)",
                    background: checked ? "color-mix(in srgb, var(--accent) 8%, transparent)" : "transparent",
                  }}
                >
                  <input
                    type="radio"
                    name={ex.id}
                    value={c}
                    checked={checked}
                    onChange={() => {
                      setGuess(c);
                      setState("idle");
                    }}
                    className="radio mt-[3px]"
                  />
                  <span className="whitespace-pre-wrap font-mono text-[13.5px] text-ink">{c}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <textarea
            value={guess}
            onChange={(e) => {
              setGuess(e.target.value);
              setState("idle");
            }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") run();
            }}
            rows={Math.max(2, ex.answer.split("\n").length)}
            spellCheck={false}
            placeholder="Type the exact output"
            aria-label="Type the exact output"
            className="w-full resize-y rounded-[10px] border border-line bg-code px-4 py-3 font-mono text-[14px] leading-[1.6] text-ink outline-none transition-colors placeholder:text-ink-4 focus:border-[var(--accent)]"
          />
        )}
      </fieldset>
      <div className="mt-5 flex items-center gap-3">
        <PrimaryButton onClick={run} busy={state === "running"} disabled={!guess.trim()} kbd={ex.choices ? undefined : "⌘↵"}>
          Run it
        </PrimaryButton>
      </div>

      <AnimatePresence>
        {state === "done" ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="mt-8"
          >
            <div className="grid overflow-hidden rounded-[12px] border border-line sm:grid-cols-2">
              <div className="border-b border-line p-5 sm:border-r sm:border-b-0">
                <p className="label text-[10px]">You said</p>
                <pre className="mt-3 whitespace-pre-wrap font-mono text-[13.5px] leading-[1.6] text-ink">{guess}</pre>
              </div>
              <div className="p-5">
                <p className="label flex items-center gap-2 text-[10px]">Go printed</p>
                <pre className="mt-3 whitespace-pre-wrap font-mono text-[13.5px] leading-[1.6] text-ink">{ex.answer}</pre>
              </div>
            </div>
            <p className={`mt-5 flex items-center gap-2 text-[15px] ${correct ? "text-cyan" : "text-fail"}`} role="status">
              <Icon name={correct ? "pass" : "fail"} size={16} />
              {correct ? "Exactly right." : "Not quite."}
            </p>
            {!correct && ex.trap ? (
              <p className="mt-3 max-w-[64ch] text-[15.5px] leading-[1.65] text-ink">
                <span className="label mr-2 text-[10px]" style={{ color: "var(--accent-text)" }}>
                  The trap
                </span>
                <InlineCode text={ex.trap} />
              </p>
            ) : null}
            <p className="mt-3 max-w-[64ch] text-[15.5px] leading-[1.65] text-ink-2 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:text-ink">
              <InlineCode text={ex.explanation} />
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {!passed && state !== "done" ? <Hints hints={ex.hints} /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fix and Build: real Go, real tests                                   */
/* ------------------------------------------------------------------ */

function CodeExercise({
  ex,
  solution,
  passed,
  draft,
}: {
  ex: Extract<Exercise, { kind: "fix" | "build" }>;
  solution: React.ReactNode;
  passed: boolean;
  draft?: string;
}) {
  const [code, setCode] = useState(ex.starter);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState<{ offline: boolean; message: string } | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    if (draft) setCode(draft);
    // only on first mount with a draft
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft !== undefined]);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const r = await runTests(code, ex.tests, !!ex.race);
      setResult(r);
      if (r.exitCode === 0 && !r.buildFailed && !r.timedOut) markPassed(ex.id);
    } catch (e) {
      setResult(null);
      setError({ offline: e instanceof RunnerOffline, message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function format() {
    try {
      const r = await gofmt(code);
      if (r.formatted) {
        setCode(r.formatted);
        saveDraft(ex.id, r.formatted);
      }
    } catch {
      /* formatting is a nicety; ignore runner errors here */
    }
  }

  const ok = result && result.exitCode === 0 && !result.buildFailed && !result.timedOut;

  return (
    <div>
      <div className="overflow-hidden rounded-[12px] border border-line bg-code focus-within:border-line-strong">
        <div className="flex h-11 items-center gap-3 border-b border-line pl-5 pr-2">
          <span className="font-mono text-[12.5px] text-ink-2">kata.go</span>
          {ex.race ? <Chip size="sm" tone="#F28C5B">-race</Chip> : null}
          <span className="ml-auto flex items-center gap-1">
            <SecondaryButton onClick={format}>
              <Icon name="format" size={14} />
              <span className="hidden sm:inline">gofmt</span>
            </SecondaryButton>
            <SecondaryButton
              onClick={() => {
                setCode(ex.starter);
                saveDraft(ex.id, ex.starter);
                setResult(null);
              }}
            >
              <Icon name="reset" size={14} />
              <span className="hidden sm:inline">Reset</span>
            </SecondaryButton>
          </span>
        </div>
        <Editor
          value={code}
          onChange={(v) => {
            setCode(v);
            saveDraft(ex.id, v);
          }}
          onRun={run}
          onFormat={format}
          label={`Editor for ${ex.title}`}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <PrimaryButton onClick={run} busy={busy} kbd="⌘↵">
          Run tests
        </PrimaryButton>
        <span className="label text-[10px]">⌘S formats</span>
      </div>

      <AnimatePresence mode="wait">
        {error ? (
          <motion.div key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 rounded-[12px] border border-line p-5 text-[15px] leading-[1.6] text-ink-2" role="alert">
            <p className="flex items-center gap-2 text-ink">
              <Icon name="alert" size={16} /> {error.offline ? "The Go runner is offline." : "The run didn't go through."}
            </p>
            <p className="mt-2">
              {error.offline ? (
                <>
                  Start it with <code className="font-mono text-[0.9em] text-ink">docker compose up runner</code>, or point{" "}
                  <code className="font-mono text-[0.9em] text-ink">NEXT_PUBLIC_RUNNER_URL</code> at one. Expected at {RUNNER_URL}.
                </>
              ) : (
                error.message
              )}
            </p>
          </motion.div>
        ) : result ? (
          <motion.div key="res" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
            <Output result={result} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {!passed ? <Hints hints={ex.hints} /> : null}

      {passed ? (
        <div className="mt-8 border-t border-line pt-6">
          <button
            type="button"
            onClick={() => setShowSolution((s) => !s)}
            aria-expanded={showSolution}
            className="label inline-flex items-center gap-2 text-[10.5px] transition-colors hover:text-ink"
          >
            <Icon name={showSolution ? "chevronDown" : "chevronRight"} size={13} />
            {showSolution ? "Hide" : "Compare with"} the reference solution
          </button>
          <AnimatePresence initial={false}>
            {showSolution ? (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                {solution}
                <p className="max-w-[64ch] text-[15.5px] leading-[1.65] text-ink-2">
                  <InlineCode text={ex.explanation} />
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
      {ok ? <span className="sr-only" role="status">All tests passed.</span> : null}
    </div>
  );
}

function Output({ result }: { result: RunResult }) {
  const ok = result.exitCode === 0 && !result.buildFailed && !result.timedOut;
  return (
    <div className="mt-6 overflow-hidden rounded-[12px] border border-line bg-code">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-5 py-3">
        <span className={`flex items-center gap-2 text-[14px] ${ok ? "text-cyan" : "text-fail"}`}>
          <Icon name={ok ? "pass" : "fail"} size={16} />
          {ok ? "All tests pass" : result.buildFailed ? "Doesn't compile" : result.timedOut ? "Timed out" : "Tests failing"}
        </span>
        <span className="label ml-auto text-[10px]">
          exit {result.exitCode} · {result.durationMs} ms
        </span>
      </div>
      {result.tests.length ? (
        <ul className="divide-y divide-line">
          {result.tests.map((t) => (
            <li key={t.name} className="px-5 py-3">
              <p className={`flex items-center gap-2 font-mono text-[13px] ${t.pass ? "text-ink" : "text-fail"}`}>
                <Icon name={t.pass ? "pass" : "fail"} size={14} className={t.pass ? "text-cyan" : "text-fail"} />
                {t.name}
                <span className="ml-auto text-[11px] text-ink-4">{t.elapsed.toFixed(2)}s</span>
              </p>
              {!t.pass && t.output.trim() ? (
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap pl-6 font-mono text-[12.5px] leading-[1.6] text-ink-2">{t.output.trim()}</pre>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {(!result.tests.length || !ok) && (result.stderr.trim() || result.stdout.trim()) ? (
        <div className="border-t border-line px-5 py-4">
          {result.stdout.trim() && !result.tests.length ? (
            <>
              <p className="label text-[10px]">stdout</p>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap font-mono text-[12.5px] leading-[1.6] text-ink-2">{result.stdout}</pre>
            </>
          ) : null}
          {result.stderr.trim() ? (
            <>
              <p className="label mt-2 text-[10px]">stderr</p>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap font-mono text-[12.5px] leading-[1.6] text-fail/90">{result.stderr}</pre>
            </>
          ) : null}
        </div>
      ) : null}
      {result.truncated ? <p className="label border-t border-line px-5 py-3 text-[10px]">Output truncated at 64 KB</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Recall                                                               */
/* ------------------------------------------------------------------ */

function Recall({ ex, passed }: { ex: Extract<Exercise, { kind: "recall" }>; passed: boolean }) {
  const [pick, setPick] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const correct = pick === ex.answer;
  return (
    <div>
      <fieldset>
        <legend className="sr-only">Choose one</legend>
        <div className="grid gap-2">
          {ex.choices.map((c, i) => {
            const sel = pick === i;
            const showRight = checked && i === ex.answer;
            const showWrong = checked && sel && !correct;
            return (
              <label
                key={i}
                className="flex cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 text-[15.5px] leading-[1.55] transition-colors"
                style={{
                  borderColor: showRight ? "var(--color-cyan)" : showWrong ? "var(--color-fail)" : sel ? "var(--accent)" : "var(--line-strong)",
                }}
              >
                <input
                  type="radio"
                  name={ex.id}
                  checked={sel}
                  onChange={() => {
                    setPick(i);
                    setChecked(false);
                  }}
                  className="radio mt-[3px]"
                />
                <span className="text-ink [&_code]:font-mono [&_code]:text-[0.88em]">
                  <InlineCode text={c} />
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-5">
        <PrimaryButton
          onClick={() => {
            setChecked(true);
            if (pick === ex.answer) markPassed(ex.id);
          }}
          disabled={pick === null}
        >
          Check
        </PrimaryButton>
      </div>
      {checked ? (
        <div className="mt-6" role="status">
          <p className={`flex items-center gap-2 text-[15px] ${correct ? "text-cyan" : "text-fail"}`}>
            <Icon name={correct ? "pass" : "fail"} size={16} />
            {correct ? "Right." : "Not this one."}
          </p>
          <p className="mt-3 max-w-[64ch] text-[15.5px] leading-[1.65] text-ink-2 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:text-ink">
            <InlineCode text={ex.explanation} />
          </p>
        </div>
      ) : null}
      {!passed && !checked ? <Hints hints={ex.hints} /> : null}
    </div>
  );
}
