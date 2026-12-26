// Roadmap row 12 `them-can` («Thêm căn») in the browser on this lane's Postgres, signed in:
//   DB_LANE=a DB_PORT=5583 npx playwright test -c playwright.db.config.ts tests/e2e-db/them-can.spec.ts
// One test per eval of _acceptance/them-can/evals.yaml, titled as its runner greps it (rang/chay.sh), plus the three cases
// of the plan's B3 and the picture walk of E12. Each test makes its own company (them-can-san.ts) and reads back as the
// database owner. Owner decisions over older wording: the draft's foot button is label SaveListing (06/12); submit
// buttons are never disabled except while busy, so «nút tắt» is measured by expectSaveRefused (them-can-ban-nhap.ts).
// Pictures: THEM_CAN_CHUP=<dir> writes the 30 state pictures of «chup them can»; THEM_CAN_ANH=<dir> writes E10b-<w>.png.
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { formatArea, formatDate, formatMoney, statusLabel } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { READY_CONDITIONS, readyToList, sampleId } from "../../src/modules/listings";
import { openListingRefusal } from "../../src/modules/listings/messages";
import { readPrice } from "../../src/modules/listings/edit-rules";
import { CELL_EDIT_COPY } from "../../src/modules/listings/ui/cell-edit-copy";
import { READY_COPY } from "../../src/modules/listings/ui/photos/copy";
import { RECORD_COPY } from "../../src/modules/listings/ui/record-copy";
import { PLACE_COPY } from "../../src/modules/listings/ui/place-copy";
import { DRAFT_COPY } from "../../src/modules/listings/ui/record-parts/draft-copy";

import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady } from "../e2e/sua-trang";
import {
  buildingInput,
  chooseSole,
  codeInput,
  copiedProblems,
  createButton,
  draftPanel,
  dropDraft,
  expectSaveRefused,
  fieldError,
  focusProblems,
  keeperPicker,
  keptProblems,
  leaveDialog,
  movedProblems,
  nearGroupLabel,
  openDraft,
  openRecordLink,
  placeBadge,
  panel,
  panelTitle,
  previousPart,
  priceInput,
  readRow,
  expectCatalogValue,
  unitInput,
  recordPanel,
  refusalProblems,
  rowAddedProblems,
  saveButton,
  startByHand,
  submitLine,
  suggestionStatus,
  suggestions,
  unitTextInput,
  watchAdds,
  addButtonProblems,
  isAdd,
} from "./them-can-ban-nhap";
import {
  catalogUnit,
  closedListing,
  closeOwner,
  freeUnits,
  listingCount,
  listingIds,
  makeWorld,
  newListings,
  openInventory,
  openListing,
  pendingUnit,
  readListing,
  rows,
  signedIn,
  threeTowers,
  WORDS,
  type CatalogUnit,
  type ClosedValues,
} from "./them-can-san";
import { sampleCodeOf } from "./ma-can-mau";

test.afterAll(closeOwner);

/** Runs the test only in these projects of playwright.db.config.ts. */
function only(info: TestInfo, sizes: readonly string[]): void {
  test.skip(!sizes.includes(info.project.name), sizes.join(" and "));
}

const SUB_TYPE: Record<string, Parameters<typeof label>[0]> = {
  Condominium: "SubTypeCondominium",
  Townhouse: "SubTypeTownhouse",
  "Single Family Residence": "SubTypeSingleFamily",
  "Unimproved Land": "SubTypeLand",
};
const subType = (u: CatalogUnit): string => label(SUB_TYPE[u.propertySubType]!);
/** «dự án · loại hình»: the line under the record's status and price. */
const placeOf = (u: CatalogUnit): string => `${u.subdivisionName} · ${subType(u)}`;

/** Bảng hàng's own count of its rows (the grid draws only the rows in view, so its DOM rows are not a count). */
const gridTotal = (page: Page) => page.locator('[data-slot="region-footer-count"]');
async function gridCount(page: Page): Promise<number> {
  await regionReady(page);
  return Number.parseInt((await gridTotal(page).textContent()) ?? "", 10);
}
/** The «Chưa đủ để rao» view of Bảng hàng: few enough rows that a new one is drawn. */
const INCOMPLETE_VIEW = "?status=Incomplete";
const gridRow = (page: Page, id: string) =>
  page.locator(`[data-slot="data-region-body"] tbody tr[data-row-id="${id}"]`);
const moveWords = DRAFT_COPY.moveToOtherUnit(label("Unit"));
/** The grid's Căn cell of one listing's row. */
const unitCell = (page: Page, id: string) =>
  gridRow(page, id).locator('td[data-col-id="Listing.unitNumber"]');
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/**
 * A record title named by the whole unit `code` (row BH-2): the code first, then « · » and the place, or the code alone
 * when it already starts with the building. The code is matched whole, never as part of a longer one.
 */
const titledBy = (code: string) => new RegExp(`^${escapeRe(code)}(?: · .+)?$`);

