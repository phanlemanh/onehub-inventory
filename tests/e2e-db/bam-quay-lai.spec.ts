// Row BL-1 (bam-quay-lai-giu-bo-loc) in the browser, on this lane's Postgres:
//   DB_LANE=<lane> DB_PORT=<port> npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/bam-quay-lai.spec.ts
// The browser's Back brings a list as it was left: the units, the words of the filter button and the address say one filter.
// One project is enough: every case opens its page at the width it needs. With BL1_WAYS=<file> the case «ways» writes what
// each way out did with typed words, which is how the code before this row was read.
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { statusLabel } from "../../src/lib/format";
import { LAYER_COPY } from "../../src/modules/company-config/ui/copy";
import { label } from "../../src/modules/company-config";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";
import { seedSampleInventory } from "../db/can-mau";
import { pickKeeper } from "../e2e/bang-hang-loc-nguoi-giu-buoc";
import { pressAnswer } from "../e2e/dung-yen";
import {
  closePhoneSheet,
  isPhone,
  openerCode,
  phoneFilterBox,
  regionReady,
} from "../e2e/phone-list";
import { chupAnh, pageReady, suaTrang } from "../e2e/sua-trang";
import {
  TYPE_WORD,
  columnsDrawn,
  litTab,
  typeButton,
  typeTab,
} from "../e2e/the-loai-hinh-bang-hang-buoc";
import { signInWithCode } from "./dang-nhap-vai";

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "1440", "each case opens the width it needs");
});

const RUN = `${process.env["E2E_DB_RUN"] ?? process.pid}-${process.env["TEST_WORKER_INDEX"] ?? 0}`;
const EMAIL = `bl1-${RUN}@example.test`;
const PERSON = "[Tên] quản trị";
const VIEW = "[Góc] thử";
const STATE = join(tmpdir(), `onehub-e2e-db-bl1-${RUN}.json`);
/** The sample company: 60 units, 8 of them not ready to offer; four units wait for the catalog, one of them matched. */
const ALL_UNITS = 60;
const INCOMPLETE = 8;
const LOST = "Back: not what was left";
/** The sample has flats alone: some units are of another type, so a type tab keeps a part of the list (row BHH2). */
const HOUSE = "Townhouse";
const HOUSES = 5;

test.beforeAll(async ({ browser }, info) => {
  if (info.project.name !== "1440") return;
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  try {
    const one = async (text: string, values: unknown[]) =>
      (await db.query<{ id: string }>(text, values)).rows[0]!.id;
    const company = await one("insert into companies (name) values ($1) returning id", [
      "[Sàn thử bấm quay lại]",
    ]);
    const id = await one("insert into identity.users (email, name) values ($1, $2) returning id", [
      EMAIL,
      PERSON,
    ]);
    await db.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, id, PERSON, ["CompanyAdmin", "ListAgent"]],
    );
    const { idOf } = await seedSampleInventory(db, company, { id, name: PERSON });
    // Of the listings in use (the grid does not draw the earlier ones of a unit), and of no status whose units a case
    // opens to type their floor: a townhouse has none.
    const houses = sampleInventoryData()
      .current.filter((l) => !["Active", "Incomplete"].includes(l.standardStatus))
      .slice(0, HOUSES);
    await db.query(
      "update listings set property_sub_type = $2, property_sub_type_source = 'Typed' where id = any($1)",
      [houses.map((l) => idOf(l.id)), HOUSE],
    );
    await db.query(
      "insert into saved_view (company_id, user_id, screen, name, view) values ($1, $2, 'inventory', $3, $4)",
      [company, id, VIEW, '{"filters":{},"sort":[],"grouped":false,"hidden":[]}'],
    );
    for (const code of ["[Mã] A-1", "[Mã] A-2", "[Mã] A-3"])
      await db.query("insert into company_pending_units (company_id, raw_code) values ($1, $2)", [
        company,
        code,
      ]);
    await db.query(
      `insert into company_pending_units (company_id, raw_code, unit_key, matched_at)
       select $1, '[Mã] A-4', unit_key, now() from catalog_units order by unit_key limit 1`,
      [company],
    );
  } finally {
    await db.end();
  }
  const context = await browser.newContext({ baseURL: info.project.use.baseURL! });
  await signInWithCode(await context.newPage(), EMAIL);
  await context.storageState({ path: STATE });
  await context.close();
});

