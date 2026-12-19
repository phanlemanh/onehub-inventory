// Row 2d (bang-hang-theo-dia-ly), evals E4, E7, E8, E9, E11, E12 on this lane's Postgres: a signed-in ListAgent goes the
// inventory by place from the App Shell's second column.
//   E4 four places — a project, a complex, a building in it, a building straight under its project: the footer reads the
//     count written ahead and the place is the one lit entry. Break: an unlit place → «nut khong sang: <nơi>».
//   E7 both ways — typing in the building box after a complex unlights the tree; typing «S1.02» whole lights S1.02;
//     «Xoá tất cả» (VP11-3, AC-4: it keeps the project the pick left) lights that project. Each step compares the grid's
//     rows with the lit place's. Break: «cay lech bang».
//   E8 other filters — with status Active on, a building keeps the status filter; all 10 places still show. Breaks:
//     «mat loc khac», «noi bien mat: <nơi>». VP5: the same press before the page comes alive (its scripts held back,
//     so the browser follows the entry's own address) keeps the status filter too. Break: the place's bare address,
//     as before the fix, «mat loc khac».
//   E9 address — reload, a copied link in a new session, a saved view reopened; an unknown place opens as usual. Break:
//     «dia chi mat noi».
//   E11 phone and width — at 414 and 360 the sheet closes on a pick; at 1024 and 1440 project names show whole. Break:
//     «ten bi cat: <dự án>».
//   E12 axe and keyboard — 1440 and 360, light and dark: no serious violation; Tab reaches S1.01 and Enter opens it.
//     Break: «khong toi duoc bang phim».
import { existsSync, readFileSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { seedSampleInventory } from "../db/can-mau";
import { SAMPLE_SUBDIVISIONS, sampleUnits, subdivisionNameOf } from "../../src/modules/catalog";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings";
import { geoTree, type GeoNode } from "../../src/modules/listings/ui/geo-tree";
import { inventoryRows } from "../../src/modules/listings/ui/inventory-rows";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { openSheet } from "../../tools/e2e_templates/settle";
import { regionReady } from "../e2e/phone-list";
import { pageReady, suaTrang } from "../e2e/sua-trang";
import { sampleCodesIn } from "./ma-can-mau";
import { pickStatus } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";

const ALL = `${FRAME_COPY.secondColumn.all} ${label("Listing").toLocaleLowerCase("vi")}`;
// The same rows and catalog the screen reads, built here without the screen's own files (they pull in React).
const UNITS = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
const ROWS = inventoryRows({
  ...buildSampleListings({ companyId: SAMPLE_COMPANY.id, units: UNITS }),
  units: UNITS,
});
const TREE = geoTree(
  ROWS,
  SAMPLE_SUBDIVISIONS.flatMap((s) =>
    s.buildings.map((b) => ({ project: s.name, complex: s.complex?.name, building: b.name })),
  ),
);
const P1 = "Vinhomes Ocean Park 1";
const P2 = "Vinhomes Ocean Park 2 – The Empire";
const P3 = "Vinhomes Ocean Park 3 – The Crown";
/** The 10 places written ahead (E8), and the four of E4 with their counts. */
const TEN = [
  P1,
  "The Sapphire 1",
  "S1.01",
  "S1.02",
  "S1.03",
  "S1.05",
  P2,
  "[MAU] Toà E1",
  P3,
  "[MAU] Toà C1",
];
const FOUR: [string, string, number][] = [
  [P1, P1, 36],
  [P1, "The Sapphire 1", 36],
  [P1, "S1.03", 10],
  [P2, "[MAU] Toà E1", 12],
];

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

// ---- people and sign-in ---------------------------------------------------------------------------------------------

async function person(info: TestInfo, tag: string): Promise<string> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Công ty ${tag}]`,
    ])
  ).rows[0]!.id;
  const email = `dl-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, "[Tên] DL"],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, "[Tên] DL", ["ListAgent"]],
  );
  // Row 10: the inventory is the signed-in company's own; it holds the sample listings.
  await seedSampleInventory(owner, company, { id, name: "[Tên] DL" });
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
// Row BH-1 (the owner's trial of 16/12): one line per project under one «Dự án» head, its places inside it, folded until
// opened. A project's whole is its own line, so the old «Tất cả» of a project names the project.
const group = (scope: Locator, project: string) =>
  scope.locator('[data-slot="place-project"]').filter({
    has: scope.page().getByRole("link", { name: project, exact: true }),
  });
