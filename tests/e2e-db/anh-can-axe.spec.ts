// Row 15 (_acceptance/anh-va-san-sang-ban), eval E13 (AC-10), signed in, on the lane's Postgres: axe on the record of a unit
// with photos — the photos section with its Internal drawer (the list agent keeps the unit, so both drawers show), the
// large photo viewer over the screen, and the missing list of «Sẵn sàng bán» — in light and in dark: no serious or
// critical issue. It runs on the database lane: the sample inventory page lends no photo door (decision
// d-20261130T025116Z-71). Break: the «Tải ảnh» button without its name is caught as «button-name».
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { suaTrang } from "../e2e/sua-trang";
import { openRecord, record, sampleCompany, signIn, SIX } from "./phien-can-mau";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Switches the colour scheme and waits for the theme to follow it (the app themes by a class on <html>). */
async function scheme(page: Page, colorScheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.classList.contains("dark")))
    .toBe(colorScheme === "dark");
}

/** The serious or critical issues axe finds in `selector`, by rule id. */
async function issues(page: Page, selector: string) {
  const result = await new AxeBuilder({ page }).include(selector).withTags(TAGS).analyze();
  return result.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

/** The kept listing lacking its legal status, so «Sẵn sàng bán» lists what is missing. */
async function lackingLegal(id: string) {
  await owner.query(
    `update listings set standard_status = 'Incomplete', list_price = 4650000000, fee_inclusion = 'Included',
            occupant_type = 'Vacant', legal_status = null where id = $1`,
    [id],
  );
}

for (const colorScheme of ["light", "dark"] as const)
  test(`anh-can-axe: record with photos, both drawers, the missing list and the viewer — ${colorScheme}`, async ({
    page,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "a phone and a desk");
    const w = await sampleCompany(owner, info, `axe-${colorScheme}`);
    await lackingLegal(w.listing);
    await signIn(page, w.email, w.mau);
    await openRecord(page, w.listing);
    await scheme(page, colorScheme);
    const manager = record(page).locator('[data-slot="record-photo-manager"]');
    await manager.scrollIntoViewIfNeeded();
    await manager.getByLabel("Tải ảnh — Gửi được").setInputFiles(SIX.slice(0, 3));
    await manager.getByLabel("Tải ảnh — Nội bộ").setInputFiles(SIX.slice(3, 4));
    await expect(manager.locator('[data-slot="photo-upload-lines"] li')).toHaveCount(4);
    await expect(manager.locator('[data-drawer="Internal"] [data-slot="photo-tile"]')).toHaveCount(
      1,
    );
    await record(page).locator('[data-slot="record-ready"]').click();
    await expect(record(page).locator('[data-slot="record-ready-missing"]')).toBeVisible();
    expect(await issues(page, '[data-slot="record-panel"]'), "anh-can-axe: hồ sơ").toEqual([]);

    await record(page)
      .locator('[data-slot="record-photo-strip"]')
      .getByRole("button")
      .first()
      .click();
    await expect(page.getByRole("dialog", { name: "Xem ảnh" })).toBeVisible();
    expect(await issues(page, '[data-slot="photo-viewer"]'), "anh-can-axe: khung xem").toEqual([]);
  });

test("anh-can-axe break: the «Tải ảnh» button without its name", async ({ page }, info) => {
  test.skip(info.project.name !== "1440", "one size is enough to show the measure goes red");
  const w = await sampleCompany(owner, info, "axe-pha");
  await signIn(page, w.email, w.mau);
  await openRecord(page, w.listing);
  const upload = record(page)
    .locator('[data-drawer="Sendable"] [data-slot="photo-upload"] button')
    .first();
  await expect(upload).toBeVisible();
  await suaTrang(upload, (b) => {
    b.textContent = "";
    b.removeAttribute("aria-label");
  });
  expect(await issues(page, '[data-slot="record-panel"]')).toContain("button-name");
});
