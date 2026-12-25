// Row BHH2 (_acceptance/the-loai-hinh-bang-hang) on this lane's Postgres: what the sample company cannot show.
//   AC-6 (E3)  — a view saved on a type tab opens again as it was; one stored before this row keeps its columns; the stored
//                view has the four words it always had.
//   AC-9 (E3b) — a unit changes its type in its cell, or in its record: it leaves the tab and the counts follow; the
//                filter of a hidden column still filters and still stands in the strip; an empty tab says so.
//   AC-3 (E3c) — the session ends on a tab of a project: signing in again comes back to both.
//   AC-7 (E3d) — the line with the two save buttons of a changed view, in the 33 cases of E2, and two keyboard cases.
// Each check returns the pinned messages of evals.yaml and has its red twin on the same page. Test data only.
import { existsSync, readFileSync } from "node:fs";

import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import type { ListingPropertySubType } from "../../src/generated/ontology";
import { SAMPLE_SUBDIVISIONS, sampleUnits, subdivisionNameOf } from "../../src/modules/catalog";
import { label } from "../../src/modules/company-config";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings";
import { geoTree } from "../../src/modules/listings/ui/geo-tree";
import { inventoryRows } from "../../src/modules/listings/ui/inventory-rows";
import { seedSampleInventory } from "../db/can-mau";
import { tickDisplay } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";
import { regionHydrated, rowsShown } from "../e2e/phone-list";
import { suaTrang, themKieu } from "../e2e/sua-trang";
import {
  FLOOR_FIELD,
  LEVELS,
  POSES,
  TYPE_FIELD,
  TYPE_WORD,
  columnsDrawn,
  crowdedToday,
  focusedOn,
  lineProblems,
  litTab,
  poseName,
  readLine,
  setColumn,
  setRecord,
  typeTab,
  widenCounts,
  type Level,
  type LineRead,
  type Pose,
} from "../e2e/the-loai-hinh-bang-hang-buoc";
import { signInWithCode } from "./dang-nhap-vai";

const HOUSE = "Townhouse";
const VILLA = "Single Family Residence";
const LEGAL_FIELD = "Listing.legalStatus";
const LEGAL = label("LegalStatus");
const SAVE = label("AddSavedView");
const UNDO = "Hoàn tác";
const PROJECT = SAMPLE_SUBDIVISIONS[0]!.name;

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});
const only = (names: readonly string[]) =>
  test.skip(
    !names.includes(test.info().project.name),
    `measured at ${names.join(", ")}, the widths are set inside the test`,
  );

// ---- the company -------------------------------------------------------------------------------------------------------

const UNITS = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
const ROWS = inventoryRows({
  ...buildSampleListings({ companyId: SAMPLE_COMPANY.id, units: UNITS }),
  units: UNITS,
});
const PLACE = geoTree(ROWS, []).find((n) => n.name === PROJECT)!.key;

interface World {
  email: string;
  user: string;
  company: string;
  /** The four townhouses, on offer and kept by the person who looks; two of them stand in PROJECT. */
  houses: string[];
  housesOfProject: string[];
}