const HEIGHT: Record<number, number> = { 1440: 900, 1024: 768, 414: 896, 360: 800 };
const pages: Page[] = [];
test.afterEach(async () => {
  for (const page of pages.splice(0)) await page.context().close();
});
async function open(browser: Browser, width: number, path: string, dark = false): Promise<Page> {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL!,
    storageState: STATE,
    viewport: { width, height: HEIGHT[width]! },
    colorScheme: dark ? "dark" : "light",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  pages.push(page);
  await page.goto(path);
  await still(page);
  return page;
}

const button = (page: Page) => page.locator('[data-slot="status-menu"]:visible').first();
const foot = (page: Page) => page.locator('[data-slot="region-footer-count"]:visible').first();
const record = (page: Page) => page.locator('[data-slot="record-panel"]:visible');
const question = (page: Page) => page.locator('[data-slot="record-leave"]:visible');
const query = (page: Page) => new URL(page.url()).searchParams;
const depth = (page: Page) => page.evaluate(() => history.length);

/** The three things that must say one filter, and which rows are drawn first. */
interface Seen {
  address: string;
  button: string;
  /** Every unit of the list, counted by its foot: the grid draws only the rows near the screen. */
  units: number;
  rows: string[];
}
async function look(page: Page): Promise<Seen> {
  const words = (await foot(page).count()) > 0 ? await foot(page).innerText() : null;
  const rows = await page
    .locator('[data-slot="data-region"]:visible [data-row-id]')
    .evaluateAll((els) => [...new Set(els.map((el) => el.getAttribute("data-row-id")!))]);
  return {
    address: new URL(page.url()).search,
    button: (await button(page).innerText()).trim(),
    units: words === null ? rows.length : Number(/\d+/.exec(words)?.[0] ?? NaN),
    rows,
  };
}
/** Waits until the page says the same thing for half a second: an effect may write the address after the first draw. */
async function still(page: Page): Promise<Seen> {
  await pageReady(page);
  if (/\/(inventory|settings\/pending-units)$/.test(new URL(page.url()).pathname)) {
    await regionReady(page);
    await expect(button(page)).toBeVisible();
    let last = "";
    let since = Date.now();
    for (const end = since + 15_000; Date.now() < end; await page.waitForTimeout(100)) {
      const now = JSON.stringify(await look(page));
      if (now !== last) [last, since] = [now, Date.now()];
      else if (Date.now() - since >= 500) break;
    }
    return JSON.parse(last) as Seen;
  }
  return { address: new URL(page.url()).search, button: "", units: 0, rows: [] };
}

/** Picks a line of the status list by its words; without words, the first line, which is every one. */
async function pick(page: Page, words?: string): Promise<Seen> {
  await button(page).click();
  const lines = page.getByRole("menuitemradio");
  await (words === undefined ? lines.first() : lines.filter({ hasText: words }).first()).click();
  await expect(lines).toHaveCount(0);
  return still(page);
}

/** Goes to another screen by a link on the page, as a person does, and comes back with Back. */
async function awayAndBack(page: Page, href = "/"): Promise<Seen> {
  const from = new URL(page.url()).pathname;
  await page.locator(`a[href="${href}"]:visible`).first().click();
  await page.waitForURL((url) => url.pathname === href);
  await pageReady(page);
  return goBack(page, from);
}
async function goBack(page: Page, to = "/inventory"): Promise<Seen> {
  await page.goBack();
  await page.waitForURL((url) => url.pathname === to);
  return still(page);
}

