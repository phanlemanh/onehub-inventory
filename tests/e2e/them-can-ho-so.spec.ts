// decision:record-panel
// Row 12 (them-can), the record head with its «…» (ledger -53, from the evidence gate of slice VP10-2): on a phone the
// unit's name at the head of the record was cut to «1202 · …» once «…» stood beside it, losing the tower. This measures
// the name as shown, at every size, on the frame's showcase (/proto/ho-so-can), whose «…» holds row 12's stand-in until
// the real action is offered. A cut name is named with the words that were hidden; the break case narrows the head.
import { expect, test, type Page } from "@playwright/test";

import { regionHydrated, rowsShown } from "./phone-list";

const SHOWCASE = "/proto/ho-so-can";
const panel = (page: Page) => page.locator('[data-slot="record-panel"]');

/** Opens the third listing's record on the showcase, as a team lead (who sees «…»). */
async function openRecord(page: Page): Promise<string> {
  await page.goto("/inventory?role=TeamLead");
  await rowsShown(page);
  await regionHydrated(page);
  const id =
    (await page.locator("[data-record-open]").nth(2).getAttribute("data-record-open")) ?? "";
  await page.goto(`${SHOWCASE}?role=TeamLead&record=${id}`);
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).locator('[data-slot="record-more"]')).toBeVisible();
  return id;
}

/** Says how the record head's name is cut, or nothing when every word of it is on screen. */
async function nameCut(page: Page, id: string): Promise<string | null> {
  return page.locator(`#record-panel-title-${id}`).evaluate((el) => {
    const text = (el.textContent ?? "").trim();
    if (!text) return "unit name empty";
    if (el.scrollWidth > el.clientWidth + 1)
      return `unit name cut: «${text}» needs ${el.scrollWidth}px, shows ${el.clientWidth}px`;
    return null;
  });
}

test.describe("them-can · đầu hồ sơ có «…»", () => {
  test("ten can 360: the unit's name at the record head is whole beside «…»", async ({ page }) => {
    const id = await openRecord(page);
    expect(await nameCut(page, id)).toBeNull();
  });

  test("break: a head narrowed until the name cannot fit is named", async ({ page }) => {
    const id = await openRecord(page);
    await page.locator(`#record-panel-title-${id}`).evaluate((el) =>
      Object.assign((el as HTMLElement).style, {
        width: "40px",
        overflow: "hidden",
        whiteSpace: "nowrap",
      }),
    );
    expect(await nameCut(page, id)).toMatch(/^unit name cut: «.+» needs \d+px, shows 40px$/);
  });
});
