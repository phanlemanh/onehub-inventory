// The grading bench's red direction of E2 (siet-bai-kiem-hai-phan-tu; supervisor's choice (b) under rule 44, 18/12).
// Copied by ban-sao.mjs into the throwaway copy as tests/e2e/doc-ngay.spec.ts (kept here as doc-ngay.pw.ts) and run under `giu-ngan-800`. Two cases on
// the same page, the same condition and the same count: they differ only in how the internal tab is opened before the
// grid is read.
//   cu  — the read of the branch base, verbatim from tests/e2e-db/anh-can-quyen.spec.ts:104-105 at the merge-base: click
//         the tab, count the tiles at once (the `tiles` locator of tests/e2e-db/anh-can-the-gioi.ts, also verbatim).
//   moi — the same count after `openTab` (tests/e2e/photo-tab.ts).
// Each reads the internal tab's own count on its button first, and expects the grid to show exactly that many tiles.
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
  // Verbatim from tests/e2e-db/anh-can-quyen.spec.ts at the branch base.
  const internal = part(page).locator('[data-slot="tabs-trigger"][data-tab="Private"]');
  await internal.click();
  const got = await tiles(page).count();
  expect(got, "doc-ngay: số ô của ngăn Nội bộ").toBe(want);
});

test("doc-ngay moi: the same count after openTab", async ({ page }) => {
  const want = await openPhotoRecord(page);
  expect(want).toBeGreaterThan(0);
  await openTab(part(page), "Private");
  const got = await tiles(page).count();
  expect(got, "doc-ngay: số ô của ngăn Nội bộ").toBe(want);
});
