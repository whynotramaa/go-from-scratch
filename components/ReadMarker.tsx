"use client";

import { useEffect, useRef } from "react";
import { markRead } from "@/lib/progress";

/** Marks the chapter as read once the reader reaches the end of the prose. */
export function ReadMarker({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        markRead(slug);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);
  return <div ref={ref} aria-hidden className="h-px" />;
}
