// Record man-ket-neu-dong-bi-bo, eval E4 (and its red checks) in the browser on this lane's Postgres: a real file and a
// real pasted block of more than 200 rows. The browser holds the request that writes the second batch while the company's
// data changes, then lets it go; the rows left out are named on the finish screen and in the paste dialog.
//   DB_LANE=d DB_PORT=5571 npx playwright test -c playwright.db.config.ts tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts
// 1440 runs in the light scheme and 1024 in the dark one. MAN_KET_ANH=<folder> keeps the four images of E4.
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import {
  expect,
  test,
  type Browser,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { IMPORT_COPY as C, PASTE_ADD_COPY as P } from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";

import { chupAnh } from "../e2e/sua-trang";

import {
  closeOwner,
  openInventory,
  openListing,
  pendingUnit,
  rows,
  signedIn,
  makeWorld,
  type World,
} from "./them-can-san";
import { pasteDialog, pasteText, reachAddRow, toast, tsv } from "./them-can-tren-luoi-san";
import { keepWaiting } from "./giu-cot";

/**
 * The catalog is every company's: a unit made here must not be one another test picks as a unit of the sample. Its source
 * code goes after each test, which is what those picks join on; the unit, its building and its project stay.
 */
const madeUnits: string[] = [];
test.afterEach(async () => {
  await rows("delete from catalog_aliases where object_key = any($1)", [madeUnits.splice(0)]);
});
test.afterAll(closeOwner);

const PRICE = "5,2 tỷ";
const LISTED = "Căn này đã có tin rao đang mở.";
/** The places of the two rows left out, both in the second batch, counted from the first row under the header. */
const AT_OFFERED = 205;
const AT_TAKEN = 212;
const ROWS = 230;

/** One width for each scheme: the images and axe cover both without running every pair. */
const SCHEME = { "1440": "light", "1024": "dark" } as const;
const schemeOf = (info: TestInfo) => {
  test.skip(
    !(info.project.name in SCHEME),
    "1024 and 1440: narrower, the screen says to use a computer",
  );
  return SCHEME[info.project.name as keyof typeof SCHEME];
};

interface Scene {
  world: World;
  list: string[][];
  codes: { offered: string; taken: string };
  /** What happens between the two batches: a listing on one row's unit, and a project for another row's. */
  change: () => Promise<void>;
}

/**
 * A house of a project of the catalog with two codes. The company knows the first one's project; the second code waits
 * without one, so the preview promises both rows. Once the company admin gives the second its project they are one unit.
 */
async function scene(browser: Browser, info: TestInfo, tag: string): Promise<Scene> {
  const world = await makeWorld(info, tag, ["ListAgent", "CompanyAdmin", "TeamLead"]);
  const mark = world.stamp
    .replaceAll(/[^a-z0-9]/gi, "")
    .slice(-8)
    .toUpperCase();
  const slug = `mau-${mark.toLowerCase()}`;
  // The keys of the catalog have no I, L, O or U. A leading 7 puts them after the sample's, which start with 0.
  const own = mark.replaceAll(/[ILOU]/g, (c) => String("ILOU".indexOf(c))).padStart(26, "7");
  const [building, unit] = ["bld", "unt"].map((kind) => `${kind}_${own}`);
  madeUnits.push(unit!);
  await rows("insert into catalog_nodes (slug, name, node_type) values ($1, $2, 'project')", [
    slug,
    `[MAU] Khu ${mark}`,
  ]);
  await rows(
    "insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, $2, 'LK09', $3)",
    [building, slug, `MAU-${building}`],
  );
  await rows(
    `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                property_type, property_sub_type)
     values ($1, $2, $3, $4, 'LK09', '01', 'Residential', 'Townhouse')`,
    [unit, `MAU-${unit}`, slug, building],
  );
  const [first, taken] = [`GOC${mark}-1`, `LK${mark}-01`];
  for (const code of [first, taken])
    await rows(
      "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'mau')",
      [unit, `${slug}/${code}`],
    );
  const known = await pendingUnit(world, first);
  await rows(
    "update company_pending_units set subdivision_key = $2, unit_key = $3, matched_at = now() where id = $1",
    [known, slug, unit],
  );
  const waiting = await pendingUnit(world, taken);
  const offered = `OF${mark}-1`;
  const offeredUnit = await pendingUnit(world, offered);
  const list = Array.from({ length: ROWS }, (_, i) => [`M${mark}-${i + 1}`, PRICE]);
  list[0] = [first, PRICE];
  list[AT_OFFERED - 1] = [offered, PRICE];
  list[AT_TAKEN - 1] = [taken, PRICE];
  const change = async () => {
    // The helper gives the listing to the list agent, who is the one importing here: another member keeps it.
    const listing = await openListing(world, { pendingUnitId: offeredUnit });
    const other = world.people.TeamLead!;
    await rows(
      "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
      [listing, other.userId, other.name],
    );
    // Somebody who is a company admin only: a person who may also see the imports would keep the unit for its row.
    const admin = await signedIn(browser, info, world, "CompanyAdmin");
    const given = await admin.page.request.post("/api/v1/company-layer/pending-units/assign", {
      data: { ids: [waiting], subdivisionKey: slug },
    });
    expect(given.status(), await given.text()).toBe(200);
    await admin.context.close();
  };
  return { world, list, codes: { offered, taken }, change };
}

/** Holds the request that writes batch `n` until `meanwhile` is done. */
async function holdBatch(page: Page, n: number, meanwhile: () => Promise<void>): Promise<void> {
  await page.route("**/api/v1/imports/*/batches", async (route) => {
    const { batchNo } = route.request().postDataJSON() as { batchNo: number };
    if (batchNo === n) await meanwhile();
    await route.continue();
  });
}

/** Chooses a file of these rows and presses the steps on until the import is applied. */
async function importFile(page: Page, list: readonly string[][]): Promise<void> {
  await page.goto("/nhap-tep");
  await waitReady(page);
  const csv = [[label("Unit"), label("ListPrice")], ...list]
    .map((r) => r.map((cell) => `"${cell}"`).join(","))
    .join("\n");
  await page
    .getByLabel(C.drop)
    .setInputFiles({ name: "bang-hang.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible();
  const next = page.getByRole("button", { name: new RegExp(`^${C.next}`) });
  await next.click();
  await keepWaiting(page);
  for (let i = 0; i < 2; i += 1) await next.click();
  await page.getByRole("button", { name: C.apply(list.length, 0) }).waitFor();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: C.apply(list.length, 0) }).click();
}

const block = (at: Page | Locator) => at.locator('[data-state="bi-bo"]');
const lines = (at: Page | Locator) => block(at).getByRole("listitem");

/** The two rows left out, each with its number in the file, its code and its reason. */
async function namesBoth(at: Page | Locator, { codes }: Scene, of: "tệp" | "khối dán") {
  await expect(block(at)).toBeVisible();
  await expect(lines(at)).toHaveCount(2);
  for (const [i, words] of [
    [`Dòng ${AT_OFFERED}`, codes.offered, LISTED],
    [`Dòng ${AT_TAKEN}`, codes.taken, `Căn này đã lấy ở dòng 1 của ${of}.`],
  ].entries())
    for (const word of words) await expect(lines(at).nth(i)).toContainText(word);
}

/** Nothing serious from axe in the scheme shown, and the page no wider than its window. */
async function isSound(page: Page, include: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .include(include)
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
  ).toEqual([]);
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(over, "the page is wider than its window").toBeLessThanOrEqual(0);
}

