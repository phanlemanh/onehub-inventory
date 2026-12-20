// Roadmap row 12b `them-can-tren-luoi` («Thêm căn trên Bảng hàng») in the browser on this lane's Postgres, signed in:
//   DB_LANE=a DB_PORT=5583 npx playwright test -c playwright.db.config.ts tests/e2e-db/them-can-tren-luoi.spec.ts
// One test per browser eval of _acceptance/them-can-tren-luoi/evals.yaml, titled as its runner greps it (rang/chay.sh),
// plus the picture walk of E16. Each test makes its own company (them-can-san.ts, them-can-tren-luoi-san.ts) and reads
// back as the database owner. Each pinned check runs twice: on what the page did, and on a broken input next to it, so a
// check that cannot fail is caught. Pictures: THEM_CAN_TREN_LUOI_CHUP=<dir> writes the 14 state pictures of E16.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { PASTE_COPY } from "../../src/components/candidate/paste-copy";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { formatMoney, statusLabel } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { IMPORT_COPY, PASTE_ADD_COPY } from "../../src/modules/imports/ui/copy";
import { ADD_ROW_COPY } from "../../src/modules/listings/ui/add-row-copy";
import { QUERY_WORD } from "../../src/modules/listings/ui/query-words";

import { dungYen } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh } from "../e2e/sua-trang";
import {
  codeInput,
  createButton,
  draftPanel,
  keeperPicker,
  recordPanel,
  suggestions,
} from "./them-can-ban-nhap";
import {
  closeOwner,
  freeUnits,
  listingCount,
  listingIds,
  makeWorld,
  newListings,
  openInventory,
  openListing,
  readListing,
  rows,
  signedIn,
  threeTowers,
  type CatalogUnit,
  type World,
} from "./them-can-san";
import {
  addInput,
  addPerson,
  addRow,
  addRowRoleProblems,
  addSaid,
  bareCodeProblems,
  blockedWrittenProblems,
  cellPastePreview,
  columnProblems,
  dataRows,
  emptyWorld,
  gridRow,
  importCount,
  isAddWrite,
  isImportCall,
  isImportWrite,
  keeperProblems,
  markCount,
  openInventoryAny,
  overflowProblems,
  overLimitProblems,
  ownCode,
  pasteDialog,
  pasteText,
  pendingCount,
  phoneProblems,
  preselectedProblems,
  quietProblems,
  reachAddRow,
  toast,
  tsv,
  typedLostProblems,
  watch,
  writeBeforeApplyProblems,
} from "./them-can-tren-luoi-san";
import { tickDisplay } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";

test.afterAll(closeOwner);

/** Runs the test only in these projects of playwright.db.config.ts. */
function only(info: TestInfo, sizes: readonly string[]): void {
  test.skip(!sizes.includes(info.project.name), sizes.join(" and "));
}

const INCOMPLETE_VIEW = "?status=Incomplete";
const gridTotal = (page: Page) => page.locator('[data-slot="region-footer-count"]');
const regionState = (page: Page) =>
  page.locator('[data-slot="region-state"]').filter({ visible: true });
const unitSuggestions = (page: Page) =>
  suggestions(page).and(page.locator('[data-suggestion="unit"]'));
// A suggestion the list has marked as the one Enter would take. Base UI's Autocomplete marks it with data-highlighted
// and never emits aria-selected (round 3 of S4: counting aria-selected alone always read zero); both are read.
const MARKED_SUGGESTION = '[data-highlighted], [aria-selected="true"]';

/** Types a code into the add row and waits for the code search of exactly that code to answer. */
async function typeCode(page: Page, code: string): Promise<void> {
  const input = await reachAddRow(page);
  await input.click();
  const answered = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname === "/api/v1/catalog/units" &&
      new URL(r.url()).searchParams.get("code") === code,
  );
  await input.fill(code);
  await answered;
  await expect(input).toHaveValue(code);
}

/** Enter in the add row once the search of the typed code has answered. */
async function enterCode(page: Page, code: string): Promise<void> {
  await typeCode(page, code);
  await addInput(page).press("Enter");
}

/** The words only the toast of an added unit the filters hide has (ADD_ROW_COPY.addedHidden). */
const HIDDEN_SAID = "đang bị lọc ẩn";

/** Said by addRowGap while the last listing row or the add row is not drawn. */
const NOT_DRAWN = 1e6;

/**
 * How far the add row's top is from the bottom of the last listing row drawn, in px, read in one go in the page. The
 * grid draws only the rows in view and draws them again once it has scrolled: a row read from here can leave the page
 * between two readings (round 1: boundingBox() of the last row gave null at 1440). Until the bottom is drawn the last
 * row drawn is one from the middle of the list and the add row is far under it.
 */
function addRowGap(page: Page): Promise<number> {
  return page.evaluate((notDrawn) => {
    const body = document.querySelector('[data-slot="data-region-body"]');
    const rows = body?.querySelectorAll("tbody tr[data-row-id]");
    const last = rows?.[rows.length - 1];
    const add = body?.querySelector('[data-slot="grid-add-row"]');
    if (!last || !add) return notDrawn;
    const [lastBox, addBox] = [last.getBoundingClientRect(), add.getBoundingClientRect()];
    if (lastBox.height === 0 || addBox.height === 0) return notDrawn;
    return Math.abs(addBox.top - lastBox.bottom);
  }, NOT_DRAWN);
}

/** Lets the page paste through the real clipboard (a trusted paste: a single code lands in the input as typed). */
async function allowClipboard(page: Page): Promise<void> {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(page.url()).origin,
  });
}