/** Row 4's price cell of one listing, edited in place the way a person does (tests/e2e/support/mo-sua-o.ts). */
async function editPriceCell(page: Page, id: string, text: string): Promise<void> {
  await openInventory(page, INCOMPLETE_VIEW);
  const cell = gridRow(page, id).locator('td[data-col-id="Listing.listPrice"]');
  await cell.click({ position: { x: 3, y: 3 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
  await page.keyboard.press("Enter");
  const editor = page.locator('[data-slot="cell-editor"]');
  await expect(editor).toBeVisible();
  await editor.locator("input").fill(text);
  await editor.locator("input").press("Enter");
  await expect(cell).toContainText(text);
}

/** Row 3g's legal status through the record's one «Sửa» and «Lưu». */
async function editLegal(page: Page, id: string, text: string): Promise<void> {
  await openInventory(page, `?record=${id}`);
  await expect(recordPanel(page, id)).toBeVisible();
  await panel(page).locator('[data-slot="record-edit"]').click();
  await page.locator("#record-edit-legalStatus").fill(text);
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(page.locator('[data-slot="record-edit-foot"]')).toBeHidden();
  await expect(panel(page).locator('[data-field="Listing.legalStatus"] dd').first()).toHaveText(
    text,
  );
}

/** The box of a locator once it has stopped moving (a panel's entrance slides it in over 200 ms). */
async function settledBox(locator: Locator): Promise<{ x: number; width: number }> {
  let last: { x: number; width: number } | null = null;
  await expect
    .poll(async () => {
      const box = await locator.boundingBox();
      const same =
        box !== null &&
        last !== null &&
        Math.abs(box.x - last.x) < 0.5 &&
        Math.abs(box.width - last.width) < 0.5;
      last = box && { x: box.x, width: box.width };
      return same;
    })
    .toBe(true);
  return last!;
}

async function closePanel(page: Page): Promise<void> {
  await panel(page).locator('[data-slot="record-panel-close"]').click();
  await expect(panel(page)).toHaveCount(0);
}

// ---- E2 · them can tren man ---------------------------------------------------------------------------------------

test("them can tren man", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e2", ["ListAgent"]);
  const [u] = await freeUnits(w, 1);
  const pendingCode = `ZZ-${w.stamp}-CHO`;
  const pendingId = await pendingUnit(w, pendingCode, "[Toà] ZZ", "12.08");
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const adds = watchAdds(page);
  await openInventory(page);
  const rowsBefore = await gridCount(page);
  const before = await listingIds(w);

  await openDraft(page);
  await chooseSole(page, u!.code);
  // Measured once the panel has come in (its entrance moves it a few pixels).
  const box = await settledBox(panel(page));
  await expect(readRow(page, "Listing.buildingName")).toHaveText(u!.buildingName);
  await expectCatalogValue(page, "floor", u!.floor!);
  await expectCatalogValue(page, "livingArea", formatArea(Number(u!.livingArea)));
  await expectCatalogValue(page, "propertySubType", subType(u!));
  // AC-1: the draft's summary reads «dự án · loại hình» as soon as the unit is chosen.
  await expect
    .soft(
      draftPanel(page).locator('[data-slot="record-summary"] [data-slot="record-place"]'),
      "draft summary «dự án · loại hình» before saving",
    )
    .toHaveText(placeOf(u!), { timeout: 3_000 });
  await priceInput(page).fill("4,65 tỷ");
  // Nothing is written before the button: the grid and the company have what they had.
  expect(await gridCount(page), "rows before saving").toBe(rowsBefore);
  expect(await listingCount(w)).toBe(before.length);

  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const added = await newListings(w, before);
  expect(added, "one listing added").toHaveLength(1);
  const id = added[0]!;
  await expect(recordPanel(page, id)).toBeVisible();
  // The same panel, in the same place, became the record.
  const after = await settledBox(panel(page));
  expect(Math.abs(after.x - box.x), "the panel stays where it was").toBeLessThanOrEqual(1);
  expect(Math.abs(after.width - box.width), "the panel keeps its width").toBeLessThanOrEqual(1);
  await expect(panel(page).locator('[data-slot="record-place"]')).toHaveText(placeOf(u!));
  await expect(panel(page).locator('[data-slot="record-price"]')).toHaveText("4,65 tỷ");
  await expect(panel(page).locator('[data-slot="record-status"]')).toHaveText(WORDS.incomplete);
  const read = await readListing(id);
  expect(read).toMatchObject({
    standard_status: "Incomplete",
    list_price: "4650000000",
    list_agent_user_id: w.people.ListAgent!.userId,
    import_run_id: null,
    unit_upi: u!.upi,
    unit_open: true,
  });

  // The grid has exactly one row more, the new one «Chưa đủ để rao», and only through the write.
  await expect(gridTotal(page)).toHaveText(GRID_COPY.rowCount(rowsBefore + 1));
  await openInventory(page, INCOMPLETE_VIEW);
  await expect(gridRow(page, id)).toContainText(WORDS.incomplete);
  // Row BH-2: the Căn cell shows the unit's whole original code, read from the catalog by the test.
  await expect(unitCell(page, id)).toHaveText(u!.code);
  await openInventory(page);
  const created = adds.filter((r) => r.method() === "POST").length;
  expect(rowAddedProblems({ before: rowsBefore, after: rowsBefore + 1, writes: created })).toEqual(
    [],
  );
  expect(rowAddedProblems({ before: rowsBefore, after: rowsBefore + 1, writes: 0 })).toEqual([
    "row appeared without a write",
  ]);

  // Break in the test: the POST cut on its way, so no row may appear.
  await openDraft(page);
  await chooseSole(page, pendingCode, true);
  await expect(placeBadge(page)).toHaveText(label("PendingUnit"));
  await page.route("**/api/v1/listings", (route) =>
    isAdd(route.request()) ? route.abort("internetdisconnected") : route.continue(),
  );
  await saveButton(page).click();
  await expect(submitLine(page)).toContainText(DRAFT_COPY.saveFailed("offline"));
  expect(await gridCount(page), "row appeared without a write").toBe(rowsBefore + 1);
  expect(await listingCount(w)).toBe(before.length + 1);
  await page.unroute("**/api/v1/listings");
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const onPending = (await newListings(w, [...before, id]))[0]!;
  expect(await readListing(onPending)).toMatchObject({
    pending_unit_id: pendingId,
    pending_open: true,
    standard_status: "Incomplete",
  });
  await closePanel(page);
  await expect(gridTotal(page)).toHaveText(GRID_COPY.rowCount(rowsBefore + 2));

  // The new rows take row 4's price cell and row 3g's record edit like any other.
  for (const [listing, price, wanted] of [
    [id, "4,7 tỷ", "4700000000"],
    [onPending, "2,1 tỷ", "2100000000"],
  ] as const) {
    await editPriceCell(page, listing, price);
    await expect.poll(async () => (await readListing(listing)).list_price).toBe(wanted);
    await editLegal(page, listing, "Sổ hồng [MAU]");
    expect((await readListing(listing)).legal_status).toBe("Sổ hồng [MAU]");
    await closePanel(page);
  }
  await context.close();
});

// ---- E5 · da co tin tren man --------------------------------------------------------------------------------------

test("da co tin tren man", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e5", ["ListAgent"]);
  const [taken, free] = await freeUnits(w, 2);
  const listed = await openListing(w, { upi: taken!.upi }, 5_000_000_000);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const adds = watchAdds(page);
  await openInventory(page);
  await openDraft(page);

  await codeInput(page).fill(taken!.code);
  const error = fieldError(page, "Listing.unitNumber");
  await expect(error).toContainText(openListingRefusal(taken!.code));
  expect(refusalProblems(await error.textContent(), taken!.code)).toEqual([]);
  expect(refusalProblems("", taken!.code)).toEqual(["already-listed message missing"]);
  // «Mở hồ sơ» right under the sentence, on the value column.
  await expect(openRecordLink(page)).toHaveText(DRAFT_COPY.openRecord);
  const said = await error.boundingBox();
  const link = await openRecordLink(page).boundingBox();
  expect(link!.y, "«Mở hồ sơ» under the sentence").toBeGreaterThanOrEqual(
    said!.y + said!.height - 1,
  );
  expect(Math.abs(link!.x - said!.x), "on the value column").toBeLessThanOrEqual(1);
  await expectSaveRefused(page, w, adds, openListingRefusal(taken!.code), codeInput(page));

  // Control: a unit without an open listing says nothing and saves.
  await chooseSole(page, free!.code);
  await expect(error).toHaveCount(0);
  await expect(openRecordLink(page)).toHaveCount(0);
  await expect(saveButton(page)).toBeEnabled();

  // «Mở hồ sơ» opens that listing's record in the same panel.
  await codeInput(page).fill(taken!.code);
  await expect(openRecordLink(page)).toBeVisible();
  await openRecordLink(page).click();
  const ask = leaveDialog(page);
  await expect(ask.or(recordPanel(page, listed)).first()).toBeVisible();
  if (await ask.isVisible()) await pressAnswer(ask.locator('[data-slot="record-leave-drop"]'));
  await expect(recordPanel(page, listed)).toBeVisible();
  expect(adds, "no POST on the refused unit").toHaveLength(0);
  await context.close();
});

// ---- E7 · ma tran gia tri -----------------------------------------------------------------------------------------

/** The matrix written before the code: 8 values × 6 cases (tests/fixtures/them-can/ma-tran.json). */
const MATRIX_CELLS = 48;

interface Matrix {
  values: string[];
  columns: Record<string, string>;
  cases: Record<
    string,
    {
      who: "ListAgent" | "TeamLead";
      unit: "catalog" | "new" | "reuse";
      price: string;
      code?: string;
      building?: string;
      unitText?: string;
      keeper?: "ListAgent";
      reuseBuilding?: string;
      reuseUnit?: string;
    }
  >;
  cells: { case: string; value: string; writes?: string; keeps?: string; expect?: string | null }[];
}

const MATRIX = JSON.parse(
  readFileSync(join(process.cwd(), "tests/fixtures/them-can/ma-tran.json"), "utf8"),
) as Matrix;

/** One cell against the value read back: nothing, or «<column> lost: <wanted> != <read>». */
function cellProblem(column: string, wanted: string | null, read: unknown): string | null {
  const got = read === null || read === undefined ? null : String(read);
  return got === wanted ? null : `${column.split(".")[1]} lost: ${wanted} != ${got}`;
}

test("ma tran gia tri", async ({ browser }, info) => {
  only(info, ["1440"]);
  expect(MATRIX.cells, "cells of the matrix").toHaveLength(MATRIX_CELLS);
  expect(MATRIX.values.length * Object.keys(MATRIX.cases).length).toBe(MATRIX_CELLS);
  const w = await makeWorld(info, "e7", ["ListAgent", "TeamLead"]);
  const catalog = await freeUnits(w, 4);
  const fill = (text: string) => text.replaceAll("{stamp}", w.stamp);
  const reuseCase = MATRIX.cases["pending-reuse"]!;
  const reuseId = await pendingUnit(
    w,
    fill(reuseCase.code!),
    reuseCase.reuseBuilding,
    reuseCase.reuseUnit,
  );
  const pages = {
    ListAgent: await signedIn(browser, info, w, "ListAgent"),
    TeamLead: await signedIn(browser, info, w, "TeamLead"),
  };
  for (const { page } of Object.values(pages)) await openInventory(page);
  let nextUnit = 0;

  /** One case through the screen; returns the new listing's id and what its tokens stand for. */
  async function run(
    name: string,
    change?: (body: Record<string, unknown>) => Record<string, unknown>,
    other?: { code: string; unitText: string },
  ): Promise<{ id: string; tokens: Record<string, string> }> {
    const c = { ...MATRIX.cases[name]!, ...other };
    const { page } = pages[c.who];
    const before = await listingIds(w);
    const pendingBefore = await rows<{ id: string }>(
      "select id::text from company_pending_units where company_id = $1",
      [w.companyId],
    );
    const tokens: Record<string, string> = {
      $self: w.people[c.who]!.userId,
      $keeper: w.people.ListAgent!.userId,
      "$pending.reuse": reuseId,
    };
    await openDraft(page);
    if (c.unit === "catalog") {
      const u = catalog[nextUnit++]!;
      tokens["$catalog.upi"] = u.upi;
      await chooseSole(page, u.code);
    } else if (c.unit === "reuse") {
      await chooseSole(page, fill(c.code!), true);
    } else {
      await startByHand(page, fill(c.code!));
      await expect(codeInput(page)).toHaveValue(fill(c.code!).trim());
      await codeInput(page).fill(fill(c.code!));
      if (c.building) await buildingInput(page).fill(c.building);
      if (c.unitText) await unitTextInput(page).fill(c.unitText);
    }
    if (c.keeper) {
      await keeperPicker(page).click();
      await page.getByRole("option", { name: w.people[c.keeper]!.name }).click();
      await expect(keeperPicker(page)).toContainText(w.people[c.keeper]!.name);
    }
    await priceInput(page).fill(c.price);
    if (change)
      await page.route("**/api/v1/listings", (route) =>
        isAdd(route.request())
          ? route.continue({
              postData: JSON.stringify(
                change(route.request().postDataJSON() as Record<string, unknown>),
              ),
            })
          : route.continue(),
      );
    await saveButton(page).click();
    await expect(recordPanel(page)).toBeVisible();
    if (change) await page.unroute("**/api/v1/listings");
    const added = await newListings(w, before);
    expect(added, `${name}: one listing`).toHaveLength(1);
    const id = added[0]!;
    // Row DT-6: a unit pointed at by its tower and number is saved with the code of that place, «tower-number»; the
    // person's own code stays while no tower is named.
    if (c.code)
      tokens["$code.trimmed"] =
        c.unit === "new" && c.building && c.unitText
          ? `${c.building}-${c.unitText}`
          : fill(c.code).trim();
    const made = await rows<{ id: string }>(
      "select id::text from company_pending_units where company_id = $1 and id <> all($2::uuid[])",
      [w.companyId, pendingBefore.map((p) => p.id)],
    );
    if (made.length === 1) tokens["$pending.new"] = made[0]!.id;
    await panel(page).locator('[data-slot="record-panel-close"]').click();
    await expect(panel(page)).toHaveCount(0);
    return { id, tokens };
  }

  async function check(name: string, id: string, tokens: Record<string, string>) {
    const read = await readListing(id);
    const values: Record<string, unknown> = {
      unit: read.unit_upi,
      pendingUnit: read.pending_unit_id,
      code: read.raw_code,
      building: read.building_text,
      unitText: read.unit_text,
      keeper: read.list_agent_user_id,
      price: read.list_price,
      status: read.standard_status,
    };
    const problems: string[] = [];
    for (const cell of MATRIX.cells.filter((x) => x.case === name)) {
      const token = cell.writes ?? cell.expect ?? null;
      const wanted = token !== null && token.startsWith("$") ? (tokens[token] ?? token) : token;
      const p = cellProblem(MATRIX.columns[cell.value]!, wanted, values[cell.value]);
      if (p) problems.push(cell.keeps ? `${p} (giữ: ${cell.keeps})` : p);
    }
    return { problems, read };
  }

  let right = 0;
  const all: string[] = [];
  for (const name of Object.keys(MATRIX.cases)) {
    const { id, tokens } = await run(name);
    const { problems, read } = await check(name, id, tokens);
    const keeper = MATRIX.cases[name]!.keeper ?? MATRIX.cases[name]!.who;
    expect(read.list_agent_full_name, `${name}: keeper's name`).toBe(w.people[keeper]!.name);
    right += MATRIX.cells.filter((x) => x.case === name).length - problems.length;
    all.push(...problems.map((p) => `${name}: ${p}`));
  }
  // The pending unit in use was used again, never written a second time.
  const reused = await rows<{ n: string }>(
    "select count(*) as n from company_pending_units where company_id = $1 and raw_code = $2",
    [w.companyId, fill(reuseCase.code!)],
  );
  expect(reused[0]!.n).toBe("1");
  process.stdout.write(`ma tran: ${right}/${MATRIX_CELLS} o dung\n`);
  info.annotations.push({ type: "ma tran", description: `${right}/${MATRIX_CELLS} o dung` });
  expect(all).toEqual([]);

  // Break in the test: the screen leaves the tower out of the body it sends (a code and a number of its own: the case's
  // place is a unit with an open listing by now, which the draft refuses, row DT-6).
  const broken = await run(
    "pending-new-full",
    (body) => {
      const unit = { ...(body["unit"] as Record<string, unknown>) };
      delete unit["buildingText"];
      return { ...body, unit };
    },
    { code: "ZZ-{stamp}-PHA", unitText: "12.09" },
  );
  const cell = MATRIX.cells.find((x) => x.case === "pending-new-full" && x.value === "building")!;
  const read = await readListing(broken.id);
  expect(cellProblem(MATRIX.columns["building"]!, cell.writes!, read.building_text)).toBe(
    "building_text lost: Toà của sàn != null",
  );
  for (const { context } of Object.values(pages)) await context.close();
});

// ---- E9 · nut theo vai --------------------------------------------------------------------------------------------

test("nut theo vai", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e9", ["ListAgent", "TeamLead", "BuyerAgent", "CompanyAdmin"]);
  const [u] = await freeUnits(w, 1);
  const seen: Record<string, boolean> = {};
  for (const role of ["ListAgent", "TeamLead", "BuyerAgent", "CompanyAdmin"] as const) {
    const { context, page } = await signedIn(browser, info, w, role);
    await openInventory(page);
    seen[role] = (await page.locator('[data-slot="create-listing"]').count()) > 0;
    if (role === "ListAgent") {
      await openDraft(page);
      const keeper = draftPanel(page).locator('[data-field="Listing.listAgent"]');
      await expect(keeper.locator('[data-slot="keeper-why"]')).toHaveText(DRAFT_COPY.selfKeeps());
      await expect(keeper.locator('[data-slot="keeper-name"]')).toHaveText(
        w.people.ListAgent!.name,
      );
      await expect(keeperPicker(page)).toHaveCount(0);
    }
    if (role === "TeamLead") {
      await openDraft(page);
      await expect(keeperPicker(page)).toBeVisible();
      await expect(keeperPicker(page)).toContainText(DRAFT_COPY.keeperPlaceholder());
      await chooseSole(page, u!.code);
      // No list agent chosen: the save is refused under the «Đầu chủ» row (the button is never disabled).
      const adds = watchAdds(page);
      await expectSaveRefused(page, w, adds, DRAFT_COPY.keeperMissing(), keeperPicker(page));
      await expect(fieldError(page, "Listing.listAgent")).toHaveText(DRAFT_COPY.keeperMissing());
      await keeperPicker(page).click();
      await page.getByRole("option", { name: w.people.ListAgent!.name }).click();
      await expect(fieldError(page, "Listing.listAgent")).toHaveCount(0);
    }
    await context.close();
  }
  expect(addButtonProblems(seen)).toEqual([]);
  expect(addButtonProblems({ ...seen, BuyerAgent: true })).toEqual([
    "add button shown to BuyerAgent",
  ]);
});

