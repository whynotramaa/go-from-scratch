"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ChapterMeta } from "@/lib/content";
import { pad } from "@/lib/format";
import { passedIn, useProgress } from "@/lib/progress";

export type ContentsPart = { id: string; name: string; color: string; chapters: number[] };

/** The table of contents: parts and their chapters, with reading and exercise progress. */
export function Contents({ chapters, parts }: { chapters: ChapterMeta[]; parts: ContentsPart[] }) {
  const progress = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <ol>
      {parts.map((part) => (
        <li key={part.id} className="border-t border-line py-8 first:border-t-0 first:pt-0 md:grid md:grid-cols-[200px_1fr] md:gap-x-12">
          <p className="label mb-3 md:mb-0 md:pt-[14px]" style={{ color: `color-mix(in oklab, ${part.color} var(--atm), #000)` }}>
            Part {part.id} · {part.name}
          </p>
          <ul>
            {part.chapters.map((n) => {
              const c = chapters.find((c) => c.number === n);
              if (!c) return null;
              const read = mounted && !!progress.read[c.slug];
              const done = mounted ? passedIn(progress, c.slug) : 0;
              return (
                <li key={c.slug}>
                  <Link
                    href={`/chapters/${c.slug}`}
                    className="group -mx-3 grid grid-cols-[40px_1fr_auto] items-baseline gap-x-3 rounded-[12px] px-3 py-3 transition-colors duration-200 hover:bg-fg/[0.045]"
                  >
                    <span className="font-mono text-[13px]" style={{ color: `color-mix(in oklab, ${c.accent} var(--atm), #000)` }}>
                      {pad(c.number)}
                    </span>
                    <span className="text-[clamp(18px,1.7vw,21px)] leading-[1.3] text-ink">{c.title}</span>
                    <span className="label whitespace-nowrap text-[10.5px]">
                      {read ? "read" : `${c.readTime} min`}
                      {c.exerciseCount ? ` · ${done}/${c.exerciseCount}` : ""}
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
