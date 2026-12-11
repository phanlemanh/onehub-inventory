// decision:record-panel
// Row 12 (them-can), the record head with its «…» (ledger -53, from the evidence gate of slice VP10-2): on a phone the
// unit's name at the head of the record was cut to «1202 · …» once «…» stood beside it, losing the tower. This measures
// the name as shown, at every size, on the frame's showcase (/proto/ho-so-can), whose «…» holds row 12's stand-in until
// the real action is offered. A cut name is named with what it needs and what it shows; the break case narrows it.
// Measured 30/11, three times at each size, right away and after the fonts load (the same numbers each time): «1202 ·
// S1.01» needs 101 px; it has 84 px at 360 — cut —, 138 px at 414, and fits at 1024 and 1440 (and is cut at 375 in the
// preview pane, which has no project here). The head belongs to the record frame; the supervisor gave its fix to slice
// «Tạo mới», and row 12 presents it at its evidence gate with a 360 picture (ledger -53). Until it lands, the measure at 360
// holds the cut it found, the same name cut: the day the name fits there it turns red, so that entry is removed. The
// widths themselves are read, not pinned: one font build drew 100 px where another drew 101 (S4 round 1, 07/12).
import { expect, test, type Page } from "@playwright/test";

import { regionHydrated, rowsShown } from "./phone-list";

const SHOWCASE = "/proto/ho-so-can";
/** The sizes where the name is cut today, with the name that was cut (30/11, the same over three runs). */
const CUT_TODAY: Record<string, RegExp> = {
  "360": /^unit name cut: «1202 · S1\.01» needs \d+px, shows \d+px$/,
};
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
    await openRecord(page);
    // Ledger -53: where the name is cut today the measure holds that exact cut, so the day it fits it turns red and
    // this entry is removed; everywhere else the name is whole.
    const cut = CUT_TODAY[info.project.name];
    const got = await nameCut(page);
    if (cut) expect(got).toMatch(cut);
    else expect(got).toBeNull();
  });

  test("break: a head narrowed until the name cannot fit is named", async ({ page }) => {
    await openRecord(page);
    await recordName(page).evaluate((el) =>
      Object.assign((el as HTMLElement).style, { flex: "none", maxWidth: "40px" }),
    );
    expect(await nameCut(page)).toMatch(/^unit name cut: «.+» needs \d+px, shows \d+px$/);
  });
});
