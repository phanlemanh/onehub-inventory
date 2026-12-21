// Row 2b (_acceptance/bang-hang-the-dien-thoai): below 768 px the inventory region is a list of listing cards, not a
// table. Older browser tests that read the table on a phone use these helpers: wait for whichever the width shows, read a
// filter through the filter sheet, and — for checks that only a table has (sheet keys, frozen columns, column widths,
// full screen) — measure on a phone that the table is absent and the card list present, never skip empty.
import { expect, type Page } from "@playwright/test";
import { suaTrang } from "./sua-trang";

/** Cards below this width, the table from it (src/hooks/use-mobile.ts). */
export const PHONE_BELOW = 768;

export const isPhone = (page: Page): boolean => (page.viewportSize()?.width ?? 1440) < PHONE_BELOW;

export const phoneCards = (page: Page) => page.locator('[data-slot="phone-card"]');

/**
 * VP4: until the browser takes over the server's HTML the region holds both layouts, one hidden by the stylesheet, so a
 * count read then sees both. The region marks the moment it draws one layout only (`data-hydrated`, set by
 * src/components/candidate/data-region.tsx). Waits until exactly one region is shown and it carries the mark; throws a
 * pinned message naming what it measured when that does not happen within `timeout`.
 */
export async function regionReady(page: Page, timeout = 20_000): Promise<void> {
  const measure = () =>
    page.locator('[data-slot="data-region"]').evaluateAll((els) => {
      const shown = els.filter((e) => e.checkVisibility());
      return {
        shown: shown.length,
        ready: shown.filter((e) => e.hasAttribute("data-hydrated")).length,
      };
    });
  const until = Date.now() + timeout;
  let last = await measure();
  while (!(last.shown === 1 && last.ready === 1)) {
    if (Date.now() > until)
      throw new Error(
        `region not hydrated (vung chua nhan trang): shown ${last.shown}, hydrated ${last.ready}`,
      );
    await page.waitForTimeout(50);
    last = await measure();
  }
}

/** The region has drawn its rows: table rows from 768 px, cards below it, once the region holds one layout. */
export async function rowsShown(page: Page): Promise<void> {
  await regionReady(page);
  if (isPhone(page)) await phoneCards(page).first().waitFor();
  else await page.locator('[data-slot="data-region"] tbody tr').first().waitFor();
}

/**
 * Hydrated: from 768 px the grid's table takes keyboard focus (the cell selection gives it tabindex 0 once it runs in
 * the browser); below it the filter button answers. Not the scroll area: Base UI gives it tabindex 0 only while its
 * content overflows, so a list that fits its area reads -1 although the page is live (CI on Linux after the OneHub DS
 * type change, _acceptance/do-hydrate-khong-theo-tran).
 */
export async function regionHydrated(page: Page): Promise<void> {
  if (isPhone(page)) {
    // While the page streams in, the server's copy of the region can stay hidden beside the live one for a moment, with a
    // filter button of its own: wait until one is left, then read it. Two that stay are a fault, and red.
    const button = page.locator('[data-slot="phone-filter-button"]');
    await expect(button).toHaveCount(1);
    await expect(button).toBeEnabled();
    await page.waitForLoadState("networkidle");
    return;
  }
  await expect(gridTable(page)).toHaveAttribute("tabindex", "0");
}

/** The grid's table, the element that holds keyboard focus in the region. */
export const gridTable = (page: Page) =>
  page.locator('[data-slot="data-region-body"] table[data-slot="data-grid-table"]').first();

/**
 * The measured stand-in, on a phone, for a check that only a table has: no table in the region, the card list there
 * with at least one card. Throws a pinned message naming the check it stands in for.
 */
export async function assertCardsNotTable(page: Page, check: string): Promise<void> {
  const tables = await page.locator('[data-slot="data-region"] table').count();
  const cards = await phoneCards(page).count();
  if (tables > 0 || cards === 0)
    throw new Error(
      `${check}: on a phone the region must be cards, not a table (table ${tables}, cards ${cards})`,
    );
}

/** The phone filter sheet, by its title «Lọc». */
export const phoneFilterSheet = (page: Page) => page.getByRole("dialog", { name: "Lọc" });

/** Opens the phone filter sheet and returns the filter box of one column. */
export async function phoneFilterBox(page: Page, column: string) {
  if (
    !(await phoneFilterSheet(page)
      .isVisible()
      .catch(() => false))
  )
    await page.locator('[data-slot="phone-filter-button"]').click();
  await expect(phoneFilterSheet(page)).toBeVisible();
  return phoneFilterSheet(page).getByLabel(`Lọc cột ${column}`);
}

/** Closes the phone filter sheet with its close button (a filter box keeps Escape for itself). */
export async function closePhoneSheet(page: Page): Promise<void> {
  await phoneFilterSheet(page).locator('[data-slot="sheet-close"]').last().click();
  await expect(phoneFilterSheet(page)).toBeHidden();
}

/** The unit codes of the cards, in order. */
export const cardCodes = (page: Page): Promise<string[]> =>
  page
    .locator('[data-slot="phone-card"] [data-slot="listing-card-unit"]')
    .evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));

/** The unit code an opener shows: the card's unit slot on a phone, the cell's text on the table. */
export async function openerCode(opener: ReturnType<Page["locator"]>): Promise<string> {
  const slot = opener.locator('[data-slot="listing-card-unit"]');
  return (
    ((await slot.count()) > 0 ? await slot.textContent() : await opener.textContent()) ?? ""
  ).trim();
}

/** The unit codes of every opener, in order. */
export const openerCodes = (page: Page): Promise<string[]> =>
  page
    .locator("[data-record-open]")
    .evaluateAll((els) =>
      els.map((e) =>
        ((e.querySelector('[data-slot="listing-card-unit"]') ?? e).textContent ?? "").trim(),
      ),
    );

/** What the «Căn» column filter holds: read in the filter sheet on a phone (then closed), in place from 768 px. */
export async function unitFilterValue(page: Page): Promise<string> {
  if (!isPhone(page)) return page.locator('input[aria-label="Lọc cột Căn"]').inputValue();
  const box = await phoneFilterBox(page, "Căn");
  const value = await box.inputValue();
  await closePhoneSheet(page);
  return value;
}

/** The stand-in for a table-only check on a phone: open the inventory and measure cards, not a table. */
export async function phoneStandIn(page: Page, check: string, path = "/inventory"): Promise<void> {
  await page.goto(path);
  await rowsShown(page);
  await assertCardsNotTable(page, check);
}

/** Its break: with the cards taken out, the stand-in must fail with its pinned message. */
export async function phoneStandInBreak(
  page: Page,
  check: string,
  path = "/inventory",
): Promise<void> {
  await page.goto(path);
  await rowsShown(page);
  await suaTrang(page, () =>
    document.querySelectorAll('[data-slot="phone-card"]').forEach((el) => el.remove()),
  );
  await expect(assertCardsNotTable(page, check)).rejects.toThrow(
    `${check}: on a phone the region must be cards, not a table`,
  );
}