/** What was left is there again, and once more after a reload: the reload reads the address alone. */
async function sameAsLeft(page: Page, back: Seen, left: Seen): Promise<void> {
  expect(back, LOST).toEqual(left);
  await page.reload();
  expect(await still(page), "a reload: not what was left").toEqual(left);
}

const SCREENS = {
  pending: {
    path: "/settings/pending-units",
    filtered: "/settings/pending-units?match=waiting",
    words: LAYER_COPY.waiting,
    all: 4,
    some: 3,
  },
  inventory: {
    path: "/inventory",
    filtered: "/inventory?status=Incomplete",
    words: statusLabel("Incomplete"),
    all: ALL_UNITS,
    some: INCOMPLETE,
  },
};
/** Opens the screen and leaves it filtered, or read with a filter and the filter let go. */
async function leftAt(
  browser: Browser,
  width: number,
  { path, filtered, words, all, some }: (typeof SCREENS)["inventory"],
  picked: boolean,
): Promise<{ page: Page; left: Seen }> {
  const page = await open(browser, width, picked ? path : filtered);
  const before = await still(page);
  expect(before.units, "the list before").toBe(picked ? all : some);
  const left = await pick(page, picked ? words : undefined);
  expect(left.units, "the pick did not change the list").toBe(picked ? some : all);
  expect(left.button, "the pick did not change the button").not.toBe(before.button);
  expect(left.address, "the pick is not in the address").toBe(
    picked ? new URL(filtered, "http://x").search : "",
  );
  return { page, left };
}
const WAY = { picked: true, "let go": false };

for (const [name, screen] of Object.entries(SCREENS))
  for (const width of [360, 414, 1024, 1440])
    for (const [way, picked] of Object.entries(WAY))
      test(`${name} · ${width}: the filter ${way}, another screen, Back`, async ({ browser }) => {
        const { page, left } = await leftAt(browser, width, screen, picked);
        await sameAsLeft(page, await awayAndBack(page), left);
      });
for (const [way, picked] of Object.entries(WAY))
  test(`pending · 1440: the filter ${way}, the settings part beside it, Back`, async ({
    browser,
  }) => {
    const { page, left } = await leftAt(browser, 1440, SCREENS.pending, picked);
    // The same page file draws both parts.
    await sameAsLeft(page, await awayAndBack(page, "/settings/fee-schedule"), left);
  });

const COLUMN = '[data-slot="app-shell-second-column"]';
const placeLinks = (page: Page) => page.locator(`${COLUMN} a[href*="place="]:visible`);
async function pickPlace(page: Page, building = false): Promise<Seen> {
  await placeLinks(page).first().click();
  await expect.poll(() => query(page).has("place"), { message: "the place" }).toBe(true);
  if (!building) return still(page);
  const project = query(page).getAll("place").join();
  await placeLinks(page).nth(1).click();
  await expect.poll(() => query(page).getAll("place").join()).not.toBe(project);
  return still(page);
}
async function typeFilter(page: Page, column: string, value: string): Promise<Seen> {
  if (isPhone(page)) {
    await (await phoneFilterBox(page, column)).fill(value);
    await closePhoneSheet(page);
  } else await page.getByLabel(GRID_COPY.sheet.filterLabel(column)).first().fill(value);
  return still(page);
}
const words = (page: Page) => typeFilter(page, label("Unit"), "S1.01");
const number = (page: Page) => typeFilter(page, label("ListPrice"), "<=5");
const keeper = async (page: Page) => {
  await pickKeeper(page, PERSON);
  return still(page);
};
const incomplete = (page: Page) => pick(page, statusLabel("Incomplete"));
/** The tab of a type, or the button that stands for the tabs where there is no room for them. */
const houses = async (page: Page) => {
  if (await typeTab(page, HOUSE).isVisible()) await typeTab(page, HOUSE).click();
  else {
    await typeButton(page).click();
    await page.getByRole("menuitemradio", { name: TYPE_WORD[HOUSE] }).click();
    await expect(page.getByRole("menuitemradio")).toHaveCount(0);
  }
  const now = await still(page);
  expect(now.units, "control: the tab keeps the units of its type").toBe(HOUSES);
  return now;
};
/** What a type tab says beside its filter: the tab lit, the button's words and the columns it leaves on the grid. */
const typeSaid = async (page: Page) => ({
  tab: await litTab(page),
  button: (await typeButton(page).count()) > 0 ? await typeButton(page).innerText() : null,
  columns: await columnsDrawn(page),
});
/** Every kind of filter the inventory keeps in its address, and how a person puts it on. */
const KINDS: Record<
  string,
  { put: (page: Page) => Promise<Seen>; wide?: true; said?: (page: Page) => Promise<unknown> }