const place = (scope: Locator, project: string, name: string) =>
  group(scope, project).getByRole("link", {
    name: name === FRAME_COPY.secondColumn.all ? project : name,
    exact: true,
  });
/** The place's entry once its project and complex are opened by their arrows, as a person reaches it. */
async function reach(scope: Locator, project: string, name: string): Promise<Locator> {
  const entry = place(scope, project, name);
  const open = async (n: string) => {
    const arrow = scope.getByRole("button", {
      name: FRAME_COPY.secondColumn.openPlace(n),
      exact: true,
    });
    if ((await arrow.count()) > 0) await arrow.click();
  };
  if ((await entry.count()) > 0) return entry;
  await open(project);
  const complex = flat(TREE).find(
    (n) => n.children.some((c) => c.name === name) && n.name !== project,
  );
  if (complex && (await entry.count()) === 0) await open(complex.name);
  return entry;
}

async function settled(page: Page) {
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  // VP4: before the browser takes over, the region holds the table and the cards both; measure once it holds one.
  await regionReady(page);
  // From 768 px the rows are a table; below it, the phone card list (row 2b).
  await expect(
    region(page).locator('table[data-slot="data-grid-table"], [data-slot="phone-list"]'),
  ).toBeVisible();
}

/** The row count the region shows: «x / 60 dòng» while filtered, «60 dòng» when not; throws when there is none. */
async function footerCount(page: Page): Promise<number> {
  const counts = await region(page).locator('[data-slot="region-footer-count"]').allTextContents();
  return readCount(counts);
}

/** The one row count among the region's count texts; throws when the count is missing or unreadable. */
function readCount(counts: readonly string[]): number {
  const m = counts.length === 1 ? /^(\d+)(?: \/ 60)? dòng$/.exec(counts[0]!.trim()) : null;
  if (!m) throw new Error(`khong doc duoc chan bang: ${JSON.stringify(counts)}`);
  return Number(m[1]);
}

/** Names of the lit entries of the second column. */
async function litNames(scope: Locator): Promise<string[]> {
  return (await scope.locator('a[aria-current="true"]').allTextContents()).map((t) => t.trim());
}

/** Exactly one entry lit and it is `name`; throws naming the place otherwise. */
function checkLit(lit: readonly string[], name: string): void {
  if (lit.length !== 1 || lit[0] !== name) throw new Error(`nut khong sang: ${name}`);
}

/** The project holding the place called `name`. */
const projectOf = (name: string) =>
  TREE.find((p) => flat(p.children).some((n) => n.name === name))?.name ?? name;
const flat = (nodes: readonly GeoNode[]): GeoNode[] =>
  nodes.flatMap((n) => [n, ...flat(n.children)]);
const nodeOf = (name: string) => flat(TREE).find((n) => n.name === name)!;

/** The buildings of the rows the grid draws now (the virtual body draws those in view). */
async function drawnBuildings(page: Page): Promise<string[]> {
  return region(page)
    .locator('tbody tr[data-row-id] td[data-col-id="Listing.buildingName"]')
    .allTextContents();
}

/** The grid shows the lit place's rows only; throws when the tree and the grid differ. */
async function checkSame(page: Page, lit: GeoNode | null): Promise<void> {
  const count = await footerCount(page);
  if (!lit) return;
  const buildings = new Set(
    flat([lit])
      .filter((n) => n.kind === "building")
      .map((n) => n.name),
  );
  const drawn = await drawnBuildings(page);
  if (count !== lit.count || drawn.some((b) => !buildings.has(b.trim())))
    throw new Error("cay lech bang");
}

const atWidth = (info: TestInfo, ...widths: string[]) =>
  test.skip(!widths.includes(info.project.name));

