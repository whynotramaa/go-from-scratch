import localFont from "next/font/local";

// Licensed fonts, served from /public/fonts. Caveat and Pecita are OFL.
export const season = localFont({
  src: "../public/fonts/SeasonVF.woff2",
  variable: "--font-season",
  weight: "300 900",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
});

export const matter = localFont({
  src: "../public/fonts/Matter-VF.woff2",
  variable: "--font-matter",
  weight: "100 1000",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const caveat = localFont({
  src: "../public/fonts/Caveat-VF.woff2",
  variable: "--font-caveat",
  weight: "400 700",
  display: "swap",
  fallback: ["Comic Sans MS", "cursive"],
});

export const pecita = localFont({
  src: "../public/fonts/Pecita.otf",
  variable: "--font-pecita",
  display: "block",
  fallback: ["Comic Sans MS", "cursive"],
});
