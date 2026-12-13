import { Icon, type IconName } from "./Icon";

/**
 * A soft, tinted chip: the tone colours a pale fill, the text and a duotone
 * icon. Pass "neutral" for a quiet grey chip.
 */
export function Chip({
  tone = "var(--accent)",
  icon,
  children,
  size = "md",
  className = "",
  ...rest
}: {
  tone?: string;
  icon?: IconName;
  children: React.ReactNode;
  size?: "sm" | "md";
  className?: string;
} & React.HTMLAttributes<HTMLSpanElement>) {
  const neutral = tone === "neutral";
  const c = neutral ? "var(--fg)" : tone;
  return (
    <span
      {...rest}
      className={`chip inline-flex items-center whitespace-nowrap font-medium ${
        size === "sm" ? "h-7 gap-1.5 rounded-[9px] px-2.5 text-[12.5px]" : "h-8 gap-2 rounded-[11px] px-3 text-[13.5px]"
      } ${className}`}
      style={{
        background: `color-mix(in srgb, ${c} ${neutral ? 7 : 14}%, transparent)`,
        color: neutral ? "var(--color-ink-2)" : `color-mix(in oklab, ${c} var(--chip-ink), var(--chip-mix))`,
      }}
    >
      {icon ? (
        <span style={{ color: neutral ? "var(--color-ink-3)" : c }} className="inline-flex">
          <Icon name={icon} size={size === "sm" ? 14 : 16} />
        </span>
      ) : null}
      {children}
    </span>
  );
}
