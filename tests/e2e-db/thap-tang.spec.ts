// Row NT-G (_acceptance/thap-tang-danh-muc-bang-hang), eval E10 at the four widths, and the pictures of E11 and E12 on
// this lane's Postgres, signed in for real (dang-nhap-vai.ts). Run through rang/chay.sh: `E10` runs every case at
// 360, 414, 1024 and 1440 and takes no picture; `anh` sets THAP_TANG_ANH=1 at 360 and 1440 and takes them, once.
//   assign then filter — AC-5, AC-6, AC-7: a list agent ticks two pending low-rise units without a project whose codes
//     are in the MAU low-rise project, gives them the project and sees them matched; on the inventory a complex then a
//     row narrows the grid to that row of that complex (header boxes from 768 px, the «Lọc» sheet and its chips
//     below), the address carries both and a reload opens the same grid; axe finds nothing serious, light and dark.
//     Red side: before the change the screen has no tick and no press → «assign project missing».
//   buyer agent — AC-6: the buyer agent sees the project column, no tick box and no press → else «buyer agent can
//     assign»; the control: the list agent on the same screen ticks a row and gets the press.
// Fixtures are written as the database owner; everything the person does goes through the screen and /api/v1.
import AxeBuilder from "@axe-core/playwright";
import { type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { LAYER_COPY, layerPartHref } from "../../src/modules/company-config/ui/copy";
import { expect, test } from "../../tools/e2e_templates/fixture";
import * as sample from "../db/can-mau";
import { closePhoneSheet, isPhone, phoneFilterBox, regionReady } from "../e2e/phone-list";
import { chupAnh } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

// ---- pinned messages ------------------------------------------------------------------------------------------------

/** The red side of E10: no tick box, no strip or no «Gán dự án» press on the pending-units part. */
const ASSIGN_PIN = "assign project missing";
/** A buyer agent who gets a tick box or the press on the pending-units part. */
const BUYER_PIN = "buyer agent can assign";

// ---- the MAU low-rise project (tests/fixtures/danh-muc/mau-thap-tang.json) ------------------------------------------

const PROJECT = { slug: "mau-thap-tang", name: "[MAU] Khu thấp tầng" } as const;
const COMPLEX_A = "[MAU] Phân khu A";
const COMPLEX_B = "[MAU] Phân khu B";
/** The two pending units: codes of row LK01 in complex A, matched only once they have the project. */
const PENDING = ["LK01-03", "LK01-04"] as const;
/** Listings already on catalog units of the project, beside the pending ones: two complexes, four rows. */
const NEIGHBOURS = ["LK01-01", "LK01-02", "SH01-01", "BT01-01", "DL01-01"] as const;
/** What the person types: the complex box, then the row (Toà) box. */
const COMPLEX_TYPED = "phân khu a";
const ROW_TYPED = "LK01";
const COMPLEX_FIELD = "Listing.complexName";
const BUILDING_FIELD = "Listing.buildingName";
const PROJECT_FIELD = "Listing.subdivisionName";

// ---- pictures (E11, E12), only with THAP_TANG_ANH=1 -----------------------------------------------------------------

/** The record's evidence folder when the pictures are asked for, else null: E10 never writes into the record. */
function evidenceDir(): string | null {
  if (process.env["THAP_TANG_ANH"] !== "1") return null;
  return "_acceptance/thap-tang-danh-muc-bang-hang/evidence";
}

type Scheme = "light" | "dark";
/** Each picture of E11 and E12: the width (Playwright project) it is taken at, and in which scheme. */
const PICTURES: Readonly<Record<string, Readonly<Partial<Record<string, Scheme>>>>> = {
  "cho-khop-gan": { "1440": "light", "360": "dark" },
  "cho-khop-vua-khop": { "1440": "light" },
  "bang-hang-loc": { "1440": "light", "360": "dark" },
  "bang-hang-loc-cuon": { "1440": "light" },
  "bang-hang-cay": { "1440": "light" },
};

/** Waits until nothing on the page moves: a half-faded toast or sheet reads wrong colours. */
async function still(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
}

/** Takes `<name>-<width>-<sang|toi>.png` when the pictures are asked for and this width has one; else nothing. */
async function picture(page: Page, info: TestInfo, name: string): Promise<void> {
  const dir = evidenceDir();
  const scheme = PICTURES[name]?.[info.project.name];
  if (!dir || !scheme) return;
  await page.emulateMedia({ colorScheme: scheme });
  await still(page);
  const tail = scheme === "dark" ? "toi" : "sang";
  await chupAnh(page, { path: `${dir}/${name}-${info.project.name}-${tail}.png` });
  await page.emulateMedia({ colorScheme: "light" });
}

// ---- fixtures, as the database owner ----------------------------------------------------------------------------------

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

async function one<T>(text: string, values: unknown[]): Promise<T> {
  return (await owner.query(text, values)).rows[0] as T;
}

interface Person {
  email: string;
  userId: string;
  name: string;
}

interface World {
  companyId: string;
  people: Partial<Record<Role, Person>>;
  /** The pending units by code, and the listing standing on each. */
  pending: Record<string, { id: string; listingId: string }>;
}

/** An open listing of the company, written as the owner, kept by the list agent when there is one. */
async function listing(world: World): Promise<string> {
  const agent = world.people.ListAgent;
  return (
    await one<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 9000000000, $2, $3) returning id::text`,
      [world.companyId, agent?.userId ?? null, agent?.name ?? null],
    )
  ).id;
}

/**
 * A company of this width with one person per role asked, the MAU low-rise project in the shared catalog, and the two
 * pending units without a project, each with an open listing on it.
 */
async function makeWorld(info: TestInfo, tag: string, roles: readonly Role[]): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  // The MAU low-rise sample of the dev and test loaders (AC-3); a second load adds nothing. The tree before the change
  // has no such loader: the case then runs on to the press it lacks, where its pin names the red side.
  if (typeof sample.seedLowRiseSample === "function") await sample.seedLowRiseSample(owner);
  const companyId = (
    await one<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn thử thấp tầng ${stamp}]`,
    ])
  ).id;
  const people: Partial<Record<Role, Person>> = {};
  for (const role of roles) {
    const name = `[Tên] Thấp tầng ${role}`;
    const email = `thap-tang-${role.toLowerCase()}-${stamp}@example.test`;
    const userId = (
      await one<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, name],
      )
    ).id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [companyId, userId, name, [role]],
    );
    people[role] = { email, userId, name };
  }
  const world: World = { companyId, people, pending: {} };
  for (const code of PENDING) {
    const id = (
      await one<{ id: string }>(
        "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text",
        [companyId, code],
      )
    ).id;
    const listingId = await listing(world);
    await owner.query(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
      [listingId, companyId, id],
    );
    world.pending[code] = { id, listingId };
  }
  return world;
}

