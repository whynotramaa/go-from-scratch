"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Icon } from "../Icon";
import { useEnteredView } from "@/lib/use-in-view";
import { usePrintMode } from "../print/PrintMode";
import { forPrint } from "@/lib/format";

export type Step = { label: string; state: string };


/**
 * Shared chrome for every figure: caption, a long text description for
 * screen readers, and (for interactive figures) step / play / reset / scrub
 * controls plus a live text readout of the current program state.
 */
export function Figure({
  caption,
  description,
  steps,
  children,
  wide = true,
  playMs = 1800,
  printSteps = true,
}: {
  caption: string;
  description: string;
  steps?: Step[];
  children: (step: number, entered: boolean) => React.ReactNode;
  wide?: boolean;
  playMs?: number;
  printSteps?: boolean;
}) {
  const print = usePrintMode();
  const printRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!print) return;
    let live = true;
    // On paper, crop every frame of the figure to the area its drawing actually uses.
    const crop = () => {
      const svgs = [...(printRef.current?.querySelectorAll<SVGSVGElement>(".pfig-stage > svg") ?? [])];
      if (!live || !svgs.length) return;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const svg of svgs) {
        const b = svg.getBBox();
        if (!b.width || !b.height) continue;
        x0 = Math.min(x0, b.x);
        y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width);
        y1 = Math.max(y1, b.y + b.height);
      }
      if (!isFinite(x0)) return;
      const pad = 10;
      const box = `${x0 - pad} ${y0 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}`;
      for (const svg of svgs) svg.setAttribute("viewBox", box);
      printRef.current?.setAttribute("data-cropped", "");
    };
    document.fonts.ready.then(() => requestAnimationFrame(crop));
    return () => {
      live = false;
    };
  }, [print]);
  const [ref, entered] = useEnteredView<HTMLElement>("0px 0px -15% 0px");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const descId = useId();
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const count = steps?.length ?? 1;

  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s >= count - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, playMs);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, count, playMs]);

  const interactive = !!steps && steps.length > 1;
  const stageRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const check = () => setScrollable(el.scrollWidth > el.clientWidth + 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (print) {
    const strip = printSteps && !!steps && steps.length > 1;
    return (
      <figure ref={printRef} className="pfig" aria-describedby={descId}>
        {strip ? (
          <ol className="pstrip">
            {steps!.map((s, i) => (
              <li key={i} className="pstep">
                <div className="pstep-head">
                  <span className="pstep-n">{String(i + 1).padStart(2, "0")}</span>
                  <p>
                    {s.label ? <code>{s.label}</code> : null}
                    <span className="pstep-note">{s.state}</span>
                  </p>
                </div>
                <div className="pfig-stage">{children(i, true)}</div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="pfig-stage">{children(0, true)}</div>
        )}
        <figcaption className="pfig-cap">{forPrint(caption)}</figcaption>
        <p id={descId} className="sr-only">
          {description}
        </p>
      </figure>
    );
  }

  return (
    <figure
      ref={ref}
      className={`my-16 ${wide ? "breakout" : ""}`}
      aria-describedby={descId}
    >
      <div className="relative overflow-hidden rounded-[16px]" style={{ background: "color-mix(in srgb, var(--fg) 3.5%, transparent)" }}>
        <div ref={stageRef} tabIndex={scrollable ? 0 : undefined} aria-label={scrollable ? "Diagram, scrolls sideways" : undefined} className="diagram-stage overflow-x-auto px-4 py-8 sm:px-10 sm:py-12">{children(step, entered || !!reduced)}</div>
        {scrollable ? (
          <p className="flex items-center gap-2 border-t border-line px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
            Swipe for more <span aria-hidden="true">→</span>
          </p>
        ) : null}
        {interactive ? (
          <div className="border-t border-line px-5 py-5 sm:px-7">
            <div className="flex items-center gap-4">
              <div className="flex flex-none items-center gap-1">
                <CtrlButton label="Previous step" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0}>
                  <Icon name="stepBack" size={15} />
                </CtrlButton>
                <CtrlButton
                  label={playing ? "Pause" : "Play all steps"}
                  onClick={() => {
                    if (!playing && step >= count - 1) setStep(0);
                    setPlaying((p) => !p);
                  }}
                  primary
                >
                  <Icon name={playing ? "pause" : step >= count - 1 ? "reset" : "play"} size={15} />
                </CtrlButton>
                <CtrlButton label="Next step" onClick={() => { setPlaying(false); setStep((s) => Math.min(count - 1, s + 1)); }} disabled={step === count - 1}>
                  <Icon name="stepForward" size={15} />
                </CtrlButton>
              </div>
              <ol className="flex min-w-0 flex-1 items-center gap-1.5" aria-label="Steps">
                {steps!.map((s, i) => (
                  <li key={i} className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => { setPlaying(false); setStep(i); }}
                      aria-label={`Step ${i + 1}: ${s.label}`}
                      aria-current={i === step ? "step" : undefined}
                      className="group block w-full py-2.5"
                    >
                      <span
                        className="block h-[5px] rounded-full transition-[background-color,transform] duration-300 group-hover:scale-y-150"
                        style={{
                          background: i <= step ? "var(--accent)" : "color-mix(in srgb, var(--fg) 12%, transparent)",
                          opacity: i < step ? 0.45 : 1,
                        }}
                      />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-3 min-h-[3.2em]" aria-live="polite">
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-[11.5px] uppercase tracking-[0.12em]" style={{ color: "var(--accent-text)" }}>
                  Step {step + 1} of {count}
                </span>
                {steps![step].label ? <code className="font-mono text-[13.5px] text-ink">{steps![step].label}</code> : null}
              </p>
              <p className="mt-1.5 text-[15px] leading-[1.55] text-ink-2">{steps![step].state}</p>
            </div>
          </div>
        ) : null}
      </div>
      <figcaption className="mx-auto mt-5 flex max-w-[var(--measure)] gap-4 text-[14.5px] leading-[1.6] text-ink-3">
        <span className="label mt-[3px] flex-none text-[10.5px]" style={{ color: "var(--accent-text)" }}>
          Fig
        </span>
        <span>{caption}</span>
      </figcaption>
      <p id={descId} className="sr-only">
        {description}
      </p>
    </figure>
  );
}

function CtrlButton({
  children,
  label,
  onClick,
  disabled,
  primary,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-full transition-[background-color,color,opacity] duration-150 disabled:opacity-30 ${
        primary ? "bg-fg/[0.07] text-ink hover:bg-fg/[0.12]" : "text-ink-2 hover:bg-fg/5 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------- shared SVG bits ---------- */

export const INK = "var(--ink)";
export const INK2 = "var(--ink-2)";
export const INK3 = "var(--ink-3)";
export const LINE = "var(--line-strong)";
export const SURFACE = "var(--surface)";
export const ON_ACCENT = "var(--on-accent)";
export const ACCENT = "var(--accent)";
export const MONO = "var(--font-mono)";

export function ArrowDefs({ id = "arrow" }: { id?: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9" fill="none" stroke={INK2} strokeWidth="1.4" />
      </marker>
      <marker id={`${id}-accent`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9" fill="none" stroke="var(--accent)" strokeWidth="1.6" />
      </marker>
    </defs>
  );
}

/** A displacement filter that makes clean strokes look drawn by hand. */
export function SketchDefs() {
  return (
    <defs>
      <filter id="sketchy" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.2" />
      </filter>
    </defs>
  );
}
