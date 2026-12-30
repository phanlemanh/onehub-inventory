// Row BL-1 (bam-quay-lai-giu-bo-loc) in the browser, on this lane's Postgres:
//   DB_LANE=<lane> DB_PORT=<port> npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/bam-quay-lai.spec.ts
// The browser's Back brings a list as it was left: the units, the words of the filter button and the address say one filter.
// One project is enough: every case opens its page at the width it needs. With BL1_WAYS=<file> the case «ways» writes what
// each way out did with typed words, which is how the code before this row was read.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer, type AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import { APP_DB_URL, DB_URL, SERVICE_KEY } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { statusLabel } from "../../src/lib/format";
import { LAYER_COPY } from "../../src/modules/company-config/ui/copy";
import { label } from "../../src/modules/company-config";
import { HELD_HEADER } from "../../src/modules/listings/inventory-address";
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
import { reachAddRow } from "./them-can-tren-luoi-san";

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
const ONCE_MORE = "Back once more: not what was left";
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
    const { idOf } = await seedSampleInventory(db, company, {
      id,
      name: PERSON,
    });
    // Of the listings in use (the grid does not draw the earlier ones of a unit), and of no status a case picks.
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
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL!,
  });
  await signInWithCode(await context.newPage(), EMAIL);
  await context.storageState({ path: STATE });
  await context.close();
});

const HEIGHT: Record<number, number> = {
  1440: 900,
  1024: 768,
  414: 896,
  360: 800,
};
const pages: Page[] = [];
/** Where the pages are opened: the development server of this run, or the built product (`walks`). */
let site: string | undefined;
test.afterEach(async () => {
  for (const page of pages.splice(0)) await page.context().close();
});
async function open(browser: Browser, width: number, path: string, dark = false): Promise<Page> {
  const context = await browser.newContext({
    baseURL: site ?? test.info().project.use.baseURL!,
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
  return {
    address: new URL(page.url()).search,
    button: "",
    units: 0,
    rows: [],
  };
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
  const there = await page
    .waitForURL((url) => url.pathname === to, { timeout: 10_000 })
    .then(() => true)
    .catch(() => false);
  // Gone elsewhere is told as what was found, so the case fails with its own sentence, not with a wait that ran out.
  return there ? still(page) : { address: page.url(), button: "", units: 0, rows: [] };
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
  {
    put: (page: Page) => Promise<Seen>;
    wide?: true;
    said?: (page: Page) => Promise<unknown>;
  }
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
async function search(page: Page, kind: "unit" | "building", code?: string): Promise<void> {
  const text =
    kind === "building"
      ? SOME_BUILDING
      : (code ?? (await openerCode(page.locator("[data-record-open]:visible").first())));
  await expect(page.locator('[data-slot="unit-jump"][data-ready]')).toHaveCount(1);
  const box = page.locator('[data-slot="unit-jump-palette"]');
  // Pressed the moment a unit closes on a phone the search does not stay open, before this row too: a person presses again.
  await expect(async () => {
    if (!(await box.isVisible()))
      await page.locator('[data-slot="unit-jump"] button:visible').first().click();
    await box.getByRole("combobox").fill(text, { timeout: 2_000 });
  }, "the search does not open").toPass({ timeout: 20_000 });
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
test("inventory · the server's own answer: filtered at once, and no header from outside is heard", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  const lit = async (search: string, headers: Record<string, string> = {}) => {
    const answer = await page.request.get(`/inventory${search}`, { headers });
    expect(answer.status()).toBe(200);
    return /data-slot="status-menu" data-lit="([^"]*)"/.exec(await answer.text())?.[1];
  };
  expect(await lit("")).toBe("all");
  expect(await lit("?status=Incomplete"), "the first draw shows every unit").toBe("Incomplete");
  const forged = { [HELD_HEADER]: "status=Incomplete" };
  expect(await lit("", forged), "the header from outside was read").toBe("all");
  expect(await lit("?status=Active", forged)).toBe("Active");
});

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
const FILTERS = {
  "a status": incomplete,
  "a column": words,
  "a type tab": houses,
};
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

/** The links to the inventory other screens have: none carries a filter, so none may open with the one left there. */
const ELSEWHERE: Record<string, { at: string; follow: (page: Page) => Promise<unknown> }> = {
  "today, the entry": { at: "/", follow: (page) => entry(page).click() },
  "the inbox, a unit searched for": {
    at: "/inbox",
    follow: (page) => search(page, "unit", "S1.01"),
  },
  "the contacts, a building searched for": {
    at: "/contacts",
    follow: (page) => search(page, "building"),
  },
  "what was sent, its button": { at: "/sent", follow: (page) => entry(page).click() },
};
for (const [from, { at, follow }] of Object.entries(ELSEWHERE))
  test(`ways-on · 1440: the filter left on, then ${from}, Back`, async ({ browser }) => {
    const page = await open(browser, 1440, "/inventory");
    const left = await incomplete(page);
    const link = page.locator(`a[href="${at}"]:visible`).first();
    // The screen of what was sent has no entry: a person goes to its address.
    if (await link.count()) await link.click();
    else await page.goto(at);
    await page.waitForURL((url) => url.pathname === at);
    await pageReady(page);
    await follow(page);
    await page.waitForURL((url) => url.pathname === "/inventory");
    const now = await still(page);
    expect(query(page).has("status"), "the filter left before came along").toBe(false);
    const fresh = await open(browser, 1440, `/inventory${now.address}`);
    expect(now, "list does not match the address").toEqual(await still(fresh));
    for (let n = 0; n < 3 && new URL(page.url()).pathname === "/inventory"; n++) {
      await page.goBack();
      await page.waitForTimeout(500);
    }
    expect(new URL(page.url()).pathname, "Back: not the screen the link is on").toBe(at);
    expect(await goBack(page), LOST).toEqual(left);
  });

/** Types in a field a unit of any type has: a house has no floor. */
async function typeNote(page: Page): Promise<Locator> {
  const field = record(page).locator('[data-edit-field="livingArea"]:visible');
  await field.fill("123");
  return field;
}
/** Opens the first unit of the list and types in its edit; returns the field. */
async function typeInRecord(page: Page): Promise<Locator> {
  await page.locator("[data-record-open]:visible").first().click();
  await expect(record(page)).toBeVisible();
  await record(page).locator('[data-slot="record-edit"]').click();
  return typeNote(page);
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
test("ways-on · 1440: words typed in the open unit, Back: asked, and what is left is the list the person had", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await pick(page, statusLabel("Active"));
  const field = await typeInRecord(page);
  const left = await still(page);
  await page.goBack();
  await expect(question(page), "typed note lost").toBeVisible();
  await page.locator('[data-slot="record-leave-stay"]').click();
  await expect(question(page)).toHaveCount(0);
  expect(await still(page), "«Ở lại»: not where the person was").toEqual(left);
  await expect(field, "typed note lost").toHaveValue("123");
  await page.goBack();
  await pressAnswer(page.locator('[data-slot="record-leave-drop"]'));
  await expect(record(page)).toHaveCount(0);
  const now = await still(page);
  expect(listOf(now), "«Bỏ»: another list").toBe(listOf(left));
  expect(now.address, "the address and the list apart").toBe("?status=Active");
});
test("ways-on · 1440: words typed in the open unit, Back pressed twice: gone, and nothing is asked again", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  const left = await pick(page, statusLabel("Active"));
  await entry(page).click();
  await page.waitForURL((url) => url.search === "");
  await still(page);
  await typeInRecord(page);
  // Two steps back is the list with the filter, no unit open: the same page, so the grid would ask if it did not know of the first question.
  await page.evaluate(() => window.history.go(-2));
  await expect(question(page), "typed note lost").toBeVisible();
  await page.evaluate(() => window.history.go(-2));
  await expect(record(page)).toHaveCount(0);
  const now = await still(page);
  await expect(question(page), "asked again").toHaveCount(0);
  expect(now.address, "Back: not what was left").toBe("?status=Active");
  expect(listOf(now), "Back: not what was left").toBe(listOf(left));
});
test("ways-on · 1440: words typed in the open unit, two Backs at once: the list is of the address the person ends at", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  const left = await pick(page, statusLabel("Active"));
  await entry(page).click();
  await page.waitForURL((url) => url.search === "");
  const all = await still(page);
  await typeInRecord(page);
  // The second comes while the first is being taken back; where the browser ends then is its own.
  await page.evaluate(() => {
    window.history.back();
    window.history.back();
  });
  await expect(record(page)).toHaveCount(0);
  const now = await still(page);
  await expect(question(page), "asked again").toHaveCount(0);
  expect(["", "?status=Active"], "control: where the browser ends").toContain(now.address);
  expect(listOf(now), "list does not match the address").toBe(
    listOf(now.address === "" ? all : left),
  );
});
test("ways-on · 1440: words typed in the open unit, Back on the way ends at the same unit over another list", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await pick(page, statusLabel("Active"));
  await page.locator("[data-record-open]:visible").first().click();
  await expect(record(page)).toBeVisible();
  const left = await still(page);
  const unit = new URL(page.url()).searchParams.get("record")!;
  await entry(page).click();
  await page.waitForURL((url) => url.search === "");
  await still(page);
  await page.locator(`[data-row-id="${unit}"] [data-record-open]:visible`).first().click();
  await expect(record(page)).toBeVisible();
  await record(page).locator('[data-slot="record-edit"]').click();
  await typeNote(page);
  const typed = await still(page);
  // The browser joins the step the frame makes and the one the person makes on the way: they end two steps back.
  await page.evaluate(() => {
    const { go } = window.history;
    window.history.go = (by) => {
      window.history.go = go;
      go.call(window.history, by === 1 ? -1 : by);
    };
  });
  await page.goBack();
  await expect(question(page), "typed note lost").toBeVisible();
  const asked = await still(page);
  expect(listOf(asked), "the list went before the answer").toBe(listOf(typed));
  expect(asked.address, "list does not match the address").toBe(typed.address);
  await pressAnswer(page.locator('[data-slot="record-leave-drop"]'));
  await expect(question(page)).toHaveCount(0);
  await expect.poll(async () => listOf(await still(page))).toBe(listOf(left));
  expect((await still(page)).address, "the address and the list apart").toBe(left.address);
});
/**
 * Opens a unit in the whole list, one step after the list with a filter, and types in it; the status menu stays open. At
 * the next step the frame takes the person back from, «Incomplete» is picked at once, before they are back. `twice`: they
 * go back once more on the way, and only then does the browser make the frame's own step.
 */
