// Row go-chu-khong-chon-nham on this lane's Postgres: the two lists a sample company has no cell for, the fee of a listing
// and what a spelling stands for. Letters typed in them leave the database as it was; an arrow and Enter change it.
//   DB_LANE=<lane> DB_PORT=<port> npx playwright test -c playwright.db.config.ts tests/e2e-db/go-chu-khong-chon-nham.spec.ts
import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { layerPartHref } from "../../src/modules/company-config/ui/copy";
import { companyListingId } from "../db/can-mau";
import { openDisplay } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";
import { regionReady } from "../e2e/phone-list";
import { pageReady } from "../e2e/sua-trang";
import {
  CHUAN_HOA_COMPANY,
  chuanHoaState,
  keepChuanHoaSessions,
  makeChuanHoaCompany,
  owner,
} from "./chuan-hoa-san";

/** Sample id of the unit 0602 of S1.02, a sale with a price (tests/db/can-mau.ts). */
const SAMPLE = "4d415500-0001-4000-8000-000000000008";
const options = (page: Page) => page.locator('[data-slot="cell-editor"]').getByRole("option");

const company = async () =>
  (await owner<{ id: string }>("select id from companies where name = $1", [CHUAN_HOA_COMPANY]))[0]
    ?.id;
const one = async (sql: string, values: unknown[]) =>
  (await owner<{ v: string }>(sql, values))[0]!.v;

async function as(browser: Browser, role: Role): Promise<Page> {
  const context = await browser.newContext({
    storageState: chuanHoaState(role),
    viewport: { width: 1440, height: 900 },
  });
  return context.newPage();
}

type Place = {
  role: Role;
  /** Puts the value the case starts from, which is not the first row of the list. */
  start: () => Promise<unknown>;
  kept: () => Promise<string>;
  /** How many writes the database has had there. */
  writes: () => Promise<string>;
  cell: (page: Page) => Promise<Locator>;
  /** How many arrows down, and the value that row stands for. */
  down: number;
  then: string;
};
const FEE: Place = {
  role: "ListAgent",
  start: async () =>
    owner("update listings set fee_inclusion = 'Excluded' where id = $1", [
      companyListingId((await company())!, SAMPLE),
    ]),
  kept: async () =>
    one("select fee_inclusion as v from listings where id = $1", [
      companyListingId((await company())!, SAMPLE),
    ]),
  writes: async () =>
    one("select version::text as v from listings where id = $1", [
      companyListingId((await company())!, SAMPLE),
    ]),
  cell: async (page) => {
    await page.goto("/inventory");
    await regionReady(page);
    await openDisplay(page);
    const shown = page.getByRole("menuitemcheckbox", { name: label("FeeInclusion"), exact: true });
    if ((await shown.getAttribute("aria-checked")) !== "true") await shown.click();
    await page.keyboard.press("Escape");
    const id = companyListingId((await company())!, SAMPLE);
    return page.locator(`tr[data-row-id="${id}"] td[data-col-id="Listing.feeInclusion"]`).first();
  },
  down: 0,
  then: "Included",
};
const SPELLING: Place = {
  role: "CompanyAdmin",
  start: async () =>
    owner("update company_value_aliases set value = 'Hold' where company_id = $1", [
      await company(),
    ]),
  kept: async () =>
    one("select value as v from company_value_aliases where company_id = $1", [await company()]),
  writes: async () =>
    one("select count(*)::text as v from admin_events where company_id = $1", [await company()]),
  cell: async (page) => {
    await page.goto(layerPartHref("aliases"));
    await expect(page.locator('[data-part="aliases"][data-state="ready"]')).toBeVisible();
    return page.locator('tr[data-row-id] td[data-col-id="CompanyValueAlias.value"]').first();
  },
  down: 1,
  then: "Active",
};

test.describe.configure({ mode: "default" });
test.skip(() => test.info().project.name !== "1440", "one width: the keys are the same at all");
test.beforeAll(async ({ browser }, info) => {
  if (info.project.name !== "1440") return;
  if (!(await company())) await makeChuanHoaCompany();
  await keepChuanHoaSessions(browser);
});

