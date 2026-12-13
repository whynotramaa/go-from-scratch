import { ICONS } from "./icons.generated";

export type IconName = keyof typeof ICONS;

/** Rune Icons (outline). Inline SVG, inherits currentColor. */
export function Icon({
  name,
  size = 16,
  className,
  label,
}: {
  name: IconName;
  size?: number;
  className?: string;
  label?: string;
}) {
  const icon = ICONS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox={icon.viewBox}
      className={className}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
      focusable="false"
      style={{ flex: "none" }}
      dangerouslySetInnerHTML={{ __html: icon.inner }}
    />
  );
}