async function picksOnTheWay(page: Page, twice: boolean) {
  const left = await pick(page, statusLabel("Active"));
  await entry(page).click();
  await page.waitForURL((url) => url.search === "");
  await typeInRecord(page);
  await button(page).click();
  await expect(page.locator('[role="menuitemradio"][data-status="Incomplete"]')).toBeVisible();
  await page.evaluate((twice) => {
    const { go } = window.history;
    const told: string[] = [];
    Object.assign(window, { told });
    const at = () => window.location.pathname + window.location.search;
    window.history.go = (by) => {
      window.history.go = go;
      if (twice) {
        const next = () => {
          told.push(at());
          setTimeout(() => go.call(window.history, 2));
        };
        window.addEventListener("popstate", next, { capture: true, once: true });
      }
      go.call(window.history, twice ? -1 : by);
      queueMicrotask(() => {
        const was = at();
        document
          .querySelector<HTMLElement>('[role="menuitemradio"][data-status="Incomplete"]')!
          .click();
        told.push(was, at());
      });
    };
  }, twice);
  await page.goBack();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { told: string[] }).told.length))
    .toBe(twice ? 3 : 2);
  const told = await page.evaluate(() => (window as unknown as { told: string[] }).told);
  expect(told[1], "written over the step come to").toBe(told[0]);
  return { left, told };
}
test("ways-on · 1440: words typed in the open unit, a status picked while the page takes the person back: written once they are", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await picksOnTheWay(page, false);
  // Of the filter alone: the words typed are not measured here.
  await expect(record(page), "control: the unit is open").toBeVisible();
  const now = await still(page);
  expect(query(page).get("record"), "control: the step the person was at").not.toBeNull();
  expect(query(page).get("status"), "the status picked is not in the address").toBe("Incomplete");
  expect(now.units, "control: the list has it").toBe(INCOMPLETE);
});
test("ways-on · 1440: the same, gone back once more on the way and forward again: the list and each address agree", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  const { left, told } = await picksOnTheWay(page, true);
  expect(told[2], "control: the list with the filter").toBe("/inventory?status=Active");
  await expect.poll(() => query(page).get("record"), "control: back at the unit").not.toBeNull();
  const now = await still(page);
  // The list of the step in between was opened on the way or not: what was picked is on the list and in the address, or
  // in neither.
  const status = query(page).get("status");
  expect([null, "Incomplete"], "the status of another step").toContain(status);
  expect(now.units, "list does not match the address").toBe(status ? INCOMPLETE : ALL_UNITS);
  await page.evaluate(() => window.history.go(-2));
  await expect
    .poll(() => query(page).get("status"), "written at a step they passed")
    .toBe("Active");
  expect(listOf(await still(page)), LOST).toBe(listOf(left));
});
// Of one project: of a status «Tất cả hàng» stays lit, and a press on it is the grid's own change to the step.
test("ways-on · 1440: a unit of one project open, «Tất cả hàng», Back before its page has come: the filter is where it was left", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await placeLinks(page).first().click();
  await expect.poll(() => query(page).has("place")).toBe(true);
  const left = await still(page);
  const place = query(page).get("place");
  expect(left.units, "control: one project").toBeLessThan(ALL_UNITS);
  await page.locator("[data-record-open]:visible").first().click();
  await expect(record(page)).toBeVisible();
  let release = () => {};
  const released = new Promise<void>((ok) => (release = ok));
  await page.route(/\/inventory\?_rsc=/, async (route) => {
    await released;
    await route.continue();
  });
  await everyUnit(page).click();
  await expect.poll(async () => (await look(page)).units, "control: whole at once").toBe(ALL_UNITS);
  expect(query(page).get("record"), "control: its page has not come").not.toBeNull();
  await page.evaluate(() => window.history.back());
  await expect(record(page)).toHaveCount(0);
  await expect.poll(async () => listOf(await look(page)), LOST).toBe(listOf(left));
  expect(query(page).get("place"), LOST).toBe(place);
  release();
  expect(listOf(await still(page)), "taken away by the page that came late").toBe(listOf(left));
  expect(query(page).get("place"), "taken away by the page that came late").toBe(place);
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

// Beside the list the open unit and the entry are both in reach at 1440 alone: at 360 the unit covers the screen.
test("nav-entry · 1440: a unit open, the entry, a filter, Back", async ({ browser }) => {
  const page = await open(browser, 1440, "/inventory");
  const all = await still(page);
  await page.locator("[data-record-open]:visible").first().click();
  await expect(record(page)).toBeVisible();
  await entry(page).click();
  // The unit stays open beside the list, as it did before this row; the address no longer tells of it.
  await page.waitForURL((url) => url.search === "");
  expect((await pick(page, statusLabel("Active"))).units).toBeLessThan(ALL_UNITS);
  const back = await goBack(page);
  expect(query(page).has("record"), "control: Back came to the unit's step").toBe(true);
  expect([back.units, back.button], "list does not match the address").toEqual([
    ALL_UNITS,
    all.button,
  ]);
  expect(query(page).has("status")).toBe(false);
});
test("nav-entry · 1440: the unit closed with Back, then the entry", async ({ browser }) => {
  const page = await open(browser, 1440, "/inventory");
  const all = await still(page);
  await page.locator("[data-record-open]:visible").first().click();
  await expect(record(page)).toBeVisible();
  const picked = await pick(page, statusLabel("Pending"));
  const back = await goBack(page);
  await expect(record(page)).toHaveCount(0);
  expect([back.units, back.button], "control: the filter stayed").toEqual([
    picked.units,
    picked.button,
  ]);
  expect(back.address, "list does not match the address").toBe("?status=Pending");
  await entry(page).click();
  await page.waitForURL((url) => url.search === "");
  expect(await still(page), "list does not match the address").toEqual(all);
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
/** The units whose call a case saved: the same call told again within minutes may be refused, so each case takes its own. */
const called = new Set<string>();
for (const width of [1440, 360])
  test(`ways-on · ${width}: a call logged after Back, words typed while the page is read again`, async ({
    browser,
  }) => {
    const page = await open(browser, width, "/inventory");
    // Only the keeper of a unit logs its calls.
    await keeper(page);
    const left = await pick(page, statusLabel("Active"));
    expect(await awayAndBack(page), LOST).toEqual(left);
    const unit = await page
      .locator("[data-record-open]:visible")
      .evaluateAll(
        (els, done) =>
          els.map((el) => el.getAttribute("data-record-open")!).find((id) => !done.includes(id)),
        [...called],
      );
    expect(unit, "control: every unit drawn has its call saved already").toBeDefined();
    called.add(unit!);
    await page.locator(`[data-record-open="${unit}"]:visible`).first().click();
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
    const save = page.getByRole("button", {
      name: CALL_COPY.save,
      exact: true,
    });
    await page.locator('[data-slot="call-save"]:visible').or(save).first().click();
    expect((await saved).ok(), "control: the call was not saved").toBe(true);
    await expect.poll(() => reads, { message: "the page was not read again" }).toBeGreaterThan(0);
    await record(page).locator('[data-slot="record-edit"]:visible').click();
    const field = await typeNote(page);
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
  await page.locator(`${COLUMN} a[aria-current]:visible`).last().click();
  // The entry's link brings its address: the list follows it.
  await expect
    .poll(async () => (await still(page)).units, { message: "the lit entry did not open afresh" })
    .toBe(units);
  const now = await still(page);
  expect(now.address, "the lit entry did not open afresh").toBe(address);
  // How long the history is does not tell: a step made after a Back takes the place of the one ahead.
  expect(await goBack(page), ONCE_MORE).toEqual(left);
});
test("ways-on · 1440: a type tab on, Back, the lit entry, Back once more", async ({ browser }) => {
  const page = await open(browser, 1440, "/inventory");
  const left = await houses(page);
  await awayAndBack(page);
  await everyUnit(page).click();
  await expect.poll(async () => (await still(page)).units, { message: "control" }).toBe(ALL_UNITS);
  expect(await goBack(page), ONCE_MORE).toEqual(left);
});
test("ways-on · 1440: a word typed beside a status, Back, «Tất cả hàng» leaves both", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await words(page);
  await pick(page, statusLabel("Active"));
  expect(query(page).has("filter"), "control: the word is in the address").toBe(true);
  await awayAndBack(page);
  await everyUnit(page).click();
  await expect
    .poll(async () => (await still(page)).units, { message: "«Tất cả hàng» left a filter on" })
    .toBe(ALL_UNITS);
  expect((await still(page)).address, "«Tất cả hàng» left a filter on").toBe("");
});
// Opened with a status in its address, the lit project keeps it, before this row too: its link carries the status over.
for (const [what, more] of [
  ["one project", ""],
  ["two projects", "&place=khong-co"],
] as const)
  test(`ways-on · 1440: the lit project pressed where the page was opened with a status, ${what}`, async ({
    browser,
  }) => {
    const { address, units } = await pickPlace(await open(browser, 1440, "/inventory"));
    const page = await open(browser, 1440, `/inventory${address}${more}&status=Incomplete`);
    const opened = await still(page);
    expect(opened.units, "control: the status is on").toBeLessThan(units);
    await pressLink(page, page.locator(`${COLUMN} a[aria-current]:visible`).last());
    await page.waitForTimeout(1_000);
    const now = await still(page);
    expect(now.units, "the status went").toBe(opened.units);
    expect(query(page).get("status"), "the status went").toBe("Incomplete");
  });
/** Presses a link after which nothing may change, and makes sure that the press came to it. */
async function pressLink(page: Page, link: Locator): Promise<void> {
  await suaTrang(page.locator("html"), (html: Element) =>
    window.addEventListener("click", (event) => {
      const to = (event.target as Element).closest("a")?.getAttribute("href");
      if (to) html.setAttribute("data-pressed", to);
    }),
  );
  const to = await link.getAttribute("href");
  await link.click();
  await expect(page.locator("html"), "control: the press came to the link").toHaveAttribute(
    "data-pressed",
    to!,
  );
}
const sortOf = (page: Page) =>
  page.locator('th[data-col-id="Listing.listPrice"]').first().getAttribute("aria-sort");
test("ways-on · 1440: «Tất cả hàng» keeps the sort", async ({ browser }) => {
  const page = await open(browser, 1440, "/inventory");
  await page
    .locator('th[data-col-id="Listing.listPrice"] [data-slot="sheet-header"] button')
    .first()
    .click();
  await page.getByRole("menuitem", { name: "Tăng dần" }).click();
  const place = await pickPlace(page);
  expect(await sortOf(page)).toBe("ascending");
  await everyUnit(page).click();
  await page.waitForURL((url) => url.search === "");
  expect((await still(page)).units).toBe(ALL_UNITS);
  expect(await sortOf(page), "the sort went").toBe("ascending");
  await incomplete(page);
  await everyUnit(page).click();
  await expect.poll(async () => (await still(page)).units, { message: "control" }).toBe(ALL_UNITS);
  expect((await goBack(page)).address, "a step of Back more").toBe(place.address);
});
test("ways-on · 1440: the lit entry pressed again opens no filter left before", async ({
  browser,
}) => {
  // The page is read while a status is on; leaving that status reads nothing again.
  const page = await open(browser, 1440, "/inventory?status=Incomplete");
  expect((await still(page)).units).toBeLessThan(ALL_UNITS);
  await entry(page).click();
  await page.waitForURL((url) => url.search === "");
  const all = await still(page);
  expect(all.units, "control: every unit").toBe(ALL_UNITS);
  await pressLink(page, everyUnit(page));
  await page.waitForTimeout(500);
  expect(await still(page), "a filter left before came back").toEqual(all);
});
test("ways-on · 1440: the lit entry pressed over a filter leaves its step to Back", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory?status=Incomplete");
  const was = await still(page);
  await everyUnit(page).click();
  await page.waitForURL((url) => url.search === "");
  await expect
    .poll(async () => (await still(page)).units, { message: "control: every unit" })
    .toBe(ALL_UNITS);
  await page.goBack();
  await expect
    .poll(() => new URL(page.url()).search, { message: "the step of the filter is gone" })
    .toBe("?status=Incomplete");
  expect(await still(page), "Back: not what was left").toEqual(was);
});
for (const [how, linked] of [
  ["picked in place", false],
  ["opened by its link", true],
] as const)
  test(`ways-on · 1440: a project ${how}, left for every unit, a unit opened: a status picked is in the address`, async ({
    browser,
  }) => {
    let page = await open(browser, 1440, "/inventory");
    await pickPlace(page);
    if (linked) page = await open(browser, 1440, `/inventory${new URL(page.url()).search}`);
    await everyUnit(page).click();
    await page.waitForURL((url) => url.search === "");
    await expect
      .poll(async () => (await still(page)).units, { message: "control: every unit" })
      .toBe(ALL_UNITS);
    await page.locator("[data-record-open]:visible").first().click();
    await expect(record(page)).toBeVisible();
    // The first unit is being traded: with this status it stays, and its record with it.
    const picked = await pick(page, statusLabel("Pending"));
    expect(picked.units).toBeLessThan(ALL_UNITS);
    await expect
      .poll(() => new URL(page.url()).searchParams.get("status"), {
        message: "the address does not tell the status",
      })
      .toBe("Pending");
    await page.reload();
    await expect
      .poll(async () => (await still(page)).units, { message: "read again: the status went" })
      .toBe(picked.units);
  });
test("ways-on · 1440: a project left for every unit, then Back: a status picked is in the address", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await pickPlace(page);
  const placed = new URL(page.url()).search;
  await everyUnit(page).click();
  await page.waitForURL((url) => url.search === "");
  await expect
    .poll(async () => (await still(page)).units, { message: "control: every unit" })
    .toBe(ALL_UNITS);
  await page.goBack();
  await expect.poll(() => new URL(page.url()).search, { message: "control: Back" }).toBe(placed);
  await still(page);
  await pick(page, statusLabel("Pending"));
  await expect
    .poll(() => new URL(page.url()).searchParams.get("status"), {
      message: "the address does not tell the status",
    })
    .toBe("Pending");
});
for (const width of [1440, 360])
  test(`ways-on · ${width}: the same unit searched for twice opens twice`, async ({ browser }) => {
    const page = await open(browser, width, "/inventory");
    const code = await openerCode(page.locator("[data-record-open]:visible").first());
    for (const time of ["first", "second"]) {
      await search(page, "unit", code);
      await expect(record(page), `the ${time} search opened nothing`).toBeVisible();
      await record(page).locator('[data-slot="record-panel-close"]').click();
      await expect(record(page)).toHaveCount(0);
    }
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
/** A photo the unit does not have: the record lets the word go from the address all the same (row ZL-7). */
const NO_PHOTO = "00000000-0000-4000-8000-000000000000";
/** Two units drawn in the whole list and in the list of one status, so either stays open beside that filter. */
async function twoOfOneStatus(page: Page): Promise<string[]> {
  const { rows } = await still(page);
  const active = await pick(page, statusLabel("Active"));
  const two = rows.filter((id) => active.rows.includes(id)).slice(0, 2);
  expect(two, "control: two units of one status near the top").toHaveLength(2);
  return two;
}
/** Goes to a record by its link: its own address opened, or the link pressed on another screen. */
const LINKED = {
  "opened at its address": (page: Page, href: string) => page.goto(href),
  "pressed on another screen": async (page: Page, href: string) => {
    await page.goto("/");
    await pageReady(page);
    // What a link of the product does when it is pressed.
    await page.evaluate((to) => {
      (window as unknown as { next: { router: { push(to: string): void } } }).next.router.push(to);
    }, href);
  },
};
async function byLink(
  page: Page,
  how: keyof typeof LINKED,
  unit: string,
  photo: boolean,
): Promise<void> {
  await LINKED[how](page, `/inventory?record=${unit}${photo ? `&photo=${NO_PHOTO}` : ""}`);
  await expect(record(page)).toHaveAttribute("data-record-id", unit);
  await expect
    .poll(() => new URL(page.url()).search, { message: "the photo is still in the address" })
    .toBe(`?record=${unit}`);
  await still(page);
}
for (const how of Object.keys(LINKED) as (keyof typeof LINKED)[])
  for (const photo of [false, true]) {
    const what = `a link to ${photo ? "a photo of " : ""}a unit ${how}`;
    test(`ways-on · 1440: ${what}, closed, another unit, a filter beside it, Back: the filter stays`, async ({
      browser,
    }) => {
      const page = await open(browser, 1440, "/inventory");
      const [unit, other] = await twoOfOneStatus(page);
      await byLink(page, how, unit!, photo);
      await record(page).locator('[data-slot="record-panel-close"]').click();
      await expect(record(page)).toHaveCount(0);
      await page.locator(`[data-record-open="${other}"]:visible`).first().click();
      await expect(record(page)).toHaveAttribute("data-record-id", other!);
      const picked = await pick(page, statusLabel("Active"));
      await page.goBack();
      await expect(record(page)).toHaveCount(0);
      const now = await still(page);
      expect(listOf(now), "the filter picked beside the unit went").toBe(listOf(picked));
      expect(query(page).get("status"), "the address and the list apart").toBe("Active");
    });
  }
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
    "the entry of the inventory": {
      go: (page) => entry(page).click(),
      before: "kept",
    },
    "«Tất cả hàng», a status on": {
      go: (page) => everyUnit(page).click(),
      before: "lost",
    },
    "a project": {
      go: (page) => placeLinks(page).first().click(),
      before: "lost",
    },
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

/** What is begun in the list itself, over a filter picked in place, when the entry of the inventory is pressed. */
const PRICE = "Listing.listPrice";
const addBox = (page: Page) =>
  page.locator('[data-slot="them-can-dong-trong"] input:visible').first();
const cellEditor = (page: Page) => page.locator('[data-slot="cell-editor"] input');
/** A unit on show both in the whole list and among the ones on sale, with a price: the cell of it. */
async function pricedCell(page: Page): Promise<Locator> {
  const drawn = () =>
    page
      .locator("tr[data-row-id]:visible")
      .evaluateAll((rows) => rows.map((row) => row.getAttribute("data-row-id")!));
  const all = await drawn();
  await pick(page, statusLabel("Active"));
  const id = (await drawn()).find((one) => all.includes(one));
  expect(id, "control: a unit on sale among the first").toBeTruthy();
  return page.locator(`tr[data-row-id="${id}"] td[data-col-id="${PRICE}"]`);
}
/** Types a price in its cell; the number it had. */
async function typePrice(
  page: Page,
  cell: Locator,
  next: (was: number) => string,
): Promise<number> {
  await cell.scrollIntoViewIfNeeded();
  await cell.click({ position: { x: 3, y: 3 } });
  await page.keyboard.press("Enter");
  await expect(cellEditor(page)).toBeFocused();
  const was = Number((await cellEditor(page).inputValue()).replace(/\D/g, ""));
  expect(was, "control: the unit has a price").toBeGreaterThan(0);
  await cellEditor(page).fill(next(was));
  return was;
}
const toEveryUnit = async (page: Page) => {
  await entry(page).click();
  await page.waitForURL((url) => url.search === "");
  await expect
    .poll(async () => (await still(page)).units, { message: "control: every unit" })
    .toBe(ALL_UNITS);
};
test("ways-on · 1440: a code typed in the add row, then the entry: it is still there", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await incomplete(page);
  await addBox(page).scrollIntoViewIfNeeded();
  await addBox(page).pressSequentially("Z9-99");
  await toEveryUnit(page);
  await expect(addBox(page), "the code typed in the add row went").toHaveValue("Z9-99");
});
for (const [what, text] of [
  ["not understood", () => "abc"],
  ["far from the one before", (was: number) => String(was * 9)],
] as const)
  test(`ways-on · 1440: a price ${what} in its cell, then the entry: the list waits`, async ({
    browser,
  }) => {
    const page = await open(browser, 1440, "/inventory");
    await typePrice(page, await pricedCell(page), text);
    const typed = await cellEditor(page).inputValue();
    const was = await still(page);
    await pressLink(page, entry(page));
    await page.waitForTimeout(1_000);
    await expect(cellEditor(page), "what was typed in the cell went").toHaveValue(typed);
    expect(await still(page), "list does not match the address").toEqual(was);
  });
test("ways-on · 1440: a price not understood in its cell, then Back: the list waits, and the step keeps its filter", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  const left = await incomplete(page);
  await toEveryUnit(page);
  await typePrice(page, await pricedCell(page), () => "abc");
  const was = await still(page);
  await page.goBack();
  await page.waitForTimeout(1_000);
  await expect(cellEditor(page), "what was typed in the cell went").toHaveValue("abc");
  expect(await still(page), "list does not match the address").toEqual(was);
  await page.keyboard.press("Escape");
  await expect(cellEditor(page)).toHaveCount(0);
  await page.goBack();
  await expect
    .poll(() => new URL(page.url()).search, { message: "the step come to lost its filter" })
    .toBe(`?${new URLSearchParams({ status: "Incomplete" })}`);
  await sameAsLeft(page, await still(page), left);
});
test("ways-on · 1440: a price not understood in its cell, then Back twice at once: the list and the address agree", async ({
  browser,
}) => {
  const page = await open(browser, 1440, "/inventory");
  await pick(page, statusLabel("Pending"));
  await toEveryUnit(page);
  await pickPlace(page);
  await toEveryUnit(page);
  await typePrice(page, await pricedCell(page), () => "abc");
  const was = await still(page);
  const step = () => page.evaluate(() => window.navigation.currentEntry?.index);
  const at = await step();
  await page.evaluate(() => {
    window.history.back();
    window.history.back();
  });
  await page.waitForTimeout(1_500);
  await expect(cellEditor(page), "what was typed in the cell went").toHaveValue("abc");
  expect(await still(page), "list does not match the address").toEqual(was);
  expect(await step(), "left at a step they did not come from").toBe(at);
  await page.keyboard.press("Escape");
  await expect(cellEditor(page)).toHaveCount(0);
  await pick(page, statusLabel("Incomplete"));
  await expect
    .poll(() => new URL(page.url()).searchParams.get("status"), {
      message: "the address does not tell the status",
    })
    .toBe("Incomplete");
});
for (const how of ["Enter", "the press on the entry itself"])
  test(`ways-on · 1440: a price saved by ${how}: every unit and Back show it`, async ({
    browser,
  }) => {
    const page = await open(browser, 1440, "/inventory");
    const cell = await pricedCell(page);
    const before = await cell.innerText();
    const saved = () =>
      page.waitForResponse(
        (r) => r.request().method() === "PATCH" && r.url().includes("/api/v1/listings/"),
      );
    const first = saved();
    const was = await typePrice(page, cell, (price) => String(Math.round(price * 1.05)));
    if (how === "Enter") {
      await page.keyboard.press("Enter");
      expect((await first).status(), "control: saved").toBe(200);
      await expect(cell, "control: the new price").not.toHaveText(before);
    }
    await toEveryUnit(page);
    expect((await first).status(), "control: saved").toBe(200);
    await page.waitForTimeout(1_000);
    const now = await cell.innerText();
    expect(now, "the price saved went back").not.toBe(before);
    await page.goBack();
    await page.waitForURL((url) => url.searchParams.get("status") === "Active");
    await still(page);
    expect(await cell.innerText(), "Back: the price saved went back").toBe(now);
    // Put back as it was, from the list come back to: the write is not taken for someone else's.
    const second = saved();
    await typePrice(page, cell, () => String(was));
    await page.keyboard.press("Enter");
    expect((await second).status(), "the second price was refused").toBe(200);
    await expect(cell).toHaveText(before);
  });

