"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "./Icon";

export function CopyButton({ text, className = "" }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard blocked */
        }
      }}
      aria-label={copied ? "Copied" : "Copy code"}
      className={`relative grid h-9 w-9 place-items-center rounded-full text-ink-3 transition-colors hover:bg-white/5 hover:text-ink ${className}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={copied ? "check" : "copy"}
          initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: "spring", stiffness: 500, damping: 28 }}
          className="grid place-items-center"
          style={{ color: copied ? "var(--color-cyan)" : undefined }}
        >
          <Icon name={copied ? "check" : "copy"} size={15} />
        </motion.span>
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </button>
  );
}

export function CodeFrame({
  html,
  copyText,
  title,
  langLabel,
  numbers,
  notes,
  output,
}: {
  html: string;
  copyText: string;
  title?: string;
  langLabel: string;
  numbers: boolean;
  notes: string[];
  output?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [activeNote, setActiveNote] = useState<number | null>(null);

  function setActive(n: number | null) {
    setActiveNote(n);
    ref.current?.querySelectorAll<HTMLElement>(".line[data-ann]").forEach((el) => {
      el.dataset.annActive = el.dataset.ann === String(n) ? "true" : "false";
    });
  }

  function onCodeHover(e: React.MouseEvent) {
    const line = (e.target as HTMLElement).closest<HTMLElement>(".line[data-ann]");
    setActive(line ? Number(line.dataset.ann) : null);
  }

  const block = (
    <div ref={ref} className="code" data-numbers={numbers ? "true" : "false"}>
      <div className="code-bar">
        <span className="font-mono text-[12.5px] text-ink-2">{title ?? ""}</span>
        <span className="label ml-auto text-[10px]">{langLabel}</span>
        <CopyButton text={copyText} />
      </div>
      <div
        onMouseOver={notes.length ? onCodeHover : undefined}
        onMouseLeave={notes.length ? () => setActive(null) : undefined}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {output !== undefined ? (
        <div className="output" aria-label="Program output">
          <span className="label mb-2 block text-[10px]">Output</span>
          {output}
        </div>
      ) : null}
    </div>
  );

  if (!notes.length) return <div className="breakout-code my-10">{block}</div>;

  return (
    <div className="my-10 grid gap-6 xl:breakout xl:grid-cols-[minmax(0,1fr)_260px]">
      {block}
      <ol className="space-y-4 self-start" aria-label="Notes on this code">
        {notes.map((n, i) => (
          <li
            key={i}
            tabIndex={0}
            onMouseEnter={() => setActive(i + 1)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i + 1)}
            onBlur={() => setActive(null)}
            className="flex gap-3 rounded-lg text-[14.5px] leading-[1.6] text-ink-2 outline-none transition-colors"
            style={{ color: activeNote === i + 1 ? "var(--color-ink)" : undefined }}
          >
            <span
              className="mt-[3px] grid h-[18px] w-[18px] flex-none place-items-center rounded-full border font-mono text-[10.5px] transition-colors"
              style={{
                borderColor: "var(--accent)",
                background: activeNote === i + 1 ? "var(--accent)" : "transparent",
                color: activeNote === i + 1 ? "var(--accent-ink)" : "var(--accent)",
              }}
            >
              {i + 1}
            </span>
            <span>{n}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