/** The sample's 60 units in a company of its own; four of them are townhouses by the company's own word. */
async function world(info: TestInfo, tag: string): Promise<World> {
  const one = async (text: string, values: unknown[]) =>
    (await owner.query<{ id: string }>(text, values)).rows[0]!.id;
  const company = await one("insert into companies (name) values ($1) returning id", [
    `[Công ty ${tag}]`,
  ]);
  const email = `bhh2-${tag}-${info.project.name}-${Date.now()}@example.test`;
  const user = await one("insert into identity.users (email, name) values ($1, $2) returning id", [
    email,
    "[Tên] BHH2",
  ]);
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, user, "[Tên] BHH2", ["ListAgent"]],
  );
  const { idOf } = await seedSampleInventory(owner, company, { id: user, name: "[Tên] BHH2" });
  const mine = new Set(
    (
      await owner.query<{ id: string }>(
        "select id from listings where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'",
        [company, user],
      )
    ).rows.map((r) => r.id),
  );
  const kept = ROWS.map((r) => ({ id: idOf(r.id), project: r["Listing.subdivisionName"] })).filter(
    (r) => mine.has(r.id),
  );
  const housesOfProject = kept.filter((r) => r.project === PROJECT).slice(0, 2);
  const elsewhere = kept.filter((r) => r.project !== PROJECT).slice(0, 2);
  const houses = [...housesOfProject, ...elsewhere].map((r) => r.id);
  if (housesOfProject.length < 2 || houses.length < 4)
    throw new Error(`the sample gives ${houses.length} units to this person, the cases need 4`);
  await owner.query(
    "update listings set property_sub_type = $2, property_sub_type_source = 'Typed' where id = any($1)",
    [houses, HOUSE],
  );
  return { email, user, company, houses, housesOfProject: housesOfProject.map((r) => r.id) };
}

/** A view written straight into the table, in the four words a view has had since row 2c. */
const storeView = async (w: World, name: string, view: Record<string, unknown>) =>
  (
    await owner.query<{ id: string }>(
      `insert into saved_view (company_id, user_id, screen, name, view)
       values ($1, $2, 'inventory', $3, $4) returning id`,
      [
        w.company,
        w.user,
        name,
        JSON.stringify({ filters: {}, sort: [], grouped: false, hidden: [], ...view }),
      ],
    )
  ).rows[0]!.id;

async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await rowsShown(page);
  await regionHydrated(page);
}

// ---- what the page says --------------------------------------------------------------------------------------------------

const rowIds = (page: Page): Promise<string[]> =>
  page
    .locator('[data-slot="data-region-body"] tbody tr[data-row-id]')
    .evaluateAll((els) => els.map((e) => e.getAttribute("data-row-id")!).sort());
const countOf = async (page: Page, type: ListingPropertySubType): Promise<number> =>
  Number(await typeTab(page, type).locator('[data-slot="type-count"]').textContent());
const saveChanges = (page: Page) =>
  page.locator('[data-slot="save-view-changes"]').filter({ visible: true });
const chip = (page: Page, field: string) =>
  page.locator(`[data-chip-field="${field}"]`).filter({ visible: true });
const body = (page: Page) => page.locator('[data-slot="data-region-body"]');

const viewProblems = async (page: Page) => [
  ...((await columnsDrawn(page)).includes(FLOOR_FIELD)
    ? []
    : ["an old view opens without its floor column"]),
];
const KEYS = ["filters", "grouped", "hidden", "sort"];
const storedProblems = (view: Record<string, unknown>) =>
  Object.keys(view)
    .filter((key) => !KEYS.includes(key))
    .map((key) => `the stored view has a new key: ${key}`);

// ─── AC-6 ────────────────────────────────────────────────────────────────────────────────────────────────────────────