/**
 * Walks by chance, the same ones each time: up to twelve things a person does, one after another. After each one the
 * list, its button and its count are those of the address opened by itself, and the address has the filters that step was
 * left with; where only a unit was opened or closed, the ones the list has. BL1_WALKS=<n> takes n times as many.
 *
 * They walk the built product, whose build folder BL1_BUILT names (`rang/chay.sh walks` builds it): the development
 * server keeps no page for the next step, so the router there does other things.
 */
const WALK_LENGTH = 12;
/** How long the page has to come to what a step should give; a slow page has four times that. */
const SETTLES = 5_000;

/** The same numbers for the same seed (mulberry32). */
function chance(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const filtersOf = (search: string) => {
  const told = [...new URLSearchParams(search)].filter(([word]) =>
    ["status", "filter"].includes(word),
  );
  return new URLSearchParams(told.sort()).toString();
};
/** What the list says, read in one go: the button, the count at the foot or the rows, and the filters of the address. */
const said = (page: Page) =>
  page.evaluate(() => {
    const seen = (slot: string) =>
      [...document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)].find((el) =>
        el.checkVisibility(),
      );
    const words = seen("region-footer-count")?.innerText;
    const rows = seen("data-region")?.querySelectorAll("[data-row-id]") ?? [];
    return {
      search: location.search,
      step: ((window as { ofTheTest?: Navigation }).ofTheTest ?? navigation).currentEntry!.index,
      button: seen("status-menu")?.innerText.trim() ?? "",
      units: words ? Number(/\d+/.exec(words)?.[0]) : new Set(rows).size,
    };
  });