/** Pastes text into the add row through the clipboard and Ctrl/Cmd+V, as a person does. */
async function pasteReal(page: Page, text: string): Promise<void> {
  await allowClipboard(page);
  const input = await reachAddRow(page);
  await input.click();
  await page.evaluate((t) => navigator.clipboard.writeText(t), text);
  await page.keyboard.press("ControlOrMeta+V");
}

/** Axe on one part of the page, light then dark: the serious and critical findings only. */
async function axeBoth(page: Page, include: string): Promise<string[]> {
  const found: string[] = [];
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(250);
    const axe = await new AxeBuilder({ page }).include(include).analyze();
    found.push(
      ...axe.violations
        .filter((v) => v.impact === "critical" || v.impact === "serious")
        .map(
          (v) => `${colorScheme} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
        ),
    );
  }
  await page.emulateMedia({ colorScheme: "light" });
  return found;
}

/** «Thôi» of the paste preview. */
async function cancelPaste(page: Page): Promise<void> {
  await pasteDialog(page).getByRole("button", { name: FRAME_COPY.confirm.cancel }).click();
  await expect(pasteDialog(page)).toHaveCount(0);
}

// ---- The block of E7, for the browser -------------------------------------------------------------------------------

/** The grid's columns from the code to the price, in the order it shows them; «cot dan» checks them on the page. */
const CODE_TO_PRICE = [
  "Listing.unitNumber",
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Listing.complexName",
  "Listing.standardStatus",
  // Row BH-6: the keeper column stands right after the status, shown by default.
  "Listing.listAgentKey",
  "Listing.listPrice",
] as const;

/** One pasted row under the grid's columns from the code on: the code, then the price under the price column. */
const pasted = (code: string, price = ""): string[] =>
  rowFor(CODE_TO_PRICE, { "Listing.unitNumber": code, "Listing.listPrice": price });

interface BlockWorld {
  block: string[][];
  codes: {
    one: string;
    priced: string;
    unknown: string;
    towers: string;
    listed: string;
    bad: string;
  };
  units: { one: CatalogUnit; priced: CatalogUnit };
}

/**
 * The seven rows of E7 on a company: two that add, one that makes a pending unit, four blocked (three towers, already
 * listed, repeated, a price that does not read). The codes are the company's own (company_catalog_aliases).
 */
async function sevenRows(w: World, skip = 0): Promise<BlockWorld> {
  const tag = `${Date.now().toString(36).slice(-4)}`.toUpperCase();
  const towerCode = `T${tag}-0909`;
  // The three towers first, so the four units of the company's own codes are never one of them.
  const towerUpis = new Set((await threeTowers(w, towerCode)).map((t) => t.upi));
  const [one, priced, listed, bad] = (await freeUnits(w, 8, skip))
    .filter((u) => !towerUpis.has(u.upi))
    .slice(0, 4);
  const codes = {
    one: `P${tag}-01`,
    priced: `P${tag}-02`,
    unknown: `KHONG-CO-${tag}`,
    towers: towerCode,
    listed: `P${tag}-05`,
    bad: `P${tag}-07`,
  };
  await ownCode(w, one!.unitKey, codes.one);
  await ownCode(w, priced!.unitKey, codes.priced);
  await ownCode(w, listed!.unitKey, codes.listed);
  await ownCode(w, bad!.unitKey, codes.bad);
  await openListing(w, { upi: listed!.upi });
  return {
    block: [
      pasted(codes.one),
      pasted(codes.priced, "4,65 tỷ"),
      pasted(codes.unknown),
      pasted(codes.towers),
      pasted(codes.listed),
      pasted(codes.one),
      pasted(codes.bad, "[giá viết sai]"),
    ],
    codes,
    units: { one: one!, priced: priced! },
  };
}

// ---- E2 · dong trong theo vai ---------------------------------------------------------------------------------------

test("dong trong theo vai", async ({ browser }, info) => {
  only(info, ["1024", "1440"]);
  test.setTimeout(240_000);
  const allowed = ["ListAgent", "TeamLead"] as const;
  const w = await makeWorld(info, "e2", ["ListAgent", "TeamLead", "BuyerAgent", "CompanyAdmin"]);
  const seen: Partial<Record<(typeof allowed)[number] | "BuyerAgent" | "CompanyAdmin", number>> =
    {};
  for (const role of ["ListAgent", "TeamLead", "BuyerAgent", "CompanyAdmin"] as const) {
    const { context, page } = await signedIn(browser, info, w, role);
    await openInventoryAny(page);
    seen[role] = await page.locator('[data-slot="grid-add-row"]').count();
    if (allowed.includes(role as (typeof allowed)[number]) && seen[role] === 1) {
      // Under the last row of the last tower group.
      await reachAddRow(page);
      // Right under the last row, neither over it nor apart from it: true only once the grid has drawn its bottom.
      await expect
        .poll(() => addRowGap(page), { message: `${role}: add row under the last row` })
        .toBeLessThanOrEqual(1);
      const last = dataRows(page).last();
      // The keyboard walks into it: ArrowDown from the last row's cell.
      const lastPrice = last.locator('td[data-col-id="Listing.listPrice"]');
      await lastPrice.click({ position: { x: 3, y: 3 } });
      await expect(lastPrice, `${role}: last row's cell focused`).toHaveAttribute(
        "data-cell-focused",
        /.*/,
      );
      await page.keyboard.press("ArrowDown");
      await expect(addInput(page), `${role}: input reached by the keyboard`).toBeFocused();
      if (role === "ListAgent") expect(await axeBoth(page, "main")).toEqual([]);
    }
    await context.close();
  }
  expect(addRowRoleProblems(seen, allowed)).toEqual([]);
  expect(addRowRoleProblems({ ...seen, BuyerAgent: 1 }, allowed)).toEqual([
    "add row shown to BuyerAgent",
  ]);
});