> = {
  // A phone has no second column: there a place comes with a link and stays after the status that came with it is dropped.
  project: { put: (page) => pickPlace(page), wide: true },
  building: { put: (page) => pickPlace(page, true), wide: true },
  words: { put: words },
  number: { put: number },
  keeper: { put: keeper },
  "a type tab": { put: houses, said: typeSaid },
  "three kinds": {
    put: async (page) => {
      await words(page);
      await number(page);
      return pick(page, statusLabel("Active"));
    },
  },
};
for (const [kind, { put, wide, said }] of Object.entries(KINDS))
  for (const width of [1440, 360])
    test(`kinds · ${width}: ${kind}, another screen, Back`, async ({ browser }) => {
      const phone = width === 360;
      let page = await open(browser, phone && wide ? 1440 : width, "/inventory");
      const all = await still(page);
      let left = await put(page);
      if (phone && wide) {
        // The place by its link, with a status the person then drops.
        page = await open(browser, width, `/inventory${left.address}&status=Incomplete`);
        left = await pick(page);
      }
      expect(all.units).toBe(ALL_UNITS);
      expect(left.units, "the filter keeps every unit").toBeLessThan(ALL_UNITS);
      expect(left.units, "the filter keeps no unit").toBeGreaterThan(0);
      expect(left.address, "the filter is not in the address").not.toBe("");
      const leftSaid = await said?.(page);
      const back = await awayAndBack(page);
      expect(back, LOST).toEqual(left);
      expect(await said?.(page), LOST).toEqual(leftSaid);
      // Opened from its address alone, the page says the same.
      const read = await open(browser, width, `/inventory${left.address}`);
      expect(await still(read), "its address does not open it").toEqual(left);
    });

/** In the name of two buildings and in no unit code: the box lists units first, and only eight answers. */
const SOME_BUILDING = "MAU";
/** A search in the box at the head of the page: its first answer of `kind`. */
async function search(page: Page, kind: "unit" | "building"): Promise<void> {
  const text =
    kind === "building"
      ? SOME_BUILDING
      : await openerCode(page.locator("[data-record-open]:visible").first());
  await expect(page.locator('[data-slot="unit-jump"][data-ready]')).toHaveCount(1);
  await page.locator('[data-slot="unit-jump"] button:visible').first().click();
  const box = page.locator('[data-slot="unit-jump-palette"]');
  await box.getByRole("combobox").fill(text);
  const word = kind === "unit" ? text : label("Building");
  await box.getByRole("option").filter({ hasText: word }).first().click();
  await page.waitForURL(kind === "unit" ? /unit=|record=/ : /building=/);
}
async function openView(page: Page): Promise<void> {
  await page.locator('[data-slot="views-button"]:visible').first().click();
  await page.locator('[data-slot="views-list"]').getByRole("link", { name: VIEW }).click();
  await page.waitForURL(/view=/);
}
/** Back until the address is the one that was left: a search that finds one unit also opens its record. */
async function backTo(page: Page, left: Seen): Promise<Seen> {
  let now = await still(page);
  expect(now.address, "still on the address that was left").not.toBe(left.address);
  for (let n = 0; n < 3 && now.address !== left.address; n++) now = await goBack(page);
  return now;
}
const SAME_SCREEN: Record<string, (page: Page) => Promise<void>> = {
  "a unit searched for": (page) => search(page, "unit"),
  "a building searched for": (page) => search(page, "building"),
  "a saved view": openView,
};
for (const [what, go] of Object.entries(SAME_SCREEN))
  for (const width of [1440, 360])
    for (const [way, picked] of Object.entries(WAY))
      test(`same-screen · ${width}: the filter ${way}, ${what}, Back`, async ({ browser }) => {
        const { page, left } = await leftAt(browser, width, SCREENS.inventory, picked);
        await go(page);
        const back = await backTo(page, left);
        await expect(record(page), "the record found stayed open").toHaveCount(0);
        await sameAsLeft(page, back, left);
      });
