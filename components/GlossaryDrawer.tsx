"use client";

import { Chip } from "./Chip";
import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useBook } from "./Shell";
import { Icon } from "./Icon";
import { pad } from "@/lib/format";

export function GlossaryDrawer({
  open,
  focusId,
  onClose,
}: {
  open: boolean;
  focusId: string | null;
  onClose: () => void;
}) {
  const { glossary, chapters } = useBook();
  const panelRef = useRef<HTMLDivElement>(null);
  const sorted = useMemo(
    () => [...glossary].sort((a, b) => a.term.localeCompare(b.term)),
    [glossary],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => {
      const target = focusId
        ? panelRef.current?.querySelector<HTMLElement>(`#term-${focusId}`)
        : null;
      if (target) {
        target.scrollIntoView({ block: "start" });
        target.focus({ preventScroll: true });
      } else {
        panelRef.current?.focus();
      }
    }, 60);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [open, focusId, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="absolute inset-0 bg-[var(--scrim)]" onClick={onClose} />
          <motion.aside
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Glossary"
            className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-raised shadow-[-24px_0_80px_-20px_rgba(0,0,0,0.35)] outline-none"
            initial={{ x: 40, opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <div className="flex h-16 flex-none items-center justify-between border-b border-line px-8">
              <Chip tone="neutral" icon="book">Glossary</Chip>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close glossary"
                className="-mr-2 grid h-9 w-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-fg/5 hover:text-ink"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <dl className="flex-1 overflow-y-auto px-8 pb-24">
              {sorted.map((g) => {
                const ch = chapters.find((c) => c.number === g.chapter);
                const focused = g.id === focusId;
                return (
                  <div
                    key={g.id}
                    id={`term-${g.id}`}
                    tabIndex={-1}
                    className="scroll-mt-6 border-b border-line py-7 outline-none"
                  >
                    <dt className="flex items-baseline justify-between gap-4">
                      <span
                        className="font-mono text-[15px]"
                        style={{ color: focused ? (ch?.accent ?? "var(--color-cyan)") : "var(--color-ink)" }}
                      >
                        {g.term}
                      </span>
                      {ch ? (
                        <Link
                          href={`/chapters/${ch.slug}`}
                          onClick={onClose}
                          className="label text-[10.5px] transition-colors hover:text-ink"
                        >
                          Ch {pad(ch.number)}
                        </Link>
                      ) : null}
                    </dt>
                    <dd className="mt-2 text-[15.5px] leading-[1.65] text-ink-2">{g.definition}</dd>
                  </div>
                );
              })}
            </dl>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