test("AC-6 · a view saved on a tab opens again as it was, and an old one keeps its columns", async ({
  page,
}, info) => {
  only(["1440"]);
  test.setTimeout(240_000);
  const w = await world(info, "goc-nhin");
  await signInWithCode(page, w.email);
  await setColumn(page, "folded");
  await open(page, "/inventory");
  await typeTab(page, HOUSE).click();
  await expect.poll(() => litTab(page)).toBe(HOUSE);
  await tickDisplay(page, LEGAL);
  await page.keyboard.press("Escape");
  const arranged = await columnsDrawn(page);
  expect(arranged).not.toContain(LEGAL_FIELD);
  expect(arranged).not.toContain(FLOOR_FIELD);

  await page.locator('[data-slot="region-toolbar"]').getByRole("button", { name: SAVE }).click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill("[MAU] Nhà phố gọn");
  await dialog.getByLabel("Tên").press("Enter");
  await expect(dialog).toBeHidden();
  await page.waitForURL((u) => u.searchParams.has("view"));
  const [stored] = (
    await owner.query<{ view: Record<string, unknown> }>(
      "select view from saved_view where user_id = $1",
      [w.user],
    )
  ).rows;
  expect(Object.keys(stored!.view).sort()).toEqual(KEYS);
  expect(storedProblems(stored!.view)).toEqual([]);
  expect(storedProblems({ ...stored!.view, tab: HOUSE })).toEqual([
    "the stored view has a new key: tab",
  ]);

  await page.reload();
  await rowsShown(page);
  await expect.poll(() => litTab(page)).toBe(HOUSE);
  await expect.poll(() => columnsDrawn(page)).toEqual(arranged);
  expect(await rowIds(page)).toEqual([...w.houses].sort());
  await expect(saveChanges(page)).toHaveCount(0);
  await typeTab(page, "Condominium").click();
  await expect(saveChanges(page)).toBeVisible();
  // The two buttons may have changed the control's form: the way back is the tab, or its line in the button's list.
  await pick(page, HOUSE);
  await expect(saveChanges(page)).toHaveCount(0);
  expect(await columnsDrawn(page)).toEqual(arranged);

  const old = await storeView(w, "[MAU] góc nhìn cũ", { filters: { [TYPE_FIELD]: [HOUSE] } });
  await open(page, `/inventory?view=${old}`);
  await expect.poll(() => litTab(page)).toBe(HOUSE);
  await expect.poll(() => viewProblems(page)).toEqual([]);
  await expect(saveChanges(page)).toHaveCount(0);
  // The lit tab pressed again keeps the view's columns: a saved view stands above the tab's.
  await typeTab(page, HOUSE).click();
  expect(await viewProblems(page)).toEqual([]);
  await expect(saveChanges(page)).toHaveCount(0);
  // Red: the column gone, as it would be with the tab's own columns laid over the view.
  await tickDisplay(page, label("UnitFloorLocation"));
  await page.keyboard.press("Escape");
  await expect
    .poll(() => viewProblems(page))
    .toEqual(["an old view opens without its floor column"]);
});

/** Picks a type at the control in the form it has now. */
async function pick(page: Page, type: ListingPropertySubType): Promise<void> {
  const button = page.locator('[data-slot="type-menu"]').filter({ visible: true });
  if ((await button.count()) === 0) return typeTab(page, type).click();
  await button.click();
  await page.getByRole("menuitemradio").filter({ hasText: TYPE_WORD[type] }).click();
}

// ─── AC-9 ────────────────────────────────────────────────────────────────────────────────────────────────────────────

const emptyProblems = async (page: Page) =>
  (await body(page).innerText()).includes(GRID_COPY.noMatch.title)
    ? []
    : ["the empty tab shows the empty inventory message"];

