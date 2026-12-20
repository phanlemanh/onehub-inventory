// Row VP11-3 (_acceptance/chuan-hoa-he-design-3), evals E4, E7, E10 on this lane's Postgres: the places of the second
// column exist only for a signed-in company (row 2d), so the cases that pick a place or open a saved view run here.
//   AC-4 «Xoá tất cả» keeps the place: its chips, its lit entry and `place=` stay; on an open saved view `view=` and its
//     lit entry stay. Break: the place's own chip removed → «the picked place was cleared».
//   AC-7 a saved view keeps its own address: a filter typed on it never reaches the address; a reload opens it as saved.
//   AC-10 a status entry changes only its column: price filter, place and sort stay, the page does not reload, the
//     address carries status= beside place= and filter=. Break: the entry's address opened afresh, as before the round →
//     «the price filter was lost when «Đang bán» was pressed».
import { existsSync, readFileSync } from "node:fs";

import { type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { chipText, filterWords } from "../../src/components/candidate/filter-words";
import { typedColumn } from "../../src/components/candidate/column-kind";
import { STATUS_ORDER } from "../../src/components/candidate/grid-view";
import type { ListingStandardStatus } from "../../src/generated/ontology";
import { statusLabel } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { sampleUnits, subdivisionNameOf } from "../../src/modules/catalog";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings";
import { inventoryRows } from "../../src/modules/listings/ui/inventory-rows";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { suaTrang } from "../e2e/sua-trang";

import { reachPlaceIn } from "./cot-trai-mo";
import { litStatus, openStatusList, statusLine } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";

const UNITS = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
const ROWS = inventoryRows({
  ...buildSampleListings({ companyId: SAMPLE_COMPANY.id, units: UNITS }),
  units: UNITS,
});
const P1 = "Vinhomes Ocean Park 1";
const BUILDING = "S1.03";
const PRICE = typedColumn({ field: "Listing.listPrice", header: "Giá chào" });
const STATUS = typedColumn({ field: "Listing.standardStatus", header: "Trạng thái" });
const PRICE_RULE = "<=50";
const ACTIVE: ListingStandardStatus = "Active";
const SAVE = label("AddSavedView");

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

// ---- people and sign-in (as tests/e2e-db/dia-ly.spec.ts) ---------------------------------------------------------------

async function person(info: TestInfo, tag: string): Promise<string> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Công ty ${tag}]`,
    ])
  ).rows[0]!.id;
  const email = `llt-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, "[Tên] LLT"],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, "[Tên] LLT", ["ListAgent"]],
  );
  await seedSampleInventory(owner, company, { id, name: "[Tên] LLT" });
  return email;
}

function codes(email: string): string[] {
  if (!existsSync(OUTBOX)) return [];
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite")
    .map((m) => m.text);
}

async function signIn(page: Page, email: string, next = "/inventory") {
  await page.context().clearCookies();
  const before = codes(email).length;
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  await expect.poll(() => codes(email).length, { timeout: 10_000 }).toBeGreaterThan(before);
  const code = codes(email)
    .at(-1)!
    .match(/\b\d{6}\b/)?.[0];
  if (!code) throw new Error(`thư tới ${email} không mang mã`);
  await page.getByLabel("Mã đăng nhập").fill(code);
  await page.getByLabel("Mã đăng nhập").press("Enter");
  await page.waitForURL((u) => u.pathname === new URL(next, "http://x").pathname);
  await settled(page);
}

// ---- the screen as a person sees it ---------------------------------------------------------------------------------