type Said = Awaited<ReturnType<typeof said>>;
const listOf = ({ button, units }: Pick<Said, "button" | "units">) => `${button} · ${units}`;

/** One page on a walk, with what each step of its history should tell. */
class Walker {
  steps: { filters: string | null; stretch: number }[] = [{ filters: "", stretch: 0 }];
  at = 0;
  stretches = 0;
  /**
   * The entry was pressed at its own address. Next then still means to make a step, and makes it when it reads the page
   * again from another address: one step more of the same list, and before this row too. Anything else it does comes first.
   */
  owes = false;
  /** Where the window was when it did. */
  owesAt = "";
  /** The unit the address told of last. */
  unit: string | null = null;
  /** Where in the browser's history the walk began. */
  began = 0;
  constructor(
    readonly page: Page,
    readonly lists: Map<string, string>,
    readonly settles: number,
  ) {}
  get here() {
    return this.steps[this.at]!;
  }
  set here(step) {
    this.steps[this.at] = step;
  }
  pushed(filters: string | null, stretch = ++this.stretches) {
    this.steps = [...this.steps.slice(0, ++this.at), { filters, stretch }];
  }
  async search() {
    return this.page.evaluate(() => location.search);
  }
  async isOpen() {
    return new URLSearchParams(await this.search()).has("record");
  }
  /** On the screen, whatever the address tells. A unit just closed fades out: it is not one that stays. */
  async isShown() {
    return expect(record(this.page))
      .toHaveCount(0, { timeout: this.settles / 10 })
      .then(
        () => false,
        () => true,
      );
  }
  /** On a phone the open unit covers the list: nothing of the list can be pressed. */
  async covered() {
    return isPhone(this.page) && (await record(this.page).isVisible());
  }
  /**
   * The whole inventory was gone to, by the entry of the navigation or the one of the second column: a step of its own,
   * or this one where the browser made none. Nothing is left on. With `beside`, a unit open before may stay in the
   * address (as before this row): that unit alone, and no filter.
   */
  async whole(link: Locator, beside = false): Promise<boolean> {
    const open = new URLSearchParams(await this.search()).get("record");
    const kept = beside && open ? ["", `?${new URLSearchParams({ record: open })}`] : [""];
    // The address may be that one already: the router then still brings the page, a little later.
    const read = this.page
      .waitForResponse((response) => response.url().includes("/inventory?_rsc="), {
        timeout: this.settles / 2,
      })
      .then((response) => response.body())
      .catch(() => {});
    if (!(await this.press(link))) return false;
    await read;
    await this.page.waitForTimeout(this.settles / 10);
    await expect
      .poll(async () => ((now) => (kept.includes(now) ? "" : now))(await this.search()), {
        message: "the address keeps something",
        timeout: this.settles,
      })
      .toBe("");
    const { search, step } = await said(this.page);
    this.owes = step === this.began + this.at;
    this.owesAt = await this.page.evaluate(() => location.href);
    if (!this.owes) this.pushed(filtersOf(search));
    else this.here = { ...this.here, filters: filtersOf(search) };
    return true;
  }
  /** Presses what is there to be pressed; false where it is not. */
  async press(target: Locator): Promise<boolean> {
    if ((await target.count()) === 0 || !(await target.isEnabled())) return false;
    await target.click({ timeout: this.settles });
    return true;
  }
  async status(words?: string, value?: string): Promise<boolean> {
    if ((await this.covered()) || !(await button(this.page).isVisible())) return false;
    await button(this.page).click({ timeout: this.settles });
    const lines = this.page.getByRole("menuitemradio");
    await (words === undefined ? lines.first() : lines.filter({ hasText: words }).first()).click({
      timeout: this.settles,
    });
    this.filter("status", value);
    return true;
  }
  async type(type: typeof HOUSE | null): Promise<boolean> {
    if (await this.covered()) return false;
    const tab = typeTab(this.page, type);
    if (await tab.isVisible()) await tab.click({ timeout: this.settles });
    else if (await typeButton(this.page).isVisible()) {
      await typeButton(this.page).click({ timeout: this.settles });
      const lines = this.page.getByRole("menuitemradio");
      await (type ? lines.filter({ hasText: TYPE_WORD[type] }) : lines).first().click({
        timeout: this.settles,
      });
    } else return false;
    this.filter("filter", type ? `Unit.propertySubType:${type}` : undefined);
    return true;
  }
  filter(word: string, value: string | undefined) {
    const next = new URLSearchParams(this.here.filters ?? "");
    // The one that is on picked again writes nothing, and the router goes on meaning to make its step.
    if ((next.get(word) ?? undefined) !== value) this.owes = false;
    next.delete(word);
    if (value !== undefined) next.set(word, value);
    this.here = { ...this.here, filters: filtersOf(next.toString()) };
  }
  async travel(by: number): Promise<boolean> {
    const [from, to] = [this.here, this.steps[this.at + by]];
    if (!to) return false;
    this.owes = false;
    if (to.filters === null) {
      // Another screen: the person sees it, and goes on the same way.
      const beyond = this.steps[this.at + 2 * by];
      if (Math.abs(by) > 1 || !beyond || beyond.filters === null) return false;
      await this.page.evaluate((by) => history.go(by), by);
      await this.elsewhere();
      this.at += 2 * by;
      await this.page.evaluate((by) => history.go(by), by);
      return this.home();
    }
    this.at += by;
    if (to.stretch === from.stretch) to.filters = from.filters;
    await this.page.evaluate((by) => history.go(by), by);
    return true;
  }
  async elsewhere() {
    await this.page.waitForURL((url) => url.pathname === "/", { timeout: this.settles });
    await expect(entry(this.page)).toBeVisible({ timeout: this.settles });
  }
  /** The inventory is there again: a page that stays blank has no list, and `wrong` says so. */
  async home(): Promise<true> {
    await this.page.waitForURL((url) => url.pathname === "/inventory", { timeout: this.settles });
    return true;
  }
  /** Goes to another screen, which tells no filters: the step after this one until something new is opened. */
  async leave(): Promise<boolean> {
    if (await this.covered()) return false;
    if (!(await this.press(this.page.locator('a[href="/"]:visible').first()))) return false;
    await this.elsewhere();
    this.owes = false;
    this.pushed(null);
    return true;
  }
  /** Waits for the page to tell what this step should give, twice in a row; what it told instead, or nothing. */
  async wrong(inPlace: boolean): Promise<string | null> {
    const want = this.here.filters ?? "";
    let right = 0;
    let now: Said | undefined;
    for (const end = Date.now() + this.settles; Date.now() < end;) {
      // A page being loaded has nothing to read yet.
      now = await said(this.page).catch(() => undefined);
      const good =
        now &&
        [this.at, this.at + (inPlace ? 1 : 0)].includes(now.step - this.began) &&
        filtersOf(now.search) === want &&
        listOf(now) === this.lists.get(want);
      right = good ? right + 1 : 0;
      if (right === 2) {
        this.unit = new URLSearchParams(now!.search).get("record") ?? this.unit;
        // Closing a unit is a step where the address tells of the unit; the list drawn anew may close it too.
        if (now!.step > this.began + this.at) this.pushed(want, this.here.stretch);
        return null;
      }
      await this.page.waitForTimeout(40);
    }
    return `step ${now && now.step - this.began} for ${this.at}, list «${now && listOf(now)}», address «${now?.search}», left with «${want}», which lists «${this.lists.get(want)}»`;
  }
}
const DOES: Record<string, (w: Walker) => Promise<boolean>> = {
  "opens a unit": async (w) => {
    if (await w.isOpen()) return false;
    const row = w.page.locator("[data-record-open]:visible").first();
    // The page read again takes the unit off the address and leaves its panel (as before this row): another unit then
    // opens in that panel, at the same step, and the same one makes a step of its own.
    const inPanel = await w.isShown();
    if ((await w.covered()) || !(await w.press(row))) return false;
    // A press on a list just drawn anew is lost: a person presses again.
    await expect(async () => {
      const opens = expect.poll(() => w.isOpen(), { timeout: w.settles / 5 });
      await opens.toBe(true).catch(async (late: unknown) => {
        await row.click({ timeout: w.settles / 5 });
        throw late;
      });
    }, "the unit does not open").toPass({ timeout: w.settles * 2 });
    const unit = new URLSearchParams(await w.search()).get("record");
    if (!inPanel || unit === w.unit) w.pushed(w.here.filters, w.here.stretch);
    return true;
  },
  "goes on to another unit": async (w) => {
    if (!(await w.isOpen())) return false;
    const was = await w.search();
    if (
      !(await w.press(
        record(w.page).getByRole("button", {
          name: GRID_COPY.record.next,
          exact: true,
        }),
      ))
    )
      return false;
    await expect
      .poll(() => w.search(), {
        message: "the next unit does not come",
        timeout: w.settles,
      })
      .not.toBe(was);
    w.pushed(w.here.filters, w.here.stretch);
    return true;
  },
  "closes the unit": async (w) => {
    if (!(await w.isOpen())) return false;
    if (!(await w.press(record(w.page).locator('[data-slot="record-panel-close"]')))) return false;
    await expect
      .poll(() => w.isOpen(), {
        message: "the unit does not close",
        timeout: w.settles,
      })
      .toBe(false);
    return true;
  },
  "picks a status": (w) => w.status(statusLabel("Incomplete"), "Incomplete"),
  "picks another status": (w) => w.status(statusLabel("Active"), "Active"),
  "takes the status off": (w) => w.status(),
  "picks a type tab": (w) => w.type(HOUSE),
  "takes the type off": (w) => w.type(null),
  "follows the link inside the page": async (w) => {
    if (await w.covered()) return false;
    const hash = () => w.page.evaluate(() => location.hash);
    // At an address that has it already the browser makes no step.
    const again = (await hash()) !== "";
    await w.page.locator('a[href^="#"]').first().focus();
    await w.page.keyboard.press("Enter");
    await expect.poll(hash).not.toBe("");
    if (!again) w.pushed(w.here.filters, w.here.stretch);
    return true;
  },
  "presses the entry": async (w) => {
    return !(await w.covered()) && (await w.whole(entry(w.page)));
  },
  "presses «Tất cả hàng»": async (w) => {
    if (!w.here.filters?.includes("status=")) return false;
    return w.whole(everyUnit(w.page), true);
  },
  "goes Back": (w) => w.travel(-1),
  "goes Forward": (w) => w.travel(1),
  "goes Back twice": (w) => w.travel(-2),
  "goes Forward twice": (w) => w.travel(2),
  "loads the page again": async (w) => {
    await w.page.reload();
    w.owes = false;
    await regionReady(w.page);
    return true;
  },
  "goes to another screen and Back": async (w) => {
    if (!(await w.leave())) return false;
    w.at--;
    await w.page.evaluate(() => history.back());
    return w.home();
  },
  // A long press on the browser's Back: the step before the one the list was left at.
  "goes to another screen and Back twice": async (w) => {
    if ((w.steps[w.at - 1]?.filters ?? null) === null || !(await w.leave())) return false;
    w.at -= 2;
    await w.page.evaluate(() => history.go(-2));
    return w.home();
  },
  "goes to another screen and in again": async (w) => {
    if (!(await w.leave()) || !(await w.press(entry(w.page)))) return false;
    w.pushed("");
    return w.home();
  },
  // What the screen does once something is saved in it.
  "has the page read again": async (w) => {
    // The step the router owes it makes once the window has moved on: a unit open, or the link inside the page followed.
    const makes = w.owes && (await w.page.evaluate(() => location.href)) !== w.owesAt;
    // Read from the screen: the address loses the unit here, and its panel stays with what is typed in it (AC-7).
    const open = await w.isShown();
    const read = w.page.waitForResponse((response) => response.url().includes("_rsc="));
    await w.page.evaluate(() =>
      (window as unknown as { next: { router: { refresh: () => void } } }).next.router.refresh(),
    );
    // All of the answer is here, or it broke off: the walk goes on either way.
    await (await read).body().catch(() => {});
    if (open) {
      await w.page.waitForTimeout(w.settles / 10);
      expect(await record(w.page).isVisible(), "the open unit closed").toBe(true);
    }
    if (makes) {
      w.owes = false;
      w.pushed(w.here.filters);
    }
    return true;
  },
};
/** Pages walked at the same time, and how many walks there are of each kind. */
const WALKS = {
  "1440": { width: 1440, walks: 140, together: 4, slow: 1 },
  "360": { width: 360, walks: 80, together: 4, slow: 1 },
  "1440, a slow page": { width: 1440, walks: 10, together: 2, slow: 6 },
  // Browsers before Safari 26.2, Firefox 147 and Chrome 102 do not tell of the step before the router draws it.
  "360, an older browser": { width: 360, walks: 60, together: 4, slow: 1, tells: false },
};
const BUILT = process.env["BL1_BUILT"];
/** Starts the built product on this run's database; what it gives back stops it. Its settings are made up. */
async function startBuilt(): Promise<() => Promise<void>> {
  const port = await new Promise<number>((ok) => {
    const free = createServer().listen(0, "127.0.0.1", () => {
      const { port } = free.address() as AddressInfo;
      free.close(() => ok(port));
    });
  });
  const next = join("node_modules", "next", "dist", "bin", "next");
  const server = spawn(process.execPath, [next, "start", "-p", `${port}`], {
    stdio: "ignore",
    env: {
      PATH: process.env["PATH"],
      HOME: process.env["HOME"],
      // The settings are all here: Next.js reads no .env file.
      __NEXT_PROCESSED_ENV: "true",
      NODE_ENV: "production",
      APP_ENV: "staging",
      NEXT_DIST_DIR: BUILT,
      NEXT_TELEMETRY_DISABLED: "1",
      DATABASE_URL: APP_DB_URL,
      AUTH_SECRET: "e2e-only-secret",
      MESSAGING_SERVICE_KEY: SERVICE_KEY,
      RESEND_API_KEY: "not-a-key",
      MAIL_FROM: "OneHub <khong-tra-loi@thu.onehub.center>",
      APP_URL: "https://thu.onehub.center",
    },
  });
  const ended = new Promise<void>((ok) => server.once("exit", () => ok()));
  const stop = async () => {
    server.kill();
    await ended;
  };
  site = `http://127.0.0.1:${port}`;
  const answers = () =>
    fetch(`${site}/login`).then(
      (response) => response.status,
      () => 0,
    );
  await expect
    .poll(answers, { message: "the built product does not start", timeout: 60_000 })
    .toBe(200)
    .catch(async (error: unknown) => {
      await stop();
      throw error;
    });
  return stop;
}
/** The list each address of the walks gives when it is opened anew. */
async function listsOf(fresh: Page): Promise<Map<string, string>> {
  const lists = new Map<string, string>();
  for (const status of [null, "Incomplete", "Active"])
    for (const type of [null, HOUSE]) {
      const filters = new URLSearchParams();
      if (status) filters.set("status", status);
      if (type) filters.set("filter", `Unit.propertySubType:${type}`);
      await fresh.goto(`/inventory?${filters}`);
      await still(fresh);
      lists.set(filtersOf(filters.toString()), listOf(await said(fresh)));
    }
  return lists;
}
let stopBuilt = async () => {};
test.afterEach(async () => {
  await stopBuilt();
  stopBuilt = async () => {};
  site = undefined;
});