// ---- E4 ------------------------------------------------------------------------------------------------------------

test("E4 four places: count and the one lit entry", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "e4"));
  expect(FOUR).toHaveLength(4);
  checkLit(await litNames(column(page)), ALL);
  for (const [project, name, count] of FOUR) {
    await (await reach(column(page), project, name)).click();
    await expect.poll(() => footerCount(page)).toBe(count);
    await expect(place(column(page), project, name)).toHaveAttribute("aria-current", "true");
    checkLit(await litNames(column(page)), name);
  }
  expect(() => checkLit([], "S1.03")).toThrow("nut khong sang: S1.03");
  // Break: with the footer gone the count cannot be read, and the test goes red instead of assuming 60.
  await suaTrang(region(page).locator('[data-slot="region-footer-count"]'), (el) => el.remove());
  await expect(footerCount(page)).rejects.toThrow("khong doc duoc chan bang");
  expect(() => readCount(["12 căn"])).toThrow("khong doc duoc chan bang");
});

// ---- E7 ------------------------------------------------------------------------------------------------------------

test("E7 the tree follows the filter boxes", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "e7"));
  await (await reach(column(page), P1, "The Sapphire 1")).click();
  await expect.poll(() => footerCount(page)).toBe(36);
  await checkSame(page, nodeOf("The Sapphire 1"));
  const box = region(page).getByLabel("Lọc cột Toà");
  await box.fill("S1.01, S1.02, S1.03, S1.05x");
  // No place lights: the address drops `vung`, so only «Tất cả hàng» stays lit.
  await expect.poll(() => litNames(column(page))).toEqual([ALL]);
  await box.fill("S1.02");
  await expect.poll(() => litNames(column(page))).toEqual(["S1.02"]);
  await checkSame(page, nodeOf("S1.02"));
  // VP11-3 (AC-4): «Xoá tất cả» of the strip clears the typed building and keeps the whole-name project the pick left.
  await region(page)
    .locator('[data-slot="filter-strip"]')
    .getByRole("button", { name: "Xoá tất cả" })
    .click();
  await expect.poll(() => litNames(column(page))).toEqual([P1]);
  await expect(place(column(page), P1, FRAME_COPY.secondColumn.all)).toHaveAttribute(
    "aria-current",
    "true",
  );
  expect(await footerCount(page)).toBe(36);
  await checkSame(page, nodeOf(P1));
  // Break: a tree that does not hear the boxes would still light S1.02 over 36 rows.
  await expect(checkSame(page, nodeOf("S1.02"))).rejects.toThrow("cay lech bang");
});

// ---- E8 ------------------------------------------------------------------------------------------------------------

test("E8 a place keeps the other filters", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "e8"));
  await page.goto("/inventory?status=Active", { waitUntil: "networkidle" });
  await settled(page);
  const want = ROWS.filter(
    (r) => r["Listing.standardStatus"] === "Active" && r["Listing.buildingName"] === "S1.03",
  ).length;
  await (await reach(column(page), P1, "S1.03")).click();
  await expect.poll(() => footerCount(page)).toBe(want);
  // The status box itself, read on the screen after the pick (Hỏi-2): still «Đang bán».
  checkKept(await statusBox(page).textContent());
  expect(() => checkKept("Chọn")).toThrow("mat loc khac");
  // Every place of the matrix still shows: projects as their line, the others as an entry once their branch is open.
  for (const name of TEN) {
    const project = name === P1 || name === P2 || name === P3 ? name : projectOf(name);
    const n =
      name === project
        ? await group(column(page), name).count()
        : await (await reach(column(page), project, name)).count();
    if (n === 0) throw new Error(`noi bien mat: ${name}`);
  }
  expect(TEN).toHaveLength(10);
});

