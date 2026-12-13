"use client";

import { useBook } from "./Shell";

export function TermLink({ id, children }: { id: string; children: React.ReactNode }) {
  const { openGlossary, glossary } = useBook();
  const entry = glossary.find((g) => g.id === id);
  if (!entry) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={() => openGlossary(id)}
      title={entry.definition}
      className="cursor-help text-inherit underline decoration-dotted decoration-[1.5px] underline-offset-[5px] transition-colors hover:text-[var(--accent)]"
      style={{ textDecorationColor: "color-mix(in srgb, var(--accent) 70%, transparent)", font: "inherit" }}
    >
      {children}
    </button>
  );
}
