"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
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
  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });
  const [scrolled, setScrolled] = useState(false);
  const [pulse, setPulse] = useState(0);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => scrollY.on("change", (v) => setScrolled(v > 8)), [scrollY]);

  useEffect(() => {
    const onPass = () => setPulse((p) => p + 1);
    window.addEventListener("ggu:pass", onPass);
    return () => window.removeEventListener("ggu:pass", onPass);
  }, []);

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300"
      style={{
        height: "var(--header-h)",
        backgroundColor: scrolled ? "var(--header-glass)" : "transparent",
        backdropFilter: scrolled ? "blur(14px) saturate(1.2)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(14px) saturate(1.2)" : "none",
        borderBottom: `1px solid ${scrolled ? "var(--color-line)" : "transparent"}`,
      }}
    >
      {current ? (
        <motion.div
          ref={lineRef}
          key={pulse}
          aria-hidden
          className="absolute left-0 top-0 h-[2px] w-full origin-left"
          style={{
            scaleX: progress,
            background: "var(--accent)",
            animation: pulse ? "pulse-line 900ms ease-out" : undefined,
          }}
        />
      ) : null}
      <div className="frame flex h-full items-center justify-between gap-6">
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="label flex min-w-0 items-center gap-2 whitespace-nowrap">
            <li>
              <Link href="/" className="text-ink transition-colors hover:text-cyan">
                Go
              </Link>
            </li>
            {current ? (
              <>
                <Sep />
                <li className="hidden md:block">Part {current.part.id}</li>
                <Sep className="hidden md:block" />
                <li className="min-w-0 truncate">
                  <Link href={`/chapters/${current.slug}`} className="hover:text-ink">
                    <span style={{ color: "var(--accent-text)" }}>{pad(current.number)}</span>{" "}
                    {current.short}
                  </Link>
                </li>
                {section ? (
                  <>
                    <Sep className="hidden lg:block" />
                    <li className="hidden min-w-0 truncate text-ink-2 lg:block" aria-current="location">
                      {section}
                    </li>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <Sep />
                <li className="text-ink-2">Ground up</li>
              </>
            )}
          </ol>
        </nav>
        <div className="flex flex-none items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => openGlossary()}
            className="label hidden h-9 items-center rounded-full px-3 transition-colors hover:bg-fg/5 hover:text-ink sm:flex"
          >
            Glossary
          </button>
          <button
            type="button"
            onClick={openPalette}
            className="label flex h-9 items-center gap-2.5 rounded-full border border-line px-3.5 transition-colors hover:border-line-strong hover:text-ink"
            aria-label="Search (Command K)"
          >
            <Icon name="search" size={14} />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden font-mono text-[11px] text-ink-4 sm:inline">⌘K</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}

function Sep({ className = "" }: { className?: string }) {
  return (
    <li aria-hidden className={`text-ink-4 ${className}`}>
      /
    </li>
  );
}
