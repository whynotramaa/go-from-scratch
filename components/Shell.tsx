"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { ChapterMeta, GlossaryEntry } from "@/lib/content";
import { Header } from "./Header";
import { CommandPalette } from "./CommandPalette";
import { GlossaryDrawer } from "./GlossaryDrawer";
import { ScrollCue } from "./ScrollCue";

type Ctx = {
  chapters: ChapterMeta[];
  glossary: GlossaryEntry[];
  current: ChapterMeta | null;
  openGlossary: (id?: string) => void;
  openPalette: () => void;
};

const BookContext = createContext<Ctx | null>(null);

export function useBook() {
  const ctx = useContext(BookContext);
  if (!ctx) throw new Error("useBook outside Shell");
  return ctx;
}

export function Shell({
  chapters,
  glossary,
  children,
}: {
  chapters: ChapterMeta[];
  glossary: GlossaryEntry[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const current = useMemo(() => {
    const m = /^\/chapters\/([^/]+)/.exec(pathname ?? "");
    return m ? (chapters.find((c) => c.slug === m[1]) ?? null) : null;
  }, [pathname, chapters]);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [glossaryTerm, setGlossaryTerm] = useState<string | null | undefined>(undefined);

  const openGlossary = useCallback((id?: string) => setGlossaryTerm(id ?? null), []);
  const openPalette = useCallback(() => setPaletteOpen(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setPaletteOpen(false);
    setGlossaryTerm(undefined);
  }, [pathname]);

  const value = useMemo(
    () => ({ chapters, glossary, current, openGlossary, openPalette }),
    [chapters, glossary, current, openGlossary, openPalette],
  );

  if (pathname?.startsWith("/book")) {
    return (
      <BookContext.Provider value={value}>
        <main id="main">{children}</main>
      </BookContext.Provider>
    );
  }

  return (
    <BookContext.Provider value={value}>
      <div style={{ ["--accent" as string]: current?.accent ?? "var(--color-cyan)" }}>
        <Header />
        <ScrollCue />
        <main id="main">{children}</main>
        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
        <GlossaryDrawer
          open={glossaryTerm !== undefined}
          focusId={glossaryTerm ?? null}
          onClose={() => setGlossaryTerm(undefined)}
        />
      </div>
    </BookContext.Provider>
  );
}
