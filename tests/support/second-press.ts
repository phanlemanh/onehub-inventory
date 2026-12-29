// Record canh-mot-khoi-mot-kieu (row NQ-B): the second press of a double click, on a button that the first one brought
// under the finger, and the clock the guard of such a button reads (src/components/candidate/own-press.ts). A plain
// `fireEvent.click` counts no press (`detail` 0), as a screen reader's: the guard lets it by, so a case about a double
// click has to say so.
import { act, fireEvent } from "@testing-library/react";
import { expect, vi } from "vitest";

import { pressesKeepTime } from "../event-clock";

/** Down, up and the click that counts two, on `el`. */
export async function secondPress(el: Element | null | undefined, what = "the button") {
  expect(el, what).toBeTruthy();
  await act(async () => {
    fireEvent.pointerDown(el!, { detail: 2 });
    fireEvent.pointerUp(el!, { detail: 2 });
    fireEvent.click(el!, { detail: 2 });
    await new Promise((ok) => setTimeout(ok, 0));
  });
}

/**
 * Lets time go by without waiting for it, once what came up is drawn: the pause counts from there. Call it before the
 * button comes up; `vi.restoreAllMocks` puts the clock back.
 */
export function clockAhead() {
  pressesKeepTime();
  // It stands still in between: on a busy machine two presses made at once would come apart by themselves.
  // Whole milliseconds: exactly the pause later must not come out a hair short.
  let now = Math.ceil(performance.now());
  vi.spyOn(performance, "now").mockImplementation(() => now);
  return async (ms: number) => {
    await act(async () => void (await new Promise((ok) => requestAnimationFrame(ok))));
    now += ms;
  };
}