const everyUnit = (page: Page) => page.locator(`${COLUMN} a[href="/inventory"]:visible`).first();
test("same-screen · 1440: a project picked, «Tất cả hàng», Back", async ({ browser }) => {
  const page = await open(browser, 1440, "/inventory");
  const left = await pickPlace(page);
  await everyUnit(page).click();
  await page.waitForURL((url) => url.search === "");
  expect((await still(page)).units).toBe(ALL_UNITS);
  await sameAsLeft(page, await goBack(page), left);
});

/** The inventory's own entry of the navigation, not the first entry of the second column. */
const entry = (page: Page) =>
  page
    .locator('a[href="/inventory"]:visible')
    .and(page.locator(`:not(${COLUMN} a)`))
    .first();
const FILTERS = { "a status": incomplete, "a column": words, "a type tab": houses };
for (const [what, put] of Object.entries(FILTERS))
  for (const width of [1440, 360])
    test(`nav-entry · ${width}: ${what} on, the entry of the inventory pressed`, async ({
      browser,
    }) => {
      const page = await open(browser, width, "/inventory");
      const all = await still(page);
      const left = await put(page);
      expect(left.units).toBeLessThan(ALL_UNITS);
      await entry(page).click();
      await page.waitForURL((url) => url.search === "");
      expect(await still(page), "list does not match the address").toEqual(all);
      const other = await pick(page, statusLabel("Active"));
      expect(other.units).not.toBe(left.units);
      await sameAsLeft(page, await goBack(page), left);
    });

async function typeFloor(page: Page): Promise<Locator> {
  const field = record(page).locator('[data-edit-field="floor"]:visible');
  await field.fill("123");
  return field;
}
/** Opens the first unit of the list and types in its edit; returns the field. */
async function typeInRecord(page: Page): Promise<Locator> {
  await page.locator("[data-record-open]:visible").first().click();
  await expect(record(page)).toBeVisible();
  await record(page).locator('[data-slot="record-edit"]').click();
  return typeFloor(page);
}
test("nav-entry · 1440: words typed in the open unit are asked about first", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await incomplete(page);
  const field = await typeInRecord(page);
  const left = await still(page);
  await entry(page).click();
  await expect(question(page), "typed note lost").toBeVisible();
  await page.locator('[data-slot="record-leave-stay"]').click();
  await expect(question(page)).toHaveCount(0);
  expect(await still(page)).toEqual(left);
  await expect(field, "typed note lost").toHaveValue("123");
  await entry(page).click();
  await pressAnswer(page.locator('[data-slot="record-leave-drop"]'));
  await page.waitForURL((url) => url.search === "");
  expect((await still(page)).units, "list does not match the address").toBe(ALL_UNITS);
  await expect(record(page)).toHaveCount(0);
});
test("nav-entry · 1440: a unit open and nothing typed, nothing is asked", async ({ browser }) => {
  const page = await open(browser, 1440, "/inventory");
  await incomplete(page);
  await page.locator("[data-record-open]:visible").first().click();
  await expect(record(page)).toBeVisible();
  await entry(page).click();
  await page.waitForURL((url) => url.search === "");
  expect((await still(page)).units, "list does not match the address").toBe(ALL_UNITS);
  await expect(question(page)).toHaveCount(0);
});

