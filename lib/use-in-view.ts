"use client";

import { useEffect, useRef, useState } from "react";
import { usePrintMode } from "@/components/print/PrintMode";

/** True once the element has scrolled into view. Never flips back. */
export function useEnteredView<T extends Element>(margin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const print = usePrintMode();
  const [entered, setEntered] = useState(print);
  useEffect(() => {
    const el = ref.current;
    if (!el || print) return;
    if (!("IntersectionObserver" in window)) {
      setEntered(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin, print]);
  return [ref, entered] as const;
}