test("AC-9 · a unit changes its type: it leaves the tab, the counts follow, and undo brings both back", async ({
  page,
}, info) => {
  only(["1440"]);
  test.setTimeout(240_000);
  const w = await world(info, "doi-loai");
  const id = w.houses[0]!;
  await signInWithCode(page, w.email);
  await setColumn(page, "folded");
  await open(page, "/inventory");

  // A company without a villa: the tab is there, says 0, and the table says nothing matches.
  expect(await countOf(page, VILLA)).toBe(0);
  await typeTab(page, VILLA).click();
  await expect.poll(() => emptyProblems(page)).toEqual([]);
  await suaTrang(page, () => {
    const el = document.querySelector('[data-slot="data-region-body"]')!;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode())
      if (n.textContent?.includes("khớp")) n.textContent = "Chưa có hàng";
  });
  expect(await emptyProblems(page)).toEqual(["the empty tab shows the empty inventory message"]);

  await open(page, `/inventory?filter=${TYPE_FIELD}:${HOUSE}`);
  await tickDisplay(page, label("PropertySubType"));
  await page.keyboard.press("Escape");
  const counts = async () => [await countOf(page, HOUSE), await countOf(page, VILLA)];
  const followed = async (want: readonly number[]) =>
    (await counts()).join() === want.join() ? [] : ["tab counts did not follow the edit"];
  expect(await counts()).toEqual([4, 0]);
  const row = page.locator(`[data-slot="data-region-body"] tbody tr[data-row-id="${id}"]`);

  await row.locator(`td[data-col-id="${TYPE_FIELD}"]`).click({ position: { x: 3, y: 3 } });
  await page.keyboard.press("Enter");
  const editor = page.locator('[data-slot="cell-editor"]');
  await editor.getByRole("option", { name: TYPE_WORD[VILLA], exact: true }).click();
  await expect(row).toHaveCount(0);
  await expect.poll(() => followed([3, 1])).toEqual([]);
  // Red: the counts as they stood before the edit.
  expect(await followed([4, 0])).toEqual(["tab counts did not follow the edit"]);
  await page.locator("[data-sonner-toast]").getByRole("button", { name: UNDO }).first().click();
  await expect(row).toHaveCount(1);
  await expect.poll(() => followed([4, 0])).toEqual([]);

  // Once more, from the unit's record. The badge of Next's dev server stands over «Lưu» there; no user meets it.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  await page.locator(`[data-record-open="${id}"]`).filter({ visible: true }).first().click();
  const record = page.locator(`[data-slot="listing-record"][data-listing-id="${id}"]`);
  await record.locator('[data-slot="record-edit"]').click();
  await record.locator('[data-edit-field="propertySubType"]').click();
  await page.getByRole("option", { name: TYPE_WORD[VILLA], exact: true }).click();
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(page.locator('[data-slot="record-edit-foot"]')).toBeHidden();
  await expect(row).toHaveCount(0);
  await expect.poll(() => followed([3, 1])).toEqual([]);
  await open(page, `/inventory?filter=${TYPE_FIELD}:${HOUSE}`);
  await expect(row).toHaveCount(0);
  expect(await followed([3, 1])).toEqual([]);
});

test("AC-9 · the filter of a column the tab hides still filters, and its chip still stands", async ({
  page,
}, info) => {
  only(["1440"]);
  test.setTimeout(180_000);
  const w = await world(info, "loc-tang");
  await signInWithCode(page, w.email);
  await setColumn(page, "folded");
  await open(page, `/inventory?filter=${encodeURIComponent(`${FLOOR_FIELD}:10-20`)}`);
  await typeTab(page, HOUSE).click();
  await expect.poll(() => litTab(page)).toBe(HOUSE);
  expect(await columnsDrawn(page)).not.toContain(FLOOR_FIELD);
  const chipProblems = async () =>
    (await chip(page, FLOOR_FIELD).count()) === 1 ? [] : ["the floor chip is gone"];
  expect(await chipProblems()).toEqual([]);
  await expect(body(page)).toContainText(GRID_COPY.noMatch.title);
  await expect(body(page).getByRole("button").first()).toBeVisible();
  await chip(page, FLOOR_FIELD).getByRole("button").first().click();
  // Red: the same reading once the filter is gone.
  await expect.poll(chipProblems).toEqual(["the floor chip is gone"]);
  await expect.poll(() => rowIds(page)).toEqual([...w.houses].sort());
});

// ─── AC-3 ────────────────────────────────────────────────────────────────────────────────────────────────────────────