// VP5: before the page comes alive a press follows the entry's address as it stands, so that address itself must keep
// the other filters (AC-5). The page's scripts are held back, so the press is surely before.
test("E8 a press before the page comes alive keeps the other filters", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "e8-som"));
  const scripts = "**/_next/static/**/*.js";
  await page.route(scripts, (r) => r.abort());
  // Row BH-1: no script runs, so no arrow opens; start on S1.02, whose branch the server draws open with S1.03 in it.
  await page.goto(`/inventory?status=Active&place=${encodeURIComponent(nodeOf("S1.02").key)}`);
  // Not alive: no script ran, so the root carries no hydration mark.
  expect(await page.locator("html[data-hydrated]").count()).toBe(0);
  const s103 = place(column(page), P1, "S1.03");
  await s103.click();
  await page.waitForURL((u) => u.searchParams.has("place"));
  checkAddressKept(page.url());
  // The address the press reached opens, alive, on the place with the status filter still on.
  await page.unroute(scripts);
  await page.reload();
  await pageReady(page);
  await settled(page);
  const want = ROWS.filter(
    (r) => r["Listing.standardStatus"] === "Active" && r["Listing.buildingName"] === "S1.03",
  ).length;
  await expect.poll(() => footerCount(page)).toBe(want);
  checkKept(await statusBox(page).textContent());
  await expect(s103).toHaveAttribute("aria-current", "true");
  // Break: the place's bare address, as the column drew it before VP5, drops the status filter.
  const bare = `/inventory?place=${encodeURIComponent(nodeOf("S1.03").key)}`;
  expect(() => checkAddressKept(new URL(bare, page.url()).href)).toThrow("mat loc khac");
});

/** The address a place's press reached still asks for status «Đang bán»; throws when the press dropped it. */
function checkAddressKept(href: string): void {
  if (new URL(href).searchParams.get("status") !== "Active") throw new Error("mat loc khac");
}

const ACTIVE = label("StatusActive");
const statusBox = (page: Page) =>
  region(page).locator('th[data-col-id="Listing.standardStatus"] [data-slot="column-filter"]');

/** The status box still holds «Đang bán» after a place is picked; throws when the pick dropped it. */
function checkKept(text: string | null): void {
  if (!(text ?? "").includes(ACTIVE)) throw new Error("mat loc khac");
}

// ---- Ngoài-7 ---------------------------------------------------------------------------------------------------------

/** «Tất cả hàng» shows every row with no place lit; throws when the place survived the press. */
function checkAllRows(count: number, lit: readonly string[]): void {
  if (count !== 60 || lit.length !== 1 || lit[0] !== ALL)
    throw new Error("tat ca hang con loc noi");
}

test("«Tất cả hàng» after a pick drops the place; a status entry changes only its column", async ({
  page,
}, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "tat-ca"));
  await page.goto("/inventory", { waitUntil: "networkidle" });
  await settled(page);
  await (await reach(column(page), P1, "S1.03")).click();
  await expect.poll(() => footerCount(page)).toBe(10);
  // The pick is really on before the press: the address names the place and the building box holds it.
  await expect.poll(() => new URL(page.url()).searchParams.get("place") ?? "").toContain("S1.03");
  expect(await region(page).getByLabel("Lọc cột Toà").inputValue()).toBe("S1.03");
  await column(page).getByRole("link", { name: ALL, exact: true }).click();
  await expect.poll(() => footerCount(page)).toBe(60);
  // The rows come back at once; the lit entry follows when the address lands.
  await expect.poll(() => litNames(column(page)), { timeout: 10_000 }).toEqual([ALL]);
  checkAllRows(await footerCount(page), await litNames(column(page)));
  expect(new URL(page.url()).searchParams.has("place")).toBe(false);
  expect(await region(page).getByLabel("Lọc cột Toà").inputValue()).toBe("");

  await page.goto("/inventory?status=Active", { waitUntil: "networkidle" });
  await settled(page);
  const active = ROWS.filter(
    (r) => r["Listing.standardStatus"] === "Active" && r["Listing.buildingName"] === "S1.03",
  ).length;
  await (await reach(column(page), P1, "S1.03")).click();
  await expect.poll(() => litNames(column(page))).toEqual(["S1.03"]);
  // VP11-3 (AC-10): a status changes only the status filter; the place stays picked and its entry stays lit. Row IA-3:
  // the status stands above the grid, no longer an entry of the column (row BH-4: one button with a list).
  await pickStatus(page, ACTIVE);
  await expect.poll(() => footerCount(page)).toBe(active);
  await expect.poll(() => litNames(column(page))).toEqual(["S1.03"]);
  expect(new URL(page.url()).searchParams.get("place") ?? "").toContain("S1.03");
  checkKept(await statusBox(page).textContent());
  // Break: the grid still on the place after the press.
  expect(() => checkAllRows(10, ["S1.03"])).toThrow("tat ca hang con loc noi");
});

