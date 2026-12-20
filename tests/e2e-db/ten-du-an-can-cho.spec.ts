// Row DT-5a (ten-du-an-can-cho-ra-mat), eval E2 (360 and 1440) on this lane's Postgres, signed in for real. A list
// agent gives two waiting units one project and a third another project on the Settings screen; the inventory, the
// record and «Căn chờ khớp» then read one name, and the tree (1440) or the project's filter (below) opens exactly its
// units — one of them has no building, and the second project has no unit with one.
// Red side, on the code before the row: «grid project of <code> reads —, expected <name>»; with the read alone and
// the old tree: «tree has no project «<name>»».
// Run through rang/chay.sh E2. Fixtures are written as the database owner; the rest goes through the screen.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { Page, TestInfo } from "@playwright/test";
import pg from "pg";

import { DEFAULT_DIR, writeCatalog } from "../../db/scripts/nap-danh-muc";
import { DB_URL } from "../../playwright.db.config";
import { mintKey, readCatalogFile } from "../../src/modules/catalog";
import { label } from "../../src/modules/company-config";
import { LAYER_COPY, layerPartHref } from "../../src/modules/company-config/ui/copy";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { closePhoneSheet, isPhone, phoneFilterBox, regionReady } from "../e2e/phone-list";
import { signInWithCode } from "./dang-nhap-vai";

const BOTH = { slug: "mau-ten-du-an-mot", name: "[MAU] Tên dự án Một" } as const;
const BARE = { slug: "mau-ten-du-an-hai", name: "[MAU] Tên dự án Hai" } as const;
/** Code, the tower text of its file, and the project the person gives it. */
const UNITS = [
  { code: "M1-0801", tower: "[MAU] Tháp M1", project: BOTH },
  { code: "M1-1204", tower: null, project: BOTH },
  { code: "HAI-0101", tower: null, project: BARE },
  { code: "CHO-0101", tower: "[MAU] Tháp lạ", project: null },
] as const;
const PROJECT_FIELD = "Listing.subdivisionName";
/**
 * The projects of the launch, by their codes in the repository's own files: a project added later, with a name of any
 * length, changes nothing here. And one of the sample, whose name is longer.
 */
const LAUNCH_SLUGS = ["op1", "vinhomes-ocean-park-2", "vinhomes-ocean-park-3"];
const LAUNCH = readdirSync(DEFAULT_DIR)
  .filter((f) => f.endsWith(".json"))
  .map(
    (f) =>
      (
        JSON.parse(readFileSync(join(DEFAULT_DIR, f), "utf8")) as {
          project: { slug: string; name: string };
        }
      ).project,
  )
  .filter((p) => LAUNCH_SLUGS.includes(p.slug));
const LONG = { slug: "op2", name: "Vinhomes Ocean Park 2 – The Empire" } as const;

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const idOf = async (text: string, values: unknown[]): Promise<string> =>
  ((await owner.query(text, values)).rows[0] as { id: string }).id;

type Made = Record<string, { id: string; listingId: string }>;

/** Puts a project that only has a name into the shared catalog, by the load's own writer. */
async function nameOnly(project: { slug: string; name: string }): Promise<void> {
  const read = readCatalogFile({ project, rows: [] }, "test", {
    mint: (prefix) => mintKey(prefix, 1_700_000_000_000, Array(16).fill(1)),
    firstSeen: "2026-12-01T00:00:00.000Z",
  });
  if (!read.ok) throw new Error("the name file was refused");
  await writeCatalog(owner, read.catalog);
}