// ---- E4 · goi y o dong trong ----------------------------------------------------------------------------------------

test("goi y o dong trong", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e4", ["ListAgent"]);
  const tag = `${Date.now().toString(36).slice(-4)}`.toUpperCase();
  const towers = await threeTowers(w, `G${tag}-0303`);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);

  await typeCode(page, `G${tag}-0303`);
  await expect(unitSuggestions(page)).toHaveCount(3);
  const shown = (await unitSuggestions(page).allTextContents()).map((t) => t.trim());
  for (const t of towers)
    expect(
      shown.filter((s) => s.includes(t.buildingName)),
      `tower ${t.buildingName} listed once`,
    ).toHaveLength(1);
  const marked = () => unitSuggestions(page).and(page.locator(MARKED_SUGGESTION)).count();
  expect(preselectedProblems(await marked())).toEqual([]);
  expect(preselectedProblems(1)).toEqual(["suggestion preselected for a many-tower code"]);
  // Positive control: one ArrowDown marks exactly one row, so the zero above is a reading of this list and not a
  // selector that matches nothing. The same reading then fails with the pinned sentence.
  await page.keyboard.press("ArrowDown");
  await expect.poll(marked, "ArrowDown marks one suggestion").toBe(1);
  expect(preselectedProblems(await marked())).toEqual([
    "suggestion preselected for a many-tower code",
  ]);
  // The same units the code search answers for the code, in the same session.
  const api = (await (
    await page.request.get(`/api/v1/catalog/units?code=${encodeURIComponent(`G${tag}-0303`)}`)
  ).json()) as { units?: { upi: string }[] };
  expect(new Set((api.units ?? []).map((u) => u.upi))).toEqual(new Set(towers.map((t) => t.upi)));

  // A near code: one unit the company calls N<tag>-05 and the catalog N<tag>.05 is listed once.
  const [near] = await freeUnits(w, 1, 10);
  await ownCode(w, near!.unitKey, `N${tag}-05`);
  await rows(
    `insert into catalog_aliases (object_key, kind, value, source, first_seen) values ($1, 'ma_goc', $2, 'THU', now())`,
    [near!.unitKey, `n12b-${tag.toLowerCase()}/N${tag}.05`],
  );
  await addInput(page).fill("");
  await typeCode(page, `N${tag}05X`);
  await expect
    .poll(
      async () =>
        (await unitSuggestions(page).allTextContents()).filter((s) =>
          s.includes(near!.buildingName),
        ).length,
    )
    .toBe(1);
  await context.close();
});

// ---- E5 · enter them can --------------------------------------------------------------------------------------------

test("enter them can", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e5", ["ListAgent"]);
  const [u1, u2] = await freeUnits(w, 2);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const posts = watch(page, isAddWrite);
  await openInventory(page, INCOMPLETE_VIEW);
  const before = await listingIds(w);

  await enterCode(page, u1!.code);
  await expect.poll(() => posts.length).toBe(1);
  const body = posts[0]!.postDataJSON() as unknown;
  expect(bareCodeProblems(body)).toEqual([]);
  expect(bareCodeProblems({ unit: { code: u1!.code } })).toEqual(["add row posted a bare code"]);
  await expect.poll(async () => (await newListings(w, before)).length).toBe(1);
  const [id] = await newListings(w, before);
  expect(await readListing(id!)).toMatchObject({
    standard_status: "Incomplete",
    list_agent_user_id: w.people.ListAgent!.userId,
    import_run_id: null,
    unit_upi: u1!.upi,
  });
  await regionReady(page);
  // Row BH-2: the Căn cell shows the unit's whole original code, read from the catalog by the test.
  await expect(gridRow(page, id!).locator('td[data-col-id="Listing.unitNumber"]')).toHaveText(
    u1!.code,
  );
  await expect(gridRow(page, id!)).toContainText(u1!.buildingName);
  // The unit is shown: the row says it was added, by the unit number the add door answers with, and no toast says the
  // filters hide it (round 1, AC-11c).
  await expect(addSaid(page, "vua-them")).toHaveText(ADD_ROW_COPY.added(u1!.unitNumber));
  await expect(toast(page).filter({ hasText: HIDDEN_SAID })).toHaveCount(0);
  await expect(addInput(page)).toHaveValue("");
  await expect(addInput(page)).toBeFocused();
  await expect(recordPanel(page)).toHaveCount(0);
  await expect(draftPanel(page)).toHaveCount(0);

  await enterCode(page, u2!.code);
  await expect.poll(async () => (await newListings(w, before)).length).toBe(2);
  expect(posts).toHaveLength(2);
  await context.close();
});

// ---- E6 · khong tao lang le -----------------------------------------------------------------------------------------

