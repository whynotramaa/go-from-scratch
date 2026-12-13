"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "./Icon";

type Theme = "dark" | "light";
const KEY = "ggu:theme";

/** Runs before first paint (inlined in <head>) so the page never flashes the wrong theme. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}})()`;

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme((document.documentElement.dataset.theme as Theme) ?? "dark");
    // Follow the OS setting until the reader picks one themselves.
    const mq = matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      if (localStorage.getItem(KEY)) return;
      const t: Theme = mq.matches ? "light" : "dark";
      document.documentElement.dataset.theme = t;
      setTheme(t);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function toggle() {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#f6f4ef" : "#0e0e0e");
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      title={theme === "light" ? "Dark mode" : "Light mode"}
      className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full text-ink-2 transition-colors hover:bg-fg/5 hover:text-ink"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {theme ? (
          <motion.span
            key={theme}
            initial={{ y: 14, opacity: 0, rotate: -40 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: -14, opacity: 0, rotate: 40 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="grid place-items-center"
          >
            <Icon name={theme === "light" ? "moon" : "sun"} size={15} />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}