// ---- E10 · loi va mat mang ----------------------------------------------------------------------------------------

test("loi va mat mang", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e10", ["ListAgent"]);
  const [u, v] = await freeUnits(w, 2);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const adds = watchAdds(page);
  await openInventory(page);
  const before = await listingIds(w);
  await openDraft(page);
  await chooseSole(page, u!.code);

  // A price in words row 4 cannot read: row 4's sentence right under the price, nothing sent.
  await priceInput(page).fill("abc");
  await expectSaveRefused(page, w, adds, CELL_EDIT_COPY.notUnderstood("abc"));
  await expect(fieldError(page, "Listing.listPrice")).toHaveText(
    CELL_EDIT_COPY.notUnderstood("abc"),
  );

  // The server fails: one line above the foot button with «Thử lại», every input as typed.
  await priceInput(page).fill("4,65 tỷ");
  const typed = { code: u!.code, price: "4,65 tỷ" };
  await page.route("**/api/v1/listings", (route) =>
    isAdd(route.request())
      ? route.fulfill({ status: 500, json: { error: "server-error" } })
      : route.continue(),
  );
  await saveButton(page).click();
  await expect(submitLine(page)).toContainText(DRAFT_COPY.saveFailed("fault"));
  const retry = submitLine(page).getByRole("button", { name: DRAFT_COPY.retry });
  await expect(retry).toBeVisible();
  const kept = {
    code: await codeInput(page).inputValue(),
    price: await priceInput(page).inputValue(),
  };
  expect(keptProblems(typed, kept)).toEqual([]);
  expect(keptProblems(typed, { code: "", price: "" })).toEqual(["typed values lost after error"]);
  const line = await submitLine(page).boundingBox();
  const button = await saveButton(page).boundingBox();
  expect(line!.y + line!.height, "the line stands above the foot button").toBeLessThanOrEqual(
    button!.y,
  );
  expect(await listingCount(w)).toBe(before.length);
  await page.unroute("**/api/v1/listings");
  await retry.click();
  await expect(recordPanel(page)).toBeVisible();
  expect(await newListings(w, before), "«Thử lại» adds exactly one").toHaveLength(1);

  // Offline: «Cần mạng để thêm căn», and no POST leaves.
  await closePanel(page);
  await openDraft(page);
  await chooseSole(page, v!.code);
  await priceInput(page).fill("3 tỷ");
  const sent = adds.length;
  await context.setOffline(true);
  await expect(submitLine(page)).toHaveText(DRAFT_COPY.needsNetwork());
  await expectSaveRefused(page, w, adds, DRAFT_COPY.needsNetwork());
  expect(adds.length, "no POST while offline").toBe(sent);
  await context.setOffline(false);
  await expect(submitLine(page)).toHaveText("");
  await context.close();
});

