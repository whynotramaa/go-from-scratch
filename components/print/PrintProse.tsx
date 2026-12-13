import { highlightCode } from "../CodeBlock";

const BRAIN = {
  js: "JS brain",
  py: "Python brain",
  java: "Java brain",
  both: "JS + Python brain",
} as const;

/** A "JS/Python brain" note, set as a sidebar between paragraphs. */
export function PMargin({ lang = "both", children }: { lang?: keyof typeof BRAIN; children: React.ReactNode }) {
  return (
    <aside className="pside">
      <p className="pside-label">{BRAIN[lang].toLowerCase()}</p>
      <div className="pside-body">{children}</div>
    </aside>
  );
}

export function PTakeaway({ children }: { children: React.ReactNode }) {
  return (
    <p className="ptake">
      {children}
    </p>
  );
}

export function PMark({ children }: { children: React.ReactNode }) {
  return <strong className="pmark-text">{children}</strong>;
}

export function PTerm({ children }: { id: string; children: React.ReactNode }) {
  return <span className="pterm">{children}</span>;
}

export function PCallout({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <aside className="pside pcallout">
      <p className="pside-label">{(title ?? "note").toLowerCase()}</p>
      <div className="pside-body">{children}</div>
    </aside>
  );
}

export function POutcomes({ items }: { items: string[] }) {
  return (
    <ul className="poutcomes">
      {items.map((o) => (
        <li key={o}>{o}</li>
      ))}
    </ul>
  );
}

/** Code on paper: dotted frame, no buttons, annotations listed under the code. */
export async function PCode(props: { code: string; lang?: string; title?: string; meta?: string; output?: string; numbers?: boolean }) {
  const h = await highlightCode(props);
  return (
    <div className="pcode" data-numbers={h.numbers ? "true" : "false"}>
      {props.title || h.langLabel ? (
        <p className="pcode-bar">
          <span>{props.title ?? ""}</span>
          <span className="pcode-lang">{h.langLabel.toLowerCase()}</span>
        </p>
      ) : null}
      <div className="code" data-numbers={h.numbers ? "true" : "false"} dangerouslySetInnerHTML={{ __html: h.html }} />
      {h.output !== undefined ? (
        <div className="pcode-out">
          <span className="pcode-out-label">output</span>
          <pre>{h.output}</pre>
        </div>
      ) : null}
      {h.notes.length ? (
        <ol className="pcode-notes">
          {h.notes.map((n, i) => (
            <li key={i}>
              <span className="pcode-ann">{i + 1}</span>
              <span>{n}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

/** Inline markdown used in exercise YAML: `code`, **bold** and *em*. */
export function Inline({ text }: { text: string }) {
  const parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("`") ? (
          <code key={i}>{p.slice(1, -1)}</code>
        ) : p.startsWith("**") ? (
          <strong key={i}>{p.slice(2, -2)}</strong>
        ) : p.startsWith("*") && p.length > 2 ? (
          <em key={i}>{p.slice(1, -1)}</em>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/** Paragraphs from a YAML block, each with inline markdown. */
export function Paras({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {String(text)
        .trim()
        .split(/\n\s*\n/)
        .map((p, i) => (
          <p key={i} className={className}>
            <Inline text={p.replace(/\n/g, " ")} />
          </p>
        ))}
    </>
  );
}