const region = (page: Page) => page.locator('[data-slot="data-region"]');
const column = (page: Page) => page.locator('[data-slot="app-shell-second-column"]');
const strip = (page: Page) => region(page).locator('[data-slot="filter-strip"]');
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Row BH-1: the column has one line per project, folded; the building shows once P1 and its complex are opened.
const place = (page: Page) => column(page).getByRole("link", { name: BUILDING, exact: true });
const reachBuilding = (page: Page) => reachPlaceIn(column(page), P1, BUILDING);
// Row IA-3: the status shortcuts stand above the grid; the saved views are in the list of the «Góc nhìn» button, lit by
// aria-current. Row BH-4: the status shortcut is one button with a list; an entry is its line, the list opened first.
async function statusEntry(page: Page, status: ListingStandardStatus): Promise<Locator> {
  await openStatusList(page);
  return statusLine(page, statusLabel(status));
}
const viewsList = (page: Page) => page.locator('[data-slot="views-list"]');
/** A saved view's entry in the «Góc nhìn» list, the list opened first. */
async function viewEntry(page: Page, name: RegExp): Promise<Locator> {
  if (!(await viewsList(page).isVisible()))
    await page.locator('[data-slot="views-button"]:visible').click();
  await expect(viewsList(page)).toBeVisible();
  return viewsList(page).getByRole("link", { name });
}
async function closeViews(page: Page): Promise<void> {
  if (await viewsList(page).isVisible()) await page.keyboard.press("Escape");
  await expect(viewsList(page)).toBeHidden();
}
const params = (page: Page) => new URL(page.url()).searchParams;

async function settled(page: Page) {
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionReady(page);
  await expect(region(page).locator('table[data-slot="data-grid-table"]')).toBeVisible();
  await expect(region(page).locator('table[data-slot="data-grid-table"]')).toHaveAttribute(
    "tabindex",
    "0",
  );
}

/** The row count the footer reads: «x / 60 dòng» while filtered, «60 dòng» when not. */
async function footerCount(page: Page): Promise<number> {
  const text = (await region(page).locator('[data-slot="region-footer-count"]').innerText()).trim();
  const m = /^(\d+)(?: \/ 60)? dòng$/.exec(text);
  if (!m) throw new Error(`khong doc duoc chan bang: ${text}`);
  return Number(m[1]);
}

async function chips(page: Page): Promise<string[]> {
  if ((await strip(page).count()) === 0) return [];
  return strip(page)
    .locator('[data-slot="filter-chip"]')
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, " ").trim()));
}

/** Types a rule in a filter box until it stays (the body is drawn again once its width is measured, row 2a). */
async function fillStays(page: Page, header: string, value: string) {
  const box = region(page).getByLabel(`Lọc cột ${header}`);
  await expect(async () => {
    await box.fill(value);
    await page.waitForTimeout(300);
    await expect(box).toHaveValue(value, { timeout: 100 });
  }).toPass();
}

async function chooseStatus(page: Page, status: ListingStandardStatus) {
  await region(page)
    .locator(`th[data-col-id="${STATUS.field}"] [data-slot="column-filter"] button`)
    .first()
    .click();
  const option = page
    .locator('[data-slot="popover-content"]')
    .getByRole("button", { name: new RegExp(`^${esc(statusLabel(status))}`) });
  await option.click();
  await expect(option).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-slot="popover-content"]')).toHaveCount(0);
}

async function pickPlace(page: Page): Promise<string[]> {
  await (await reachBuilding(page)).click();
  await expect(place(page)).toHaveAttribute("aria-current", "true");
  await expect.poll(() => params(page).get("place") ?? "").toContain(BUILDING);
  return chips(page);
}

const atWidth = (info: TestInfo) => test.skip(info.project.name !== "1440", "measured at 1440");

// ---- AC-4 ------------------------------------------------------------------------------------------------------------

/** E4: after «Xoá tất cả» only the place's own chips stay, its entry is lit and the address names it. */
async function checkPlaceKept(page: Page, placeChips: readonly string[]): Promise<void> {
  const now = await chips(page);
  const lit = await place(page).getAttribute("aria-current");
  if (
    JSON.stringify(now) !== JSON.stringify(placeChips) ||
    lit !== "true" ||
    !(params(page).get("place") ?? "").includes(BUILDING)
  )
    throw new Error("the picked place was cleared");
}

