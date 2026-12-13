import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { chapterMetas, glossary } from "@/lib/content";
import { Shell } from "@/components/Shell";
import { themeScript } from "@/components/ThemeToggle";
import "./globals.css";

// Licensed fonts, served from /public/fonts. All are variable. Caveat is OFL.
const season = localFont({
  src: "../public/fonts/SeasonVF.woff2",
  variable: "--font-season",
  weight: "300 900",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
});
const matter = localFont({
  src: "../public/fonts/Matter-VF.woff2",
  variable: "--font-matter",
  weight: "100 1000",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

const caveat = localFont({
  src: "../public/fonts/Caveat-VF.woff2",
  variable: "--font-caveat",
  weight: "400 700",
  display: "swap",
  fallback: ["Comic Sans MS", "cursive"],
});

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
  const chapters = chapterMetas();
  const terms = glossary();
  return (
    <html
      lang="en"
      className={`${season.variable} ${matter.variable} ${caveat.variable} ${GeistMono.variable}`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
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