/** A company of this width: one list agent, the two projects that only have a name, the four waiting units. */
async function makeWorld(info: TestInfo): Promise<{ email: string; units: Made }> {
  for (const project of [BOTH, BARE]) await nameOnly(project);
  const stamp = `${info.project.name}-${Date.now()}`;
  const company = await idOf("insert into companies (name) values ($1) returning id", [
    `[Sàn thử tên dự án ${stamp}]`,
  ]);
  const email = `ten-du-an-${stamp}@example.test`;
  const user = await idOf(
    "insert into identity.users (email, name) values ($1, '[Tên] Đầu chủ') returning id",
    [email],
  );
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] Đầu chủ', '{ListAgent}')",
    [company, user],
  );
  const units: Made = {};
  for (const { code, tower } of UNITS) {
    const id = await idOf(
      "insert into company_pending_units (company_id, raw_code, building_text) values ($1, $2, $3) returning id::text",
      [company, code, tower],
    );
    const listingId = await idOf(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 9000000000, $2, '[Tên] Đầu chủ') returning id::text`,
      [company, user],
    );
    await owner.query(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
      [listingId, company, id],
    );
    units[code] = { id, listingId };
  }
  return { email, units };
}

const region = (page: Page) => page.locator('[data-slot="data-region"]').first();
const cell = (page: Page, rowId: string, field: string) =>
  region(page).locator(`tr[data-row-id="${rowId}"] td[data-col-id="${field}"]`);

/** Ticks the codes on «Căn chờ khớp», presses «Gán dự án», picks the project and saves. */
async function assign(page: Page, codes: readonly string[], project: string): Promise<void> {
  const unit = label("Unit").toLocaleLowerCase("vi");
  for (const code of codes) {
    const box = region(page).getByRole("checkbox", {
      name: LAYER_COPY.pickLabel(code, unit),
      exact: true,
    });
    await box.click();
    await expect(box).toBeChecked();
  }
  await page
    .locator('[data-slot="assign-strip"]')
    .getByRole("button", { name: LAYER_COPY.assign, exact: true })
    .click();
  const dialog = page.locator('[data-slot="assign-dialog"]');
  await dialog.getByRole("combobox").fill(project);
  await page
    .getByRole("option", { name: `${project} · ${label("InCatalog")}`, exact: true })
    .click();
  const [answer] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/pending-units/assign")),
    dialog.getByRole("button", { name: LAYER_COPY.save, exact: true }).click(),
  ]);
  expect(answer.status()).toBe(200);
  await expect(dialog).toHaveCount(0);
}

/** The listing ids the inventory shows: table rows from 768 px, cards below it. */
async function shownIds(page: Page): Promise<string[]> {
  const rows = isPhone(page)
    ? page.locator('[data-slot="phone-card"]')
    : region(page).locator("tbody tr[data-row-id]");
  const ids = await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-row-id") ?? ""));
  return ids.filter((id) => id !== "" && !id.startsWith("nhom:")).sort();
}

test("a project given in Settings names the unit on the grid, the record, the tree and the filter", async ({
  page,
}, info) => {
  const { email, units } = await makeWorld(info);
  const listings = (project: { name: string } | null) =>
    UNITS.filter((u) => u.project === project)
      .map((u) => units[u.code]!.listingId)
      .sort();
  await signInWithCode(page, email);

  await page.goto(layerPartHref("pending-units"));
  await expect(page.locator('[data-part="pending-units"][data-state="ready"]')).toBeVisible();
  for (const project of [BOTH, BARE])
    await assign(
      page,
      UNITS.filter((u) => u.project === project).map((u) => u.code),
      project.name,
    );
  for (const { code, project } of UNITS)
    await expect(cell(page, units[code]!.id, "PendingUnit.subdivisionKey")).toHaveText(
      project?.name ?? "—",
    );

  await page.goto("/inventory");
  await regionReady(page);
  await expect
    .poll(() => shownIds(page))
    .toEqual(
      Object.values(units)
        .map((u) => u.listingId)
        .sort(),
    );
  if (!isPhone(page))
    for (const { code, project } of UNITS) {
      const got = (await cell(page, units[code]!.listingId, PROJECT_FIELD).innerText()).trim();
      const want = project?.name ?? "—";
      if (got !== want) throw new Error(`grid project of ${code} reads ${got}, expected ${want}`);
    }

  for (const project of [BOTH, BARE]) {
    await page.goto("/inventory");
    await regionReady(page);
    if (isPhone(page)) {
      // The page streams: the server's copy of the region leaves a moment after the browser's own is ready, and until
      // then there are two filter buttons. One must remain.
      await expect(page.locator('[data-slot="phone-filter-button"]')).toHaveCount(1);
      const box = await phoneFilterBox(page, label("Subdivision"));
      await box.fill(project.name);
      await expect(box).toHaveValue(project.name);
      await closePhoneSheet(page);
    } else if (info.project.name !== "1440") {
      // The body is drawn again once its width is measured: type until the box keeps the name.
      const box = region(page).getByLabel(`Lọc cột ${label("Subdivision")}`);
      await expect(async () => {
        await box.fill(project.name);
        await page.waitForTimeout(300);
        await expect(box).toHaveValue(project.name, { timeout: 100 });
      }).toPass();
    } else {
      const link = page
        .locator('[data-slot="app-shell-second-column"]')
        .getByRole("link", { name: project.name, exact: true });
      if ((await link.count()) === 0) throw new Error(`tree has no project «${project.name}»`);
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "true");
    }
    await expect.poll(() => shownIds(page)).toEqual(listings(project));
  }

  for (const { code, project } of UNITS) {
    await page.goto(`/inventory?record=${units[code]!.listingId}`);
    const panel = page.locator('[data-slot="record-panel-body"]');
    await expect(panel).toBeVisible();
    await expect(
      page.locator('[data-slot="record-panel-header"]'),
      `the record of ${code} is the one open`,
    ).toContainText(code);
    if (project) await expect(panel).toContainText(project.name);
    else for (const p of [BOTH, BARE]) await expect(panel).not.toContainText(p.name);
  }
});

// The names of the launch differ only in their last character: cut before it, three projects read the same. Runs on the
// table's widths (1024 and 1440) with the columns as they open. Red side: «project column cuts «<name>»».
test("the project column shows each name of the launch whole", async ({ page }, info) => {
  test.skip(isPhone(page), "a phone shows cards, not columns");
  const { email, units } = await makeWorld(info);
  for (const project of LAUNCH) await nameOnly(project);
  const given = [...LAUNCH, LONG];
  const codes = UNITS.map((u) => u.code);
  expect(LAUNCH.map((p) => p.slug).sort()).toEqual([...LAUNCH_SLUGS].sort());
  expect(codes.length).toBeGreaterThanOrEqual(given.length);
  for (const [i, { slug }] of given.entries())
    await owner.query("update company_pending_units set subdivision_key = $1 where id = $2", [
      slug,
      units[codes[i]!]!.id,
    ]);
  await signInWithCode(page, email);
  await page.goto("/inventory");
  await regionReady(page);
  await expect(page.locator('[data-slot="data-region-body"]')).toHaveAttribute("data-density", /./);
  const cut = (i: number) =>
    cell(page, units[codes[i]!]!.listingId, PROJECT_FIELD).evaluate((td) =>
      [td, ...td.querySelectorAll("*")].some(
        (e) => e.scrollWidth > e.clientWidth && getComputedStyle(e).overflowX !== "visible",
      ),
    );
  const widths = await region(page)
    .locator("thead th")
    .evaluateAll((ths) => ths.map((th) => Math.round(th.getBoundingClientRect().width)));
  console.log(`widths ${info.project.name}: ${widths.join(" ")}`);
  for (const [i, { name }] of LAUNCH.entries()) {
    await expect(cell(page, units[codes[i]!]!.listingId, PROJECT_FIELD)).toHaveText(name);
    if (await cut(i)) throw new Error(`project column cuts «${name}»`);
  }
  expect(await cut(LAUNCH.length), "a longer name is still cut").toBe(true);
});