// ---- E11 · gan-sang-can-khac-tren-man ----------------------------------------------------------------------------

/** Sample listing of the inventory: open, own area 78,5 typed over the catalog's 75 (row 3h). */
const AREA_TYPED = sampleId(1, 4);

async function openMore(page: Page): Promise<void> {
  const more = panel(page).locator('[data-slot="record-more"] [data-slot="row-actions"]');
  await expect(more).toBeVisible();
  await more.click();
  await page.getByRole("menuitem", { name: moveWords }).click();
  await expect(page.locator('[data-slot="move-to-other-unit"]')).toBeVisible();
}

const moveDialog = (page: Page) => page.locator('[data-slot="move-to-other-unit"]');
const moveInput = (page: Page) => page.locator("#move-unit-code");

/**
 * Types a code in «Gắn sang căn khác» and waits until the dialog has its answer: the search came back and the sole unit
 * of the code was taken (the list closes by itself then). The dialog shows no other sign that a unit is chosen.
 */
async function typeMoveCode(page: Page, code: string): Promise<void> {
  const answered = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname === "/api/v1/catalog/units" &&
      new URL(r.url()).searchParams.get("code") === code,
  );
  await moveInput(page).fill(code);
  await answered;
  await expect(page.getByRole("listbox")).toHaveCount(0);
}

async function unitLinks(listing: string) {
  return {
    pendingOpen: (
      await rows<{ open: boolean }>(
        "select open from listing_pending_units where listing_id = $1",
        [listing],
      )
    ).map((r) => r.open),
    unit: await rows<{ upi: string; open: boolean }>(
      "select upi, open from listing_units where listing_id = $1 order by open desc",
      [listing],
    ),
  };
}

test("gan-sang-can-khac-tren-man", async ({ browser }, info) => {
  only(info, ["1440", "360"]);
  const w = await makeWorld(info, "e11", ["ListAgent"]);
  const units = await freeUnits(w, 4);
  const y = units.find((u) => Number(u.livingArea) !== 78.5)!;
  const taken = units.find((u) => u !== y)!;
  await openListing(w, { upi: taken.upi });
  const id = w.idOf(AREA_TYPED);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const patches: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && r.url().includes(`/api/v1/listings/${id}`)) patches.push(r.url());
  });
  await openInventory(page, `?record=${id}`);
  await expect(recordPanel(page, id)).toBeVisible();
  const titleBefore = (await panelTitle(page).textContent())!.trim();
  await openMore(page);
  await expect(moveDialog(page)).toContainText(DRAFT_COPY.moveHow());
  // Pressed before a unit is chosen: the sentence stands under the input and nothing is sent.
  await moveDialog(page).locator('button[type="submit"]').click();
  await expect(moveDialog(page).locator('[data-slot="record-field-error"]')).toHaveText(
    DRAFT_COPY.moveMissing(),
  );

  // A unit that already has an open listing: its code is named, nothing is sent, the record does not change.
  await typeMoveCode(page, taken.code);
  const refusal = moveDialog(page).locator('[data-slot="record-field-error"]');
  await expect(refusal).toContainText(openListingRefusal(taken.unitNumber));
  await moveDialog(page).locator('button[type="submit"]').click();
  await page.waitForLoadState("networkidle");
  expect(patches, "no PATCH for a taken unit").toHaveLength(0);
  expect((await unitLinks(id)).unit.filter((l) => l.open).map((l) => l.upi)).not.toContain(
    taken.upi,
  );

  // Unit Y: the record names Y, keeps its own area, and the mark reads against Y's catalog area.
  await typeMoveCode(page, y.code);
  await expect(refusal).toHaveCount(0);
  await moveDialog(page).locator('button[type="submit"]').click();
  await expect(moveDialog(page)).toHaveCount(0);
  expect(patches).toHaveLength(1);
  await expect(panelTitle(page)).toHaveText(titledBy(y.code));
  expect(titleBefore).toMatch(titledBy(sampleCodeOf(AREA_TYPED)));
  expect(titleBefore).not.toContain(y.code);
  const area = panel(page).locator('[data-slot="listing-unit"] [data-field="Unit.livingArea"] dd');
  await expect(area.first()).toContainText("78,5 m²");
  await expect(area.locator('[data-slot="attribute-differs"]').first()).toHaveAttribute(
    "aria-label",
    `${label("DiffersFromCatalog")}: ${formatArea(Number(y.livingArea))}`,
  );
  expect((await unitLinks(id)).unit.find((l) => l.open)?.upi).toBe(y.upi);
  const dir = process.env["THEM_CAN_ANH"];
  if (dir) {
    mkdirSync(dir, { recursive: true });
    await chupAnh(page, { path: join(dir, `E10b-${info.project.name}.png`) });
  }

  if (info.project.name === "1440") {
    // The grid offers no such command. The grid draws only the rows in view, so it is narrowed to the listing's
    // new unit first, and the row must be on screen before its absence of the command counts.
    await closePanel(page);
    await openInventory(page, `?unit=${encodeURIComponent(y.unitNumber)}`);
    const opened = page.locator('[data-slot="record-panel"]');
    if (
      await opened.waitFor({ timeout: 3_000 }).then(
        () => true,
        () => false,
      )
    ) {
      await closePanel(page);
    }
    await regionReady(page);
    const row = gridRow(page, id);
    await expect(row, "the moved listing's row on the grid").toBeVisible();
    await expect(row.getByText(moveWords)).toHaveCount(0);
    // A grid row carries no menu of its own: the commands of a listing live in its record.
    await expect(row.locator('[data-slot="row-actions"]')).toHaveCount(0);
    await expect(page.locator('[data-slot="data-region-body"]').getByText(moveWords)).toHaveCount(
      0,
    );

    // A listing on a pending unit moves to a catalog unit: the pending link closes, the pending unit stays.
    const pendingId = await pendingUnit(w, `ZZ-${w.stamp}-GAN`, "[Toà] ZZ", "12.08");
    const onPending = await openListing(w, { pendingUnitId: pendingId });
    const kept = await rows("select * from company_pending_units where id = $1", [pendingId]);
    const target = units.find((u) => u !== y && u !== taken)!;
    await openInventory(page, `?record=${onPending}`);
    await expect(recordPanel(page, onPending)).toBeVisible();
    await openMore(page);
    await typeMoveCode(page, target.code);
    await expect(moveDialog(page).locator('[data-slot="record-field-error"]')).toHaveCount(0);
    await moveDialog(page).locator('button[type="submit"]').click();
    await expect(moveDialog(page)).toHaveCount(0);
    await expect(panelTitle(page)).toHaveText(titledBy(target.code));
    expect(movedProblems(await unitLinks(onPending), target.upi)).toEqual([]);
    expect(
      movedProblems({ pendingOpen: [true], unit: [{ upi: target.upi, open: true }] }, target.upi),
    ).toEqual(["listing still open on pending unit after move"]);
    expect(await rows("select * from company_pending_units where id = $1", [pendingId])).toEqual(
      kept,
    );
  }
  await context.close();
});