for (const [seed, [name, { width, walks, together, slow, ...own }]] of Object.entries(
  WALKS,
).entries())
  test(`walks · ${name}: by chance through the history`, async ({ browser }) => {
    test.skip(!BUILT, "walks the built product: rang/chay.sh walks");
    const many = Math.ceil(walks * Number(process.env["BL1_WALKS"] ?? 1));
    test.setTimeout(20 * 60_000);
    stopBuilt = await startBuilt();
    const lists = await listsOf(await open(browser, width, "/inventory"));
    // Six addresses; the two of a townhouse with a status no townhouse has may tell one list each.
    expect(new Set(lists.values()).size, "control: the addresses list the same").toBeGreaterThan(4);
    const next = chance(20261227 + seed);
    const names = Object.keys(DOES);
    // Most of the time there is no step to go to and no unit open: these are drawn more often.
    const drawn = names.flatMap((name) =>
      /^goes (Back|Forward)|unit/.test(name) ? [name, name, name] : [name],
    );
    const all = Array.from({ length: many }, () =>
      Array.from({ length: WALK_LENGTH }, () => drawn[Math.floor(next() * drawn.length)]!),
    );
    const bad: string[] = [];
    const done: Record<string, number> = {};
    let walked = 0;
    await Promise.all(
      Array.from({ length: together }, async () => {
        const context = (await open(browser, width, "/inventory")).context();
        if ("tells" in own)
          await context.addInitScript(() => {
            const ofTheTest = window.navigation;
            Object.defineProperty(window, "navigation", { value: undefined });
            Object.assign(window, { ofTheTest });
          });
        for (let walk = all.pop(); walk; walk = all.pop()) {
          // A page of its own: the browser keeps no more than fifty steps of one.
          const page = await context.newPage();
          if (slow > 1) {
            const cdp = await context.newCDPSession(page);
            await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
          }
          await page.goto("/inventory");
          await regionReady(page);
          const walker = new Walker(page, lists, slow > 1 ? SETTLES * 4 : SETTLES);
          walker.began = (await said(page)).step;
          const took: string[] = [];
          for (const step of walk) {
            // Away from what a tooltip would cover.
            await page.mouse.move(0, 0);
            const what = await DOES[step]!(walker).then(
              async (did) => {
                if (!did) return null;
                took.push(step);
                done[step] = (done[step] ?? 0) + 1;
                return walker.wrong(/^(picks|takes|closes)/.test(step));
              },
              (error: Error) =>
                `«${step}»: ${error.message.replace(/\s*\n\s*/g, " / ").slice(0, 1500)}`,
            );
            if (what) {
              bad.push(`${took.join("; ")} → ${what}`);
              break;
            }
          }
          walked++;
          await page.close();
        }
      }),
    );
    console.log(`walks · ${name}: ${walked}, wrong ${bad.length}, steps ${JSON.stringify(done)}`);
    for (const line of bad) console.log(`  ${line}`);
    expect(walked).toBe(many);
    // Ten walks on the slow page are too few to have everything in them.
    const never =
      slow > 1 ? [] : names.filter((step) => !done[step] && !(width < 768 && step.includes("«")));
    expect(never, "control: things nobody did").toEqual([]);
    const such = bad.slice(0, 3).join(" | ");
    expect(bad.length, `${bad.length} of ${many} walks wrong, such as: ${such}`).toBe(0);
  });

