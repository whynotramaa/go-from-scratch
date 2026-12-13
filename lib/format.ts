export function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Public URL of a chapter's print, honouring the GitHub Pages base path. */
export const artSrc = (n: number) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/art/${pad(n)}.svg`;