test("AC-4 · clear all keeps the place", async ({ page }, info) => {
  atWidth(info);
  await signIn(page, await person(info, "ac4"));
  const placeChips = await pickPlace(page);
  expect(placeChips.length).toBeGreaterThan(0);
  await fillStays(page, "Giá chào", PRICE_RULE);
  await chooseStatus(page, ACTIVE);
  // Row BH-4 (AC-5): the status is told by the status button, not by a chip, so the strip holds the place and the price.
  await expect.poll(() => chips(page)).toHaveLength(placeChips.length + 1);
  expect(await litStatus(page)).toBe(ACTIVE);
  await strip(page).getByRole("button", { name: "Xoá tất cả" }).click();
  await expect.poll(() => chips(page)).toEqual(placeChips);
  await checkPlaceKept(page, placeChips);
  await expect.poll(() => params(page).getAll("filter")).toEqual([]);
  expect(params(page).has("status")).toBe(false);

  // An open saved view: «Xoá tất cả» leaves it open, its address and its lit entry.
  await region(page).getByRole("button", { name: SAVE }).click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill("[MAU] S1.03");
  await dialog.getByLabel("Tên").press("Enter");
  await page.waitForURL((u) => u.searchParams.has("view"));
  await settled(page);
  const viewId = params(page).get("view");
  await fillStays(page, "Phòng ngủ", "2");
  await strip(page).getByRole("button", { name: "Xoá tất cả" }).click();
  expect(params(page).get("view")).toBe(viewId);
  await expect(await viewEntry(page, /^\[MAU\] S1\.03/)).toHaveAttribute("aria-current", "true");
  await closeViews(page);

  // Break: the place's own chip removed, as a clear that also took the whole-name lists would leave it.
  await page.goto("/inventory");
  await settled(page);
  await pickPlace(page);
  await strip(page).getByRole("button", { name: "Bỏ lọc Toà" }).click();
  // The project alone is the open place now: the column follows it and folds the complex (row BH-1, AC-5). The building's
  // line is gone with it, so its branch is opened by hand before the check reads the line.
  await expect(column(page).getByRole("link", { name: P1, exact: true })).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(place(page)).toHaveCount(0);
  await reachBuilding(page);
  await expect(checkPlaceKept(page, placeChips)).rejects.toThrow("the picked place was cleared");
});

// ---- AC-7 ------------------------------------------------------------------------------------------------------------

test("AC-7 · a saved view keeps its own address", async ({ page }, info) => {
  atWidth(info);
  await signIn(page, await person(info, "ac7"));
  // A price rule, not a building name: a whole building name amounts to a place and goes to `place=` (row 2d).
  await fillStays(page, "Giá chào", PRICE_RULE);
  await expect.poll(() => params(page).getAll("filter")).toEqual([`${PRICE.field}:${PRICE_RULE}`]);
  await region(page).getByRole("button", { name: SAVE }).click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill("[MAU] Sapphire");
  await dialog.getByLabel("Tên").press("Enter");
  await page.waitForURL((u) => u.searchParams.has("view"));
  await settled(page);
  const saved = page.url();
  const savedCount = await footerCount(page);
  const entry = () => viewEntry(page, /^\[MAU\] Sapphire/);

  await fillStays(page, "Phòng ngủ", "2");
  await expect((await entry()).locator('[data-slot="place-changed"]')).toHaveCount(1);
  await closeViews(page);
  // Give a write the time it would take, then read: the address is still the view's own.
  await page.waitForTimeout(500);
  expect(params(page).getAll("filter")).toEqual([]);
  expect(page.url()).toBe(saved);

  await page.reload();
  await settled(page);
  expect(await region(page).getByLabel("Lọc cột Phòng ngủ").inputValue()).toBe("");
  expect(await region(page).getByLabel("Lọc cột Giá chào").inputValue()).toBe(PRICE_RULE);
  expect(await footerCount(page)).toBe(savedCount);
  await expect((await entry()).locator('[data-slot="place-changed"]')).toHaveCount(0);
  await expect(await entry()).toHaveAttribute("aria-current", "true");
  await closeViews(page);
});

// ---- AC-10 -----------------------------------------------------------------------------------------------------------

/** The rows of the sample data under the three conditions, counted without the grid's own rules. */
function wanted(status: ListingStandardStatus): number {
  return ROWS.filter((r) => {
    const price = r["Listing.listPrice"];
    return (
      r["Listing.buildingName"] === BUILDING &&
      r["Listing.standardStatus"] === status &&
      typeof price === "number" &&
      price / 1_000_000_000 <= 50
    );
  }).length;
}

