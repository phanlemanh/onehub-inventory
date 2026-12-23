// When the new-unit draft and the inventory's add row may put the cursor somewhere by themselves (row DT-6): never away from
// a person who went on typing or pointing meanwhile.

/** Whether the cursor is on nothing, so a screen may put it somewhere without taking it from the person. */
export function cursorIsFree(): boolean {
  const active = document.activeElement;
  return !active || active === document.body;
}

/**
 * Moves the cursor once the screen has drawn, unless the person went on meanwhile: who typed, pressed something or put
 * the cursor elsewhere keeps it. Taking it from a search input would also close the list they are waiting for.
 */
export function moveCursorNextFrame(move: () => void): void {
  const from = document.activeElement;
  const wentOn = new AbortController();
  for (const type of ["keydown", "input", "pointerdown"])
    document.addEventListener(type, () => wentOn.abort(), {
      capture: true,
      signal: wentOn.signal,
    });
  requestAnimationFrame(() => {
    const stayed = !wentOn.signal.aborted && (cursorIsFree() || document.activeElement === from);
    wentOn.abort();
    if (stayed) move();
  });
}
