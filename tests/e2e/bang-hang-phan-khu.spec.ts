// Row NT-G (_acceptance/thap-tang-danh-muc-bang-hang), eval E13: the browser suite opens the inventory of the sample
// company at its four widths and finds the complex column — from 768 px a header right after the last standard column,
// «Xác nhận lúc» (the owner, 17/12: «Dời cột»), with its own filter box, below it the complex box in the «Lọc» sheet —
// and the box narrows the grid to the listings on a unit of that complex. The low-rise project itself is measured on a
// real database by tests/e2e-db/thap-tang.spec.ts (E10).
// The measure is one function with pinned messages; its red twins break the same page through suaTrang.
import { expect, test, type Page } from "@playwright/test";

import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { label } from "../../src/modules/company-config";
import { closePhoneSheet, isPhone, phoneFilterBox, regionHydrated, rowsShown } from "./phone-list";
import { suaTrang } from "./sua-trang";

const COMPLEX = label("Complex");
const LAST_STANDARD = label("LastConfirmedAt");
const COMPLEX_FIELD = "Listing.complexName";
/** The one complex of the sample company, and what the person types of it. */
const COMPLEX_NAME = "The Sapphire 1";
const TYPED = "sapphire";

const NO_COLUMN = "no complex column";
const NO_BOX = "no complex filter box";

/** Current listings of the sample company, and those on a unit of the complex: counted from its data, not by hand. */
function sampleCounts(): { all: number; inComplex: number } {
  const { current, listingUnits, units } = sampleInventoryData();
  const inComplex = new Set(units.filter((u) => u.complexName === COMPLEX_NAME).map((u) => u.upi));
  const listed = new Set(listingUnits.filter((l) => inComplex.has(l.upi)).map((l) => l.listingId));
  return { all: current.length, inComplex: current.filter((l) => listed.has(l.id)).length };
}

const footer = (page: Page) =>
  page.locator('[data-slot="region-footer-count"]').filter({ visible: true }).first();

async function openInventory(page: Page): Promise<void> {
  await page.goto("/inventory");
  await rowsShown(page);
  await regionHydrated(page);
}

/** The complex filter box of this width, in its place; throws the pinned message for the part that is missing. */
async function complexBox(page: Page) {
  if (isPhone(page)) {
    const inSheet = await phoneFilterBox(page, COMPLEX);
    if ((await inSheet.count()) !== 1) throw new Error(NO_BOX);
    return inSheet;
  }
  const names = await page
    .locator('[data-slot="data-region"] thead [data-slot="sheet-header"]')
    .evaluateAll((els) => els.map((e) => e.firstElementChild?.textContent?.trim() ?? ""));
  const at = names.indexOf(COMPLEX);
  if (at < 1 || names[at - 1] !== LAST_STANDARD)
    throw new Error(`${NO_COLUMN} right after «${LAST_STANDARD}»: ${names.join(" | ")}`);
  const box = page
    .locator(`th[data-col-id="${COMPLEX_FIELD}"]`)
    .getByLabel(`Lọc cột ${COMPLEX}`, { exact: true });
  if ((await box.count()) !== 1) throw new Error(NO_BOX);
  return box;
}

test("E13 · the complex column has its filter, and it narrows the grid to the complex", async ({
  page,
}) => {
  const { all, inComplex } = sampleCounts();
  // The sample must tell the two apart, or the filter below would prove nothing.
  expect(inComplex).toBeGreaterThan(0);
  expect(inComplex).toBeLessThan(all);

  await openInventory(page);
  await expect(footer(page)).toHaveText(`${all} dòng`);
  await (await complexBox(page)).fill(TYPED);
  if (isPhone(page)) {
    await closePhoneSheet(page);
    await expect(
      page
        .locator('[data-slot="phone-filter-chips"]')
        .getByRole("button", { name: `Bỏ lọc ${COMPLEX}`, exact: true }),
    ).toBeVisible();
  }
  await expect(footer(page)).toHaveText(`${inComplex} / ${all} dòng`);
  if (isPhone(page)) return;
  const cells = await page
    .locator(`tbody tr[data-row-id] td[data-col-id="${COMPLEX_FIELD}"]`)
    .allInnerTexts();
  expect(cells.length).toBeGreaterThan(0);
  expect([...new Set(cells.map((c) => c.trim()))]).toEqual([COMPLEX_NAME]);
});

test("E13 · red twin: without its column or its filter box the measure fails", async ({ page }) => {
  await openInventory(page);
  // The control on the same page: the box is there before the break.
  const box = await complexBox(page);
  await suaTrang(box, (el) => el.remove());
  await expect(complexBox(page)).rejects.toThrow(NO_BOX);
  if (isPhone(page)) return;
  await suaTrang(page.locator(`th[data-col-id="${COMPLEX_FIELD}"]`), (el) => el.remove());
  await expect(complexBox(page)).rejects.toThrow(NO_COLUMN);
});