test("khong tao lang le", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e6", ["ListAgent"]);
  const tag = `${Date.now().toString(36).slice(-4)}`.toUpperCase();
  await threeTowers(w, `K${tag}-0606`);
  const [taken] = await freeUnits(w, 1, 8);
  const listed = await openListing(w, { upi: taken!.upi });
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const posts = watch(page, isAddWrite);
  const imports = watch(page, isImportWrite);
  await openInventory(page);
  let ran = 0;

  // (a) a code the catalog lacks, (b) a code in three towers, none chosen: the draft opens with the code, nothing written.
  for (const code of [`KHONG-${tag}`, `K${tag}-0606`]) {
    const [listingsBefore, pendingBefore] = [await listingCount(w), await pendingCount(w)];
    await enterCode(page, code);
    await expect(draftPanel(page)).toBeVisible();
    await expect(codeInput(page)).toHaveValue(code);
    expect(
      quietProblems({
        posts: posts.length + imports.length,
        pendingBefore,
        pendingAfter: await pendingCount(w),
      }),
    ).toEqual([]);
    expect(await listingCount(w)).toBe(listingsBefore);
    await openInventory(page);
    ran += 1;
  }
  expect(quietProblems({ posts: 1, pendingBefore: 0, pendingAfter: 1 })).toEqual([
    "pending unit created from the add row",
  ]);

  // (c) a unit with an open listing: no new listing; the row says so with the link to that listing's record.
  const before = await listingCount(w);
  await enterCode(page, taken!.code);
  await expect(addSaid(page, "da-co-tin")).toContainText(ADD_ROW_COPY.alreadyListed());
  expect(await listingCount(w)).toBe(before);
  await addSaid(page, "da-co-tin").locator('[data-slot="draft-open-record"]').click();
  await expect(recordPanel(page, listed)).toBeVisible();
  ran += 1;
  expect(ran, "cases run").toBe(3);
  await context.close();
});

// ---- E8 · dan vao dong trong ----------------------------------------------------------------------------------------

test("dan vao dong trong", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e8", ["ListAgent"]);
  const b = await sevenRows(w);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const writes = watch(page, isImportWrite);
  await openInventory(page);

  await pasteReal(page, tsv(b.block));
  await expect(pasteDialog(page)).toBeVisible();
  await expect(markCount(page, "add")).toHaveText("2");
  await expect(markCount(page, "pending")).toHaveText("1");
  await expect(markCount(page, "blocked")).toHaveText("4");
  for (const why of ["many-units", "already-listed", "duplicate-unit", "price-unread"])
    await expect(pasteDialog(page)).toContainText(PASTE_ADD_COPY.why[why]!);
  expect(writeBeforeApplyProblems(writes.length)).toEqual([]);
  expect(writeBeforeApplyProblems(1)).toEqual(["paste wrote before apply"]);
  expect(await axeBoth(page, '[data-slot="them-can-xem-truoc-dan"]')).toEqual([]);
  await cancelPaste(page);

  // A single code without a tab or a line break is pasted into the input as typed.
  await addInput(page).fill("");
  await pasteReal(page, b.codes.one);
  await expect(addInput(page)).toHaveValue(b.codes.one);
  await expect(pasteDialog(page)).toHaveCount(0);
  expect(writes).toHaveLength(0);
  await context.close();
});

// ---- E9 · ap huy hoan tac -------------------------------------------------------------------------------------------

test("ap huy hoan tac", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e9", ["ListAgent"]);
  const b = await sevenRows(w);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  const [listings0, imports0] = [await listingIds(w), await importCount(w)];
  const shown0 = Number.parseInt((await gridTotal(page).textContent()) ?? "", 10);

  // (a) cancel: nothing written.
  await pasteReal(page, tsv(b.block));
  await expect(markCount(page, "blocked")).toHaveText("4");
  await cancelPaste(page);
  expect(await listingCount(w)).toBe(listings0.length);
  expect(await importCount(w)).toBe(imports0);

  // (b) apply: three listings, one import, one on a new pending unit with the pasted code.
  await addInput(page).fill("");
  await pasteReal(page, tsv(b.block));
  await expect(markCount(page, "add")).toHaveText("2");
  await pasteDialog(page)
    .getByRole("button", { name: IMPORT_COPY.apply(3, 0) })
    .click();
  await expect(toast(page).filter({ hasText: PASTE_ADD_COPY.applied(3) })).toBeVisible();
  const added = await newListings(w, listings0);
  expect(added, "three listings").toHaveLength(3);
  const reads = await Promise.all(added.map(readListing));
  expect(new Set(reads.map((r) => r.import_run_id)).size, "one import").toBe(1);
  expect(reads[0]!.import_run_id).not.toBeNull();
  expect(
    reads.filter((r) => r.raw_code === b.codes.unknown),
    "on the new pending unit",
  ).toHaveLength(1);
  const written = reads.map((r) => r.raw_code ?? "");
  expect(blockedWrittenProblems([b.codes.listed, b.codes.towers, b.codes.bad], written)).toEqual(
    [],
  );
  expect(blockedWrittenProblems([b.codes.bad], [b.codes.bad])).toEqual([
    `blocked row written: ${b.codes.bad}`,
  ]);
  await expect(gridTotal(page)).toHaveText(GRID_COPY.rowCount(shown0 + 3));

  // (c) undo from the result's toast: the three listings leave Bảng hàng and none is open.
  await toast(page).getByRole("button", { name: FRAME_COPY.undo }).click();
  await expect(gridTotal(page)).toHaveText(GRID_COPY.rowCount(shown0));
  // Undo removes the listing or leaves it closed: either way none of the three stays open.
  for (const r of await Promise.all(added.map(readListing)))
    expect(r?.unit_open ?? r?.pending_open ?? false, "no open listing after undo").toBeFalsy();
  await context.close();
});

// ---- E9 · cot dan ----------------------------------------------------------------------------------------------------

