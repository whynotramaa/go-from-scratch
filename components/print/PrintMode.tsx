"use client";

import { createContext, useContext, useEffect } from "react";
import { MotionConfig } from "motion/react";

const PrintContext = createContext(false);

/** True inside the printed book: figures lay out every step and skip their entrances. */
export function usePrintMode() {
  return useContext(PrintContext);
}

export function PrintMode({ children }: { children: React.ReactNode }) {
  // Children's effects run first, so once this fires every figure has queued its crop.
  useEffect(() => {
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => requestAnimationFrame(() => (document.documentElement.dataset.bookReady = "1"))),
    );
  }, []);
  return (
    <PrintContext.Provider value={true}>
      <MotionConfig reducedMotion="always" transition={{ duration: 0 }}>
        {children}
      </MotionConfig>
    </PrintContext.Provider>
  );
}