/** A modified click opens a new tab and leaves this one as it was; throws otherwise. */
function checkTabKept(count: number, vung: string, lit: readonly string[]): void {
  if (count !== 10 || !vung.includes("S1.03") || lit.join() !== "S1.03")
    throw new Error("bam kem phim doi tab");
}

test("a modified click opens a new tab; this tab keeps its place and a later pick reloads right", async ({
  page,
  context,
}, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "kem-phim"));
  await page.goto("/inventory", { waitUntil: "networkidle" });
  await settled(page);
  await (await reach(column(page), P1, "S1.03")).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("place") ?? "").toContain("S1.03");
  const vung = () => new URL(page.url()).searchParams.get("place") ?? "";
  for (const target of [
    column(page).getByRole("link", { name: ALL, exact: true }),
    place(column(page), P1, "S1.02"),
  ]) {
    const opened = context.waitForEvent("page");
    await target.click({ modifiers: ["ControlOrMeta"] });
    await (await opened).close();
    checkTabKept(await footerCount(page), vung(), await litNames(column(page)));
  }
  await (await reach(column(page), P1, "S1.02")).click();
  await expect.poll(() => vung()).toContain("S1.02");
  await page.reload({ waitUntil: "networkidle" });
  await settled(page);
  await expect.poll(() => footerCount(page)).toBe(9);
  expect(await litNames(column(page))).toEqual(["S1.02"]);
  // Break: the tab lost its place to the click.
  expect(() => checkTabKept(60, "", [ALL])).toThrow("bam kem phim doi tab");
});

// ---- E9 ------------------------------------------------------------------------------------------------------------

test("E9 reload, a copied link, a saved view, an unknown place", async ({
  page,
  browser,
}, info) => {
  atWidth(info, "1440");
  const email = await person(info, "e9");
  await signIn(page, email);
  await (await reach(column(page), P1, "The Sapphire 1")).click();
  await expect
    .poll(() => new URL(page.url()).searchParams.get("place"))
    .toBe(nodeOf("The Sapphire 1").key);
  const link = page.url();
  await page.reload();
  await settled(page);
  if ((await footerCount(page)) !== 36) throw new Error("dia chi mat noi");
  checkLit(await litNames(column(page)), "The Sapphire 1");

  const other = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const fresh = await other.newPage();
  await signIn(fresh, email, link.replace(/^https?:\/\/[^/]+/, ""));
  expect(await footerCount(fresh)).toBe(36);
  checkLit(await litNames(column(fresh)), "The Sapphire 1");
  await other.close();

  await region(page)
    .getByRole("button", { name: label("AddSavedView") })
    .click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill("Sapphire");
  await dialog.getByLabel("Tên").press("Enter");
  await page.waitForURL((u) => u.searchParams.has("view"));
  await column(page).getByRole("link", { name: ALL }).click();
  await expect.poll(() => footerCount(page)).toBe(60);
  // Row IA-3: the saved views are in the list of the «Góc nhìn» button, no longer in the column.
  const views = page.locator('[data-slot="views-list"]');
  await page.locator('[data-slot="views-button"]:visible').click();
  await views.getByRole("link", { name: /^Sapphire/ }).click();
  await expect.poll(() => footerCount(page)).toBe(36);
  expect(await region(page).getByLabel("Lọc cột Toà").inputValue()).toBe(
    "S1.01, S1.02, S1.03, S1.05",
  );
  // The box keeps the whole names and reads them whole on hover (AC-3, revised after the scope gate).
  await expect(region(page).getByLabel("Lọc cột Toà")).toHaveAttribute(
    "title",
    "S1.01, S1.02, S1.03, S1.05",
  );
  await expect(region(page).getByLabel("Lọc cột Dự án")).toHaveAttribute("title", P1);
  await page.locator('[data-slot="views-button"]:visible').click();
  await expect(views).toBeVisible();
  checkLit(await litNames(views), "Sapphire");
  await page.keyboard.press("Escape");

  await page.goto("/inventory?place=khong-co");
  await settled(page);
  expect(await footerCount(page)).toBe(60);
  checkLit(await litNames(column(page)), ALL);
  expect(() => checkLit([ALL], "The Sapphire 1")).toThrow("nut khong sang");
});

