// decision:record-panel
// Row 12 (them-can), the record head with its «…» (ledger -53, from the evidence gate of slice VP10-2): on a phone the
// unit's name at the head of the record was cut to «1202 · …» once «…» stood beside it, losing the tower. This measures
// the name as shown, at every size, on the frame's showcase (/proto/ho-so-can), whose «…» holds row 12's stand-in until
// the real action is offered. A cut name is named with what it needs and what it shows; the break case narrows it.
// On a phone the name is cut today (measured 30/11: «1202 · S1.…», 101 px needed, 99 shown at 375; cut at 414, whole
// at 360 where the head's buttons are laid out differently): the head
// belongs to the record frame, and how row 12 handles it is presented at its evidence gate with a 360 picture (ledger
// -53). Until then the sizes where it is cut are marked as failing on purpose: the day the name fits they turn red, so the mark
// is removed and the measure holds.
import { expect, test, type Page } from "@playwright/test";

import { regionHydrated, rowsShown } from "./phone-list";

const SHOWCASE = "/proto/ho-so-can";
/** Sizes where the name is cut today, measured 30/11 on the third sample listing (360 fits, 375 and 414 do not). */
const CUT_TODAY = new Set(["414"]);
/** The record's name at its head: the record's first heading (its parts use h3), on a phone too. */
const recordName = (page: Page) => page.locator('[data-slot="record-panel"] h2').first();
const panel = (page: Page) => page.locator('[data-slot="record-panel"]');

/** Opens the third listing's record on the showcase, as a team lead (who sees «…»). */
async function openRecord(page: Page): Promise<void> {
  await page.goto("/inventory?role=TeamLead");
  await rowsShown(page);
  await regionHydrated(page);
  const id =
    (await page.locator("[data-record-open]").nth(2).getAttribute("data-record-open")) ?? "";
  if (!id) throw new Error("no listing to open");
  await page.goto(`${SHOWCASE}?role=TeamLead&record=${id}`);
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).locator('[data-slot="record-more"] button')).toBeVisible();
}

/** Says how the record head's name is cut, or nothing when every word of it is on screen. */
async function nameCut(page: Page): Promise<string | null> {
  return recordName(page).evaluate((el) => {
    const text = (el.textContent ?? "").trim();
    if (!text) return "unit name empty";
    if (el.scrollWidth > el.clientWidth + 1)
      return `unit name cut: «${text}» needs ${el.scrollWidth}px, shows ${el.clientWidth}px`;
    return null;
  });
}

test.describe("them-can · đầu hồ sơ có «…»", () => {
  test("ten can 360: the unit's name at the record head is whole beside «…»", async ({
    page,
  }, info) => {
    test.fail(
      CUT_TODAY.has(info.project.name),
      "ledger -53: the name is cut on a phone, decided at the evidence gate",
    );
    await openRecord(page);
    expect(await nameCut(page)).toBeNull();
  });

  test("break: a head narrowed until the name cannot fit is named", async ({ page }) => {
    await openRecord(page);
    await recordName(page).evaluate((el) =>
      Object.assign((el as HTMLElement).style, { flex: "none", maxWidth: "40px" }),
    );
    expect(await nameCut(page)).toMatch(/^unit name cut: «.+» needs \d+px, shows \d+px$/);
  });
});