/** Open listings on catalog units of the MAU low-rise project, one per code; returns their ids by code. */
async function seedNeighbours(world: World): Promise<Record<string, string>> {
  const ids: Record<string, string> = {};
  for (const code of NEIGHBOURS) {
    const unit = await one<{ upi: string } | undefined>(
      "select upi from catalog_units where subdivision_key = $1 and building_name || '-' || unit_number = $2",
      [PROJECT.slug, code],
    );
    if (!unit) throw new Error(`no catalog unit ${PROJECT.slug}/${code}`);
    const id = await listing(world);
    await owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, world.companyId, unit.upi],
    );
    ids[code] = id;
  }
  return ids;
}

// ---- the company layer's pending-units part ------------------------------------------------------------------------

const region = (page: Page) => page.locator('[data-slot="data-region"]').first();
const strip = (page: Page) => page.locator('[data-slot="assign-strip"]');
const unitWord = () => label("Unit").toLocaleLowerCase("vi");

/** Opens the pending-units part and waits for both pending codes in its rows. */
async function openPending(page: Page): Promise<void> {
  await page.goto(layerPartHref("pending-units"));
  await expect(page.locator('[data-part="pending-units"][data-state="ready"]')).toBeVisible();
  for (const code of PENDING) await expect(region(page).locator("tbody")).toContainText(code);
}

/** The words of the tick and the press, from the screen's copy; missing before the change → the pinned red. */
function assignWords() {
  const c: Partial<typeof LAYER_COPY> = LAYER_COPY;
  if (!c.assign || !c.pickLabel || !c.picked || !c.assigned) throw new Error(ASSIGN_PIN);
  return { assign: c.assign, pickLabel: c.pickLabel, picked: c.picked, assigned: c.assigned };
}

