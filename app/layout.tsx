import type { Metadata, Viewport } from "next";
import fs from "node:fs";
import path from "node:path";
import { Fraunces, Hanken_Grotesk } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { chapterMetas, glossary } from "@/lib/content";
import { Shell } from "@/components/Shell";
import "./globals.css";

/*
 * Season VF and Matter are licensed fonts that live in /public/fonts.
 * They are picked up automatically when present; until then the page falls
 * back to Fraunces (a variable serif with a weight axis, so the heading
 * "settle" still works) and Hanken Grotesk.
 */
const fallbackDisplay = Fraunces({
  subsets: ["latin"],
  variable: "--font-fallback-display",
  axes: ["opsz", "SOFT"],
  display: "swap",
});
const fallbackSans = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-fallback-sans",
  display: "swap",
});

function localFontFaces() {
  const dir = path.join(process.cwd(), "public", "fonts");
  if (!fs.existsSync(dir)) return "";
  const weights: [RegExp, number][] = [
    [/thin/i, 100],
    [/extralight|ultralight/i, 200],
    [/light/i, 300],
    [/semibold|demibold/i, 600],
    [/extrabold|heavy/i, 800],
    [/bold/i, 700],
    [/medium/i, 500],
    [/black/i, 900],
  ];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(woff2?|ttf|otf)$/i.test(f))
    .map((f) => {
      const url = `/fonts/${f}`;
      const style = /italic/i.test(f) ? "italic" : "normal";
      const format = f.endsWith(".woff2") ? "woff2" : f.endsWith(".woff") ? "woff" : "truetype";
      if (/season/i.test(f)) {
        return `@font-face{font-family:"Season VF";src:url(${url}) format("${format}");font-weight:100 900;font-style:${style};font-display:swap}`;
      }
      if (/matter/i.test(f)) {
        const w = /vf|variable/i.test(f)
          ? "100 900"
          : String(weights.find(([re]) => re.test(f))?.[1] ?? 400);
        return `@font-face{font-family:"Matter";src:url(${url}) format("${format}");font-weight:${w};font-style:${style};font-display:swap}`;
      }
      return "";
    })
    .join("");
}

export const metadata: Metadata = {
  title: { default: "Go, Ground Up", template: "%s · Go, Ground Up" },
  description:
    "An interactive book that takes you from your first Go program to the runtime underneath it. Written for people who already think in JavaScript and Python.",
};

export const viewport: Viewport = {
  themeColor: "#0e0e0e",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const faces = localFontFaces();
  const chapters = chapterMetas();
  const terms = glossary();
  return (
    <html
      lang="en"
      className={`${fallbackDisplay.variable} ${fallbackSans.variable} ${GeistMono.variable}`}
    >
      <head>{faces ? <style dangerouslySetInnerHTML={{ __html: faces }} /> : null}</head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Shell chapters={chapters} glossary={terms}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
