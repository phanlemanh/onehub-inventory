// decision:focus-follows-the-reopened-grid
// Row BH-4 × AC-9 on a slow machine: after a status picked by keys the keyboard stands on the status button. Lost on
// GitHub's runner (20/12/2026, main 8b421ff0), when a pick still reopened the grid: the browser drew a frame before
// React had put the new grid in, so focus given on that frame went to the old button and left the page with it. Since
// row NQ-E the pick filters the grid that is open, so the button is the same one; a place still reopens the grid. The
// frame is made to come early here, at normal speed: slowing the processor 20 times lost the focus in 2 runs of 5 only.
import { expect, test, type Page } from "@playwright/test";

import { statusButton, statusLines } from "./bang-hang-mot-dong-cong-cu-buoc";
import { regionHydrated, rowsShown } from "./phone-list";
import { suaTrang } from "./sua-trang";

test.beforeEach(() => {
  test.skip(
    test.info().project.name !== "1440",
    "the keyboard case is a desk case, measured at 1440",
  );
});

/** The slot of the element the keyboard is on, else its tag: «body» when nothing holds it. */
const holder = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el?.getAttribute("data-slot") ?? el?.tagName.toLowerCase() ?? "none";
  });

async function openGrid(page: Page): Promise<void> {
  await page.goto("/inventory");
  await rowsShown(page);
  await regionHydrated(page);
}

/**
 * Every frame asked for while the next Enter is handled comes right after the call that asked for it, the earliest a
 * browser can draw it: before the grid is drawn again.
 */
async function frameComesEarly(page: Page): Promise<void> {
  await suaTrang(page, () => {
    const native = window.requestAnimationFrame;
    const early = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      document.removeEventListener("keydown", early, true);
      let left = 50;
      window.requestAnimationFrame = (run) => {
        if (left-- <= 0) return native.call(window, run);
        queueMicrotask(() => run(performance.now()));
        return 0;
      };
      setTimeout(() => (window.requestAnimationFrame = native), 0);
    };
    document.addEventListener("keydown", early, true);
  });
}

/** Picks the second entry of the status list by keys alone, in the grid that is open; `listed` runs while the list is. */
async function pickByKeys(page: Page, listed?: () => Promise<void>): Promise<void> {
  const old = await statusButton(page).elementHandle();
  await statusButton(page).focus();
  await page.keyboard.press("Enter");
  await statusLines(page).first().waitFor();
  await listed?.();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await frameComesEarly(page);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/status=Active/);
  await expect(statusButton(page)).toHaveAttribute("data-lit", "Active");
  const kept = await old?.evaluate((el) => el.isConnected);
  expect(kept, "the pick drew the grid anew, and an open record with it").toBe(true);
}

test("the status button holds the keyboard after a pick, and keeps it", async ({ page }) => {
  await openGrid(page);
  await pickByKeys(page);
  await expect.poll(() => holder(page), "focus left the status button").toBe("status-menu");
  // Held, not only passed through: the key that opens the list reaches the button.
  await page.keyboard.press("Enter");
  await expect(statusLines(page).first(), "Enter does not open the list again").toBeVisible();
});

test("red: a button that does not take the focus is told", async ({ page }) => {
  await openGrid(page);
  // Refused from the moment the list is open: the button had the keyboard before, and must not get it back.
  await pickByKeys(page, () =>
    suaTrang(page, () => {
      const native = HTMLElement.prototype.focus;
      HTMLElement.prototype.focus = function (options) {
        if (this.getAttribute("data-slot") === "status-menu") return;
        native.call(this, options);
      };
    }),
  );
  await page.waitForTimeout(2_000);
  expect(await holder(page)).not.toBe("status-menu");
});

test("a place picked in the second column keeps the keyboard on that place", async ({ page }) => {
  await openGrid(page);
  const places = page.locator('[data-slot="app-shell-second-column"] a[href*="place="]:visible');
  const place = places.first();
  const name = await place.innerText();
  const old = await statusButton(page).elementHandle();
  await place.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/place=/);
  await expect
    .poll(() => old?.evaluate((el) => el.isConnected), "the place did not reopen the grid")
    .toBe(false);
  // Focus given late would come within a few frames of the new grid.
  await page.waitForTimeout(500);
  const held = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return el?.closest('[data-slot="app-shell-second-column"]') ? el.innerText : null;
  });
  expect(held, "the status button took the keyboard from the column").toBe(name);
});
