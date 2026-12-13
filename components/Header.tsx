"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useScroll } from "motion/react";
import { useBook } from "./Shell";
import { Icon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";
import { pad } from "@/lib/format";

function useCurrentSection(enabled: boolean) {
  const [section, setSection] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) {
      setSection(null);
      return;
    }
    const heads = Array.from(document.querySelectorAll<HTMLElement>("article h2[id]"));
    if (!heads.length) return;
    const onScroll = () => {
      const y = window.innerHeight * 0.3;
      let cur: HTMLElement | null = null;
      for (const h of heads) {
        if (h.getBoundingClientRect().top < y) cur = h;
      }
      const pg = document.getElementById("playground");
      if (pg && pg.getBoundingClientRect().top < y) {
        setSection("Playground");
        return;
      }
      setSection(cur ? (cur.textContent ?? null) : null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);
  return section;
}

export function Header() {
  const { current, openPalette, openGlossary } = useBook();
  const section = useCurrentSection(!!current);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => scrollY.on("change", (v) => setScrolled(v > 8)), [scrollY]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300"
      style={{
        height: "var(--header-h)",
        backgroundColor: scrolled ? "var(--header-glass)" : "transparent",
        backdropFilter: scrolled ? "blur(14px) saturate(1.2)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(14px) saturate(1.2)" : "none",
        boxShadow: scrolled ? "0 1px 0 var(--color-line)" : "none",
      }}
    >
      <div className="frame flex h-full items-center justify-between gap-4">
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[14px] leading-none">
            <li className="flex-none">
              <Link href="/" className="group flex items-center gap-2.5 rounded-full py-1 pr-1 text-ink" aria-label="Go, Ground Up: home">
                <span
                  aria-hidden
                  className="grid h-7 w-7 place-items-center rounded-[9px] font-mono text-[11px] font-semibold tracking-tight transition-transform group-hover:-rotate-6"
                  style={{
                    background: "color-mix(in srgb, var(--cyan) 16%, transparent)",
                    color: "color-mix(in oklab, var(--cyan) var(--chip-ink), var(--chip-mix))",
                  }}
                >
                  Go
                </span>
                <span className={`font-medium tracking-[-0.01em] ${current ? "hidden md:inline" : ""}`}>Ground Up</span>
              </Link>
            </li>
            {current ? (
              <>
                <Sep />
                <li className="min-w-0" style={{ "--accent": current.accent } as React.CSSProperties}>
                  <Link
                    href={`/chapters/${current.slug}`}
                    className="flex min-w-0 items-center gap-2 rounded-full py-1 text-ink-2 transition-colors hover:text-ink"
                  >
                    <span className="font-mono text-[12.5px] tabular-nums" style={{ color: "var(--accent-text)" }}>
                      {pad(current.number)}
                    </span>
                    <span className="truncate">{current.short}</span>
                  </Link>
                </li>
                {section ? (
                  <>
                    <Sep className="hidden lg:flex" />
                    <li className="hidden min-w-0 truncate text-ink-3 lg:block" aria-current="location">
                      {section}
                    </li>
                  </>
                ) : null}
              </>
            ) : null}
          </ol>
        </nav>
        <div className="flex flex-none items-center gap-1.5">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => openGlossary()}
            className="hidden h-9 items-center rounded-full px-3.5 text-[13.5px] text-ink-2 transition-colors hover:bg-fg/5 hover:text-ink sm:flex"
          >
            Glossary
          </button>
          <button
            type="button"
            onClick={openPalette}
            className="grid h-9 w-9 place-items-center rounded-full bg-fg/[0.06] text-ink-2 transition-colors hover:bg-fg/10 hover:text-ink sm:flex sm:w-auto sm:items-center sm:gap-2 sm:pl-3 sm:pr-1.5"
            aria-label="Search (Command K)"
          >
            <Icon name="search" size={16} />
            <span className="hidden text-[13.5px] sm:inline">Search</span>
            <kbd className="ml-1 hidden h-6 items-center rounded-full bg-fg/[0.07] px-2 font-mono text-[11px] text-ink-3 sm:inline-flex">⌘K</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}

function Sep({ className = "" }: { className?: string }) {
  return (
    <li aria-hidden className={`flex flex-none items-center px-0.5 text-ink-4 ${className}`}>
      <svg width="7" height="12" viewBox="0 0 7 12" fill="none">
        <path d="M1 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </li>
  );
}
