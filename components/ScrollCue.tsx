"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SELECTOR = ".code pre, .table-scroll, .diagram-stage, .x-scroll";

function mark(el: HTMLElement) {
  const max = el.scrollWidth - el.clientWidth;
  const left = el.scrollLeft > 2;
  const right = max > 2 && el.scrollLeft < max - 2;
  const cue = left && right ? "both" : right ? "right" : left ? "left" : "";
  if (cue) el.dataset.cue = cue;
  else delete el.dataset.cue;
}

export function ScrollCue() {
  const pathname = usePathname();
  useEffect(() => {
    const seen = new WeakSet<HTMLElement>();
    const ro = new ResizeObserver((entries) => entries.forEach((e) => mark(e.target as HTMLElement)));
    const onScroll = (e: Event) => mark(e.currentTarget as HTMLElement);
    const tracked: HTMLElement[] = [];
    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        tracked.push(el);
        el.addEventListener("scroll", onScroll, { passive: true });
        ro.observe(el);
        mark(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      ro.disconnect();
      tracked.forEach((el) => el.removeEventListener("scroll", onScroll));
    };
  }, [pathname]);
  return null;
}