// ---- E13 · ban phim -----------------------------------------------------------------------------------------------

/** Where the soft keyboard leaves room on a 360 phone (E13). */
const PHONE_WITH_KEYBOARD = { width: 360, height: 420 };

test("ban phim", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e13", ["ListAgent"]);
  const code = `T3-${w.stamp}`;
  const towers = await threeTowers(w, code);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);

  // Tab to «Thêm căn», Enter opens the draft with the cursor in the code input.
  await page.locator("body").focus();
  const active = () =>
    page.evaluate(() => document.activeElement?.getAttribute("data-slot") ?? null);
  for (let i = 0; i < 80 && (await active()) !== "create-listing"; i++)
    await page.keyboard.press("Tab");
  expect(await active(), "Tab reaches «Thêm căn»").toBe("create-listing");
  await page.keyboard.press("Enter");
  await expect(draftPanel(page)).toBeVisible();
  await expect(codeInput(page)).toBeFocused();

  // The code of three towers: three rows, none chosen; ↓↓ Enter takes the second.
  await page.keyboard.type(code);
  await expect(suggestions(page)).toHaveCount(3);
  await expect(unitInput(page, "floor")).toHaveCount(0);
  const second = (await suggestions(page).nth(1).textContent())!;
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  const chosen = towers.find((t) => second.includes(t.buildingName))!;
  await expect(readRow(page, "Listing.buildingName")).toHaveText(chosen.buildingName);

  // No serious accessibility violation on the open draft.
  const axe = await new AxeBuilder({ page }).include('[data-slot="record-panel"]').analyze();
  const serious = axe.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);

  // Esc with something typed asks X1; «Bỏ bản nháp» closes and gives the cursor back to «Thêm căn».
  await page.keyboard.press("Escape");
  await expect(leaveDialog(page)).toBeVisible();
  await expect(leaveDialog(page)).toContainText(WORDS.discardQuestion);
  await pressAnswer(leaveDialog(page).getByRole("button", { name: WORDS.discard }));
  await expect(panel(page)).toHaveCount(0);
  await expect(createButton(page)).toBeFocused();
  expect(focusProblems(await active())).toEqual([]);
  expect(focusProblems(null)).toEqual(["focus not returned to add button"]);
  await context.close();

  // A 360 phone with touch: tap to open, tap a unit, tap the save button; it stays whole above the soft keyboard.
  const phone = await signedIn(browser, info, w, "ListAgent", {
    size: { width: 360, height: 800 },
    hasTouch: true,
  });
  const p = phone.page;
  await openInventory(p);
  const before = await listingIds(w);
  await createButton(p).tap();
  await expect(draftPanel(p)).toBeVisible();
  await expect(draftPanel(p)).toHaveAttribute("data-record-layout", "screen");
  await codeInput(p).fill(code);
  await expect(suggestions(p)).toHaveCount(3);
  await suggestions(p).first().tap();
  await expect(unitInput(p, "floor")).toBeVisible();
  await p.setViewportSize(PHONE_WITH_KEYBOARD);
  await codeInput(p).focus();
  const box = await saveButton(p).boundingBox();
  expect(box!.y, "save button top on screen").toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height, "save button whole above the keyboard").toBeLessThanOrEqual(
    PHONE_WITH_KEYBOARD.height,
  );
  await saveButton(p).tap();
  await expect(recordPanel(p)).toBeVisible();
  expect(await newListings(w, before)).toHaveLength(1);
  await phone.context.close();
});

// ---- E18 · lan truoc ----------------------------------------------------------------------------------------------

const SOLD: ClosedValues = {
  status: "Closed",
  at: "2026-11-01T09:00:00Z",
  price: 3_900_000_000,
  legal: "Sổ hồng",
  furnished: "Furnished",
  financing: "Vay 70%",
  occupant: "Vacant",
  custom: { ghi_chu_rieng: "[giá trị riêng A]" },
  area: 110.4,
};
const WITHDRAWN: ClosedValues = {
  status: "Withdrawn",
  at: "2026-11-15T09:00:00Z",
  price: 3_500_000_000,
  legal: "HĐMB",
  furnished: "Unfurnished",
  financing: "Không vay",
  occupant: "Owner",
  custom: { ghi_chu_rieng: "[giá trị cũ A]" },
  area: 99.5,
};
const OLDER_SOLD: ClosedValues = { ...SOLD, at: "2026-09-01T09:00:00Z", legal: "[pháp lý cũ]" };

const carried = (v: ClosedValues) => ({
  legal_status: v.legal,
  furnished: v.furnished,
  financing: v.financing,
  occupant_type: v.occupant,
  custom_fields: v.custom,
  living_area: String(v.area),
});

