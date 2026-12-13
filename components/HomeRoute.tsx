"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ChapterMeta } from "@/lib/content";
import { pad } from "@/lib/format";
import { passedIn, useProgress } from "@/lib/progress";
import { Icon } from "./Icon";

export type RoutePart = { id: string; name: string; note: string; color: string; chapters: number[] };

/** The chapter list as a route through the book: one stop per part, progress shown per chapter. */
export function ChapterRoute({ chapters, parts }: { chapters: ChapterMeta[]; parts: RoutePart[] }) {
  const progress = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <ol className="route">
      {parts.map((part) => (
        <li key={part.id} className="route-part grid gap-x-12 gap-y-5 py-10 first:pt-0 lg:grid-cols-[260px_1fr]" style={{ ["--part" as string]: part.color }}>
          <div className="lg:sticky lg:top-[calc(var(--header-h)+28px)] lg:self-start">
            <p className="label" style={{ color: `color-mix(in oklab, ${part.color} var(--atm), #000)` }}>
              Part {part.id}
            </p>
            <h3 className="display mt-2 text-[clamp(26px,2.6vw,32px)] leading-[1.1]">{part.name}</h3>
            <p className="hand mt-2 -rotate-1 text-[22px] leading-[1.15]" style={{ color: `color-mix(in oklab, ${part.color} var(--atm), #000)` }}>
              {part.note}
            </p>
          </div>
          <ul className="flex flex-col gap-1">
            {chapters
              .filter((c) => part.chapters.includes(c.number))
              .map((c) => {
                const read = mounted && !!progress.read[c.slug];
                const done = mounted ? passedIn(progress, c.slug) : 0;
                return (
                  <li key={c.slug}>
                    <Link
                      href={`/chapters/${c.slug}`}
                      className="group -mx-4 grid grid-cols-[44px_1fr] gap-x-4 rounded-[16px] px-4 py-4 transition-colors duration-200 hover:bg-fg/[0.045] sm:grid-cols-[52px_1fr_auto]"
                    >
                      <span
                        className="pt-[5px] font-mono text-[14px]"
                        style={{ color: `color-mix(in oklab, ${c.accent} var(--atm), #000)` }}
                      >
                        {pad(c.number)}
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 text-[clamp(19px,1.8vw,22px)] leading-[1.3] text-ink">
                          {c.title}
                          <Icon
                            name="arrowRight"
                            size={15}
                            className="text-ink-3 opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                          />
                        </span>
                        <span className="mt-1.5 line-clamp-2 max-w-[62ch] text-[15px] leading-[1.6] text-ink-3">{c.hook}</span>
                      </span>
                      <span className="col-start-2 mt-3 flex items-center gap-3 sm:col-start-3 sm:mt-0 sm:flex-col sm:items-end sm:gap-2 sm:pt-[7px]">
                        <span className="label whitespace-nowrap text-[10.5px]">
                          {read ? "read" : `${c.readTime} min`}
                        </span>
                        {c.exerciseCount ? (
                          <span className="flex items-center gap-1" aria-label={`${done} of ${c.exerciseCount} exercises passed`}>
                            {Array.from({ length: c.exerciseCount }).map((_, i) => (
                              <span
                                key={i}
                                className="block size-[6px] rounded-full"
                                style={{ background: i < done ? c.accent : "color-mix(in srgb, var(--fg) 14%, transparent)" }}
                              />
                            ))}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </li>
      ))}
    </ol>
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
      <Icon name="arrowRight" size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}