const lastCode = (email: string): string[] =>
  existsSync(OUTBOX)
    ? readFileSync(OUTBOX, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
        .filter((m) => m.email === email && m.kind !== "invite")
        .map((m) => /\b\d{6}\b/.exec(m.text)![0])
    : [];

test("AC-3 · the session ends on a tab of a project: signing in comes back to both", async ({
  page,
}, info) => {
  only(["1440"]);
  test.setTimeout(180_000);
  const w = await world(info, "het-phien");
  await signInWithCode(page, w.email);
  const words = new URLSearchParams([
    ["place", PLACE],
    ["filter", `${TYPE_FIELD}:${HOUSE}`],
  ]);
  await open(page, `/inventory?${words}`);
  const back = async () => {
    const url = new URL(page.url());
    return [
      ...((await litTab(page)) === HOUSE &&
      url.searchParams.getAll("filter").includes(`${TYPE_FIELD}:${HOUSE}`)
        ? []
        : ["sign-in came back without the type"]),
      ...(url.searchParams.get("place") === PLACE ? [] : ["sign-in came back without the place"]),
      ...((await columnsDrawn(page)).includes(FLOOR_FIELD)
        ? ["sign-in came back with other columns"]
        : []),
      ...((await rowIds(page)).join() === [...w.housesOfProject].sort().join()
        ? []
        : ["sign-in came back with other units"]),
    ];
  };
  expect(await back()).toEqual([]);

  await page.context().clearCookies();
  await page.reload();
  await page.waitForURL((u) => u.pathname === "/login");
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  const before = lastCode(w.email).length;
  await page.getByLabel("Email").fill(w.email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  await expect.poll(() => lastCode(w.email).length).toBeGreaterThan(before);
  await page.getByLabel("Mã đăng nhập").fill(lastCode(w.email).at(-1)!);
  await page.getByLabel("Mã đăng nhập").press("Enter");
  await page.waitForURL((u) => u.pathname === "/inventory");
  await rowsShown(page);
  await expect.poll(back).toEqual([]);

  // Red: a way back that drops the type's word.
  words.delete("filter");
  await open(page, `/inventory?${words}`);
  expect(await back()).toContain("sign-in came back without the type");
});

// ─── AC-7 ────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The two saves of a changed view are on the page, or the case measured nothing. */
const saveProblems = async (page: Page) =>
  (await saveChanges(page).count()) === 1 &&
  (await page.locator('[data-slot="save-view-as-new"]').filter({ visible: true }).count()) === 1
    ? []
    : ["no save buttons: the case did not run"];
/** The one place whose line is broken today, by name in the contract's Notes: 1024, second column and record open. */
const isNamedCrowd = (pose: Pose) =>
  pose.width === 1024 && pose.column === "open" && pose.record !== "closed";
const drawnProblems = (read: LineRead) =>
  read.form !== "given way" && crowdedToday(read)
    ? ["the type control is drawn where the toolbar already overlaps"]
    : [];

const SIZE = { 1024: { width: 1024, height: 768 }, 1440: { width: 1440, height: 900 } } as const;

/** Opens a stored view of this level in this place, and changes it: a column turned off, which the line does not show. */
async function stand(
  page: Page,
  pose: Pose,
  view: string,
  listing: string,
  change = true,
): Promise<void> {
  await page.setViewportSize(SIZE[pose.width]);
  await setColumn(page, pose.column);
  await open(
    page,
    `/inventory?view=${view}${pose.record === "closed" ? "" : `&record=${listing}`}`,
  );
  const layout = await setRecord(page, pose.record);
  if (pose.record !== "closed")
    expect(layout, poseName(pose)).toBe(pose.record === "pinned" ? "pinned" : "float");
  if (!change) return;
  await tickDisplay(page, LEGAL);
  await page.keyboard.press("Escape");
  await expect.poll(() => saveProblems(page)).toEqual([]);
  await widenCounts(page);
}
const viewOf = (w: World, level: Level) =>
  storeView(w, `[MAU] ${level.name}`, {
    filters: {
      ...(level.types.length > 0 ? { [TYPE_FIELD]: level.types } : {}),
      ...(level.statuses.length > 0 ? { "Listing.standardStatus": level.statuses } : {}),
    },
  });

for (const width of [1024, 1440] as const)
  test(`AC-7 · the line at ${width} with the two saves of a changed view`, async ({
    page,
  }, info) => {
    only([String(width)]);
    test.setTimeout(480_000);
    const w = await world(info, `dong-${width}`);
    await signInWithCode(page, w.email);
    let measured = 0;
    for (const level of LEVELS) {
      const view = await viewOf(w, level);
      for (const pose of POSES.filter((p) => p.width === width)) {
        await stand(page, pose, view, w.houses[0]!);
        await expect(async () => {
          const read = await readLine(page);
          expect(
            [...lineProblems(read, level.types, isNamedCrowd(pose)), ...drawnProblems(read)],
            `${poseName(pose)} ${level.name}`,
          ).toEqual([]);
          console.log(
            `AC-7 saves ${poseName(pose)} · ${level.name}: ${Math.round(read.room)} px → ${read.form}`,
          );
        }).toPass({ timeout: 8000 });
        measured += 1;
      }
    }
    expect(measured).toBe(width === 1024 ? 15 : 18);
    if (width === 1440) return;

    // Red: the control drawn where the line overlaps already, and a case without the saves.
    const crowded: Pose = { width: 1024, column: "open", record: "floating" };
    const view = await storeView(w, "[MAU] đỏ", {});
    await stand(page, crowded, view, w.houses[0]!);
    expect((await readLine(page)).form).toBe("given way");
    await themKieu(page, {
      content: `[data-slot="type-scope"]{display:flex!important}[data-slot="type-menu"]{display:inline-flex!important}`,
    });
    expect(drawnProblems(await readLine(page))).toEqual([
      "the type control is drawn where the toolbar already overlaps",
    ]);
    await stand(page, { ...crowded, record: "closed" }, view, w.houses[0]!, false);
    expect(await saveProblems(page)).toEqual(["no save buttons: the case did not run"]);
  });

test("AC-7 · picking with the keyboard when the saves take the room: the focus follows the control", async ({
  page,
}, info) => {
  only(["1024"]);
  test.setTimeout(240_000);
  const w = await world(info, "phim");
  await signInWithCode(page, w.email);
  const view = await storeView(w, "[MAU] phím", {});
  const focusProblems = async (want: string) =>
    (await focusedOn(page)) === want ? [] : ["focus was lost when the type control changed form"];

  // Four tabs become one button.
  await stand(page, { width: 1024, column: "open", record: "closed" }, view, w.houses[0]!, false);
  await typeTab(page, null).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect.poll(() => saveProblems(page)).toEqual([]);
  await expect(page.locator('[data-slot="type-menu"]').filter({ visible: true })).toHaveText(
    TYPE_WORD[HOUSE],
  );
  await expect.poll(() => focusProblems("type-menu")).toEqual([]);

  // The control gives way: the type's chip takes the focus.
  await stand(page, { width: 1024, column: "folded", record: "pinned" }, view, w.houses[0]!, false);
  await page.locator('[data-slot="type-menu"]').filter({ visible: true }).focus();
  await page.keyboard.press("Enter");
  const line = page.getByRole("menuitemradio").filter({ hasText: TYPE_WORD[HOUSE] });
  await expect(page.getByRole("menuitemradio").first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(line).toBeFocused();
  await page.keyboard.press("Enter");
  await expect.poll(() => saveProblems(page)).toEqual([]);
  await expect(page.locator('[data-slot="type-scope"]').filter({ visible: true })).toHaveCount(0);
  await expect.poll(() => focusProblems(`chip ${TYPE_FIELD}`)).toEqual([]);
  // Red: the focus dropped on the page.
  await suaTrang(page, () => (document.activeElement as HTMLElement).blur());
  expect(await focusProblems(`chip ${TYPE_FIELD}`)).toEqual([
    "focus was lost when the type control changed form",
  ]);
});
