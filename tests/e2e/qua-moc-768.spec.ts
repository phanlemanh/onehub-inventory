// Words typed in the unit record while the width goes past the phone's 768 px and back (a tablet turned, a window made
// narrow): the record's frame changes, its body does not start afresh (tests/qua-moc-768.test.tsx has every body, on
// jsdom). What only a browser shows is here: the focus as the body moves, and what opens from the body in both frames —
// one backdrop, and a press on it that puts that box away and leaves the record.
import { expect, test, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { OWNER_COPY } from "../../src/modules/contacts/ui/owner-copy";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { pageReady } from "./sua-trang";

/** Sample listings on offer: one the viewer keeps, with an owner. */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
const TYPED = "2 tỷ 8";
const HIGH = 900;
const WAYS = [
  [1100, 700, 1100],
  [700, 1100, 700],
] as const;

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
const shape = (page: Page) => expect(panel(page));
const goTo = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: HIGH });
  await shape(page).toHaveAttribute("data-record-layout", width < 768 ? "screen" : /float|pinned/);
  await dungYen(page);
};
async function openRecord(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: HIGH });
  await page
    .context()
    .addCookies([{ name: "app_shell_cot2", value: "0", url: "http://127.0.0.1" }]);
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
  await regionReady(page);
  await pageReady(page);
  await shape(page).toHaveAttribute("data-record-id", KEPT);
  await dungYen(page);
}
/** The backdrops a person sees now. */
const backdrops = (page: Page) =>
  page.locator('[data-slot$="overlay"]:visible, [data-slot$="backdrop"]:visible');

test.skip(({ viewport }) => viewport?.width !== 1440, "it sets widths of its own");

for (const way of WAYS)
  test(`edit: words, mode and focus stay, ${way.join(" → ")}`, async ({ page }) => {
    await openRecord(page, way[0]);
    await panel(page).locator('[data-slot="record-edit"]').click();
    const price = page.locator("#record-edit-listPrice");
    await price.fill(TYPED);
    for (const width of way.slice(1)) {
      await goTo(page, width);
      await expect(price, `at ${width}`).toHaveValue(TYPED);
      await expect(price, `the focus at ${width}`).toBeFocused();
    }
    await page.keyboard.press("End");
    await page.keyboard.type("5");
    await expect(price, "typing goes on").toHaveValue(`${TYPED}5`);
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-slot="record-leave"]')).toBeVisible();
  });

test("call: the note and the choice stay, 1100 → 700 → 1100", async ({ page }) => {
  await openRecord(page, 1100);
  await page.locator('[data-slot="record-call-open"]').click();
  const note = page.locator('[data-call-field="note"]');
  await page.locator('[data-call-choice="keep"]').click();
  await note.fill(TYPED);
  for (const width of [700, 1100]) {
    await goTo(page, width);
    await expect(note, `at ${width}`).toHaveValue(TYPED);
    await expect(page.locator('[data-call-choice="keep"]')).toHaveAttribute("aria-pressed", "true");
  }
});

for (const [from, to] of [
  [1100, 1100],
  [700, 1100],
  [700, 700],
  [1100, 700],
] as const)
  test(`a question opened from the body, record opened at ${from}, now ${to}: one backdrop, and a press on it leaves the record`, async ({
    page,
  }) => {
    await openRecord(page, from);
    if (to !== from) await goTo(page, to);
    const line = page.locator('[data-slot="record-owner"] [data-slot="owner-line"]').first();
    const name = (await line.locator("span").first().textContent())!.trim();
    await page
      .locator('[data-slot="record-owner"]')
      .getByRole("button", { name: OWNER_COPY.moreOn(name) })
      .click();
    await page.getByRole("menuitem", { name: label("RemoveListingOwner") }).click();
    const asked = page.locator('[data-slot="confirm-change"]');
    await expect(asked).toBeVisible();
    await dungYen(page);
    await expect(backdrops(page)).toHaveCount(1);
    await page.mouse.click(8, 8);
    await expect(asked, "a press on the backdrop puts the question away").toHaveCount(0);
    await expect(backdrops(page)).toHaveCount(0);
    await expect(panel(page), "the press closed the record too").toBeVisible();
  });

for (const width of [1100, 700])
  test(`a list opened in the edit state at ${width}, after the frame changed: a press outside closes the list alone`, async ({
    page,
  }) => {
    await openRecord(page, width === 700 ? 1100 : 700);
    await panel(page).locator('[data-slot="record-edit"]').click();
    await goTo(page, width);
    await page.locator("#record-edit-furnished").click();
    await expect(page.getByRole("option").first()).toBeVisible();
    await panel(page)
      .locator('[data-slot="record-panel-header"]')
      .click({ position: { x: 5, y: 5 }, force: true });
    await expect(page.getByRole("option")).toHaveCount(0);
    await expect(panel(page)).toBeVisible();
    await expect(page.locator("#record-edit-furnished")).toBeVisible();
  });
