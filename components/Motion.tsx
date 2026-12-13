"use client";

import { useEnteredView } from "@/lib/use-in-view";
import { createElement } from "react";

/** Heading that arrives a little heavy and relaxes to its light weight. */
export function SettleHeading({
  as = "h2",
  className = "",
  id,
  children,
}: {
  as?: "h1" | "h2" | "h3";
  className?: string;
  id?: string;
  children: React.ReactNode;
}) {
  const [ref, entered] = useEnteredView<HTMLHeadingElement>("0px 0px -8% 0px");
  return createElement(
    as,
    { ref, id, className: `settle ${className}`, "data-entered": entered ? "true" : "false" },
    children,
  );
}

/** Solid highlighter block that draws across its text when scrolled into view. */
export function Mark({ children }: { children: React.ReactNode }) {
  const [ref, entered] = useEnteredView<HTMLElement>("0px 0px -18% 0px");
  return (
    <mark ref={ref} className="mark" data-drawn={entered ? "true" : "false"}>
      {children}
    </mark>
  );
}

/** Fades and lifts a block in as it enters. Content is always in the DOM. */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [ref, entered] = useEnteredView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-[600ms] ease-[cubic-bezier(.22,1,.36,1)] ${className}`}
      style={{ opacity: entered ? 1 : 0, transform: entered ? "none" : "translateY(14px)" }}
    >
      {children}
    </div>
  );
}
