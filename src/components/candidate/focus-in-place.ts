/** On what takes the focus back in a list of the page: brought in sight, it stands clear of the app's top bar. */
export const CLEAR_OF_BAR = "scroll-mt-14";

/**
 * Gives the focus to something of a list the person scrolls, as to the button of a row once the record beside it closes. Left
 * to itself the browser brings what is partly out of sight to the middle of the window, and the whole list jumps; here it
 * moves by as little as it takes to see it.
 */
export function focusInPlace(target: HTMLElement | null | undefined): void {
  target?.focus({ preventScroll: true });
  // A test document without layout has no scrolling to do.
  target?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
}
