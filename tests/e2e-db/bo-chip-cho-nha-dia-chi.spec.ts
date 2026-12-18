// Row bo-chip-cho-nha-dia-chi, eval E2 (AC-1): the inventory opened with no place, a building picked in the second
// column once the page is alive, then the Toà and Dự án chips removed — the address no longer carries `place=`, no entry
// of the column is lit, and a reload brings no building back.
// Run: DB_LANE=b DB_PORT=5584 npx playwright test -c playwright.db.config.ts tests/e2e-db/bo-chip-cho-nha-dia-chi.spec.ts
//   --project=1440 --repeat-each=5
// Break direction (evidence/e2e-do-truoc-khi-sua.txt): on use-filter-address.ts of main a4d0ce1b every run is red at
// «place= kept after both place chips were removed».
import { existsSync, readFileSync } from "node:fs";

import { type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { SAMPLE_SUBDIVISIONS, sampleUnits, subdivisionNameOf } from "../../src/modules/catalog";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings";
import { geoTree, type GeoNode } from "../../src/modules/listings/ui/geo-tree";
import { inventoryRows } from "../../src/modules/listings/ui/inventory-rows";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";

import { reachPlaceIn } from "./cot-trai-mo";

// The same rows and catalog the screen reads (as tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts).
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
const flat = (nodes: readonly GeoNode[]): GeoNode[] =>
  nodes.flatMap((n) => [n, ...flat(n.children)]);
const keyOf = (name: string) => flat(TREE).find((n) => n.name === name)!.key;

const P1 = "Vinhomes Ocean Park 1";
const BUILDING = "S1.03";
/** Every listing of the sample inventory: the footer reads «60 dòng» with no filter on. */
const ALL = 60;

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

// ---- a person of a fresh company with the sample inventory, signed in by code ----------------------------------------

async function person(info: TestInfo): Promise<string> {
  const stamp = `bcn-${info.project.name}-${info.repeatEachIndex}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      "[Công ty bcn]",
    ])
  ).rows[0]!.id;
  const email = `${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, "[Tên] BCN"],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, "[Tên] BCN", ["ListAgent"]],
  );
  await seedSampleInventory(owner, company, { id, name: "[Tên] BCN" });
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

async function signIn(page: Page, email: string, next = "/inventory"): Promise<void> {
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
  await page.waitForURL((u) => u.pathname === "/inventory");
}

// ---- the screen as a person sees it ---------------------------------------------------------------------------------

const region = (page: Page) => page.locator('[data-slot="data-region"]');
const column = (page: Page) => page.locator('[data-slot="app-shell-second-column"]');
const strip = (page: Page) => region(page).locator('[data-slot="filter-strip"]');
// Row BH-1: the column has one line per project, folded; the building shows once P1 and its complex are opened.
const place = (page: Page) => column(page).getByRole("link", { name: BUILDING, exact: true });
const reachBuilding = (page: Page) => reachPlaceIn(column(page), P1, BUILDING);
const litBuilding = (page: Page) =>
  column(page)
    .locator('a[aria-current="true"]')
    .filter({ hasText: new RegExp(`^${BUILDING}$`) });
const params = (page: Page) => new URL(page.url()).searchParams;

/**
 * The page is alive: React has taken the root and the region over, and the grid answers the keyboard. Only then does a
 * press on the column's place go the product's way (in place, no new page) — a press before it follows the link and
 * opens a new page, the path that hid this bug (loc-loi-thuong AC-10 was green or red by when the press fell).
 */
async function alive(page: Page): Promise<void> {
  await expect(page.locator("html[data-hydrated]")).toHaveCount(1);
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionReady(page);
  await expect(region(page).locator('table[data-slot="data-grid-table"]')).toHaveAttribute(
    "tabindex",
    "0",
  );
}

async function footerCount(page: Page): Promise<number> {
  const text = (await region(page).locator('[data-slot="region-footer-count"]').innerText()).trim();
  const m = /^(\d+)(?: \/ 60)? dòng$/.exec(text);
  if (!m) throw new Error(`khong doc duoc chan bang: ${text}`);
  return Number(m[1]);
}

async function chipHeaders(page: Page): Promise<string[]> {
  if ((await strip(page).count()) === 0) return [];
  const names = await strip(page)
    .getByRole("button", { name: /^Bỏ lọc / })
    .evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? e.textContent ?? ""));
  return names.map((n) => n.replace(/^Bỏ lọc /, "").trim());
}

