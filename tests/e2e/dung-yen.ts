// Waiting for the page to stand still before a test reads where things are (VP11-2). The record panel slides in 8 px
// as it opens and a new record's body slides in 8 px as the panel walks (AC-7 of row VP11-2); a coordinate read in
// those 150–200 ms is a frame the page never rests at. The wait is the browser's own signal that each animation has
// finished, not a number of milliseconds.
import type { Page } from "@playwright/test";

/**
 * Resolves when every animation running on the page has finished. Endless ones (a spinner, a loading shimmer) never
 * finish and move nothing a test measures, so they are left out. So is one that follows a scroll bar and not the clock (the
 * faded edge of a list): with nothing to scroll it never finishes.
 */
export async function dungYen(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.timeline === document.timeline)
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
}