/** What the walks allow beside an open unit, and nothing more: short ones, so a fault shows which demand sees it. */
const BESIDE = {
  "«Tất cả hàng» leaves no filter, and that unit alone": [
    ["picks a status", "opens a unit", "presses «Tất cả hàng»"],
    ["opens a unit", "picks a status", "presses «Tất cả hàng»"],
  ],
  "the page read again keeps it open and makes no step": [
    ["opens a unit", "has the page read again", "opens a unit"],
    ["opens a unit", "goes on to another unit", "has the page read again", "opens a unit"],
  ],
};
for (const [name, walks] of Object.entries(BESIDE))
  test(`ways-on · 1440: beside an open unit, ${name}`, async ({ browser }) => {
    test.setTimeout(180_000);
    const lists = await listsOf(await open(browser, 1440, "/inventory"));
    for (const walk of walks) {
      const page = await open(browser, 1440, "/inventory");
      const walker = new Walker(page, lists, SETTLES * 2);
      walker.began = (await said(page)).step;
      for (const step of walk) {
        await page.mouse.move(0, 0);
        expect(await DOES[step]!(walker), `control: «${step}» was not there to do`).toBe(true);
        const what = await walker.wrong(/^(picks|takes|closes)/.test(step));
        expect(what, `after «${step}»: ${what}`).toBeNull();
      }
    }
  });

