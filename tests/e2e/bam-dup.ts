// A double press in the browser: the first press brings a button up, and the second lands on it. The clock of the page is held, so
// a slow machine changes nothing.
import type { Locator, Page } from "@playwright/test";

import { suaTrang } from "./sua-trang";

export type Point = { x: number; y: number };

/**
 * The clock of the page is held, and a press keeps its time. Held, it starts at nought: the age of the page goes in, or what a slow
 * page drew after five seconds lies ahead of every press, and each one is dropped.
 */
export async function holdClock(page: Page): Promise<void> {
  const age = Math.ceil(await page.evaluate(() => performance.now()));
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + age + 5_000);
  await suaTrang(page, () => {
    const made = new WeakMap<Event, number>();
    Object.defineProperty(Event.prototype, "timeStamp", {
      get(this: Event) {
        if (!made.has(this)) made.set(this, performance.now());
        return made.get(this);
      },
    });
  });
}

export async function middleOf(button: Locator): Promise<Point> {
  const b = (await button.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

/** Moves a button onto this point; says what a press there would press. */
export const layUnder = (button: Locator, point: Point) =>
  suaTrang(
    button,
    (el, { x, y }) => {
      // Nothing around it cuts it off where it is laid.
      for (let up = el.parentElement; up; up = up.parentElement)
        Object.assign(up.style, {
          overflow: "visible",
          contain: "none",
          contentVisibility: "visible",
        });
      const r = el.getBoundingClientRect();
      const move = `translate(${x - r.x - r.width / 2}px, ${y - r.y - r.height / 2}px)`;
      Object.assign((el as HTMLElement).style, {
        transition: "none",
        position: "relative",
        zIndex: 999,
        transform: move,
      });
      return document.elementFromPoint(x, y)?.closest("button")?.textContent;
    },
    point,
  );

export async function secondClick(page: Page): Promise<void> {
  await page.mouse.down({ clickCount: 2 });
  await page.mouse.up({ clickCount: 2 });
}
