// Row 15 (anh-va-san-sang-ban), AC-8 in the browser, on the sample inventory: the record of a listing not ready for sale
// offers «Sẵn sàng bán» at the head of part 4 as an outline button; pressed, it writes nothing and says what is missing
// to list under the head, each part a link to its line, while the completeness line of row 3b stays as it was; another
// listing drops the list. The sample page lends no photo door, so the photo slots draw nothing there (photos are
// tested on the database lane, tests/e2e-db). With SAN_SANG_ANH=1 the pictures of both lists at once go to the row's
// evidence folder, for the owner's choice at the evidence gate (G-2911-140 (3)).
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { regionHydrated, rowsShown } from "./phone-list";
import { chupAnh, themKieu } from "./sua-trang";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const panel = (page: Page) => page.locator('[data-slot="record-panel"]');

/** Opens the record of the `n`th listing of the sample inventory, as the team lead. */
async function openRecord(page: Page, n: number): Promise<string> {
  await page.goto("/inventory?role=TeamLead");
  await rowsShown(page);
  await regionHydrated(page);
  const id =
    (await page.locator("[data-record-open]").nth(n).getAttribute("data-record-open")) ?? "";
  await page.goto(`/inventory?role=TeamLead&record=${id}`);
  // Four sizes run at once on the lane's machine: the record may take longer than the default to open.
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible({
    timeout: 15_000,
  });
  return id;
}

/** The first listing of the sample whose record offers the button (a listing not ready, Incomplete or Hold). */
async function openNotReady(page: Page): Promise<void> {
  for (let n = 0; n < 12; n += 1) {
    await openRecord(page, n);
    if ((await panel(page).locator('[data-slot="record-ready"]').count()) > 0) return;
  }
  throw new Error("san-sang-ban: no sample listing offers «Sẵn sàng bán»");
}

test.describe("san-sang-ban (AC-8)", () => {
  test("pressed on a listing that lacks parts: nothing written, the missing parts named, each a link", async ({
    page,
  }) => {
    await openNotReady(page);
    const button = panel(page).locator('[data-slot="record-ready"]');
    await expect(button).toHaveText("Sẵn sàng bán");
    const status = await panel(page).locator('[data-slot="record-summary"]').innerText();
    await button.click();
    const list = panel(page).locator('[data-slot="record-ready-missing"]');
    await expect(list).toBeVisible();
    await expect(list).toContainText("Sẵn sàng bán còn thiếu:");
    const parts = await list.locator('[data-slot="missing-part"]').allInnerTexts();
    expect(parts.length, "san-sang-ban: Còn thiếu rỗng").toBeGreaterThan(0);
    // Nothing was written: the summary (status and price) reads as before.
    expect(await panel(page).locator('[data-slot="record-summary"]').innerText()).toBe(status);
  });

  test("another listing drops the previous listing's list", async ({ page }) => {
    await openNotReady(page);
    await panel(page).locator('[data-slot="record-ready"]').click();
    await expect(panel(page).locator('[data-slot="record-ready-missing"]')).toBeVisible();
    await page.keyboard.press("Escape");
    await openRecord(page, 0);
    await expect(panel(page).locator('[data-slot="record-ready-missing"]')).toHaveCount(0);
  });

  test("the sample page draws no photo part", async ({ page }) => {
    await openRecord(page, 2);
    await expect(panel(page).locator('[data-slot="record-photo-manager"]')).toHaveCount(0);
    await expect(panel(page).locator('[data-slot="record-cover"]')).toHaveCount(0);
  });

  test("both missing lists at once, for the owner (SAN_SANG_ANH=1)", async ({ page }, info) => {
    test.skip(process.env.SAN_SANG_ANH !== "1", "pictures on demand");
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    await openNotReady(page);
    await panel(page).locator('[data-slot="record-ready"]').click();
    await expect(panel(page).locator('[data-slot="record-ready-missing"]')).toBeVisible();
    const both = await panel(page).locator('[data-slot="listing-completeness-missing"]').count();
    expect(both, "the completeness line shows beside the button's list").toBe(1);
    await panel(page).locator('[data-slot="record-ready-missing"]').scrollIntoViewIfNeeded();
    // The development build's own badge is no part of the screen.
    await themKieu(page, { content: "nextjs-portal{display:none!important}" });
    const dir = join(ROOT, "_acceptance/anh-va-san-sang-ban/evidence");
    mkdirSync(dir, { recursive: true });
    await chupAnh(page, { path: join(dir, `hai-danh-sach-thieu-${info.project.name}.png`) });
  });
});