/** The title of a grid column as its header shows it (tests/e2e-db/column-headers.ts reads it the same way). */
async function headerOf(page: Page, field: string): Promise<string> {
  const th = page.locator(`[data-slot="data-region"] thead th[data-col-id="${field}"]`).first();
  return th.evaluate(
    (el) =>
      (
        el.querySelector('[data-slot="sheet-header"]')?.firstElementChild ?? el
      ).textContent?.trim() ?? "",
  );
}

/** The grid's columns hidden through its own «Cột» menu. */
/** The fields of the columns the grid shows, in order, from the unit code column on: what a pasted row is read against. */
async function shownFields(page: Page): Promise<string[]> {
  const ids = await page
    .locator('[data-slot="data-region"] thead th[data-col-id]')
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-col-id") ?? ""));
  const unique = [...new Set(ids)];
  return unique.slice(Math.max(0, unique.indexOf("Listing.unitNumber")));
}

function rowFor(fields: readonly string[], values: Readonly<Record<string, string>>): string[] {
  return fields.map((field) => values[field] ?? "");
}

async function hideColumn(page: Page, header: string): Promise<void> {
  await tickDisplay(page, header);
  await page.keyboard.press("Escape");
}

test("cot dan", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e9c", ["ListAgent"]);
  await rows(
    `insert into company_fields (company_id, code, name, kind, position) values ($1, 'ghi_chu', 'Ghi chú', 'text', 0)`,
    [w.companyId],
  );
  const [u1, u2] = await freeUnits(w, 2, 20);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  const before = await listingIds(w);
  const status = statusLabel("Active", "sale");
  // One cell for each column the grid shows, in its order, from the unit code on; the company's own text column too.
  const fields = await shownFields(page);
  expect(fields.slice(0, CODE_TO_PRICE.length)).toEqual([...CODE_TO_PRICE]);
  const row = rowFor(fields, {
    "Listing.unitNumber": u1!.code,
    "Listing.buildingName": "[Toà dán]",
    "Listing.subdivisionName": "[Dự án dán]",
    "Listing.standardStatus": status,
    "Listing.listPrice": "4,65 tỷ",
    "Unit.livingArea": "75",
    "Unit.bedroomsTotal": "2",
    "Listing.lastConfirmedAt": "01/12/2026",
    "custom.ghi_chu": "[ghi chú dán]",
  });
  expect(
    row.filter((cell) => cell !== ""),
    "nine pasted cells",
  ).toHaveLength(9);
  await pasteReal(page, tsv([row]));
  await expect(pasteDialog(page)).toBeVisible();
  const skipped = pasteDialog(page).locator('[data-state="cot-bo-qua"]');
  for (const [field, text] of [
    ["Listing.buildingName", "[Toà dán]"],
    ["Listing.subdivisionName", "[Dự án dán]"],
    ["Unit.livingArea", "75"],
    ["Unit.bedroomsTotal", "2"],
    ["Listing.lastConfirmedAt", "01/12/2026"],
  ] as const) {
    const header = await headerOf(page, field);
    await expect(skipped, `${header} said dropped with what was pasted`).toContainText(
      `«${header}» (đã dán «${text}»)`,
    );
  }
  await pasteDialog(page)
    .getByRole("button", { name: IMPORT_COPY.apply(1, 0) })
    .click();
  await expect(toast(page).filter({ hasText: PASTE_ADD_COPY.applied(1) })).toBeVisible();
  const [id] = await newListings(w, before);
  const read = await readListing(id!);
  const table = [
    { header: "unit", field: "unit_upi", wanted: u1!.upi, read: read.unit_upi },
    { header: "building", field: null, wanted: null, read: null },
    { header: "project", field: null, wanted: null, read: null },
    { header: "status", field: "standard_status", wanted: "Active", read: read.standard_status },
    { header: "price", field: "list_price", wanted: "4650000000", read: read.list_price },
    { header: "area", field: "living_area", wanted: null, read: read.living_area },
    { header: "bedrooms", field: null, wanted: null, read: null },
    { header: "confirmed", field: null, wanted: null, read: null },
    {
      header: "ghi_chu",
      field: "custom_fields",
      wanted: "[ghi chú dán]",
      read: read.custom_fields["ghi_chu"],
    },
  ];
  expect(table, "nine checks").toHaveLength(9);
  expect(columnProblems(table)).toEqual([]);

  // The columns as shown, not a fixed position: with the status column hidden, its cell is the price. Row BH-6: the
  // keeper column between them is hidden too, so the price moves into the status cell's place.
  await openInventory(page);
  await hideColumn(page, await headerOf(page, "Listing.standardStatus"));
  await hideColumn(page, await headerOf(page, "Listing.listAgentKey"));
  const before2 = await listingIds(w);
  const fields2 = await shownFields(page);
  expect(fields2.indexOf("Listing.listPrice"), "price takes the status cell's place").toBe(
    fields.indexOf("Listing.standardStatus"),
  );
  await addInput(page).fill("");
  await pasteReal(
    page,
    tsv([rowFor(fields2, { "Listing.unitNumber": u2!.code, "Listing.listPrice": "5,1 tỷ" })]),
  );
  await pasteDialog(page)
    .getByRole("button", { name: IMPORT_COPY.apply(1, 0) })
    .click();
  await expect(toast(page).filter({ hasText: PASTE_ADD_COPY.applied(1) })).toBeVisible();
  const [id2] = await newListings(w, before2);
  const priceHeader = await headerOf(page, "Listing.listPrice");
  const shown = [
    {
      header: priceHeader,
      field: "Listing.listPrice",
      wanted: "5100000000",
      read: (await readListing(id2!)).list_price,
    },
  ];
  expect(columnProblems(shown)).toEqual([]);
  // Break: a fixed position would have read that cell as the status, leaving the price empty.
  expect(columnProblems([{ ...shown[0]!, read: null }])).toEqual([
    `pasted column ${priceHeader} wrote Listing.listPrice`,
  ]);
  await context.close();
});