for (const own of ["a newer", "an older"])
  test(`ways-on · 1440: the link to the content, then a filter beside a unit, Back; ${own} browser`, async ({
    browser,
  }) => {
    const page = await open(browser, 1440, "/inventory");
    if (own === "an older") {
      await page.addInitScript(() =>
        Object.defineProperty(window, "navigation", { value: undefined }),
      );
      await page.reload();
      await still(page);
    }
    const link = page.locator('a[href^="#"]').first();
    for (let times = 0; times < 2; times++) {
      await link.focus();
      await page.keyboard.press("Enter");
      await expect.poll(() => new URL(page.url()).hash).not.toBe("");
    }
    await page.locator("[data-record-open]:visible").first().click();
    await expect(record(page)).toBeVisible();
    const left = await pick(page, statusLabel("Active"));
    await page.goBack();
    await expect(record(page)).toHaveCount(0);
    const now = await still(page);
    expect(listOf(now)).toBe(listOf(left));
    expect(now.address, "the address and the list apart").toBe("?status=Active");
  });

/** The page read again, as every save of the page ends: waits for the answer. */
async function readAgain(page: Page): Promise<void> {
  const answered = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname === "/inventory" &&
      r.url().includes("_rsc=") &&
      !("next-router-prefetch" in r.request().headers()),
  );
  await page.evaluate(() =>
    (window as unknown as { next: { router: { refresh(): void } } }).next.router.refresh(),
  );
  await (await answered).body();
  await page.waitForTimeout(400);
}
/** The page read again after a filter, where the person goes then, and what they have to find there. */
const ONWARD: Record<string, (page: Page, left: Seen, whole: Seen) => Promise<void>> = {
  // The walk that found the fault of decision 0111: 9 of 17 went wrong on the product of before it.
  "a unit opened and read again, Back, the entry": async (page, left, whole) => {
    if (await record(page).isVisible()) {
      await record(page).locator('[data-slot="record-panel-close"]').click();
      await expect(record(page)).toHaveCount(0);
    }
    await page.locator("[data-record-open]:visible").first().click();
    await expect(record(page)).toBeVisible();
    await readAgain(page);
    await page.goBack();
    expect(listOf(await still(page)), "Back").toBe(listOf(left));
    await entry(page).click();
    await expect
      .poll(() => new URL(page.url()).search, { message: "the entry does nothing" })
      .toBe("");
    expect(listOf(await still(page)), "the entry").toBe(listOf(whole));
  },
  "the entry": async (page, left, whole) => {
    await readAgain(page);
    expect(await still(page), "read again").toEqual(left);
    await entry(page).click();
    await expect.poll(() => new URL(page.url()).search).toBe("");
    expect(listOf(await still(page))).toBe(listOf(whole));
  },
  "another screen, Back": async (page, left) => {
    await readAgain(page);
    expect(await still(page), "read again").toEqual(left);
    expect(await awayAndBack(page)).toEqual(left);
    await expect(record(page)).toHaveCount(query(page).has("record") ? 1 : 0);
  },
  "another screen, Back, the entry": async (page, left, whole) => {
    await readAgain(page);
    expect(await still(page), "read again").toEqual(left);
    expect(await awayAndBack(page)).toEqual(left);
    await entry(page).click();
    await expect.poll(() => new URL(page.url()).search).toBe("");
    expect(listOf(await still(page))).toBe(listOf(whole));
  },
  "Back, Forward": async (page, left) => {
    await readAgain(page);
    expect(await still(page), "read again").toEqual(left);
    await page.goBack();
    await page.waitForTimeout(700);
    await page.goForward();
    expect(await still(page)).toEqual(left);
    await expect(record(page)).toHaveCount(query(page).has("record") ? 1 : 0);
  },
};
/**
 * What a link of the inventory may open with, and what is left of it: the page takes these words out of the address in
 * place, and the router is not told (row ZL-7's photo, row 12b's code of a new unit).
 */
