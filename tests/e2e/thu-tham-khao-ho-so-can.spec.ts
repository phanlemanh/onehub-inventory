// The trial pages of the two reference questions of the unit record (_acceptance/tham-khao-ho-so-can, AC-6 to AC-8):
// /proto/ho-so-can?thu=so-chinh-canh-gia shows the area and the unit kind under the price, hidden in edit;
// ?thu=phan-gap-duoc makes each section title fold its section. Without a trial, and on the product record for every
// role, neither shows. Every check is a function run on the page; its break case runs the same function on a page
// without the trial and pins the message.
import { expect, test, type Page } from "@playwright/test";

import { regionHydrated, rowsShown } from "./phone-list";

const SHOWCASE = "/proto/ho-so-can";
const PRODUCT = "/inventory";
const ROLES = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"] as const;

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');

/** Opens the third listing's record on `path` as `role`, as the template's own test does. */
async function openRecord(page: Page, path: string, role = "TeamLead"): Promise<void> {
  await page.goto(`${PRODUCT}?role=${role}`);
  await rowsShown(page);
  await regionHydrated(page);
  const id =
    (await page.locator("[data-record-open]").nth(2).getAttribute("data-record-open")) ?? "";
  await page.goto(`${path}${path.includes("?") ? "&" : "?"}role=${role}&record=${id}`);
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible();
}

/** Null when the record shows no trial: no key facts line and no section title that folds; else what shows. */
const trialShown = (page: Page) =>
  panel(page).evaluate((root) => {
    const shown = [];
    if (root.querySelector('[data-slot="record-key-facts"]'))
      shown.push("key facts under the price");
    if (root.querySelector('[data-slot="record-section-fold"]'))
      shown.push("section titles that fold");
    return shown.length === 0 ? null : `the record shows ${shown.join(" and ")}`;
  });

/**
 * Null when the line right under the status and price reads «<area> · <unit kind>» and both facts are the unit's own
 * (its «Căn» section shows them); else what is wrong.
 */
const keyFactsShown = (page: Page) =>
  panel(page).evaluate((root) => {
    const summary = root.querySelector('[data-slot="record-summary"]');
    const line = root.querySelector('[data-slot="record-key-facts"]');
    if (!summary || !line) return "no key facts under the price";
    if (summary.children[1] !== line)
      return "the key facts are not right under the status and the price";
    const facts = (line.textContent ?? "").split(" · ");
    if (facts.length === 0 || facts.some((fact) => !/^(\d+(,\d+)? m²|\d+PN|Studio)$/.test(fact)))
      return `the key facts read «${line.textContent}»`;
    const unit = root.querySelector('[data-slot="listing-unit"]')?.textContent ?? "";
    const stranger = facts.find((fact) => !unit.includes(fact));
    return stranger === undefined ? null : `«${stranger}» is not in the unit's section`;
  });

/** Null when every section title of the record is a fold button, all open; else what is wrong. */
const titlesFold = (page: Page) =>
  panel(page).evaluate((root) => {
    const titles = [...root.querySelectorAll("section[aria-label] h3")];
    if (titles.length === 0) return "the record has no section titles";
    const plain = titles.filter((h3) => !h3.querySelector('[data-slot="record-section-fold"]'));
    if (plain.length > 0) return "the section titles do not fold";
    const closed = titles.filter((h3) => h3.querySelector('[data-state="closed"]'));
    return closed.length === 0 ? null : `${closed.length} sections are folded on first sight`;
  });

/** How many elements each section holds beside its head, by its slot. */
const bodies = (page: Page) =>
  panel(page).evaluate((root) =>
    Object.fromEntries(
      [...root.querySelectorAll("section[aria-label]")].map((s) => [
        s.getAttribute("data-slot") ?? "",
        s.children.length - 1,
      ]),
    ),
  );

test.describe("AC-6 · without a trial the record is as it was", () => {
  for (const role of ROLES) {
    test(`AC-6 · the product record for ${role} shows no key facts and no folding titles`, async ({
      page,
    }) => {
      await openRecord(page, PRODUCT, role);
      expect(await trialShown(page)).toBeNull();
    });
  }

  for (const path of [SHOWCASE, `${SHOWCASE}?thu=khong-co`]) {
    test(`AC-6 · ${path} shows no key facts and no folding titles`, async ({ page }) => {
      await openRecord(page, path);
      expect(await trialShown(page)).toBeNull();
    });
  }

  test("AC-6 · break: a trial page is named", async ({ page }) => {
    await openRecord(page, `${SHOWCASE}?thu=so-chinh-canh-gia`);
    expect(await trialShown(page)).toBe("the record shows key facts under the price");
  });
});

test.describe("AC-7 · the key facts trial", () => {
  test("AC-7 · area and unit kind right under the price, hidden in edit", async ({ page }) => {
    await openRecord(page, `${SHOWCASE}?thu=so-chinh-canh-gia`);
    expect(await keyFactsShown(page)).toBeNull();
    await panel(page).locator('[data-slot="record-edit"]').click();
    await expect(panel(page).locator('[data-slot="record-key-facts"]')).toHaveCount(0);
  });

  test("AC-7 · break: the record without the trial is named", async ({ page }) => {
    await openRecord(page, SHOWCASE);
    expect(await keyFactsShown(page)).toBe("no key facts under the price");
  });
});

test.describe("AC-8 · the folding sections trial", () => {
  test("AC-8 · every section open at first; its title folds and unfolds it alone", async ({
    page,
  }) => {
    await openRecord(page, `${SHOWCASE}?thu=phan-gap-duoc`);
    expect(await titlesFold(page)).toBeNull();
    const before = await bodies(page);
    const unit = panel(page).locator(
      '[data-slot="listing-unit"] [data-slot="record-section-fold"]',
    );
    await unit.click();
    await expect(unit).toHaveAttribute("data-state", "closed");
    expect(await bodies(page)).toEqual({ ...before, "listing-unit": 0 });
    await unit.click();
    await expect(unit).toHaveAttribute("data-state", "open");
    expect(await bodies(page)).toEqual(before);
  });

  test("AC-8 · break: the record without the trial is named", async ({ page }) => {
    await openRecord(page, SHOWCASE);
    expect(await titlesFold(page)).toBe("the section titles do not fold");
  });
});