async function keepImage(page: Page, name: string): Promise<void> {
  const folder = process.env["MAN_KET_ANH"];
  if (folder) await chupAnh(page, { path: join(folder, name) });
}

test("man ket: the finish screen names the two rows of the second batch left out", async ({
  browser,
}, info) => {
  test.setTimeout(180_000);
  const colorScheme = schemeOf(info);
  const s = await scene(browser, info, "mk");
  const { context, page } = await signedIn(browser, info, s.world, "ListAgent");
  await page.emulateMedia({ colorScheme });
  await holdBatch(page, 1, s.change);
  await importFile(page, s.list);
  await expect(page.getByText(`Đã thêm ${ROWS - 2} dòng`)).toBeVisible({ timeout: 60_000 });
  await expect(
    page.getByText("2 dòng chưa thêm được, dù lúc xem trước máy báo sẽ thêm:"),
  ).toBeVisible();
  await namesBoth(page, s, "tệp");
  await isSound(page, "main");
  await keepImage(
    page,
    colorScheme === "light" ? "e4-1-man-ket-1440.png" : "e4-2-man-ket-1024-toi.png",
  );
  await context.close();
});

test("hop dan: the paste dialog stays with the same two rows, and its undo works after it is closed", async ({
  browser,
}, info) => {
  test.setTimeout(180_000);
  const colorScheme = schemeOf(info);
  const s = await scene(browser, info, "hd");
  const { context, page } = await signedIn(browser, info, s.world, "ListAgent");
  await page.emulateMedia({ colorScheme });
  await openInventory(page);
  await (await reachAddRow(page)).click();
  // Under the unit code column, then the price column: only the code is sure to stand first, so the code goes alone.
  await pasteText(page, tsv(s.list.map(([code]) => [code!])));
  const dialog = pasteDialog(page);
  await expect(dialog).toBeVisible();
  await holdBatch(page, 1, s.change);
  await dialog.getByRole("button", { name: C.apply(ROWS, 0) }).click();
  await expect(dialog.getByRole("heading", { name: P.applied(ROWS - 2) })).toBeVisible({
    timeout: 60_000,
  });
  await namesBoth(dialog, s, "khối dán");
  const close = dialog.locator("form").getByRole("button", { name: "Đóng" });
  await expect(close).toBeFocused();
  await expect(toast(page)).toHaveCount(0);
  await isSound(page, '[data-slot="them-can-xem-truoc-dan"]');
  await keepImage(
    page,
    colorScheme === "light" ? "e4-3-hop-dan-1440.png" : "e4-4-hop-dan-1024-toi.png",
  );

  const made = async () =>
    Number(
      (
        await rows<{ n: string }>(
          "select count(*) as n from listings where company_id = $1 and import_run_id is not null",
          [s.world.companyId],
        )
      )[0]!.n,
    );
  expect(await made()).toBe(ROWS - 2);
  await close.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(toast(page)).toContainText(P.applied(ROWS - 2));
  await toast(page).getByRole("button", { name: "Hoàn tác" }).click();
  await expect.poll(made, { message: "the undo left listings of the paste" }).toBe(0);
  await context.close();
});