/** E10: the price chip and the place's chips stay beside the status chip; throws the pinned message otherwise. */
function checkKept(
  now: readonly string[],
  keep: readonly string[],
  status: ListingStandardStatus,
  told: string | null,
): void {
  const price = chipText(PRICE, filterWords(PRICE, PRICE_RULE, { deals: "sale" }));
  if (!now.includes(price))
    throw new Error(`the price filter was lost when «${statusLabel(status)}» was pressed`);
  for (const chip of keep) if (!now.includes(chip)) throw new Error(`the chip «${chip}» was lost`);
  // Row BH-4 (AC-5): one status is said by the status button, so its chip leaves the «Đang lọc» strip.
  if (told !== status) throw new Error(`the status button lit ${told}, expected ${status}`);
  const statusChip = chipText(STATUS, filterWords(STATUS, [status], { deals: "sale" }));
  if (now.includes(statusChip))
    throw new Error(`chip «${statusChip}» shown while the button tells it`);
}

test("AC-10 · a status entry changes only its column", async ({ page }, info) => {
  atWidth(info);
  await signIn(page, await person(info, "ac10"));
  const placeChips = await pickPlace(page);
  await fillStays(page, "Giá chào", PRICE_RULE);
  await region(page)
    .locator('thead th[data-col-id="Listing.listPrice"] [data-slot="sheet-header"] button')
    .first()
    .click();
  await page.getByRole("menuitem", { name: "Tăng dần" }).click();
  const sortedHeader = region(page).locator('th[data-col-id="Listing.listPrice"]').first();
  await expect(sortedHeader).toHaveAttribute("aria-sort", "ascending");
  // A mark on the window: a reload of the page would take it away.
  await suaTrang(page, () => {
    (window as unknown as { __stayed?: boolean }).__stayed = true;
  });

  await (await statusEntry(page, ACTIVE)).click();
  await expect.poll(() => params(page).get("status")).toBe(ACTIVE);
  checkKept(await chips(page), placeChips, ACTIVE, await litStatus(page));
  expect(await page.evaluate(() => (window as unknown as { __stayed?: boolean }).__stayed)).toBe(
    true,
  );
  await expect(sortedHeader).toHaveAttribute("aria-sort", "ascending");
  expect(params(page).get("place") ?? "").toContain(BUILDING);
  expect(params(page).getAll("filter")).toEqual([`${PRICE.field}:${PRICE_RULE}`]);
  // Row 2d's one lit entry: with a place picked, the place's entry stays lit, the only one of the column.
  await expect(place(page)).toHaveAttribute("aria-current", "true");
  await expect(column(page).locator('a[aria-current="true"]')).toHaveCount(1);
  expect(await footerCount(page)).toBe(wanted(ACTIVE));

  // A second status: only the status chip changes.
  const second = STATUS_ORDER.find((s) => s !== ACTIVE && wanted(s) > 0) ?? "Pending";
  await (await statusEntry(page, second)).click();
  await expect.poll(() => params(page).get("status")).toBe(second);
  checkKept(await chips(page), placeChips, second, await litStatus(page));
  expect(await footerCount(page)).toBe(wanted(second));

  // The place's chips removed: the status chip being filtered is the lit one.
  for (const header of ["Toà", "Dự án"]) {
    const remove = strip(page).getByRole("button", { name: `Bỏ lọc ${header}` });
    if ((await remove.count()) > 0) await remove.click();
  }
  await expect.poll(() => params(page).has("place")).toBe(false);
  await expect(await statusEntry(page, second)).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");

  // Break: the entry's address opened afresh, as the status entries did before this round.
  await page.goto(new URL(`/inventory?status=${ACTIVE}`, page.url()).href);
  await settled(page);
  await expect
    .poll(async () => {
      try {
        checkKept(await chips(page), placeChips, ACTIVE, await litStatus(page));
        return "kept";
      } catch (e) {
        return (e as Error).message;
      }
    })
    .toBe(`the price filter was lost when «${statusLabel(ACTIVE)}» was pressed`);
});
