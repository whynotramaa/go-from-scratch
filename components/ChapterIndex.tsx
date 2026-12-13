"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChapterMeta } from "@/lib/content";
import { pad } from "@/lib/format";
import { passedIn, useProgress } from "@/lib/progress";
import { Icon } from "./Icon";
import { ShaderField } from "./ShaderField";

// Staggered heights, like panels pinned at slightly different levels on a wall.
const OFFSETS = [0, 36, 12, 52, 20, 64, 8, 44, 28, 0, 56, 16, 40, 4, 60, 24, 48, 12, 32];

export function ChapterIndex({
  chapters,
  art,
}: {
  chapters: ChapterMeta[];
  art: React.ReactNode[];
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
        className="hidden h-[640px] items-start gap-[6px] lg:flex"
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
              className="group relative block overflow-hidden rounded-[10px] outline-offset-4 transition-[flex-grow,transform,filter] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1"
              style={{
                flexGrow: open ? 14 : 1,
                flexBasis: 0,
                minWidth: 30,
                height: `calc(100% - ${OFFSETS[i % OFFSETS.length]}px)`,
                marginTop: OFFSETS[i % OFFSETS.length] / 2,
              }}
            >
              {art[i] ? (
                <>
                  <div className="absolute inset-0">{art[i]}</div>
                  <div
                    aria-hidden
                    className="absolute inset-0 transition-opacity duration-500"
                    style={{
                      background:
                        "linear-gradient(to top, rgb(10 10 10 / 0.92) 0%, rgb(10 10 10 / 0.35) 45%, rgb(10 10 10 / 0) 70%)",
                      opacity: open ? 1 : 0,
                    }}
                  />
                </>
              ) : (
                <div
                  aria-hidden
                  className="absolute inset-0 border transition-[background-color,border-color] duration-500"
                  style={{
                    borderRadius: 10,
                    borderColor: open ? `color-mix(in srgb, ${c.accent} 40%, transparent)` : "var(--line)",
                    background: open ? `color-mix(in srgb, ${c.accent} 9%, var(--raised))` : "var(--raised)",
                  }}
                />
              )}
              {!art[i] && open ? (
                <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[10px] [animation:fade-in_700ms_ease-out_both]">
                  <ShaderField accent={c.accent} />
                </div>
              ) : null}
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[2px] transition-opacity duration-500"
                style={{ background: c.accent, opacity: open ? 1 : 0.55 }}
              />
              {/* open, without art: the number set large */}
              {!art[i] ? (
                <span
                  aria-hidden
                  className="display absolute left-7 top-6 text-[104px] leading-none transition-[opacity,transform] duration-500"
                  style={{
                    color: `color-mix(in oklab, ${c.accent} var(--atm), #000)`,
                    opacity: open ? 1 : 0,
                    transform: open ? "none" : "translateY(-8px)",
                    transitionDelay: open ? "80ms" : "0ms",
                  }}
                >
                  {pad(c.number)}
                </span>
              ) : null}
              {/* collapsed: the number, set vertically */}
              <span
                aria-hidden
                className="label absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] transition-opacity duration-300"
                style={{
                  writingMode: "vertical-rl",
                  transform: "translateX(-50%) rotate(180deg)",
                  color: art[i] ? "rgb(255 255 255 / 0.85)" : "var(--color-ink-3)",
                  opacity: open ? 0 : 1,
                }}
              >
                {pad(c.number)}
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
                <span
                  className="label inline-block rounded-[4px] border px-2 py-1 text-[10.5px]"
                  style={{ borderColor: c.accent, color: `color-mix(in oklab, ${c.accent} var(--atm), #000)` }}
                >
                  Chapter {pad(c.number)}
                </span>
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
              className="relative block aspect-[9/13] w-[72vw] max-w-[320px] flex-none snap-start overflow-hidden rounded-[10px]"
            >
              {art[i] ? (
                <>
                  <div className="absolute inset-0">{art[i]}</div>
                  <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgb(10 10 10 / 0.94) 0%, rgb(10 10 10 / 0.4) 50%, transparent 75%)",
                    }}
                  />
                </>
              ) : (
                <>
                  <div
                    aria-hidden
                    className="absolute inset-0 rounded-[10px] border"
                    style={{
                      borderColor: `color-mix(in srgb, ${c.accent} 28%, transparent)`,
                      background: `color-mix(in srgb, ${c.accent} 7%, var(--raised))`,
                    }}
                  />
                  <span aria-hidden className="display absolute left-5 top-4 text-[80px] leading-none" style={{ color: `color-mix(in oklab, ${c.accent} var(--atm), #000)` }}>
                    {pad(c.number)}
                  </span>
                </>
              )}
              <span aria-hidden className="absolute inset-x-0 top-0 h-[2px]" style={{ background: c.accent }} />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <span
                  className="label inline-block rounded-[4px] border px-2 py-1 text-[10px]"
                  style={{ borderColor: c.accent, color: `color-mix(in oklab, ${c.accent} var(--atm), #000)` }}
                >
                  Chapter {pad(c.number)}
                </span>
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