/** Ticks the row of `code`; a row without its tick box is the pinned red. */
async function tick(page: Page, code: string): Promise<void> {
  const box = region(page).getByRole("checkbox", {
    name: assignWords().pickLabel(code, unitWord()),
    exact: true,
  });
  try {
    await box.waitFor({ state: "attached", timeout: 5_000 });
  } catch {
    throw new Error(ASSIGN_PIN);
  }
  await box.click();
  await expect(box).toBeChecked();
}

/**
 * Ticks the pending codes, presses «Gán dự án», picks the project and saves. `whileOpen` runs with the picker's list
 * open (the picture of E12). Returns what /api/v1 answered.
 */
async function assignProject(
  page: Page,
  codes: readonly string[],
  whileOpen: () => Promise<void>,
): Promise<{ status: number; body: { matched: number; waiting: number } }> {
  const words = assignWords();
  for (const code of codes) await tick(page, code);
  await expect(strip(page)).toContainText(words.picked(codes.length, unitWord()));
  const press = strip(page).getByRole("button", { name: words.assign, exact: true });
  if ((await press.count()) === 0) throw new Error(ASSIGN_PIN);
  await press.click();
  const dialog = page.locator('[data-slot="assign-dialog"]');
  await expect(dialog).toBeVisible();
  await dialog.getByRole("combobox").click();
  const option = page.getByRole("option", { name: PROJECT.name, exact: true });
  await expect(option).toBeVisible();
  await whileOpen();
  await option.click();
  const [answer] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/pending-units/assign")),
    dialog.getByRole("button", { name: LAYER_COPY.save, exact: true }).click(),
  ]);
  return {
    status: answer.status(),
    body: (await answer.json()) as { matched: number; waiting: number },
  };
}

const cell = (page: Page, rowId: string, field: string) =>
  region(page).locator(`tr[data-row-id="${rowId}"] td[data-col-id="${field}"]`);

// ---- the inventory grid ----------------------------------------------------------------------------------------------

/** The listing ids the grid shows: table rows from 768 px, cards below it; group rows left out. Sorted. */
async function shownIds(page: Page): Promise<string[]> {
  const rows = isPhone(page)
    ? page.locator('[data-slot="phone-card"]')
    : region(page).locator("tbody tr[data-row-id]");
  const ids = await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-row-id") ?? ""));
  return ids.filter((id) => id !== "" && !id.startsWith("nhom:")).sort();
}

const sorted = (ids: readonly string[]) => [...ids].sort();

/** The `filter=` values of the address. */
const addressFilters = (page: Page) => new URL(page.url()).searchParams.getAll("filter");

/** Opens the inventory and waits until the region holds one layout and its rows. */
async function openInventory(page: Page): Promise<void> {
  await page.goto("/inventory");
  await regionReady(page);
  if (!isPhone(page))
    await expect(region(page).locator('table[data-slot="data-grid-table"]')).toHaveAttribute(
      "tabindex",
      "0",
    );
}

/** Types into a header filter box until it stays (the body is drawn again once its width is measured, row 2a). */
async function fillStays(page: Page, header: string, value: string): Promise<void> {
  const box = region(page).getByLabel(`Lọc cột ${header}`);
  await expect(async () => {
    await box.fill(value);
    await page.waitForTimeout(300);
    await expect(box).toHaveValue(value, { timeout: 100 });
  }).toPass();
}

/** Types one column's filter: the box under its header from 768 px, the «Lọc» sheet below it. */
async function filterBy(page: Page, header: string, value: string): Promise<void> {
  if (!isPhone(page)) return fillStays(page, header, value);
  const box = await phoneFilterBox(page, header);
  await box.fill(value);
  await expect(box).toHaveValue(value);
}

/** Below 768 px: the running filters are chips, one per column, under the «Lọc» button. */
async function expectChips(page: Page, headers: readonly string[]): Promise<void> {
  const chips = page.locator('[data-slot="phone-filter-chips"]');
  for (const h of headers)
    await expect(chips.getByRole("button", { name: `Bỏ lọc ${h}`, exact: true })).toBeVisible();
}

// ---- axe ---------------------------------------------------------------------------------------------------------------

