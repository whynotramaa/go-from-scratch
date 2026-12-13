import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { chapterMetas, glossary } from "@/lib/content";
import { Shell } from "@/components/Shell";
import { themeScript } from "@/components/ThemeToggle";
import { season, matter, caveat } from "@/lib/fonts";
import "./globals.css";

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
