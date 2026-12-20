"use client";

import { useEffect } from "react";

/** A wheel that is silent for this long has stopped, so the next movement is a new scroll. */
const QUIET_MS = 200;
/** Never hold the wheel longer than this. */
const MAX_MS = 3000;

/**
 * Keeps the page on the section a "#section" link went to. After a fast scroll the wheel or touchpad
 * keeps sending leftover movement, and the browser would add it once the section is reached and slide
 * the page away again. So from the click until that movement stops, it is ignored.
 */
export function SectionScroll() {
  useEffect(() => {
    let release = () => {};

    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (!link || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      release();

      let direction = 0;
      const onWheel = (w: WheelEvent) => {
        // The other way, or zooming: that is the visitor, not leftover movement
        if (w.ctrlKey || (direction && Math.sign(w.deltaY) === -direction)) return release();
        direction ||= Math.sign(w.deltaY);
        if (w.cancelable) w.preventDefault();
        clearTimeout(quiet);
        quiet = setTimeout(() => release(), QUIET_MS);
      };
      let quiet = setTimeout(() => release(), QUIET_MS);
      const max = setTimeout(() => release(), MAX_MS);
      window.addEventListener("wheel", onWheel, { passive: false });
      release = () => {
        clearTimeout(quiet);
        clearTimeout(max);
        window.removeEventListener("wheel", onWheel);
        release = () => {};
      };
    };

    document.addEventListener("click", onClick);
    return () => {
      release();
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
