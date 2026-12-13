export function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Public URL of a chapter's print, honouring the GitHub Pages base path. */
export const artSrc = (n: number) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/art/${pad(n)}.svg`;

/** On paper there is nothing to click: "step through" becomes reading the frames. */
export function forPrint(text: string) {
  return text.replace(/Step through to /g, "Read the frames to ").replace(/Step through /g, "Follow ");
}
