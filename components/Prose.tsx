import { Chip } from "./Chip";
import { Mark } from "./Motion";
import { TermLink } from "./TermLink";

const BRAIN = {
  js: "JS brain",
  py: "Python brain",
  java: "Java brain",
  both: "JS + Python brain",
} as const;

/**
 * A "JS/Python brain" note. Place it right before the paragraph it belongs
 * to: on wide screens it floats into the right margin level with that
 * paragraph, on smaller screens it sits inline as an aside.
 */
export function Margin({ lang = "both", children }: { lang?: keyof typeof BRAIN; children: React.ReactNode }) {
  return (
    <aside
      className="margin-note my-8 rounded-[14px] px-5 py-4 text-[15px] leading-[1.6] text-ink-2 2xl:float-right 2xl:clear-right 2xl:my-0 2xl:mr-[-328px] 2xl:w-[264px] 2xl:text-[14px] [&_code]:text-[0.9em] [&_p+p]:mt-3"
      style={{ background: "color-mix(in srgb, var(--accent) 7%, transparent)" }}
    >
      <Chip size="sm" icon="code" className="mb-3">
        {BRAIN[lang]}
      </Chip>
      {children}
    </aside>
  );
}

/** One-line takeaway that closes a section, set in a highlighter mark. */
export function Takeaway({ children }: { children: React.ReactNode }) {
  return (
    <p className="!mt-14 text-[clamp(18.5px,2.1vw,24px)] leading-[1.55] !text-ink">
      <Mark>{children}</Mark>
    </p>
  );
}

export function Term({ id, children }: { id: string; children: React.ReactNode }) {
  return <TermLink id={id}>{children}</TermLink>;
}

export function Callout({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[12px] border border-line bg-raised px-6 py-5 text-[16.5px] [&>p+p]:mt-3">
      {title ? (
        <p className="mb-3">
          <Chip size="sm" icon="info">{title}</Chip>
        </p>
      ) : null}
      {children}
    </div>
  );
}

export function Outcomes({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((o) => (
        <li key={o} className="flex gap-4 text-[16.5px] leading-[1.55] text-ink-2">
          <span aria-hidden className="mt-[0.72em] h-px w-4 flex-none" style={{ background: "var(--accent)" }} />
          {o}
        </li>
      ))}
    </ul>
  );
}