// Row IA-3 (ruling G-0812-10): the saved view of a place opens from the «Góc nhìn» button and is the one lit there. Its
// own case, so it is measured on any database: E9 compares the building names in the database's row order first.
test("IA-3 · a saved place opens from the «Góc nhìn» button, lit there", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "ia3"));
  await (await reach(column(page), P1, "The Sapphire 1")).click();
  await expect
    .poll(() => new URL(page.url()).searchParams.get("place"))
    .toBe(nodeOf("The Sapphire 1").key);
  await region(page)
    .getByRole("button", { name: label("AddSavedView") })
    .click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill("Sapphire");
  await dialog.getByLabel("Tên").press("Enter");
  await page.waitForURL((u) => u.searchParams.has("view"));
  await column(page).getByRole("link", { name: ALL }).click();
  await expect.poll(() => footerCount(page)).toBe(60);

  const views = page.locator('[data-slot="views-list"]');
  await page.locator('[data-slot="views-button"]:visible').click();
  await views.getByRole("link", { name: /^Sapphire/ }).click();
  await expect.poll(() => footerCount(page)).toBe(36);
  // The view's buildings, whatever order the database gave them in.
  const buildings = (await region(page).getByLabel("Lọc cột Toà").inputValue()).split(", ").sort();
  expect(buildings).toEqual(["S1.01", "S1.02", "S1.03", "S1.05"]);
  await page.locator('[data-slot="views-button"]:visible').click();
  await expect(views).toBeVisible();
  checkLit(await litNames(views), "Sapphire");
  await page.keyboard.press("Escape");
  // The column keeps places only: no saved view among its entries.
  expect(
    await column(page)
      .getByRole("link", { name: /^Sapphire/ })
      .count(),
  ).toBe(0);
});

// ---- E11 -----------------------------------------------------------------------------------------------------------

test("E11 phone sheet closes on a pick", { tag: "@cho" }, async ({ page }, info) => {
  atWidth(info, "360", "414");
  await signIn(page, await person(info, "e11"));
  await openSheet(page);
  const sheet = page.locator('[data-mobile="true"]');
  const labels = await sheet.locator('[data-sidebar="group-label"]').allTextContents();
  // Row IA-3: the projects follow the screen's own group («Tất cả hàng»); the statuses left the column. Row BH-1: the
  // projects stand as lines, in order, under one «Dự án» head.
  expect(labels.map((l) => l.trim())).toEqual([label("Inventory"), label("Subdivision")]);
  const lines = await sheet.locator('[data-slot="place-project"] > div a').allTextContents();
  // The projects' order follows the catalog as the database returns it: the three lines, each once.
  expect(lines.map((l) => l.trim()).sort()).toEqual([P1, P2, P3].sort());
  await (await reach(sheet, P2, "[MAU] Toà E1")).click();
  await expect(sheet).toBeHidden();
  // Below 768 px the rows are cards (row 2b): the cards are exactly the building's units. Row BH-2: a card reads the
  // unit's whole code («E1-0903») and leaves the building off its place line when the code already names it, so the
  // cards are read by code, against the codes of the building's units in the sample catalog.
  const e1 = sampleCodesIn("[MAU] Toà E1");
  expect(e1).toHaveLength(12);
  await expect.poll(async () => (await cardCodes(page)).length).toBe(12);
  checkCards(await cardCodes(page), e1);
  // Break: one card of another building, or a card missing, is caught.
  expect(() => checkCards([...e1.slice(1), "S1.03-0501"], e1)).toThrow("the khong theo toa");
  expect(() => checkCards(e1.slice(1), e1)).toThrow("the khong theo toa");
});

