"use client";
import { useCallback } from "react";

/**
 * Keeps the height of the element it is given in one CSS variable of the page, for what must stand above it (the app's
 * notices). Measured, never a number written twice: 0 while it is not shown, nothing once it is gone.
 */
export function useHeightVar(name: string): (el: HTMLElement | null) => (() => void) | undefined {
  return useCallback(
    (el) => {
      if (!el) return undefined;
      const root = document.documentElement;
      const set = () => root.style.setProperty(name, `${el.offsetHeight}px`);
      set();
      const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(set);
      watch?.observe(el);
      return () => {
        watch?.disconnect();
        root.style.removeProperty(name);
      };
    },
    [name],
  );
}
