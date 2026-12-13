"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChapterMeta } from "@/lib/content";
import { artSrc, pad } from "@/lib/format";
import { passedIn, useProgress } from "@/lib/progress";
import { Chip } from "./Chip";
import { Icon } from "./Icon";
import { ShaderField } from "./ShaderField";

export function ChapterIndex({
  chapters,
}: {
  chapters: ChapterMeta[];
}) {
  const progress = useProgress();
  const firstUnread = Math.max(
    0,
    chapters.findIndex((c) => !progress.read[c.slug]),
  );
  const [active, setActive] = useState<number | null>(null);
  const shown = active ?? firstUnread;
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const j = (next + chapters.length) % chapters.length;
    refs.current[j]?.focus();
  }

  return (
    <>
      {/* Desktop: a wall of tall panels, one opens at a time */}
      <div
        className="hidden h-[640px] items-stretch gap-2 lg:flex"
        onMouseLeave={() => setActive(null)}
        role="list"
        aria-label="Chapters"
      >
        {chapters.map((c, i) => {
          const open = i === shown;
          const done = passedIn(progress, c.slug);
          return (
            <Link
              key={c.slug}
              href={`/chapters/${c.slug}`}
              role="listitem"
              ref={(el) => {
                refs.current[i] = el;
              }}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              tabIndex={open ? 0 : -1}
              aria-label={`Chapter ${c.number}: ${c.title}. ${c.hook}`}
              data-theme="dark"
              className="group relative block overflow-hidden rounded-[12px] outline-offset-4 transition-[flex-grow,transform,filter] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
              style={{
                flexGrow: open ? 14 : 1,
                flexBasis: 0,
                minWidth: 30,
                height: "100%",
              }}
            >
              <Print n={c.number} accent={c.accent} open={open} shader />
              {/* collapsed: a book spine, number and title set vertically */}
              <span
                aria-hidden
                className="absolute bottom-5 left-1/2 flex items-center gap-3 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] transition-opacity duration-300"
                style={{
                  writingMode: "vertical-rl",
                  transform: "translateX(-50%) rotate(180deg)",
                  opacity: open ? 0 : 1,
                }}
              >
                <span style={{ color: c.accent }}>{pad(c.number)}</span>
                <span className="text-white/75 transition-colors group-hover:text-white">{c.short}</span>
              </span>
              {/* open: the card */}
              <div
                className="absolute inset-x-0 bottom-0 p-7 transition-[opacity,transform] duration-500"
                style={{
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(8px)",
                  transitionDelay: open ? "120ms" : "0ms",
                  width: "min(100%, 460px)",
                  minWidth: 380,
                }}
              >
                <Chip size="sm" tone={c.accent} icon="chapter">Chapter {pad(c.number)}</Chip>
                <h3 className="display mt-4 text-[32px] leading-[1.05] text-ink">{c.title}</h3>
                <p className="mt-3 max-w-[36ch] text-[15.5px] leading-[1.6] text-ink-2">{c.hook}</p>
                <div className="mt-6 flex items-center gap-4">
                  <Meter value={c.exerciseCount ? done / c.exerciseCount : 0} accent={c.accent} />
                  <span className="label text-[10.5px]">
                    {progress.read[c.slug] ? "Read" : `${c.readTime} min`} · {done}/{c.exerciseCount}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Mobile and tablet: a horizontal snap scroller */}
      <div
        className="-mx-[var(--gutter)] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] pb-4 [scrollbar-width:none] lg:hidden"
        role="list"
        aria-label="Chapters"
      >
        {chapters.map((c, i) => {
          const done = passedIn(progress, c.slug);
          return (
            <Link
              key={c.slug}
              href={`/chapters/${c.slug}`}
              role="listitem"
              data-theme="dark"
              className="relative block aspect-[9/13] w-[72vw] max-w-[320px] flex-none snap-start overflow-hidden rounded-[10px]"
            >
              <Print n={c.number} accent={c.accent} open />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <Chip size="sm" tone={c.accent} icon="chapter">Chapter {pad(c.number)}</Chip>
                <h3 className="display mt-3 text-[26px] text-ink">{c.title}</h3>
                <p className="mt-2 line-clamp-3 text-[14.5px] leading-[1.55] text-ink-2">{c.hook}</p>
                <div className="mt-4 flex items-center gap-3">
                  <Meter value={c.exerciseCount ? done / c.exerciseCount : 0} accent={c.accent} />
                  <span className="label text-[10px]">
                    {c.readTime} min · {done}/{c.exerciseCount}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}

/**
 * A chapter's print: the art fills the panel, dimmed while collapsed, with a
 * scrim at the bottom so the card's text always sits on calm, dark paper.
 */
function Print({ n, accent, open, shader = false }: { n: number; accent: string; open: boolean; shader?: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[10px] bg-[#0b0b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={artSrc(n)}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-top transition-[filter,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ filter: open ? "none" : "brightness(.7) saturate(.85)", transform: open ? "scale(1)" : "scale(1.04)" }}
      />
      {shader && open ? (
        <div className="absolute inset-0 opacity-30 mix-blend-screen [animation:fade-in_900ms_ease-out_both]">
          <ShaderField accent={accent} />
        </div>
      ) : null}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: 1,
          background: open ? "linear-gradient(to top, #0b0b0b 0%, rgba(11,11,11,.92) 34%, rgba(11,11,11,0) 62%)" : "linear-gradient(to top, rgba(11,11,11,.96) 0%, rgba(11,11,11,.9) 38%, rgba(11,11,11,0) 58%)",
        }}
      />
    </div>
  );
}

export function Meter({ value, accent }: { value: number; accent: string }) {
  return (
    <span
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      aria-label="Exercises passed"
      className="relative block h-[2px] w-16 overflow-hidden rounded-full bg-fg/15"
    >
      <span
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500"
        style={{ width: `${value * 100}%`, background: accent }}
      />
    </span>
  );
}

export function ContinueLink({ chapters }: { chapters: ChapterMeta[] }) {
  const progress = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const started = mounted && Object.keys(progress.read).length > 0;
  const next = chapters.find((c) => !progress.read[c.slug]) ?? chapters[0];
  return (
    <Link
      href={`/chapters/${next.slug}`}
      className="group inline-flex h-12 items-center gap-3 rounded-full bg-button pl-6 pr-5 text-[15px] font-medium text-on-button transition-[opacity,transform] duration-200 hover:opacity-90 active:scale-[0.98]"
    >
      {started ? `Continue with chapter ${pad(next.number)}` : "Start reading"}
      <Icon
        name="arrowRight"
        size={16}
        className="transition-transform duration-200 group-hover:translate-x-0.5"
      />
    </Link>
  );
}