// ---- E10 · dan tran va vai khong quyen ------------------------------------------------------------------------------

test("dan tran va vai khong quyen", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await emptyWorld("e10", ["ListAgent", "BuyerAgent"]);
  const units = await freeUnits(w, 3, 30);
  for (const [i, u] of units.entries())
    await openListing(w, { upi: u.upi }, 4_000_000_000 + i * 100_000_000);
  const PRICE = "Listing.listPrice";

  // (a) a list agent pastes four prices from the second row from the bottom: two cells change, two rows are counted.
  {
    const { context, page } = await signedIn(browser, info, w, "ListAgent");
    const imports = watch(page, isImportCall);
    await openInventory(page);
    const before = await listingCount(w);
    const start = dataRows(page).nth(-2).locator(`td[data-col-id="${PRICE}"]`);
    await start.click({ position: { x: 3, y: 3 } });
    await expect(start).toHaveAttribute("data-cell-focused", /.*/);
    // Prices unlike any open one and under a 20 % jump, so both cells stay ticked in the preview.
    await pasteText(page, tsv([["4,25 tỷ"], ["4,35 tỷ"], ["4,45 tỷ"], ["4,55 tỷ"]]));
    await expect(cellPastePreview(page)).toBeVisible();
    await expect(cellPastePreview(page)).toContainText(PASTE_COPY.beyondRowsToAddRow(2));
    await cellPastePreview(page)
      .getByRole("button", { name: PASTE_COPY.apply(2) })
      .click();
    await expect(cellPastePreview(page)).toHaveCount(0);
    expect(await listingCount(w), "no listing added").toBe(before);
    expect(
      overflowProblems({
        addPreviewOpen: (await pasteDialog(page).count()) > 0,
        importCalls: imports.length,
      }),
    ).toEqual([]);
    await context.close();
  }
  expect(overflowProblems({ addPreviewOpen: true, importCalls: 0 })).toEqual([
    "overflow rows offered as new units",
  ]);

  // (b) a buyer agent pastes three rows at the bottom: no add preview, no import call.
  {
    const { context, page } = await signedIn(browser, info, w, "BuyerAgent");
    const imports = watch(page, isImportCall);
    await openInventory(page);
    const before = await listingCount(w);
    await dataRows(page)
      .last()
      .locator(`td[data-col-id="${PRICE}"]`)
      .click({ position: { x: 3, y: 3 } });
    await pasteText(page, tsv([["A1"], ["A2"], ["A3"]]));
    await page.waitForTimeout(500);
    await expect(pasteDialog(page)).toHaveCount(0);
    expect(imports).toHaveLength(0);
    expect(await listingCount(w)).toBe(before);
    await context.close();
  }
});

// ---- E11 · truong nhom ----------------------------------------------------------------------------------------------

test("truong nhom", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e11", ["ListAgent", "TeamLead"]);
  const agentB = await addPerson(w, "ListAgent", "dau-chu-b");
  const [u1, u2, u3] = await freeUnits(w, 3, 40);
  const { context, page } = await signedIn(browser, info, w, "TeamLead");
  const posts = watch(page, isAddWrite);
  await openInventory(page);

  // Enter on one unit: no write; the draft opens with the code and the list agent picker.
  await enterCode(page, u1!.code);
  await expect(draftPanel(page)).toBeVisible();
  await expect(codeInput(page)).toHaveValue(u1!.code);
  await expect(keeperPicker(page)).toBeVisible();
  expect(posts).toHaveLength(0);
  // Enter on another code beside the open draft: the draft now holds that code (round 1, AC-4, AC-8).
  await enterCode(page, u2!.code);
  await expect(codeInput(page)).toHaveValue(u2!.code);
  expect(posts).toHaveLength(0);

  // A pasted block: the preview asks whose units these are; B chosen, B keeps both.
  await openInventory(page);
  const before = await listingIds(w);
  await pasteReal(page, tsv([pasted(u2!.code), pasted(u3!.code)]));
  await expect(pasteDialog(page)).toBeVisible();
  await pasteDialog(page).locator("#chon-dau-chu").click();
  await page.getByRole("option", { name: "[Tên] dau-chu-b" }).click();
  await pasteDialog(page)
    .getByRole("button", { name: IMPORT_COPY.apply(2, 0) })
    .click();
  await expect(toast(page).filter({ hasText: PASTE_ADD_COPY.applied(2) })).toBeVisible();
  const added = await newListings(w, before);
  expect(added).toHaveLength(2);
  const keepers = (await Promise.all(added.map(readListing))).map((r) => r.list_agent_user_id);
  expect(keeperProblems(keepers, agentB)).toEqual([]);
  expect(keeperProblems([...keepers.slice(1), w.people.TeamLead!.userId], agentB)).toEqual([
    "keeper is not the chosen ListAgent",
  ]);
  await context.close();
});

// ---- E12 · dien thoai -----------------------------------------------------------------------------------------------