test("lan truoc", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "e18", ["ListAgent"]);
  const [sold, withdrawn] = await freeUnits(w, 2);
  await closedListing(w, { upi: sold!.upi }, WITHDRAWN);
  await closedListing(w, { upi: sold!.upi }, { ...SOLD, at: "2026-11-20T09:00:00Z" });
  await closedListing(w, { upi: withdrawn!.upi }, OLDER_SOLD);
  await closedListing(w, { upi: withdrawn!.upi }, WITHDRAWN);
  const closedHash = async () =>
    (
      await rows<{ h: string }>(
        `select md5(string_agg(l::text, '|' order by l.id)) as h from listings l
          where company_id = $1 and standard_status in ('Closed', 'Withdrawn')`,
        [w.companyId],
      )
    )[0]!.h;
  const hash = await closedHash();
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  const before = await listingIds(w);

  // Sold last: «Đã bán · <ngày> · <giá>», the box off, the price empty.
  await openDraft(page);
  await chooseSole(page, sold!.code);
  const part = draftPanel(page).locator('[data-slot="listings-of-unit"]');
  await expect(part.locator("h3")).toHaveText(WORDS.listingsOfUnit);
  await expect(previousPart(page)).toContainText(
    `${statusLabel("Closed")} · ${formatDate("2026-11-20")} · ${formatMoney(SOLD.price)}`,
  );
  const box = previousPart(page).getByRole("checkbox", { name: DRAFT_COPY.reuse });
  await expect(box).not.toBeChecked();
  await expect(priceInput(page)).toHaveValue("");
  await priceInput(page).fill("4 tỷ");
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const plain = (await newListings(w, before))[0]!;
  expect(await readListing(plain)).toMatchObject({
    list_price: "4000000000",
    legal_status: null,
    furnished: null,
    financing: null,
    occupant_type: null,
    custom_fields: {},
  });
  await closePanel(page);

  // Withdrawn last: the box on, the price filled with the previous one, the latest one's values carried.
  await openDraft(page);
  await chooseSole(page, withdrawn!.code);
  await expect(previousPart(page)).toContainText(
    `${statusLabel("Withdrawn")} · ${formatDate("2026-11-15")} · ${formatMoney(WITHDRAWN.price)}`,
  );
  await expect(box).toBeChecked();
  const filled = await priceInput(page).inputValue();
  const read = readPrice(filled);
  expect(read.ok && read.value, `price filled from the previous listing: ${filled}`).toBe(
    WITHDRAWN.price,
  );
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const again = (await newListings(w, [...before, plain]))[0]!;
  const got = await readListing(again);
  expect(got.list_price).toBe(String(WITHDRAWN.price));
  const gotValues = { ...got } as unknown as Record<string, unknown>;
  expect(copiedProblems(gotValues, carried(WITHDRAWN), carried(OLDER_SOLD))).toEqual([]);
  expect(
    copiedProblems(
      { ...gotValues, ...carried(OLDER_SOLD) },
      carried(WITHDRAWN),
      carried(OLDER_SOLD),
    ),
  ).toEqual(["copied from an older closed listing"]);
  expect(await closedHash(), "closed listings unchanged").toBe(hash);
  await context.close();
});

// ---- E19 · con thieu sau khi luu ----------------------------------------------------------------------------------

// AC-13 joins row 15 («whichever row comes later joins»): after «Lưu căn» the record's ready-to-list label says what row
// 15's rule (readyToList) says of the listing as the database keeps it, read back as the owner, item by item.

type Readiness = ReturnType<typeof readyToList>;

/** The record's parts, top to bottom, as record-parts/order.ts lists them (read as text: it imports client parts). */
const RECORD_PARTS: { slot: string; row: string | null }[] = (() => {
  const text = readFileSync(
    join(process.cwd(), "src/modules/listings/ui/record-parts/order.ts"),
    "utf8",
  );
  const block = text.slice(
    text.indexOf("export const RECORD_PARTS"),
    text.indexOf("];", text.indexOf("export const RECORD_PARTS")),
  );
  return [
    ...block.matchAll(/\{ slot: "([^"]+)", owner: "(?:frame|slot)"(?:, row: "([^"]+)")?/g),
  ].map((m) => ({
    slot: m[1]!,
    row: m[2] ?? null,
  }));
})();

/**
 * The part an element of the record's body belongs to. A frame part is a fragment with no wrapper of its own
 * (listing-record-full.tsx), so a child of the body belongs to the nearest part slot at or above it, read the way
 * tests/e2e/ho-so-can-khuon.spec.ts reads parts: a child's own data-slot, or the first data-slot inside it.
 */
function partOf(child: Locator): Promise<string> {
  return child.evaluate(
    (el, slots) => {
      const body = el.parentElement;
      if (body?.getAttribute("data-slot") !== "listing-record")
        return `not a child of the record body: ${body?.getAttribute("data-slot") ?? "none"}`;
      for (let at: Element | null = el.previousElementSibling; at; at = at.previousElementSibling) {
        const slot =
          at.getAttribute("data-slot") ??
          at.querySelector("[data-slot]")?.getAttribute("data-slot");
        if (slot && slots.includes(slot)) return slot;
      }
      return "no part above it";
    },
    RECORD_PARTS.map((p) => p.slot),
  );
}

/** Row 15's rule on the saved listing, read from the database: its open unit's number, price, legal status, occupant. */
async function savedReadiness(id: string): Promise<Readiness> {
  const r = (
    await rows<{
      unit_number: string | null;
      list_price: string | null;
      legal_status: string | null;
      occupant_type: string | null;
    }>(
      `select u.unit_number, l.list_price::text, l.legal_status, l.occupant_type
         from listings l
         left join listing_units lu on lu.listing_id = l.id and lu.open
         left join catalog_units u on u.upi = lu.upi
        where l.id = $1`,
      [id],
    )
  )[0]!;
  return readyToList({
    unitNumber: r.unit_number ?? undefined,
    listPrice: r.list_price === null ? undefined : Number(r.list_price),
    legalStatus: r.legal_status ?? undefined,
    occupantType: (r.occupant_type ?? undefined) as Parameters<
      typeof readyToList
    >[0]["occupantType"],
  });
}

/** What the record shows: ready, or the «thiếu …» line it names; null when it shows no label at all. */
async function shownReadiness(page: Page): Promise<{ ready: boolean; missing: string } | null> {
  const label = panel(page).locator('[data-slot="record-ready-label"]');
  if ((await label.count()) === 0) return null;
  const ready = (await label.getAttribute("data-ready")) !== null;
  const missing = ready
    ? ""
    : ((await label.locator('[data-slot="record-ready-missing"]').textContent()) ?? "").trim();
  return { ready, missing };
}

/** Says how the record's label differs from the rule, or nothing when they agree item by item. */
function readinessProblem(
  shown: { ready: boolean; missing: string } | null,
  rule: Readiness,
): string | null {
  if (!shown) return "no ready-to-list label after saving";
  if (shown.ready !== rule.ready) return "missing list differs from readiness rule";
  if (!rule.ready && shown.missing !== READY_COPY.lacking(rule.missing))
    return "missing list differs from readiness rule";
  return null;
}

