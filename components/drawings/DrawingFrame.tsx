"use client";

import { useEffect, useRef, useState } from "react";

/** Figure chrome for a hand-drawn diagram: draws itself in once it scrolls into view. */
export function DrawingFrame({ caption, narrow, children }: { caption?: string; narrow?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"static" | "armed" | "in">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure ref={ref} className={`drawing my-14 ${narrow ? "" : "breakout"}`} data-state={state}>
      <div className="diagram-stage x-scroll overflow-x-auto rounded-[16px] px-3 py-7 sm:px-8 sm:py-9" style={{ background: "color-mix(in srgb, var(--fg) 3.5%, transparent)" }}>
        <div className="mx-auto flex justify-center">{children}</div>
      </div>
      {caption ? (
        <figcaption className="mx-auto mt-4 flex max-w-[var(--measure)] gap-4 text-[14.5px] leading-[1.6] text-ink-3">
          <span className="label mt-[3px] flex-none text-[10.5px]" style={{ color: "var(--accent-text)" }}>
            Fig
          </span>
          <span>{caption}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