const OPENS_WITH: Record<
  string,
  (page: Page, how: keyof typeof LINKED, unit: string) => Promise<void>
> = {
  "a unit": (page, how, unit) => byLink(page, how, unit, false),
  "a photo of a unit": (page, how, unit) => byLink(page, how, unit, true),
  "a new unit of a code": async (page, how) => {
    await LINKED[how](page, "/inventory?them=1&code=ZZ-1");
    const draft = page.locator('[data-slot="record-panel"][data-record-mode="draft"]');
    await expect(draft).toBeVisible();
    await draft.locator('[data-slot="record-panel-close"]').click();
    // A code nobody typed here may be let go without a question; where one comes, it is answered.
    const drop = page.locator('[data-slot="record-leave-drop"]:visible');
    await expect
      .poll(async () => (await drop.isVisible()) || !(await draft.isVisible()))
      .toBe(true);
    if (await drop.isVisible()) await pressAnswer(drop);
    await expect(draft).toHaveCount(0);
    await expect.poll(() => new URL(page.url()).search, { message: "a word is left" }).toBe("");
    await still(page);
  },
};
for (const [what, opens] of Object.entries(OPENS_WITH))
  for (const how of Object.keys(LINKED) as (keyof typeof LINKED)[])
    test(`walks · a link to ${what} ${how}: a filter, the page read again, and on`, async ({
      browser,
    }) => {
      test.skip(!BUILT, "walks the built product: rang/chay.sh walks");
      test.setTimeout(10 * 60_000);
      stopBuilt = await startBuilt();
      const first = await open(browser, 1440, "/inventory");
      const whole = await still(first);
      const [unit] = await twoOfOneStatus(first);
      const wrong: string[] = [];
      for (const [name, on] of Object.entries(ONWARD))
        for (let time = 0; time < (name.startsWith("a unit opened") ? 6 : 1); time++) {
          const page = await first.context().newPage();
          page.setDefaultTimeout(8_000);
          await page.goto("/");
          await pageReady(page);
          try {
            await opens(page, how, unit!);
            const left = await pick(page, statusLabel("Active"));
            // The page is read again with a unit open or without one: the first is how a save in a record ends.
            await on(page, left, whole);
          } catch (error) {
            wrong.push(`${name}: ${String(error).slice(0, 400)}`);
          }
          await page.close();
        }
      expect(wrong, "not where the person went").toEqual([]);
    });

/** A link pressed a second time opens what it names, after a filter and the page read again. */
for (const what of ["a unit", "a photo of a unit", "a new unit of a code"] as const)
  test(`walks · the same link to ${what} pressed again after a filter and a reading`, async ({
    browser,
  }) => {
    test.skip(!BUILT, "walks the built product: rang/chay.sh walks");
    test.setTimeout(5 * 60_000);
    stopBuilt = await startBuilt();
    const first = await open(browser, 1440, "/inventory");
    const [unit] = await twoOfOneStatus(first);
    const href =
      what === "a new unit of a code"
        ? "/inventory?them=1&code=ZZ-1"
        : `/inventory?record=${unit}${what === "a unit" ? "" : `&photo=${NO_PHOTO}`}`;
    const opened = (page: Page) =>
      what === "a new unit of a code"
        ? page.locator('[data-slot="record-panel"][data-record-mode="draft"]')
        : page.locator(`[data-slot="record-panel"][data-record-id="${unit}"]`);
    const go = (page: Page, to: string) =>
      page.evaluate((to) => {
        (window as unknown as { next: { router: { push(to: string): void } } }).next.router.push(
          to,
        );
      }, to);
    const wrong: string[] = [];
    const ways = what === "a unit" ? ["here", "another screen"] : ["another screen"];
    for (const from of [...ways, ...ways]) {
      const page = await first.context().newPage();
      page.setDefaultTimeout(8_000);
      await page.goto("/");
      await pageReady(page);
      try {
        await OPENS_WITH[what]!(page, "opened at its address", unit!);
        if (await record(page).isVisible()) {
          await record(page).locator('[data-slot="record-panel-close"]').click();
          await expect(record(page)).toHaveCount(0);
        }
        await pick(page, statusLabel("Active"));
        await page.locator("[data-record-open]:visible").nth(1).click();
        await expect(record(page)).toBeVisible();
        await readAgain(page);
        await page.goBack();
        await still(page);
        if (from === "another screen") {
          await go(page, "/");
          await page.waitForURL((url) => url.pathname === "/");
          await pageReady(page);
        }
        await go(page, href);
        await expect(opened(page), "the link pressed again does nothing").toBeVisible({
          timeout: 8_000,
        });
        await still(page);
        expect(query(page).get("status"), "the filter of before").toBeNull();
      } catch (error) {
        wrong.push(`${from}: ${String(error).slice(0, 400)}`);
      }
      await page.close();
    }
    expect(wrong, "not where the person went").toEqual([]);
  });

/** The add row under the grid opens the draft with its code after the same walk. */
test("walks · the add row opens a new unit of the code the page was opened with, after a filter and a reading", async ({
  browser,
}) => {
  test.skip(!BUILT, "walks the built product: rang/chay.sh walks");
  test.setTimeout(5 * 60_000);
  stopBuilt = await startBuilt();
  const first = await open(browser, 1440, "/inventory");
  const wrong: string[] = [];
  for (const time of [1, 2, 3]) {
    const page = await first.context().newPage();
    page.setDefaultTimeout(8_000);
    try {
      await OPENS_WITH["a new unit of a code"]!(page, "opened at its address", "");
      await pick(page, statusLabel("Active"));
      await page.locator("[data-record-open]:visible").nth(1).click();
      await expect(record(page)).toBeVisible();
      await readAgain(page);
      await page.goBack();
      await still(page);
      const input = await reachAddRow(page);
      await input.click();
      const answered = page.waitForResponse(
        (r) => new URL(r.url()).pathname === "/api/v1/catalog/units",
      );
      await input.fill("ZZ-1");
      await answered;
      await input.press("Enter");
      await expect(
        page.locator('[data-slot="record-panel"][data-record-mode="draft"]'),
        "the add row does nothing",
      ).toBeVisible();
      expect(query(page).get("code"), "the code went").toBe("ZZ-1");
      expect(query(page).get("status"), "the filter of before went").toBe("Active");
    } catch (error) {
      wrong.push(`${time}: ${String(error).slice(0, 400)}`);
    }
    await page.close();
  }
  expect(wrong, "not where the person went").toEqual([]);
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