/** The most rows a file may have; every eleventh is left out, so each of its 25 batches answers a list of its own. */
const LONG = 5000;
const EVERY = 11;
const OUT = Array.from({ length: Math.floor(LONG / EVERY) }, (_, i) => (i + 1) * EVERY);

test("danh sach dai: 5,000 rows, the hundreds another import took are all listed, no wider, and End reaches the last", async ({
  browser,
}, info) => {
  test.setTimeout(900_000);
  const colorScheme = schemeOf(info);
  const world = await makeWorld(info, "dd", ["ListAgent"]);
  const mark = world.stamp
    .replaceAll(/[^a-z0-9]/gi, "")
    .slice(-8)
    .toUpperCase();
  const list = Array.from({ length: LONG }, (_, i) => [`D${mark}-${i + 1}`, PRICE]);
  const { context, page } = await signedIn(browser, info, world, "ListAgent");
  await page.emulateMedia({ colorScheme });
  // The rows are taken before the first batch is written: the units and an open listing on each.
  await holdBatch(page, 0, async () => {
    await rows(
      `with unit as (
         insert into company_pending_units (company_id, raw_code)
         select $1, $2 || i::text from unnest($5::int[]) i returning id
       ), numbered as (select id, gen_random_uuid() as listing from unit),
       made as (
         insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
         select listing, $1, 'Active', $3, $4 from numbered returning id
       )
       insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
       select n.listing, $1, n.id, true from numbered n join made m on m.id = n.listing`,
      [
        world.companyId,
        `D${mark}-`,
        world.people.ListAgent!.userId,
        world.people.ListAgent!.name,
        OUT,
      ],
    );
  });
  const from = Date.now();
  await importFile(page, list);
  await expect(page.getByText(`Đã thêm ${LONG - OUT.length} dòng`)).toBeVisible({
    timeout: 600_000,
  });
  console.log(`${LONG} rows, ${OUT.length} left out: ${Math.round((Date.now() - from) / 1000)} s`);
  // The rows themselves, not the sentence that counts them: each number, code and reason, in the order of the file.
  const said = (await lines(page).allTextContents()).map((s) =>
    s.replaceAll(/[\s·]+/g, " ").trim(),
  );
  expect(said).toEqual(OUT.map((n) => `Dòng ${n} D${mark}-${n} ${LISTED}`));
  await isSound(page, "main");
  const region = block(page).getByRole("region");
  await region.focus();
  await expect(lines(page).last()).not.toBeInViewport();
  await page.keyboard.press("End");
  await expect(lines(page).last()).toBeInViewport();
  await expect(lines(page).last()).toContainText(`Dòng ${OUT.at(-1)}`);
  await context.close();
});