test("AC-1 · removing the Toà and Dự án chips takes the building off the address", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440", "measured at 1440, where the second column shows");
  await signIn(page, await person(info));
  await alive(page);
  expect(params(page).has("place"), "the grid opened with a place").toBe(false);
  expect(await footerCount(page)).toBe(ALL);

  // A mark on the window: the pick is the product's in-place one only if no new page was opened.
  await page.evaluate(() => {
    (window as unknown as { __inPlace?: boolean }).__inPlace = true;
  });
  await (await reachBuilding(page)).click();
  await expect(place(page)).toHaveAttribute("aria-current", "true");
  // The positive control of the not-lit checks below: the same reader finds the lit building now.
  await expect(litBuilding(page)).toHaveCount(1);
  await expect.poll(() => params(page).get("place") ?? "").toContain(BUILDING);
  expect(
    await page.evaluate(() => (window as unknown as { __inPlace?: boolean }).__inPlace),
    "the building was picked by opening a new page, not in place",
  ).toBe(true);
  const picked = await footerCount(page);
  expect(picked).toBeGreaterThan(0);
  expect(picked).toBeLessThan(ALL);

  for (const header of ["Toà", "Dự án"]) {
    await strip(page)
      .getByRole("button", { name: `Bỏ lọc ${header}` })
      .click();
  }
  for (const header of ["Toà", "Dự án"])
    await expect
      .poll(() => chipHeaders(page), { message: `the ${header} chip stayed after it was removed` })
      .not.toContain(header);
  await expect(region(page).locator('[data-slot="region-footer-count"]')).toHaveText(`${ALL} dòng`);
  await expect
    .poll(() => params(page).has("place"), {
      message: "place= kept after both place chips were removed",
    })
    .toBe(false);
  // The column lights what it lights on a fresh open: the screen's first entry, «Tất cả …», and not the building.
  // Row BH-1: with no place open the column folds again, so the building's entry may be gone; it must not be lit.
  await expect(
    litBuilding(page),
    "the building stayed lit after both place chips were removed",
  ).toHaveCount(0);
  await expect(column(page).locator('a[aria-current="true"]')).toHaveAttribute(
    "href",
    "/inventory",
  );

  // A reload, or the copied link: the building does not come back.
  await page.reload();
  await alive(page);
  expect(params(page).has("place"), "place= kept after both place chips were removed").toBe(false);
  const after = await chipHeaders(page);
  expect(after, "a place chip came back after the reload").not.toContain("Toà");
  expect(after, "a place chip came back after the reload").not.toContain("Dự án");
  expect(await footerCount(page)).toBe(ALL);
  await expect(litBuilding(page)).toHaveCount(0);
});

// ---- AC-2, AC-3: the keep rule still holds while the place filters are untouched --------------------------------------

/** Types a rule in a column's filter box until it stays (as loc-loi-thuong.spec.ts). */
async function fillStays(page: Page, header: string, value: string): Promise<void> {
  const box = region(page).getByLabel(`Lọc cột ${header}`);
  await expect(async () => {
    await box.fill(value);
    await page.waitForTimeout(300);
    await expect(box).toHaveValue(value, { timeout: 100 });
  }).toPass();
}

const KEPT = "the opening place= values were dropped though no place filter changed";

for (const [name, places] of [
  ["AC-2 · two buildings", () => [keyOf("S1.03"), keyOf("S1.05")]],
  ["AC-3 · a place the tree does not hold", () => ["[Nơi không có]"]],
] as const) {
  test(`${name}: another filter changed, the address keeps its place= values`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "measured at 1440, where the second column shows");
    const opened = places();
    const next = `/inventory?${new URLSearchParams(opened.map((p) => ["place", p]))}`;
    await signIn(page, await person(info), next);
    await alive(page);
    expect(params(page).getAll("place")).toEqual(opened);

    await fillStays(page, "Giá chào", "<=50");
    // The grid writes the price to the address; only then is the place the writer left there worth reading.
    await expect.poll(() => params(page).getAll("filter")).toEqual(["Listing.listPrice:<=50"]);
    expect(params(page).getAll("place"), KEPT).toEqual(opened);
    await page.reload();
    await alive(page);
    expect(params(page).getAll("place"), KEPT).toEqual(opened);
  });
}