test("dien thoai", async ({ browser }, info) => {
  only(info, ["360", "414"]);
  const w = await makeWorld(info, "e12", ["ListAgent"]);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const imports = watch(page, isImportCall);
  await openInventory(page);
  const shown = await page.locator('[data-slot="grid-add-row"]').count();
  expect(phoneProblems(shown)).toEqual([]);
  expect(phoneProblems(1)).toEqual(["add row on a phone width"]);
  // A press on the region's own background, not on a control: since row BH-4 the status button stands at the region's
  // top-left corner on a phone, so the press lands on the phone toolbar's free edge instead.
  await page
    .locator('[data-slot="phone-toolbar"]')
    .filter({ visible: true })
    .first()
    .click({ position: { x: 2, y: 2 } });
  await pasteText(page, tsv([["P-1"], ["P-2"]]));
  await page.waitForTimeout(500);
  await expect(pasteDialog(page)).toHaveCount(0);
  expect(imports).toHaveLength(0);
  await expect(createButton(page)).toHaveText(new RegExp(label("CreateListing")));
  await createButton(page).click();
  await expect(draftPanel(page)).toBeVisible();
  await context.close();
});

// ---- E17 · nhanh bien -----------------------------------------------------------------------------------------------

test("nhanh bien", async ({ browser }, info) => {
  only(info, ["1440"]);
  test.setTimeout(240_000);
  const w = await emptyWorld("e17", ["ListAgent"]);
  const [a, b, c] = await freeUnits(w, 3, 50);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  let ran = 0;

  // (a) a company with no listing: the empty sentence as before, and the add row under it.
  await openInventory(page);
  await expect(regionState(page)).toBeVisible();
  await expect(page.locator('[data-slot="grid-add-row"]')).toHaveCount(1);
  const [stateBox, rowBox] = [
    await regionState(page).boundingBox(),
    await addRow(page).boundingBox(),
  ];
  expect(rowBox!.y, "add row under the empty sentence").toBeGreaterThanOrEqual(
    stateBox!.y + stateBox!.height - 1,
  );
  await enterCode(page, a!.code);
  await expect.poll(() => listingCount(w)).toBe(1);
  // The grid now has its first row and draws the add row as its last row: the row still says what it added, the
  // cursor is still in the code input, and no toast says the unit is hidden (round 1, AC-3).
  await expect(dataRows(page)).toHaveCount(1);
  await expect(addSaid(page, "vua-them")).toHaveText(ADD_ROW_COPY.added(a!.unitNumber));
  await expect(addInput(page)).toBeFocused();
  await expect(toast(page).filter({ hasText: HIDDEN_SAID })).toHaveCount(0);
  ran += 1;

  // (b) the write fails on the network: the row says so, the code stays; Enter again adds it.
  await openInventory(page);
  await page.route("**/api/v1/listings", (route) =>
    isAddWrite(route.request()) ? route.abort("internetdisconnected") : route.continue(),
  );
  await enterCode(page, b!.code);
  await expect(addSaid(page, "loi")).toHaveText(ADD_ROW_COPY.failed(true));
  expect(typedLostProblems(await addInput(page).inputValue(), b!.code)).toEqual([]);
  expect(typedLostProblems("", b!.code)).toEqual(["typed code lost after a failed add"]);
  expect(await listingCount(w)).toBe(1);
  await page.unroute("**/api/v1/listings");
  await addInput(page).press("Enter");
  await expect.poll(() => listingCount(w)).toBe(2);
  ran += 1;

  // (c) the status filter keeps Active only: the unit added is hidden, and the toast says so.
  await openInventory(page, "?status=Active");
  await enterCode(page, c!.code);
  await expect.poll(() => listingCount(w)).toBe(3);
  await expect(toast(page)).toContainText(HIDDEN_SAID);
  ran += 1;

  // (d) a block of 5005 rows: the preview says 5 rows are past the limit; nothing written before apply.
  const writes = watch(page, isImportWrite);
  await openInventory(page);
  const big = Array.from({ length: 5005 }, (_, i) => [`X${w.stamp}-${i}`]);
  await pasteReal(page, tsv(big));
  await expect(pasteDialog(page).locator('[data-state="vuot-tran"]')).toHaveText(
    PASTE_ADD_COPY.over(5),
  );
  expect(writes).toHaveLength(0);
  expect(overLimitProblems({ pasted: 5005, previewed: 5000, overSaid: 5 })).toEqual([]);
  expect(overLimitProblems({ pasted: 5005, previewed: 5000, overSaid: 0 })).toEqual([
    "rows over the limit dropped silently",
  ]);
  ran += 1;
  expect(ran, "cases run").toBe(4);
  await context.close();
});

// ---- E16 · chup them can tren luoi ----------------------------------------------------------------------------------

/** Saves the state's picture when the grading round asks for them (THEM_CAN_TREN_LUOI_CHUP=<dir>). */
async function picture(page: Page, state: string, info: TestInfo): Promise<void> {
  const dir = process.env["THEM_CAN_TREN_LUOI_CHUP"];
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await dungYen(page);
  await chupAnh(page, { path: join(dir, `them-can-tren-luoi-${state}-${info.project.name}.png`) });
}

/** The 14 pictures of E16, in the order the walk meets them (13 at 1440, the phone at 360). */
const STATES_1440 = [
  "empty",
  "dong-trong",
  "dang-go",
  "nhieu-toa",
  "vua-them",
  "khong-co",
  "da-co-tin",
  "loi",
  "xem-truoc-dan",
  "da-ap",
  "tran-day",
  "no-results",
  "no-results-da-them",
] as const;

