"use client";

import { useEffect, useRef, useState } from "react";

/** A bare hand-drawn SVG with no figure chrome. Draws in on load (intro) or when scrolled into view. */
export function DoodleFrame({ intro, className = "", children }: { intro?: boolean; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"static" | "armed" | "in">("static");

  useEffect(() => {
    const el = ref.current;
    if (intro || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [intro]);

  return (
    <div ref={ref} className={`drawing ${className}`} data-state={intro ? "intro" : state}>
      {children}
    </div>
  );
}