/** The files of row 12 (its zone in the dispatch table), read for a copy of the rule. */
function rowTwelveFiles(): string[] {
  const at = (dir: string, starts: readonly string[]) =>
    readdirSync(join(process.cwd(), dir), { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx?$/.test(f) && starts.some((s) => f.split("/").pop()!.startsWith(s)))
      .map((f) => join(dir, f));
  return [
    ...at("src/modules/listings", ["add-listing", "reuse", "unit-search"]),
    ...at("src/modules/listings/ui/record-parts", ["more", "draft-", "reuse"]),
    ...at("src/modules/catalog", [""]),
  ];
}

/** Says where row 12 copies the ready-to-list rule or adds a part to the record, or nothing. */
function ruleCopyProblems(files: readonly string[]): string[] {
  const found = files.flatMap((f) => {
    const text = readFileSync(join(process.cwd(), f), "utf8");
    const listsAll = READY_CONDITIONS.every((c) => text.includes(`"${c}"`));
    const defines =
      /\bfunction\s+\w*[Rr]eady\w*\s*[(<]|\bconst\s+\w*[Rr]eady\w*\s*=\s*(\([^)]*\)|\w+)\s*=>/.test(
        text,
      );
    return listsAll || defines ? [`${f}: copy of the ready-to-list rule`] : [];
  });
  const added = RECORD_PARTS.filter((p) => p.row === "12");
  return [...found, ...added.map((p) => `record part added by row 12: ${p.slot}`)];
}

test("con thieu sau khi luu", async ({ browser }, info) => {
  only(info, ["1440"]);
  // Row 12 holds no copy of the rule and adds no part: the label is row 15's, in part 4 of the template.
  const files = rowTwelveFiles();
  expect(files.length, "row 12 files found").toBeGreaterThan(5);
  expect(RECORD_PARTS, "the template's ten parts").toHaveLength(10);
  expect(ruleCopyProblems(files)).toEqual([]);
  expect(
    ruleCopyProblems(["src/modules/listings/ready.ts"]),
    "the grep finds the rule",
  ).not.toEqual([]);

  const w = await makeWorld(info, "e19", ["ListAgent"]);
  const [reused, plain] = await freeUnits(w, 2);
  await closedListing(w, { upi: reused!.upi }, WITHDRAWN);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  const before = await listingIds(w);
  const fourth = RECORD_PARTS[3]!.slot;

  // With «Lấy lại thông tin»: price, legal status and occupant come from the withdrawn listing.
  await openDraft(page);
  await chooseSole(page, reused!.code);
  await expect(previousPart(page).getByRole("checkbox", { name: DRAFT_COPY.reuse })).toBeChecked();
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const first = (await newListings(w, before))[0]!;
  const line = panel(page).locator('[data-slot="record-ready-line"]');
  await expect(line.locator('[data-slot="record-ready-label"]')).toBeVisible();
  expect(await partOf(line), "the label sits in part 4 of the record").toBe(fourth);
  const firstRule = await savedReadiness(first);
  const firstShown = await shownReadiness(page);
  info.annotations.push({
    type: "E19 lay lai",
    description: JSON.stringify({ firstRule, firstShown }),
  });
  expect(readinessProblem(firstShown, firstRule)).toBeNull();
  await closePanel(page);

  // Without a previous listing: only the price typed, so the rule names legal status and occupant.
  await openDraft(page);
  await chooseSole(page, plain!.code);
  await priceInput(page).fill("4 tỷ");
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const second = (await newListings(w, [...before, first]))[0]!;
  await expect(panel(page).locator('[data-slot="record-ready-missing"]')).toBeVisible();
  const secondRule = await savedReadiness(second);
  const secondShown = await shownReadiness(page);
  info.annotations.push({
    type: "E19 moi",
    description: JSON.stringify({ secondRule, secondShown }),
  });
  expect(secondRule.ready, "a new listing with only a price is not ready").toBe(false);
  expect(readinessProblem(secondShown, secondRule)).toBeNull();
  // Break case: one item dropped from the rule's list must be caught.
  if (!secondRule.ready)
    expect(
      readinessProblem(secondShown, { ready: false, missing: secondRule.missing.slice(1) }),
    ).toBe("missing list differs from readiness rule");
  await context.close();
});

// ---- B3 · ten can 360, lan chao dang xem, chua co lan chao ---------------------------------------------------------

/** The sample listing of unit 1202 · S1.01 (src/modules/listings/sample.ts), the one ledger -53 measured. */
const UNIT_1202 = sampleId(1, 3);

/** Says how the record head's name is cut, or nothing when every word of it is on screen (as them-can-ho-so.spec). */
async function nameCut(page: Page): Promise<string | null> {
  return panelTitle(page).evaluate((el) => {
    const text = (el.textContent ?? "").trim();
    if (!text) return "unit name empty";
    if (el.scrollWidth > el.clientWidth + 1)
      return `unit name cut: «${text}» needs ${el.scrollWidth}px, shows ${el.clientWidth}px`;
    return null;
  });
}

test("ten can 360", async ({ browser }, info) => {
  only(info, ["1440", "360"]);
  const w = await makeWorld(info, "b3t", ["TeamLead"]);
  const { context, page } = await signedIn(browser, info, w, "TeamLead");
  const id = w.idOf(UNIT_1202);
  await openInventory(page, `?record=${id}`);
  await expect(recordPanel(page, id)).toBeVisible();
  await expect(
    panel(page).locator('[data-slot="record-more"] [data-slot="row-actions"]'),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const cut = await nameCut(page);
  info.annotations.push({ type: "ten can", description: cut ?? "whole" });
  // Ledger -53: on a 360 phone the head cuts the name beside «…» today (the frame's fix is with slice «Tạo mới»); the
  // measure holds that cut, so the day the name fits this turns red and the entry is removed. Elsewhere it is whole.
  if (info.project.name === "360")
    expect(cut).toMatch(
      new RegExp(
        `^unit name cut: «${escapeRe(sampleCodeOf(UNIT_1202))}(?: · .+)?» needs \\d+px, shows \\d+px$`,
      ),
    );
  else expect(cut).toBeNull();
  await context.close();
});

test("lan chao dang xem", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "b3l", ["TeamLead"]);
  const [u, y] = await freeUnits(w, 2);
  const older = await openListing(w, { upi: u!.upi }, 2_000_000_000);
  await rows("update listings set created_at = '2026-01-05T09:00:00Z' where id = $1", [older]);
  const newest = await closedListing(
    w,
    { upi: u!.upi },
    { ...WITHDRAWN, at: "2026-11-30T09:00:00Z" },
  );
  const { context, page } = await signedIn(browser, info, w, "TeamLead");
  // The unit's row in Bảng hàng is its open listing; its record lists both listings.
  await openInventory(page, `?record=${older}`);
  await expect(recordPanel(page)).toBeVisible();
  const record = panel(page).locator('[data-slot="listing-record"]');
  await expect(record.locator(`li[data-listing-id="${newest}"]`)).toBeVisible();
  // The newest listing is closed: in view, «…» offers no move.
  if ((await record.getAttribute("data-listing-in-view")) !== newest)
    await record.locator(`li[data-listing-id="${newest}"] [data-slot="listing-other"]`).click();
  await expect(record).toHaveAttribute("data-listing-in-view", newest);
  const more = panel(page).locator('[data-slot="record-more"] [data-slot="row-actions"]');
  if ((await more.count()) > 0) {
    await more.click();
    // The menu is open (it always offers adding another unit) before the absence is read and Escape closes it: an
    // Escape with no menu open would close the record itself.
    await expect(page.getByRole("menuitem", { name: DRAFT_COPY.addAnotherUnit() })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: moveWords })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
  // The older listing, open, is the one in view once picked; «…» acts on it (decision d-…-54), not on the newest.
  await record.locator(`li[data-listing-id="${older}"] [data-slot="listing-other"]`).click();
  await expect(record).toHaveAttribute("data-listing-in-view", older);
  await expect(more, "«…» offers the move for the open listing in view").toBeVisible();
  await openMore(page);
  // Row BH-2: the dialog names the listing's unit by its whole code.
  await expect(moveDialog(page)).toContainText(DRAFT_COPY.moveNow(u!.code));
  await typeMoveCode(page, y!.code);
  await expect(moveDialog(page).locator('[data-slot="record-field-error"]')).toHaveCount(0);
  await moveDialog(page).locator('button[type="submit"]').click();
  await expect(moveDialog(page)).toHaveCount(0);
  await expect
    .poll(async () => (await unitLinks(older)).unit.find((l) => l.open)?.upi)
    .toBe(y!.upi);
  // The newest listing stays on its unit.
  expect((await unitLinks(newest)).unit.map((l) => l.upi)).toEqual([u!.upi]);
  await context.close();
});

test("chua co lan chao", async ({ browser }, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "b3c", ["TeamLead"]);
  const [u] = await freeUnits(w, 1);
  const sold = await closedListing(w, { upi: u!.upi }, SOLD);
  const { context, page } = await signedIn(browser, info, w, "TeamLead");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await openInventory(page, `?record=${sold}`);
  await expect(recordPanel(page, sold)).toBeVisible();
  // No open listing: «…» offers no move (and with nothing to offer there is no «…» at all).
  const more = panel(page).locator('[data-slot="record-more"] [data-slot="row-actions"]');
  if ((await more.count()) > 0) {
    await more.click();
    // The menu is open (it always offers adding another unit) before the absence is read and Escape closes it: an
    // Escape with no menu open would close the record itself.
    await expect(page.getByRole("menuitem", { name: DRAFT_COPY.addAnotherUnit() })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: moveWords })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
  await expect(panel(page).getByText(moveWords)).toHaveCount(0);
  await pageReady(page);
  expect(errors, "no error on a record without an open listing").toEqual([]);
  await context.close();
});

