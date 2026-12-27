"use client";

import { useEffect } from "react";

/** A press that follows the link here: with a key held, or another button, the browser opens it beside this page. */
const isPlain = (event: MouseEvent) =>
  event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);

/** The link under a press that would take this page away: not one that stays on it, dials, or opens a page beside it. */
function linkAway(event: MouseEvent): HTMLAnchorElement | null {
  if (!isPlain(event) || !(event.target instanceof Element)) return null;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link || link.hasAttribute("download") || (link.target !== "" && link.target !== "_self"))
    return null;
  if (!/^https?:$/.test(link.protocol)) return null;
  const { origin, pathname } = window.location;
  return link.origin === origin && link.pathname === pathname ? null : link;
}

/**
 * A link to another page asks first. The record frame is no modal dialog (decision 0024), so the rail and every link of the
 * page stay in reach while words are typed in it, and leaving by one would drop them unasked. `ask` runs what it is given
 * at once when nothing would be lost: the press then goes on as it is. Otherwise it waits for the answer, and the link is
 * pressed again once the person agreed, so it moves the page its own way.
 */
export function useAskBeforeLinks(ask: (go: () => void) => void): void {
  useEffect(() => {
    let agreed = false;
    const onClick = (event: MouseEvent) => {
      const link = agreed ? null : linkAway(event);
      if (!link) return;
      let asking = true;
      let free = false;
      ask(() => {
        if (asking) {
          free = true;
          return;
        }
        agreed = true;
        link.click();
        agreed = false;
      });
      asking = false;
      if (free) return;
      event.preventDefault();
      event.stopPropagation();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [ask]);
}