async function seriousAxe(page: Page): Promise<string[]> {
  await still(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.length}`);
}

async function axeLightAndDark(page: Page, where: string): Promise<void> {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousAxe(page), `${where} ${scheme}`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

// ---- E10 -----------------------------------------------------------------------------------------------------------------

test("list agent assigns a project, then filters the inventory by complex and row", async ({
  page,
}, info) => {
  const world = await makeWorld(info, "gan", ["ListAgent"]);
  await signInWithCode(page, world.people.ListAgent!.email);

  // The pending-units part: tick both, give them the MAU low-rise project, see them matched.
  await openPending(page);
  const answer = await assignProject(page, PENDING, () => picture(page, info, "cho-khop-gan"));
  expect(answer.status, "assign answered").toBe(200);
  expect(answer.body).toMatchObject({ matched: 2, waiting: 0 });
  await expect(page.getByText(assignWords().assigned(2, 0))).toBeVisible();
  for (const code of PENDING) {
    const id = world.pending[code]!.id;
    await expect(cell(page, id, "custom.state")).toHaveText(LAYER_COPY.matchedState);
    await expect(cell(page, id, "PendingUnit.subdivisionKey")).toHaveText(PROJECT.name);
  }
  await expect(strip(page)).toHaveCount(0);
  await picture(page, info, "cho-khop-vua-khop");
  const rows = await owner.query<{ matched: boolean; subdivision_key: string | null }>(
    `select unit_key is not null and matched_at is not null as matched, subdivision_key
       from company_pending_units where company_id = $1 order by raw_code`,
    [world.companyId],
  );
  expect(rows.rows).toEqual(PENDING.map(() => ({ matched: true, subdivision_key: PROJECT.slug })));
  await axeLightAndDark(page, "axe pending units");

  // The inventory: the two matched listings beside listings already on catalog units of both complexes.
  const neighbours = await seedNeighbours(world);
  const matched = PENDING.map((code) => world.pending[code]!.listingId);
  const inComplexA = [neighbours["LK01-01"]!, neighbours["LK01-02"]!, neighbours["SH01-01"]!];
  const inRow = [neighbours["LK01-01"]!, neighbours["LK01-02"]!, ...matched];
  await openInventory(page);
  await expect
    .poll(() => shownIds(page))
    .toEqual(sorted([...Object.values(neighbours), ...matched]));

  const complex = label("Complex");
  const building = label("Building");
  if (isPhone(page)) {
    // A card shows no project: the project's own filter keeps every listing, the two matched ones with them.
    const project = label("Subdivision");
    await filterBy(page, project, PROJECT.name);
    await closePhoneSheet(page);
    await expectChips(page, [project]);
    await expect
      .poll(() => shownIds(page))
      .toEqual(sorted([...Object.values(neighbours), ...matched]));
    await filterBy(page, project, "");
  }
  await filterBy(page, complex, COMPLEX_TYPED);
  await expect.poll(() => shownIds(page)).toEqual(sorted([...inComplexA, ...matched]));
  await filterBy(page, building, ROW_TYPED);
  if (isPhone(page)) await closePhoneSheet(page);
  await expect.poll(() => shownIds(page)).toEqual(sorted(inRow));
  if (isPhone(page)) await expectChips(page, [complex, building]);
  else
    for (const id of matched) {
      // A matched listing reads the catalog's project, complex and row.
      const row = region(page).locator(`tbody tr[data-row-id="${id}"]`);
      await expect(row).toContainText(PROJECT.name);
      await expect(row).toContainText(COMPLEX_A);
      await expect(row).toContainText(ROW_TYPED);
      // Each in its own column: the unit's code holds the row's name too.
      await expect(cell(page, id, PROJECT_FIELD)).toHaveText(PROJECT.name);
      await expect(cell(page, id, COMPLEX_FIELD)).toHaveText(COMPLEX_A);
      await expect(cell(page, id, BUILDING_FIELD)).toHaveText(ROW_TYPED);
    }
  const wanted = [`${COMPLEX_FIELD}:${COMPLEX_TYPED}`, `${BUILDING_FIELD}:${ROW_TYPED}`];
  await expect
    .poll(() =>
      addressFilters(page)
        .filter((f) => wanted.includes(f))
        .sort(),
    )
    .toEqual([...wanted].sort());
  if (evidenceDir() && !isPhone(page)) {
    // Two pictures of the same filtered grid: its first columns, then scrolled to the complex column at its end.
    await cell(page, inRow[0]!, PROJECT_FIELD).scrollIntoViewIfNeeded();
    await picture(page, info, "bang-hang-loc");
    await cell(page, inRow[0]!, COMPLEX_FIELD).scrollIntoViewIfNeeded();
    await picture(page, info, "bang-hang-loc-cuon");
  } else await picture(page, info, "bang-hang-loc");

  // The address opens the same grid.
  await page.reload();
  await regionReady(page);
  await expect.poll(() => shownIds(page)).toEqual(sorted(inRow));
  if (isPhone(page)) await expectChips(page, [complex, building]);
  else await expect(region(page).getByLabel(`Lọc cột ${complex}`)).toHaveValue(COMPLEX_TYPED);
  expect(addressFilters(page)).toEqual(expect.arrayContaining(wanted));
  await axeLightAndDark(page, "axe inventory");

  // The place tree at 1440: project → complex → row.
  if (info.project.name !== "1440") return;
  const column = page.locator('[data-slot="app-shell-second-column"]');
  const group = column.locator('[data-sidebar="group"]').filter({
    has: page.locator('[data-sidebar="group-label"]', { hasText: PROJECT.name }),
  });
  const complexItem = (name: string) =>
    group.locator('[data-sidebar="menu-sub-item"]').filter({
      has: page.getByRole("link", { name, exact: true }),
    });
  await expect(
    complexItem(COMPLEX_A).getByRole("link", { name: "LK01", exact: true }),
  ).toBeVisible();
  await expect(
    complexItem(COMPLEX_B).getByRole("link", { name: "BT01", exact: true }),
  ).toBeVisible();
  if (evidenceDir()) {
    // The whole project lit in the tree for the picture of E11.
    const whole = group.getByRole("link", { name: FRAME_COPY.secondColumn.all, exact: true });
    await whole.click();
    await expect(whole).toHaveAttribute("aria-current", "true");
    await picture(page, info, "bang-hang-cay");
  }
});

test("buyer agent sees the project column but no tick box and no assign press", async ({
  page,
}, info) => {
  const world = await makeWorld(info, "khach", [
    "ListAgent",
    "TeamLead",
    "CompanyAdmin",
    "BuyerAgent",
  ]);

  // The control: each role that may assign ticks a row on the same part and gets the press.
  for (const role of ["ListAgent", "TeamLead", "CompanyAdmin"] as const) {
    await signInWithCode(page, world.people[role]!.email);
    await openPending(page);
    await tick(page, PENDING[0]);
    await expect(
      strip(page).getByRole("button", { name: assignWords().assign, exact: true }),
      role,
    ).toBeVisible();
    await page.context().clearCookies();
  }

  await signInWithCode(page, world.people.BuyerAgent!.email);
  await openPending(page);
  const heads = await region(page).locator("thead th").allInnerTexts();
  expect(
    heads.some((h) => h.includes(label("Subdivision"))),
    "project column",
  ).toBe(true);
  const boxes = await region(page).getByRole("checkbox").count();
  const strips = await strip(page).count();
  const presses = await page
    .getByRole("button", { name: assignWords().assign, exact: true })
    .count();
  if (boxes + strips + presses > 0) throw new Error(BUYER_PIN);
});

// ---- screen proof (chung-minh-man.md), only with THAP_TANG_ANH=1 -----------------------------------------------------

/**
 * The company layer beside its family's reference screen, the inventory, at each width the grid family compares
 * (`design/patterns/luoi.md`, «Khổ so»), on one set of data: the pending units of this world after their project is
 * given, then the inventory of the same company with its low-rise listings. Run by `chay.sh chung-minh`.
 */
test("proof frames: the company layer beside the inventory on the same data", async ({
  page,
}, info) => {
  const dir = evidenceDir();
  test.skip(!dir, "frames only with THAP_TANG_ANH=1");
  test.setTimeout(240_000);
  const width = info.project.name;
  const world = await makeWorld(info, "cm", ["ListAgent"]);
  await signInWithCode(page, world.people.ListAgent!.email);
  await openPending(page);
  const answer = await assignProject(page, PENDING, async () => {});
  expect(answer.status, "assign answered").toBe(200);
  await openPending(page);
  await still(page);
  await chupAnh(page, { path: `${dir}/company-layer-${width}.png` });
  await seedNeighbours(world);
  await openInventory(page);
  await still(page);
  await chupAnh(page, { path: `${dir}/inventory-${width}.png` });
});