// ---- E12 · chup them can ------------------------------------------------------------------------------------------

/** Saves the state's picture when the grading round asks for them (THEM_CAN_CHUP=<dir>); the words are checked always. */
async function picture(page: Page, state: string, info: TestInfo): Promise<void> {
  const dir = process.env["THEM_CAN_CHUP"];
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  // A dialog that has just opened is still fading in: the picture waits for every finite animation to end.
  await dungYen(page);
  await chupAnh(page, { path: join(dir, `them-can-${state}-${info.project.name}.png`) });
}

/** The fifteen states of the design doc's state table (evals.yaml E12), in the order the walk meets them. */
const STATES = [
  "trong",
  "dang-tim",
  "mot-can",
  "nhieu-can",
  "da-co-tin",
  "khong-thay",
  "gan-dung",
  "lan-truoc",
  "can-tay",
  "dang-luu",
  "loi",
  "can-mang",
  "bo-nhap",
  "gan-can-chon",
  "gan-can-tu-choi",
] as const;

test("chup them can", async ({ browser }, info) => {
  only(info, ["1440", "360"]);
  test.setTimeout(240_000);
  const w = await makeWorld(info, "e12", ["ListAgent"]);
  const [one, taken, near, previous, move] = await freeUnits(w, 5);
  const towers = `T3-${w.stamp}`;
  await threeTowers(w, towers);
  await openListing(w, { upi: taken!.upi });
  await closedListing(w, { upi: previous!.upi }, WITHDRAWN);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  const walked: string[] = [];
  const at = async (state: (typeof STATES)[number]) => {
    walked.push(state);
    await picture(page, state, info);
  };

  await openDraft(page);
  if (info.project.name === "360")
    await expect(draftPanel(page)).toHaveAttribute("data-record-layout", "screen");
  await expect(panelTitle(page)).toContainText(WORDS.newListing);
  await expect(panelTitle(page)).toContainText(WORDS.draftBadge);
  await expect(codeInput(page)).toHaveValue("");
  await expect(codeInput(page)).toHaveAttribute("placeholder", /\S/);
  await expect(draftPanel(page).locator('[data-slot="record-status"]')).toHaveText(
    WORDS.incomplete,
  );
  await at("trong");

  // A search held on its way: «Đang tìm…» once a second has gone by, the typed text kept.
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/v1/catalog/units?**", async (route) => {
    await held;
    // The draft drops a search it no longer needs (its AbortController): that request is gone, nothing to let through.
    await route.continue().catch((e: unknown) => {
      if (!String(e).includes("already handled")) throw e;
    });
  });
  await codeInput(page).fill(one!.code);
  await expect(suggestionStatus(page)).toHaveText(DRAFT_COPY.searching);
  await expect(codeInput(page)).toHaveValue(one!.code);
  await at("dang-tim");
  release();
  await page.unroute("**/api/v1/catalog/units?**");
  await expect(unitInput(page, "floor")).toBeVisible();
  await expect(readRow(page, "Listing.buildingName")).toHaveText(one!.buildingName);
  await at("mot-can");

  await codeInput(page).fill(towers);
  await expect(suggestions(page)).toHaveCount(3);
  await expect(unitInput(page, "floor")).toHaveCount(0);
  await at("nhieu-can");
  await page.keyboard.press("Escape");

  await codeInput(page).fill(taken!.code);
  await expect(fieldError(page, "Listing.unitNumber")).toContainText(
    openListingRefusal(taken!.code),
  );
  await expect(openRecordLink(page)).toBeVisible();
  await at("da-co-tin");

  const missing = `KHONG-CO-${w.stamp}`;
  await codeInput(page).fill(missing);
  await expect(suggestionStatus(page)).toHaveText(DRAFT_COPY.notInCatalog(missing));
  await expect(suggestions(page)).toHaveText([PLACE_COPY.pointAt()]);
  await at("khong-thay");

  await codeInput(page).fill(`${near!.code}X`);
  await expect(nearGroupLabel(page)).toHaveText(WORDS.near);
  await expect(suggestions(page).last()).toHaveText(PLACE_COPY.pointAt());
  await at("gan-dung");
  await page.keyboard.press("Escape");

  await chooseSole(page, previous!.code);
  await expect(previousPart(page)).toContainText(statusLabel("Withdrawn"));
  await expect(previousPart(page).getByRole("checkbox", { name: DRAFT_COPY.reuse })).toBeChecked();
  await previousPart(page).scrollIntoViewIfNeeded();
  await at("lan-truoc");

  const byHand = `ZZ-${w.stamp}-TAY`;
  await startByHand(page, byHand);
  await expect(codeInput(page)).toHaveValue(byHand);
  await expect(unitTextInput(page)).toBeVisible();
  await buildingInput(page).fill("Toà của sàn");
  await priceInput(page).fill("abc");
  await saveButton(page).click();
  await expect(fieldError(page, "Listing.listPrice")).toHaveText(
    CELL_EDIT_COPY.notUnderstood("abc"),
  );
  await priceInput(page).fill("950tr");
  await at("can-tay");

  // The save held on its way: «Đang lưu…», the inputs locked.
  let letGo: () => void = () => undefined;
  const saving = new Promise<void>((resolve) => (letGo = resolve));
  await page.route("**/api/v1/listings", async (route) => {
    if (!isAdd(route.request())) return route.continue();
    await saving;
    return route.fulfill({ status: 500, json: { error: "server-error" } });
  });
  await saveButton(page).click();
  await expect(saveButton(page)).toHaveText(RECORD_COPY.saving);
  await expect(saveButton(page)).toBeDisabled();
  await expect(priceInput(page)).toBeDisabled();
  await at("dang-luu");
  letGo();
  await expect(submitLine(page)).toContainText(DRAFT_COPY.saveFailed("fault"));
  await expect(submitLine(page).getByRole("button", { name: DRAFT_COPY.retry })).toBeVisible();
  await expect(priceInput(page)).toHaveValue("950tr");
  await at("loi");
  await page.unroute("**/api/v1/listings");

  await context.setOffline(true);
  await expect(submitLine(page)).toHaveText(DRAFT_COPY.needsNetwork());
  await at("can-mang");
  await context.setOffline(false);
  await expect(submitLine(page)).not.toHaveText(DRAFT_COPY.needsNetwork());

  await panel(page).locator('[data-slot="record-panel-close"]').click();
  await expect(leaveDialog(page)).toContainText(WORDS.discardQuestion);
  await expect(leaveDialog(page).getByRole("button", { name: WORDS.discard })).toBeVisible();
  await at("bo-nhap");
  await pressAnswer(leaveDialog(page).getByRole("button", { name: WORDS.discard }));
  await expect(panel(page)).toHaveCount(0);
  await dropDraft(page);

  // «Gắn sang căn khác» on a listing of the company.
  const id = w.idOf(AREA_TYPED);
  await openInventory(page, `?record=${id}`);
  await expect(recordPanel(page, id)).toBeVisible();
  // Row BH-2: the dialog names the open unit by its whole original code, read from the catalog's aliases.
  const current = (
    await catalogUnit(
      (
        await rows<{ upi: string }>(
          "select lu.upi from listing_units lu where lu.listing_id = $1 and lu.open",
          [id],
        )
      )[0]!.upi,
    )
  ).code;
  await openMore(page);
  await expect(moveDialog(page)).toContainText(DRAFT_COPY.moveNow(current));
  await typeMoveCode(page, move!.code);
  await expect(moveDialog(page).locator('[data-slot="record-field-error"]')).toHaveCount(0);
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await at("gan-can-chon");
  await typeMoveCode(page, taken!.code);
  await expect(moveDialog(page).locator('[data-slot="record-field-error"]')).toContainText(
    openListingRefusal(taken!.unitNumber),
  );
  await at("gan-can-tu-choi");
  expect(walked).toEqual([...STATES]);
  await context.close();
});
