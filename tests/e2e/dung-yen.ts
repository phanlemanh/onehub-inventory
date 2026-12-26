// Waiting for the page to stand still before a test reads where things are (VP11-2). The record panel slides in 8 px
// as it opens and a new record's body slides in 8 px as the panel walks (AC-7 of row VP11-2); a coordinate read in
// those 150–200 ms is a frame the page never rests at. The wait is the browser's own signal that each animation has
// finished, not a number of milliseconds.
import type { Locator, Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";

/** The boxes that ask before typed input is dropped: their answer takes no press as they come up (row NQ-B). */
const ASKED = '[data-slot="record-leave"]:visible, [data-slot="discard-changes"]:visible';

/**
 * Resolves when every animation running on the page has finished. Endless ones (a spinner, a loading shimmer) never
 * finish and move nothing a test measures, so they are left out. So is one that follows a scroll bar and not the clock (the
 * faded edge of a list): with nothing to scroll it never finishes. A question about typed input that is open by then has
 * also been up long enough to be answered.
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
  if ((await page.locator(ASKED).count()) > 0) await readFirst(page);
}

/**
 * Waits out the pause of what has just come up (src/components/candidate/own-press.ts), in full, on a slow machine too. The
 * pause counts from the first frame drawn with it, and a busy page draws that one late: two frames asked for from here come
 * after it, and the time from there is read on the page's own clock, the one the pause goes by. Measured in
 * bam-khi-khung-muon.spec.ts. Not for a page whose clock is held still: no frame comes there. It never presses again: a
 * press that is lost must show.
 */
export async function readFirst(page: Page): Promise<void> {
  await page.evaluate(async (pause) => {
    const frame = () => new Promise<void>((drawn) => requestAnimationFrame(() => drawn()));
    await frame();
    await frame();
    const drawn = performance.now();
    while (performance.now() - drawn < pause)
      await new Promise((wait) => setTimeout(wait, pause - (performance.now() - drawn)));
  }, OWN_PRESS_MS);
}

/**
 * Waits until `button` takes a press. One that loses typed words, or does at once what cannot be taken back, takes none
 * while its box is only just up (row NQ-B, src/components/candidate/own-press.ts): once it shows, it is given the time a
 * person needs to see what it asks. The guard itself is measured in tests/mot-khoi-mot-kieu/press.test.tsx.
 */
export async function answerable(button: Locator): Promise<void> {
  await button.waitFor();
  await readFirst(button.page());
}

/** Presses such a button, once it takes a press. */
export async function pressAnswer(button: Locator): Promise<void> {
  await answerable(button);
  await button.click();
}
