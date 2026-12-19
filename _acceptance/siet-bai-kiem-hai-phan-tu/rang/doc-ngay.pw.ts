// The grading bench's red direction of E2 (siet-bai-kiem-hai-phan-tu; supervisor's choice (b) under rule 44, 18/12).
// Copied by ban-sao.mjs into the throwaway copy as tests/e2e/doc-ngay.spec.ts (kept here as doc-ngay.pw.ts) and run under `giu-ngan-800`. Two cases on
// the same page, the same condition and the same count: they differ only in how the internal tab is opened before the
// grid is read.
//   cu  — the read of the branch base: its three lines (find the tab, click it, count the tiles at once) are verbatim
//         from tests/e2e-db/anh-can-quyen.spec.ts at the merge-base, and the `tiles` locator from
//         tests/e2e-db/anh-can-the-gioi.ts; `chay.sh doc-ngay` checks each line against `git show` of the base first.
//   moi — the same count after `openTab` (tests/e2e/photo-tab.ts).
// The check is the bench's own, not the base's: the grid must show exactly the count on the tab's button. The base
// only asked `count() > 0`, which stays green under a held tab (that wrong green is E1's case, not this one's).
import { expect, test, type Page } from "@playwright/test";

import { openTab } from "./photo-tab";

/** The sample listing of unit 1202, with shareable and internal photos (tests/e2e/anh-can.spec.ts). */
const UNIT_1202 = "4d415500-0001-4000-8000-000000000003";

// Verbatim from tests/e2e-db/anh-can-the-gioi.ts at the branch base.
const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
const part = (page: Page) => panel(page).locator('section[data-slot="record-photo-manager"]');
const tiles = (page: Page) =>
  part(page).locator('[data-slot="tabs-content"]:visible [data-slot="photo-tile"]');

async function openPhotoRecord(page: Page): Promise<number> {
  await page.goto("/inventory?role=TeamLead");
  await page.goto(`/inventory?role=TeamLead&record=${UNIT_1202}`);
  await expect(part(page).locator('[data-slot="photo-count"]').first()).not.toHaveText("");
  // The shareable tab is open and drawn before the internal one is asked for.
  await expect(tiles(page).first()).toBeVisible();
  const badge = part(page).locator(
    '[data-slot="tabs-trigger"][data-tab="Private"] [data-slot="photo-count"]',
  );
  return Number((await badge.innerText()).replace(/\D/g, ""));
}

test("doc-ngay cu: the base's read counts the grid right after the click", async ({ page }) => {
  const want = await openPhotoRecord(page);
  expect(want).toBeGreaterThan(0);
  // The three lines of the base's read, verbatim (checked by chay.sh doc-ngay); the result goes into `got`.
  const internal = part(page).locator('[data-slot="tabs-trigger"][data-tab="Private"]');
  await internal.click();
  const got = (await tiles(page).count());
  expect(got, "doc-ngay: số ô của ngăn Nội bộ").toBe(want);
});

test("doc-ngay moi: the same count after openTab", async ({ page }) => {
  const want = await openPhotoRecord(page);
  expect(want).toBeGreaterThan(0);
  await openTab(part(page), "Private");
  const got = await tiles(page).count();
  expect(got, "doc-ngay: số ô của ngăn Nội bộ").toBe(want);
});