/** A building name no unit has: the building filter with it leaves no row. */
const NO_BUILDING = "[Không có toà này]";

test("chup them can tren luoi", async ({ browser }, info) => {
  only(info, ["1440", "360"]);
  test.setTimeout(300_000);
  if (info.project.name === "360") {
    const w = await makeWorld(info, "e16p", ["ListAgent"]);
    const { context, page } = await signedIn(browser, info, w, "ListAgent");
    await openInventory(page);
    await expect(page.locator('[data-slot="grid-add-row"]')).toHaveCount(0);
    await picture(page, "dien-thoai", info);
    await context.close();
    return;
  }
  const walked: string[] = [];
  const at = async (page: Page, state: (typeof STATES_1440)[number]) => {
    walked.push(state);
    await picture(page, state, info);
  };

  // The empty company first.
  const e = await emptyWorld("e16e", ["ListAgent"]);
  {
    const { context, page } = await signedIn(browser, info, e, "ListAgent");
    await openInventory(page);
    await expect(addRow(page)).toBeVisible();
    await at(page, "empty");
    await context.close();
  }

  const w = await makeWorld(info, "e16", ["ListAgent"]);
  const tag = `${Date.now().toString(36).slice(-4)}`.toUpperCase();
  await threeTowers(w, `C${tag}-1616`);
  const b = await sevenRows(w, 70);
  const [one, two, taken, hidden] = await freeUnits(w, 4, 90);
  await openListing(w, { upi: taken!.upi });
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page, INCOMPLETE_VIEW);
  await reachAddRow(page);
  await at(page, "dong-trong");
  await typeCode(page, one!.code);
  await expect(unitSuggestions(page)).toHaveCount(1);
  await at(page, "dang-go");
  await addInput(page).fill("");
  await typeCode(page, `C${tag}-1616`);
  await expect(unitSuggestions(page)).toHaveCount(3);
  await at(page, "nhieu-toa");
  await addInput(page).fill("");
  const beforeAdd = await listingIds(w);
  await enterCode(page, one!.code);
  await expect(addSaid(page, "vua-them")).toBeVisible();
  // The frame shows the new row in its tower group: wait for that very row, not only for the sentence.
  await expect.poll(async () => (await newListings(w, beforeAdd)).length).toBe(1);
  const [addedId] = await newListings(w, beforeAdd);
  await expect(gridRow(page, addedId!)).toBeVisible();
  await expect(toast(page).filter({ hasText: HIDDEN_SAID })).toHaveCount(0);
  await at(page, "vua-them");
  await enterCode(page, `KHONG-${tag}`);
  await expect(draftPanel(page)).toBeVisible();
  await expect(codeInput(page)).toHaveValue(`KHONG-${tag}`);
  await at(page, "khong-co");
  await openInventory(page, INCOMPLETE_VIEW);
  await enterCode(page, taken!.code);
  await expect(addSaid(page, "da-co-tin")).toBeVisible();
  await at(page, "da-co-tin");
  await page.route("**/api/v1/listings", (route) =>
    isAddWrite(route.request()) ? route.abort("internetdisconnected") : route.continue(),
  );
  await addInput(page).fill("");
  await enterCode(page, two!.code);
  await expect(addSaid(page, "loi")).toBeVisible();
  await at(page, "loi");
  await page.unroute("**/api/v1/listings");

  await openInventory(page);
  await pasteReal(page, tsv(b.block));
  await expect(markCount(page, "blocked")).toHaveText("4");
  await at(page, "xem-truoc-dan");
  await pasteDialog(page)
    .getByRole("button", { name: IMPORT_COPY.apply(3, 0) })
    .click();
  await expect(toast(page).filter({ hasText: PASTE_ADD_COPY.applied(3) })).toBeVisible();
  await at(page, "da-ap");

  // Row 5's overflow, on the price column of the second row from the bottom.
  await openInventory(page);
  // The grid draws only the rows in view: bring the bottom in first, or the second row from the bottom of the drawn
  // rows is a row in the middle of this world's list and the paste lands on four units with nothing left over.
  await reachAddRow(page);
  const start = dataRows(page).nth(-2).locator('td[data-col-id="Listing.listPrice"]');
  await start.click({ position: { x: 3, y: 3 } });
  await expect(start).toHaveAttribute("data-cell-focused", /.*/);
  await pasteText(
    page,
    tsv([[formatMoney(4_200_000_000)], [formatMoney(4_300_000_000)], ["4,4 tỷ"], ["4,5 tỷ"]]),
  );
  await expect(cellPastePreview(page)).toContainText(PASTE_COPY.beyondRowsToAddRow(2));
  await at(page, "tran-day");
  await cellPastePreview(page).getByRole("button", { name: FRAME_COPY.confirm.cancel }).click();

  // A filter that leaves no row (a building no unit of this company is in), then a unit added under it: the toast
  // says it is hidden. The sample company has withdrawn units, so a status alone still leaves rows.
  await openInventory(page, `?${QUERY_WORD.building}=${encodeURIComponent(NO_BUILDING)}`);
  await expect(dataRows(page)).toHaveCount(0);
  await expect(addRow(page)).toBeVisible();
  await at(page, "no-results");
  await enterCode(page, hidden!.code);
  await expect(toast(page)).toContainText(HIDDEN_SAID);
  await expect(dataRows(page)).toHaveCount(0);
  await at(page, "no-results-da-them");
  expect(walked).toEqual([...STATES_1440]);
  await context.close();
});
