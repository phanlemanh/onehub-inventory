"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * A screen that takes exactly the height the App Shell leaves it, under the top bar and any banner, so its own lists scroll and
 * the page does not (row ZL-2). The frame reads the marks this puts on the page (`FILLED`). With `covers`, on a phone the screen also
 * takes the place of the bottom bar.
 */
export function FillFrame({
  covers = false,
  children,
}: {
  covers?: boolean;
  children?: ReactNode;
}) {
  const left = useRoomAboveKeyboard();
  useEffect(() => {
    if (left === null) return;
    const root = document.documentElement;
    root.style.setProperty("--fill-height", `${left}px`);
    // The browser moved the page to show the field; now that the page fits again, the top bar comes back.
    window.scrollTo(0, 0);
    return () => void root.style.removeProperty("--fill-height");
  }, [left]);
  return (
    <div
      data-slot="fill-frame"
      data-covers={covers || undefined}
      data-keyboard={left !== null || undefined}
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
    >
      {children}
    </div>
  );
}

/** How tall the visible part is while a phone's keyboard is open; null while it is not. */
function useRoomAboveKeyboard(): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    // The keyboard makes the visible part shorter and leaves the page as tall as it was; two fingers do too, by scaling.
    const read = () =>
      setLeft(view.scale === 1 && view.height < window.innerHeight - 1 ? view.height : null);
    view.addEventListener("resize", read);
    return () => view.removeEventListener("resize", read);
  }, []);
  return left;
}