for (const [name, place] of Object.entries({ "the fee of a listing": FEE, "a spelling": SPELLING }))
  test(`${name}: letters with spaces leave the database alone, a key that goes to a row changes it`, async ({
    browser,
  }) => {
    await place.start();
    const was = await place.kept();
    const before = Number(await place.writes());
    const page = await as(browser, place.role);
    const cell = await place.cell(page);
    await pageReady(page);
    await cell.scrollIntoViewIfNeeded();
    for (const typedOver of [false, true]) {
      await cell.click({ position: { x: 3, y: 3 } });
      await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
      if (!typedOver) {
        await page.keyboard.press("Enter");
        await expect(options(page).first()).toBeFocused();
      }
      await page.keyboard.type("Ngung han roi", { delay: 30 });
      await page.keyboard.press("Enter");
      // Long enough for a request to come back.
      await page.waitForTimeout(1_000);
      expect(await place.kept(), "letters typed in the list were saved as a value").toBe(was);
      expect(Number(await place.writes()), "letters typed in the list wrote something").toBe(
        before,
      );
      await expect(options(page).first(), "the list lost the keyboard").toBeFocused();
      await page.keyboard.press("Escape");
      await expect(options(page)).toHaveCount(0);
    }
    await page.keyboard.press("Enter");
    await expect(options(page).first()).toBeFocused();
    for (let n = 0; n < place.down; n += 1) await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect.poll(place.kept, { message: "Enter saved nothing" }).toBe(place.then);
    // A second write of the same press would come right after the first.
    await page.waitForTimeout(1_000);
    expect(Number(await place.writes()), "one press wrote more than once").toBe(before + 1);
    await page.context().close();
  });

test("the fee of a listing: pressing the cell of another row closes the list and writes nothing", async ({
  browser,
}) => {
  await FEE.start();
  const [was, before] = [await FEE.kept(), await FEE.writes()];
  const page = await as(browser, FEE.role);
  const cell = await FEE.cell(page);
  await pageReady(page);
  await cell.scrollIntoViewIfNeeded();
  await cell.click({ position: { x: 3, y: 3 } });
  await page.keyboard.press("Enter");
  await expect(options(page).first()).toBeFocused();
  // The list hangs over the rows under its cell: the row above is free of it.
  const above = cell.locator(
    'xpath=ancestor::tr[1]/preceding-sibling::tr[1]/td[@data-col-id="Listing.feeInclusion"]',
  );
  await above.click({ position: { x: 3, y: 3 } });
  await expect(options(page), "the list stayed open over another cell").toHaveCount(0);
  await expect(above).toHaveAttribute("data-cell-focused", /.*/);
  await page.waitForTimeout(1_000);
  expect([await FEE.kept(), await FEE.writes()], "a press on another row wrote a value").toEqual([
    was,
    before,
  ]);
  await page.context().close();
});

test("a spelling: pressing the cell of another row closes the list, and a list saves for the row it was opened on", async ({
  browser,
}) => {
  const id = await company();
  const SECOND = "[MAU] tam ngung";
  await owner(
    `insert into company_value_aliases (company_id, field, raw, raw_fold, value)
     values ($1, 'Listing.standardStatus', $2, $2, 'Hold') on conflict do nothing`,
    [id, SECOND],
  );
  await owner("update company_value_aliases set value = 'Hold' where company_id = $1", [id]);
  const stand = async () =>
    Object.fromEntries(
      (
        await owner<{ id: string; value: string }>(
          "select id, value from company_value_aliases where company_id = $1",
          [id],
        )
      ).map((row) => [row.id, row.value]),
    );
  try {
    const page = await as(browser, "CompanyAdmin");
    await page.goto(layerPartHref("aliases"));
    await expect(page.locator('[data-part="aliases"][data-state="ready"]')).toBeVisible();
    await pageReady(page);
    const cells = page.locator('tr[data-row-id] td[data-col-id="CompanyValueAlias.value"]');
    await expect(cells).toHaveCount(2);
    const idOf = (nth: number) =>
      cells.nth(nth).locator("xpath=ancestor::tr[1]").getAttribute("data-row-id");
    const [first, second] = [(await idOf(0))!, (await idOf(1))!];

    await cells.nth(0).click({ position: { x: 3, y: 3 } });
    await page.keyboard.press("Enter");
    await expect(options(page).first()).toBeFocused();
    // The list hangs over the rows under its cell: the press goes to the end of the other cell that is free of it.
    const other = (await cells.nth(1).boundingBox())!;
    const list = (await page.getByRole("listbox").boundingBox())!;
    const x = Math.max(other.x, list.x + list.width) + 8;
    const beside = x < other.x + other.width - 4;
    await page.mouse.click(beside ? x : other.x - 12, other.y + other.height / 2);
    await page.waitForTimeout(400);
    const left = await options(page).count();
    // Whoever sees a list over a cell presses a row of it: what is written then is what matters.
    if (left > 0) await options(page).nth(1).click();
    await page.waitForTimeout(1_000);
    expect(await stand(), "a list left open wrote to the row it was opened on").toEqual({
      [first]: "Hold",
      [second]: "Hold",
    });
    expect(left, "the list stayed open over another cell").toBe(0);

    // Opened on the second row, it writes there and nowhere else.
    await cells.nth(1).dblclick({ position: { x: 3, y: 3 } });
    await options(page).nth(1).click();
    await expect.poll(stand, { message: "the row the list was opened on" }).toEqual({
      [first]: "Hold",
      [second]: "Active",
    });
    await page.context().close();
  } finally {
    await owner("delete from company_value_aliases where company_id = $1 and raw = $2", [
      id,
      SECOND,
    ]);
  }
});
