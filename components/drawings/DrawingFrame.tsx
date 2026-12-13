"use client";

import { useEffect, useRef, useState } from "react";
import { usePrintMode } from "../print/PrintMode";

/** Figure chrome for a hand-drawn diagram: draws itself in once it scrolls into view. */
export function DrawingFrame({ caption, narrow, children }: { caption?: string; narrow?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"static" | "armed" | "in">("static");
  const print = usePrintMode();
  const printRef = useRef<HTMLElement>(null);

  // On paper: crop to the drawing and print every drawing at one scale, so labels match across the book.
  useEffect(() => {
    if (!print) return;
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        const svg = printRef.current?.querySelector<SVGSVGElement>("svg");
        if (!svg) return;
        const b = svg.getBBox();
        if (!b.width || !b.height) return;
        const pad = 12;
        svg.setAttribute("viewBox", `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
        svg.style.width = `${(b.width + pad * 2) * 0.16}mm`;
        svg.style.maxWidth = "100%";
        printRef.current?.setAttribute("data-cropped", "");
      }),
    );
  }, [print]);

  useEffect(() => {
    const el = ref.current;
    if (!el || print || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
  }, [print]);

  if (print) {
    return (
      <figure ref={printRef} className="pfig drawing" data-state="static">
        <div className="pfig-stage">{children}</div>
        {caption ? <figcaption className="pfig-cap">{caption}</figcaption> : null}
      </figure>
    );
  }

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