for (const width of [1440, 360])
  test(`ways-on · ${width}: Back, Back, then Forward`, async ({ browser }) => {
    const page = await open(browser, width, "/inventory");
    const first = await incomplete(page);
    await entry(page).click();
    await page.waitForURL((url) => url.search === "");
    await still(page);
    const second = await pick(page, statusLabel("Active"));
    await page.locator('a[href="/"]:visible').first().click();
    await page.waitForURL((url) => url.pathname === "/");
    await pageReady(page);
    expect(await goBack(page), LOST).toEqual(second);
    expect(await goBack(page), LOST).toEqual(first);
    await page.goForward();
    expect(await still(page), "Forward: not what was left").toEqual(second);
  });
for (const width of [1440, 360])
  test(`ways-on · ${width}: a call logged after Back, words typed while the page is read again`, async ({
    browser,
  }) => {
    const page = await open(browser, width, "/inventory");
    // Only the keeper of a unit logs its calls.
    await keeper(page);
    const left = await pick(page, statusLabel("Active"));
    expect(await awayAndBack(page), LOST).toEqual(left);
    await page.locator("[data-record-open]:visible").first().click();
    await record(page).locator('[data-slot="record-call-open"]:visible').click();
    // The page is read again after the call: that answer waits until something is typed.
    let release = () => {};
    const held = new Promise<void>((ok) => (release = ok));
    let reads = 0;
    await page.route(/\/inventory\?.*_rsc=/, async (route) => {
      reads++;
      await held;
      await route.continue();
    });
    const saved = page.waitForResponse(
      (r) => r.request().method() !== "GET" && r.url().includes("/api/v1/listings/"),
    );
    await page.locator('[data-call-choice="keep"]:visible').click();
    // The call has the record's place on a wide screen, and a sheet of its own on a phone.
    const save = page.getByRole("button", { name: CALL_COPY.save, exact: true });
    await page.locator('[data-slot="call-save"]:visible').or(save).first().click();
    expect((await saved).ok(), "control: the call was not saved").toBe(true);
    await expect.poll(() => reads, { message: "the page was not read again" }).toBeGreaterThan(0);
    await record(page).locator('[data-slot="record-edit"]:visible').click();
    const field = await typeFloor(page);
    const answered = page.waitForResponse(/_rsc=/);
    release();
    await answered;
    const now = await still(page);
    await expect(field, "typed note lost").toHaveValue("123");
    await expect(record(page)).toBeVisible();
    expect(new URLSearchParams(now.address).get("status")).toBe("Active");
    expect(now.button).toBe(left.button);
  });
test("ways-on · 1440: the lit entry of the second column pressed again after Back", async ({
  browser,
}) => {
  const from = await open(browser, 1440, "/inventory");
  const { address, units } = await pickPlace(from);
  const page = await open(browser, 1440, `/inventory${address}`);
  const left = await incomplete(page);
  expect(left.units).toBeLessThan(units);
  expect(await awayAndBack(page), LOST).toEqual(left);
  const steps = await depth(page);
  await page.locator(`${COLUMN} a[aria-current]:visible`).last().click();
  const now = await still(page);
  expect(now.units, "the lit entry did not open afresh").toBe(units);
  expect(now.address, "the lit entry did not open afresh").toBe(address);
  expect(await depth(page)).toBe(steps);
});
const sortOf = (page: Page) =>
  page.locator('th[data-col-id="Listing.listPrice"]').first().getAttribute("aria-sort");
