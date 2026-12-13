"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useBook } from "./Shell";
import { Icon } from "./Icon";
import { pad } from "@/lib/format";

type Item = {
  kind: "Chapter" | "Section" | "Term";
  title: string;
  detail: string;
  href?: string;
  termId?: string;
  accent: string;
};

function score(q: string, text: string) {
  const t = text.toLowerCase();
  if (t.startsWith(q)) return 3;
  if (t.includes(" " + q)) return 2;
  if (t.includes(q)) return 1;
  // loose subsequence match, so "errwrap" finds "error wrapping"
  let i = 0;
  for (const ch of t) if (ch === q[i]) i++;
  return i === q.length ? 0.5 : 0;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { chapters, glossary, openGlossary } = useBook();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const all = useMemo<Item[]>(() => {
    const items: Item[] = [];
    for (const c of chapters) {
      items.push({
        kind: "Chapter",
        title: c.title,
        detail: `Chapter ${pad(c.number)}`,
        href: `/chapters/${c.slug}`,
        accent: c.accent,
      });
      for (const s of c.sections) {
        items.push({
          kind: "Section",
          title: s.title,
          detail: `${pad(c.number)} ${c.short}`,
          href: `/chapters/${c.slug}#${s.id}`,
          accent: c.accent,
        });
      }
    }
    for (const g of glossary) {
      const c = chapters.find((c) => c.number === g.chapter);
      items.push({
        kind: "Term",
        title: g.term,
        detail: "Glossary",
        termId: g.id,
        accent: c?.accent ?? "var(--color-cyan)",
      });
    }
    return items;
  }, [chapters, glossary]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return all.filter((i) => i.kind === "Chapter");
    return all
      .map((i) => ({ i, s: score(query, i.title) * (i.kind === "Chapter" ? 1.2 : 1) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 40)
      .map((x) => x.i);
  }, [q, all]);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function choose(item: Item | undefined) {
    if (!item) return;
    onClose();
    if (item.termId) openGlossary(item.termId);
    else if (item.href) router.push(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Escape") {
      onClose();
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search the book"
            className="relative w-full max-w-[620px] overflow-hidden rounded-2xl border border-line-strong bg-raised shadow-[0_40px_120px_-20px_rgba(0,0,0,0.45)]"
            initial={{ y: 12, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Icon name="search" size={16} className="text-ink-3" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Chapters, sections, Go terms"
                className="h-14 w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-4"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={results[active] ? `pal-${active}` : undefined}
              />
              <kbd className="label rounded border border-line px-1.5 py-0.5 text-[10px]">Esc</kbd>
            </div>
            <ul
              ref={listRef}
              id="palette-list"
              role="listbox"
              className="max-h-[min(56vh,460px)] overflow-y-auto p-2"
            >
              {results.length === 0 ? (
                <li className="px-4 py-10 text-center text-[15px] text-ink-3">
                  Nothing matches “{q}”. Try a Go word like <span className="font-mono">defer</span>.
                </li>
              ) : (
                results.map((item, i) => (
                  <li
                    key={`${item.kind}-${item.title}-${item.detail}`}
                    id={`pal-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => choose(item)}
                    className="flex cursor-pointer items-center gap-4 rounded-lg px-3 py-2.5 transition-colors"
                    style={{ background: i === active ? "color-mix(in srgb, var(--fg) 5%, transparent)" : undefined }}
                  >
                    <span
                      aria-hidden
                      className="h-5 w-[3px] flex-none rounded-full"
                      style={{ background: item.accent, opacity: i === active ? 1 : 0.5 }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] text-ink">{item.title}</span>
                      <span className="label block truncate text-[10.5px]">{item.detail}</span>
                    </span>
                    <span className="label text-[10.5px] text-ink-4">{item.kind}</span>
                    {i === active ? <Icon name="enter" size={14} className="text-ink-3" /> : null}
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