/** The unit code each card the phone list shows. */
async function cardCodes(page: Page): Promise<string[]> {
  const codes = await region(page)
    .locator('[data-slot="phone-card"] [data-slot="listing-card-unit"]')
    .allTextContents();
  return codes.map((c) => c.trim());
}

/** The cards are exactly the units `codes` names, each once; throws otherwise (fixed after the scope gate, row 2b). */
function checkCards(cards: readonly string[], codes: readonly string[]): void {
  if (JSON.stringify([...cards].sort()) !== JSON.stringify([...codes].sort()))
    throw new Error("the khong theo toa");
}

/**
 * Project names read whole; throws naming the first one that is not. Row BH-1 (owner, 2026-12-18: «Giữ dáng bản thử,
 * tên trọn khi rê chuột»): a long name is cut in its line as in the trial, and the line itself carries the whole name,
 * which the pointer reads. Until BH-1 the name stood whole in a group head.
 */
async function checkWhole(scope: Locator): Promise<void> {
  for (const p of [P1, P2, P3]) {
    const line = group(scope, p).getByRole("link", { name: p, exact: true });
    const read = await line.evaluate((el) => ({
      title: el.getAttribute("title"),
      text: (el.textContent ?? "").trim(),
    }));
    if (read.title !== p || read.text !== p) throw new Error(`ten bi cat: ${p}`);
  }
}

test("E11 project names show whole at 1024 and 1440", async ({ page }, info) => {
  atWidth(info, "1024", "1440");
  await signIn(page, await person(info, "e11w"));
  await checkWhole(column(page));
  // Break: a line that lost its whole name, as a cut name with nothing to read it by.
  await suaTrang(column(page), (el) => {
    el.querySelectorAll<HTMLElement>('[data-slot="place-project"] a').forEach((a) => {
      a.removeAttribute("title");
    });
  });
  await expect(checkWhole(column(page))).rejects.toThrow(/ten bi cat: /);
});

// ---- E12 -----------------------------------------------------------------------------------------------------------

async function seriousViolations(page: Page): Promise<string[]> {
  // The sheet's opening slide can start after openSheet saw no motion; axe on a half-faded sheet reads wrong colours.
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.length}`);
}

test("E12 axe at 1440, light and dark", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "e12"));
  await (await reach(column(page), P1, "The Sapphire 1")).click();
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await expect(page).toHaveTitle(/\S/);
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
});

test("E12 axe on the phone sheet, light and dark", { tag: "@cho" }, async ({ page }, info) => {
  atWidth(info, "360");
  await signIn(page, await person(info, "e12-ngan"));
  await openSheet(page);
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await expect(page).toHaveTitle(/\S/);
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
});

/**
 * Tab from the column's first entry until `name` has focus, pressing Enter on the folded arrow of P1 and of The Sapphire
 * 1 on the way (row BH-1: S1.01 stands inside them); throws when it never does.
 */
async function tabTo(page: Page, name: string, presses = 40): Promise<void> {
  await column(page).getByRole("link", { name: ALL }).focus();
  const via = [P1, "The Sapphire 1"].map((n) => FRAME_COPY.secondColumn.openPlace(n));
  for (let i = 0; i < presses; i++) {
    const at = await page.evaluate(() => ({
      text: document.activeElement?.textContent?.trim(),
      label: document.activeElement?.getAttribute("aria-label") ?? "",
    }));
    if (at.text === name) return;
    if (via.includes(at.label)) await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
  }
  throw new Error("khong toi duoc bang phim");
}

test("E12 keyboard: Tab reaches S1.01, Enter opens it", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "e12k"));
  await tabTo(page, "S1.01");
  await page.keyboard.press("Enter");
  await expect.poll(() => footerCount(page)).toBe(6);
  await expect(place(column(page), P1, "S1.01")).toHaveAttribute("aria-current", "true");
  // Break: a name no entry carries is never reached.
  await expect(tabTo(page, "[MAU] Không có", 5)).rejects.toThrow("khong toi duoc bang phim");
});
