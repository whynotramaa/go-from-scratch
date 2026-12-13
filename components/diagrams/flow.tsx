"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Figure } from "./Frame";
import { Icon } from "../Icon";
import { usePrintMode } from "../print/PrintMode";

/**
 * A row of labelled stages joined by arrows. Built in HTML so it reflows to a
 * column on phones. With `steps`, each step lights one stage.
 */
export function Flow({
  stages,
  steps,
  caption,
  description,
  returnLabel,
}: {
  stages: { name: string; note?: string }[];
  steps?: { at: number; label: string; state: string }[];
  caption: string;
  description: string;
  returnLabel?: string;
}) {
  const print = usePrintMode();
  if (print) {
    return (
      <Figure caption={caption} description={description} printSteps={false}>
        {() => (
          <div>
            <ol className="pflow">
              {stages.map((s, j) => (
                <li key={s.name}>
                  <span className="pflow-n">{j + 1}</span>
                  <span className="pflow-name">{s.name}</span>
                  {s.note ? <span className="pflow-note">{s.note}</span> : null}
                </li>
              ))}
            </ol>
            {returnLabel ? <p className="pflow-return">{returnLabel}</p> : null}
            {steps?.length ? (
              <ol className="pflow-steps">
                {steps.map((s, i) => (
                  <li key={i}>
                    <span className="pflow-n">{s.at + 1}</span>
                    <span>
                      {s.label ? <code>{s.label}</code> : null}
                      <span className="pflow-state">{s.state}</span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        )}
      </Figure>
    );
  }
  return (
    <Figure caption={caption} description={description} steps={steps?.map((s) => ({ label: s.label, state: s.state }))}>
      {(i, entered) => {
        const at = steps ? steps[i].at : -1;
        const n = stages.length;
        return (
          <div className="mx-auto max-w-[880px]">
            <ol className="flow-track relative flex flex-col gap-0 md:flex-row md:gap-3">
              {stages.map((s, j) => {
                const lit = j === at;
                const passed = steps ? j < at : false;
                return (
                  <motion.li
                    key={s.name}
                    initial={false}
                    animate={{ opacity: entered ? 1 : 0, y: entered ? 0 : 10 }}
                    transition={{ delay: entered ? j * 0.08 : 0, type: "spring", stiffness: 260, damping: 30 }}
                    className="relative flex gap-4 pb-7 md:flex-1 md:flex-col md:gap-0 md:pb-0"
                  >
                    {j < n - 1 ? (
                      <span
                        aria-hidden
                        className="absolute left-[17px] top-[38px] bottom-0 w-[2px] md:left-[38px] md:right-[-10px] md:top-[17px] md:bottom-auto md:h-[2px] md:w-auto"
                        style={{
                          background: passed || lit
                            ? "linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 30%, transparent))"
                            : "repeating-linear-gradient(90deg, color-mix(in srgb, var(--fg) 22%, transparent) 0 5px, transparent 5px 10px)",
                        }}
                      />
                    ) : null}
                    <span
                      className="relative z-[1] grid h-9 w-9 flex-none place-items-center rounded-full font-mono text-[13px] transition-[background-color,color,box-shadow] duration-300"
                      style={{
                        background: lit ? "var(--accent)" : passed ? "color-mix(in srgb, var(--accent) 22%, var(--code))" : "var(--code)",
                        color: lit ? "var(--accent-ink)" : passed ? "var(--accent-text)" : "var(--ink-3)",
                        boxShadow: lit
                          ? "0 0 0 6px color-mix(in srgb, var(--accent) 18%, transparent)"
                          : `inset 0 0 0 1.5px ${passed ? "color-mix(in srgb, var(--accent) 60%, transparent)" : "color-mix(in srgb, var(--fg) 22%, transparent)"}`,
                      }}
                    >
                      {j + 1}
                    </span>
                    <span className="min-w-0 pt-1.5 md:pt-4 md:pr-2">
                      <span
                        className="block font-mono text-[14px] leading-[1.35] transition-colors duration-300"
                        style={{ color: lit ? "var(--accent-text)" : at >= 0 && !passed ? "var(--ink-2)" : "var(--ink)" }}
                      >
                        {s.name}
                      </span>
                      {s.note ? (
                        <span className="mt-1 block font-[family-name:var(--font-hand)] text-[21px] leading-[1.1] text-ink-3">{s.note}</span>
                      ) : null}
                    </span>
                  </motion.li>
                );
              })}
            </ol>
            {returnLabel ? (
              <p className="mt-8 flex items-center gap-3 font-[family-name:var(--font-hand)] text-[22px] text-ink-3">
                <Icon name="reset" size={16} />
                {returnLabel}
              </p>
            ) : null}
          </div>
        );
      }}
    </Figure>
  );
}

/* ================================================================== */
/* Strings as bytes: type anything, see bytes and runes                 */
/* ================================================================== */

export function UTF8Explorer({ initial = "héllo, 世界" }: { initial?: string }) {
  const print = usePrintMode();
  const [text, setText] = useState(initial);
  const runes = useMemo(() => {
    const enc = new TextEncoder();
    let start = 0;
    return Array.from(text).map((ch) => {
      const bytes = Array.from(enc.encode(ch));
      const r = { ch, bytes, cp: ch.codePointAt(0)!, start };
      start += bytes.length;
      return r;
    });
  }, [text]);
  const byteLen = runes.reduce((s, r) => s + r.bytes.length, 0);
  return (
    <Figure
      caption={`A Go string is a read-only slice of bytes, usually UTF-8. len counts bytes; ranging over a string walks runes. ${print ? "Each box is one rune, with the bytes Go stores for it." : "Type below to see the difference."}`}
      description="An interactive explorer. You type text, and it shows each character's Unicode code point and the UTF-8 bytes Go stores for it, along with len(s), which counts bytes, and utf8.RuneCountInString(s), which counts runes. ASCII letters take one byte; accented letters take two; Chinese characters take three; most emoji take four."
    >
      {() => (
        <div>
          <label className="label block text-[10.5px] normal-case" htmlFor="utf8-input">
            s :=
          </label>
          {print ? (
            <p className="mt-2 border-b border-dotted border-line-strong pb-2 font-mono text-[22px] text-ink">{`"${text}"`}</p>
          ) : (
          <input
            id="utf8-input"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 40))}
            spellCheck={false}
            className="mt-2 w-full border-b border-line-strong bg-transparent pb-2 font-mono text-[22px] text-ink outline-none transition-colors focus:border-[var(--accent)]"
          />
          )}
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[13px]" aria-live="polite">
            <span className="text-ink-2">
              len(s) = <span style={{ color: "var(--accent-text)" }}>{byteLen}</span>
            </span>
            <span className="text-ink-2">
              utf8.RuneCountInString(s) = <span className="text-ink">{runes.length}</span>
            </span>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {runes.map((r, i) => {
              return (
                <div key={i} className="rounded-[8px] border border-line px-2.5 pt-2 pb-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[18px] text-ink">{r.ch === " " ? "␠" : r.ch}</span>
                    <span className="font-mono text-[10px] text-ink-3">i={r.start}</span>
                  </div>
                  <div className="mt-1 font-mono text-[10.5px] text-ink-3">U+{r.cp.toString(16).toUpperCase().padStart(4, "0")}</div>
                  <div className="mt-2 flex gap-1">
                    {r.bytes.map((b, k) => (
                      <span
                        key={k}
                        className="rounded-[4px] px-1.5 py-0.5 font-mono text-[11px]"
                        style={{
                          background: r.bytes.length > 1 ? "var(--accent)" : "var(--surface)",
                          color: r.bytes.length > 1 ? "var(--on-accent)" : "var(--ink)",
                        }}
                      >
                        {b.toString(16).padStart(2, "0")}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Figure>
  );
}

/* ================================================================== */
/* Generic value table that steps, e.g. a loop trace                    */
/* ================================================================== */

export function Trace({
  caption,
  description,
  columns,
  rows,
}: {
  caption: string;
  description: string;
  columns: string[];
  rows: { label: string; state: string; cells: string[] }[];
}) {
  const print = usePrintMode();
  if (print) {
    return (
      <Figure caption={caption} description={description} printSteps={false}>
        {() => (
          <table className="ptrace">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
                <th>what happens</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, j) => (
                <tr key={j}>
                  {r.cells.map((c, k) => (
                    <td key={k}>{c}</td>
                  ))}
                  <td className="ptrace-note">{r.state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Figure>
    );
  }
  return (
    <Figure caption={caption} description={description} steps={rows.map((r) => ({ label: r.label, state: r.state }))} wide={false}>
      {(i) => (
        <div className="x-scroll overflow-x-auto">
          <table className="w-full font-mono text-[13px]">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c} className="label border-b border-line pb-3 pr-4 text-left text-[10.5px] font-normal">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, j) => (
                <tr
                  key={j}
                  className="transition-[opacity,background-color] duration-300"
                  style={{
                    opacity: j <= i ? 1 : 0.18,
                    background: j === i ? "color-mix(in srgb, var(--accent) 12%, transparent)" : undefined,
                  }}
                >
                  {r.cells.map((c, k) => (
                    <td key={k} className="border-b border-line py-2.5 pr-4 text-ink" style={{ color: k === 0 && j === i ? "var(--accent-text)" : undefined }}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Figure>
  );
}