test("ways-on · 1440: «Tất cả hàng» keeps the sort", async ({ browser }) => {
  const page = await open(browser, 1440, "/inventory");
  await page
    .locator('th[data-col-id="Listing.listPrice"] [data-slot="sheet-header"] button')
    .first()
    .click();
  await page.getByRole("menuitem", { name: "Tăng dần" }).click();
  await pickPlace(page);
  expect(await sortOf(page)).toBe("ascending");
  await everyUnit(page).click();
  await page.waitForURL((url) => url.search === "");
  expect((await still(page)).units).toBe(ALL_UNITS);
  expect(await sortOf(page), "the sort went").toBe("ascending");
  await incomplete(page);
  const steps = await depth(page);
  await everyUnit(page).click();
  expect((await still(page)).units).toBe(ALL_UNITS);
  expect(await depth(page), "a step of Back more").toBe(steps);
});
test("ways-on · 1440: Back that closes a unit keeps the filter picked beside it", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await page.locator("[data-record-open]:visible").first().click();
  await expect(record(page)).toBeVisible();
  // The first unit is being traded: with any other status it leaves the list, and its record closes with it.
  const picked = await pick(page, statusLabel("Pending"));
  expect(picked.units).toBeLessThan(ALL_UNITS);
  await expect(record(page), "control: the unit left the list").toBeVisible();
  await page.goBack();
  await expect(record(page)).toHaveCount(0);
  const now = await still(page);
  expect([now.units, now.button], "the filter picked beside the unit went").toEqual([
    picked.units,
    picked.button,
  ]);
});
test("ways-on · 1440: a filter typed and taken away fast keeps its box", async ({ browser }) => {
  const page = await open(browser, 1440, "/inventory");
  const box = page.getByLabel(GRID_COPY.sheet.filterLabel(label("Unit"))).first();
  await suaTrang(box, (el: Element) => el.setAttribute("data-mine", ""));
  await box.focus();
  await page.keyboard.type("S1", { delay: 15 });
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("1", { delay: 15 });
  await still(page);
  await expect(page.locator("[data-mine]"), "the box was drawn anew").toBeFocused();
  await expect(page.locator("[data-mine]")).toHaveValue("1");
});

/**
 * The boxes that write the address at each key. No unit has the words and the browser is not slowed: that is the typing that
 * lost the box while the grid kept its address with `useState`. Slowed four times, the same cases were green on that code.
 */
const BOXES: Record<
  string,
  { width: number; box: (page: Page) => Promise<Locator>; words: string }
> = {
  unit: { width: 1440, box: filterBox("Unit"), words: "zzz" },
  building: { width: 1440, box: filterBox("Building"), words: "khong-co" },
  price: { width: 1440, box: filterBox("ListPrice"), words: "<=0" },
  "unit in the sheet": {
    width: 360,
    box: (page) => phoneFilterBox(page, label("Unit")),
    words: "zzz",
  },
};
function filterBox(name: Parameters<typeof label>[0]) {
  return async (page: Page) => page.getByLabel(GRID_COPY.sheet.filterLabel(label(name))).first();
}
for (const [name, { width, box, words }] of Object.entries(BOXES))
  test(`ways-on · ${width}: words typed fast in the filter, ${name}, keep their box`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const page = await open(browser, width, "/inventory");
    const typed = await box(page);
    await suaTrang(typed, (el: Element) => el.setAttribute("data-mine", ""));
    const mine = page.locator("[data-mine]");
    // Twice over: the fault shows by the pace of the keys, one round in two.
    for (const delay of [15, 30, 40, 15, 30, 40]) {
      await typed.focus();
      await page.keyboard.press("ControlOrMeta+a");
      await page.keyboard.press("Backspace");
      await page.keyboard.type(words, { delay });
      for (let n = 0; n < words.length; n++) await page.keyboard.press("Backspace", { delay: 5 });
      await page.keyboard.type(words, { delay });
      await page.waitForTimeout(500);
      await expect(mine, `the box typed in was drawn anew, a key each ${delay} ms`).toBeFocused();
      await expect(mine, `keys lost, a key each ${delay} ms`).toHaveValue(words);
    }
  });

/** Every way out of an address with words typed in the open unit, and what the code before this row did with them,
 * read on 27/12/2026 with BL1_WAYS. The ones that lost them are a known limit of canh-mot-khoi-mot-kieu. */
const WAYS_OUT: Record<string, { go: (page: Page) => Promise<unknown>; before: "kept" | "lost" }> =
  {
    "the entry of the inventory": { go: (page) => entry(page).click(), before: "kept" },
    "«Tất cả hàng», a status on": { go: (page) => everyUnit(page).click(), before: "lost" },
    "a project": { go: (page) => placeLinks(page).first().click(), before: "lost" },
    "another status": {
      go: async (page) => {
        await button(page).click();
        await page
          .getByRole("menuitemradio")
          .filter({ hasText: statusLabel("Active") })
          .click();
      },
      before: "lost",
    },
    "a saved view": {
      go: async (page) => {
        await page.locator('[data-slot="views-button"]:visible').first().click();
        await page.locator('[data-slot="views-list"]').getByRole("link", { name: VIEW }).click();
      },
      before: "lost",
    },
    "a building searched for": {
      go: async (page) => {
        await page.locator('[data-slot="unit-jump"] button:visible').first().click();
        const box = page.locator('[data-slot="unit-jump-palette"]');
        await box.getByRole("combobox").fill(SOME_BUILDING);
        await box
          .getByRole("option")
          .filter({ hasText: label("Building") })
          .first()
          .click();
      },
      before: "lost",
    },
    "Back over the unit": { go: (page) => page.goBack(), before: "lost" },
  };
test("ways-on · 1440: a way out that kept typed words before this row still does", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const did: Record<string, string> = {};
  for (const [way, { go }] of Object.entries(WAYS_OUT)) {
    const page = await open(browser, 1440, "/inventory");
    await incomplete(page);
    const field = await typeInRecord(page);
    await go(page);
    await page.waitForTimeout(1_000);
    await still(page);
    const kept = (await field.count()) > 0 && (await field.inputValue()) === "123";
    did[way] = (await question(page).count()) > 0 ? "asked" : kept ? "kept" : "lost";
    await page.context().close();
    pages.pop();
  }
  const out = process.env["BL1_WAYS"];
  if (out) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(did, null, 2));
    return;
  }
  for (const [way, { before }] of Object.entries(WAYS_OUT))
    if (before !== "lost") expect(did[way], `typed note lost: ${way}`).not.toBe("lost");
});

test("shots · the lists as they were left and as Back brings them", async ({ browser }) => {
  const folder = process.env["BL1_SHOTS"];
  test.skip(!folder, "drawn for a person to look at");
  test.setTimeout(240_000);
  mkdirSync(folder!, { recursive: true });
  const told: string[] = [];
  const ways = {
    "can-cho-khop": SCREENS.pending,
    "bang-hang": SCREENS.inventory,
    "bang-hang-goc-nhin": SCREENS.inventory,
  };
  for (const [name, screen] of Object.entries(ways))
    for (const [width, dark] of [
      [1440, false],
      [360, true],
    ] as const) {
      const page = await open(browser, width, screen.path, dark);
      const left = await pick(page, screen.words);
      const shoot = async (when: string) => {
        const file = `${name}-${width}-${when}.png`;
        await chupAnh(page, { path: join(folder!, file) });
        told.push(`${file}\t${new URL(page.url()).pathname}${new URL(page.url()).search}`);
      };
      await shoot("luc-roi");
      if (name.endsWith("goc-nhin")) {
        await openView(page);
        await backTo(page, left);
      } else await awayAndBack(page);
      await shoot("quay-lai");
    }
  writeFileSync(join(folder!, "dia-chi.txt"), `${told.join("\n")}\n`);
});
