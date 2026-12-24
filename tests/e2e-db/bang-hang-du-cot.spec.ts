// decision:test-screen-sizes
// Row 3i (bang-hang-du-cot), the browser half of its evals on this lane's Postgres
// (_acceptance/bang-hang-du-cot/evals.yaml E3, E5, E6, E7, E13, E14, E15; each case's name is the grep of rang/chay.sh).
//   goc-nhin-luu-that (E3) — a saved view filtered to one property type, with the direction column hidden, opens again
//     with the same units; the stored view holds the type's code, never its word.
//   sua-tren-o, o-khoa, ho-so-khop-bang (E5) — the three cells save, undo and follow the catalog again; who may open them
//     and when; the record's edit and the grid (or the card) say the same.
//   doi-loai-giu-tang, o-tang-khoa-theo-loai (E6) — a floor is kept while the unit's type has none; why a floor is locked.
//   dan-mot-lan, dan-khoi-cu, dan-dong-them-can (E7) — a block over the three columns, a block laid out for the older
//     columns, and a row pasted to add a unit.
//   chong-tren-may-chu (E14) — edits that overlap on one unit, the server slow or failing, end at what the database holds.
//   doi-chu-tren-man (E15) — the admin names the floor on the settings screen; every place of the grid says that name.
//   di-bang-ban-phim (E13) — the walk with the keyboard, 1440 and 360, light and dark, with its pictures.
// The people come through the invite door and the units through the add and edit doors (/api/v1); the owner connection
// writes only what no door writes: the company and its first admin. Test data only: «[Tên]» and …@example.test.
import { mkdirSync, writeFileSync } from "node:fs";

import {
  type Browser,
  type Locator,
  type Page,
  type Request,
  type TestInfo,
} from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import type { ListingPropertySubType, Role } from "../../src/generated/ontology";
import { statusLabel } from "../../src/lib/format";
import { sampleUnits } from "../../src/modules/catalog";
import { label } from "../../src/modules/company-config";
import { IMPORT_COPY, PASTE_ADD_COPY } from "../../src/modules/imports/ui/copy";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { chooseInCell as choose, editCell, openCell } from "../e2e/bang-hang-du-cot-buoc";
import { openDisplay, tickDisplay } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";
import { dungYen } from "../e2e/dung-yen";
import {
  isPhone,
  phoneCards,
  phoneFilterSheet,
  regionHydrated,
  rowsShown,
} from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { sampleCodeOfUpi } from "./ma-can-mau";
import { pasteDialog, pasteText, reachAddRow, toast, tsv } from "./them-can-tren-luoi-san";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

// ---- the words, written from the label table --------------------------------------------------------------------------

const TYPE = "Unit.propertySubType";
const FLOOR = "Unit.floor";
const FACES = "Unit.directionFaces";
const AREA = "Unit.livingArea";
type Column = typeof TYPE | typeof FLOOR | typeof FACES;
const THREE: readonly Column[] = [TYPE, FLOOR, FACES];
const HEADER: Readonly<Record<string, string>> = {
  [TYPE]: label("PropertySubType"),
  [FLOOR]: label("UnitFloorLocation"),
  [FACES]: label("DirectionFaces"),
  [AREA]: label("LivingArea"),
};
const WORD: Readonly<Record<ListingPropertySubType, string>> = {
  Condominium: label("SubTypeCondominium"),
  Townhouse: label("SubTypeTownhouse"),
  "Single Family Residence": label("SubTypeSingleFamily"),
  "Unimproved Land": label("SubTypeLand"),
};
const FLAT = WORD.Condominium;
const TOWN = WORD.Townhouse;
const VILLA = WORD["Single Family Residence"];
const LAND = WORD["Unimproved Land"];
const UNDO = "Hoàn tác";
/** What a cell with no value reads. */
const NOTHING = "—";
const FOLLOWS = label("SourceCatalog");
const noFloor = (word: string) => `${word} không có ${HEADER[FLOOR]}.`;
const NO_TYPE = `Chọn ${HEADER[TYPE]} trước.`;
const SOLD_WHY = `${statusLabel("Closed", "sale")} — giữ nguyên như lúc bán`;
const GONE_WHY = `${statusLabel("Withdrawn", "sale")} là nấc cuối`;

// ---- the company, through the doors --------------------------------------------------------------------------------------

type Who = "P" | "K" | "T" | "S";
const PEOPLE: Record<Who, { role: Role; name: string }> = {
  P: { role: "ListAgent", name: "[Tên] P" },
  K: { role: "BuyerAgent", name: "[Tên] K" },
  T: { role: "TeamLead", name: "[Tên] T" },
  S: { role: "CompanyAdmin", name: "[Tên] S" },
};

/** The own values of a unit as the edit door takes them; `sources` as an undo names a value a file brought. */
interface OwnValues {
  propertySubType?: ListingPropertySubType;
  floor?: string;
  directionFaces?: string;
  sources?: Record<string, "File">;
}
interface UnitSpec {
  own?: OwnValues;
  end?: "Closed" | "Withdrawn";
  /** A unit the catalog does not know, typed by its code alone: no property type. */
  unknown?: true;
  /** Its place in the sample catalog; units of the first tower stand in one group, in this order. */
  at?: number;
}
interface World {
  company: string;
  people: Record<Who, { id: string; email: string }>;
  id: Record<string, string>;
  code: Record<string, string>;
  upi: Record<string, string>;
}

/** One call to a door of /api/v1 under the session of `page`; anything but a success stops the scene, saying why. */
async function call<T>(page: Page, method: "POST" | "PATCH", path: string, data: unknown) {
  const res = await page.request.fetch(path, { method, data });
  if (!res.ok()) throw new Error(`cảnh: ${method} ${path} trả ${res.status()} ${await res.text()}`);
  return (await res.json()) as T;
}
const versionOf = async (id: string): Promise<number> =>
  (await owner.query<{ version: number }>("select version from listings where id = $1", [id]))
    .rows[0]!.version;
/** One change of a unit through the edit door, at the version the unit has now. */
const edit = async (page: Page, id: string, change: Record<string, unknown>) =>
  call(page, "PATCH", `/api/v1/listings/${id}`, { version: await versionOf(id), change });

/** A page of its own for one person, signed in. */
async function personPage(browser: Browser, info: TestInfo, email: string): Promise<Page> {
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL!,
    viewport: info.project.use.viewport!,
  });
  const page = await context.newPage();
  await signInWithCode(page, email);
  return page;
}

async function world(
  browser: Browser,
  info: TestInfo,
  tag: string,
  units: Readonly<Record<string, UnitSpec>>,
  others: readonly ("K" | "S")[] = [],
): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const email = (who: string) => `dc-${who.toLowerCase()}-${stamp}@example.test`;
  const one = async (text: string, values: unknown[]) =>
    (await owner.query<{ id: string }>(text, values)).rows[0]!.id;
  const company = await one("insert into companies (name) values ($1) returning id", [
    `[MAU đủ cột ${stamp}]`,
  ]);
  const people = {} as World["people"];
  people.S = {
    id: await one("insert into identity.users (email, name) values ($1, $2) returning id", [
      email("S"),
      PEOPLE.S.name,
    ]),
    email: email("S"),
  };
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, people.S.id, PEOPLE.S.name, [PEOPLE.S.role]],
  );
  const admin = await personPage(browser, info, people.S.email);
  for (const who of ["P", "T", ...others.filter((o) => o !== "S")] as const) {
    const { member } = await call<{ member: { id: string } }>(admin, "POST", "/api/v1/members", {
      email: email(who),
      name: PEOPLE[who].name,
      roles: [PEOPLE[who].role],
    });
    people[who] = { id: member.id, email: email(who) };
  }
  await admin.context().close();

  const lead = await personPage(browser, info, people.T.email);
  const made: Pick<World, "id" | "code" | "upi"> = { id: {}, code: {}, upi: {} };
  for (const [n, [key, spec]] of Object.entries(units).entries()) {
    const unit = sampleUnits()[spec.at ?? n]!;
    const typed = `MAU-${stamp}-${key}`.toUpperCase();
    const { id } = await call<{ id: string }>(lead, "POST", "/api/v1/listings", {
      unit: spec.unknown ? { code: typed } : { upi: unit.upi },
      listAgentUserId: people.P.id,
      listPrice: "4 tỷ",
    });
    made.id[key] = id;
    made.code[key] = spec.unknown ? typed : sampleCodeOfUpi(unit.upi);
    if (!spec.unknown) made.upi[key] = unit.upi;
    if (spec.own) await edit(lead, id, { field: "unitAttributes", ...spec.own });
    await edit(lead, id, { field: "standardStatus", standardStatus: "Active" });
    if (spec.end === "Closed")
      await edit(lead, id, {
        field: "standardStatus",
        standardStatus: "Closed",
        closePrice: 3_900_000_000,
        closeDate: new Date().toISOString().slice(0, 10),
      });
    if (spec.end === "Withdrawn")
      await edit(lead, id, {
        field: "standardStatus",
        standardStatus: "Withdrawn",
        withdrawnReason: "unreachable",
      });
  }
  await lead.context().close();
  return { company, people, ...made };
}

// ---- what the database holds ---------------------------------------------------------------------------------------------

/** The own values of a listing, each with its source, as [value, source]. */
async function own(id: string): Promise<Record<Column, [string | null, string | null]>> {
  const r = (
    await owner.query<Record<string, string | null>>(
      `select property_sub_type, property_sub_type_source, floor, floor_source, direction_faces, direction_faces_source
         from listings where id = $1`,
      [id],
    )
  ).rows[0]!;
  return {
    [TYPE]: [r["property_sub_type"]!, r["property_sub_type_source"]!],
    [FLOOR]: [r["floor"]!, r["floor_source"]!],
    [FACES]: [r["direction_faces"]!, r["direction_faces_source"]!],
  };
}
const catalogRow = async (upi: string) =>
  (await owner.query("select to_jsonb(u) as u from catalog_units u where upi = $1", [upi])).rows[0];

const NONE: [null, null] = [null, null];
const typed = (value: string): [string, string] => [value, "Typed"];

/** Waits for an own value; after the usual wait it says in the eval's own words which one was not written. */
async function checkSaved(
  name: string,
  id: string,
  column: Column,
  want: [string | null, string | null],
  timeout = 10_000,
): Promise<void> {
  await expect
    .poll(async () => (await own(id))[column], { timeout })
    .toEqual(want)
    .catch(() => undefined);
  const got = (await own(id))[column];
  if (JSON.stringify(got) !== JSON.stringify(want))
    throw new Error(
      `${name}: ${HEADER[column]} không ghi được (có ${JSON.stringify(got)}, cần ${JSON.stringify(want)})`,
    );
}

// ---- the grid as a person sees it ------------------------------------------------------------------------------------------

async function listReady(page: Page): Promise<void> {
  await rowsShown(page);
  if (isPhone(page)) await expect(page.locator('[data-slot="phone-filter-button"]')).toHaveCount(1);
  await regionHydrated(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}
async function openInventory(page: Page, query = ""): Promise<void> {
  await page.goto(`/inventory${query}`);
  await listReady(page);
}
async function reload(page: Page): Promise<void> {
  await page.reload();
  await listReady(page);
}

const BODY = '[data-slot="data-region-body"]';
const cellOf = (page: Page, id: string, field: string): Locator =>
  page.locator(`${BODY} tbody tr[data-row-id="${id}"] td[data-col-id="${field}"]`).first();
/** The value a cell reads, without its mark and without the reason it is locked. */
const wordsOf = (cell: Locator): Promise<string> =>
  cell.evaluate((td) => {
    const beside = '[data-slot="cell-lock-reason"], [data-slot^="attribute-differs"]';
    const walk = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
    let words = "";
    for (let n = walk.nextNode(); n; n = walk.nextNode())
      if (!n.parentElement?.closest(beside)) words += n.textContent ?? "";
    return words.trim();
  });
const reads = (page: Page, id: string, field: string, want: string, why?: string) =>
  expect.poll(() => wordsOf(cellOf(page, id, field)), { message: why ?? field }).toBe(want);
const marksOf = (page: Page, id: string, field: string): Locator =>
  cellOf(page, id, field).locator('[data-slot="attribute-differs"]');
/** Why a cell is locked, as it says on hover and to a screen reader; null when it says nothing. */
async function lockOf(page: Page, id: string, field: string): Promise<string | null> {
  const said = cellOf(page, id, field).locator('[data-slot="cell-lock-reason"]');
  if ((await said.count()) === 0) return null;
  const text = (await said.textContent())!.trim();
  await expect(cellOf(page, id, field).locator('[data-slot="typed-cell"]')).toHaveAttribute(
    "title",
    text,
  );
  return text.replace(`${GRID_COPY.lockedPrefix}: `, "");
}
/** Whether a press and Enter opens the cell for editing; the editor is shut again. */
async function opens(page: Page, code: string, field: string): Promise<boolean> {
  const editor = await openCell(page, code, field);
  if (!editor) return false;
  await page.keyboard.press("Escape");
  await expect(editor).toHaveCount(0);
  return true;
}
/** Types a floor in its cell and presses Enter. */
async function typeFloor(page: Page, code: string, text: string): Promise<Locator> {
  const editor = await editCell(page, code, FLOOR);
  await editor.locator("input").fill(text);
  await editor.locator("input").press("Enter");
  return editor;
}
/** Presses «Hoàn tác» on the note that names this change. */
async function undo(page: Page, what: string | RegExp): Promise<void> {
  await toast(page)
    .filter({ hasText: what })
    .filter({ has: page.getByRole("button", { name: UNDO }) })
    .first()
    .getByRole("button", { name: UNDO })
    .click();
}
/** The edits the page sends from now on. */
function watchEdits(page: Page): Request[] {
  const sent: Request[] = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && r.url().includes("/api/v1/listings/")) sent.push(r);
  });
  return sent;
}
const shownIds = (page: Page): Promise<string[]> =>
  page
    .locator(`${BODY} tbody tr[data-row-id]`)
    .evaluateAll((trs) => trs.map((tr) => tr.getAttribute("data-row-id") ?? ""));
/** The units the list draws now, by the scene's keys, sorted. */
async function shownKeys(page: Page, w: World): Promise<string[]> {
  const ids = isPhone(page)
    ? await phoneCards(page).evaluateAll((els) =>
        els.map((el) => el.getAttribute("data-row-id") ?? ""),
      )
    : await shownIds(page);
  return Object.keys(w.id)
    .filter((key) => ids.includes(w.id[key]!))
    .sort();
}
const headerIds = (page: Page): Promise<string[]> =>
  page
    .locator(`${BODY} thead th[data-col-id]`)
    .evaluateAll((ths) => [...new Set(ths.map((th) => th.getAttribute("data-col-id") ?? ""))]);

// ---- the filter of a choice column ----------------------------------------------------------------------------------------

const popover = (page: Page): Locator => page.locator('[data-slot="popover-content"]');
const filterButton = (page: Page, field: string): Locator =>
  isPhone(page)
    ? phoneFilterSheet(page).locator(`[data-field="${field}"] [data-slot="column-filter"] button`)
    : page.locator(`${BODY} th[data-col-id="${field}"] [data-slot="column-filter"] button`).first();
/** One value of the open list, by the exact words it reads («Đông» is not «Đông Nam»). */
const option = (page: Page, words: string): Locator =>
  popover(page)
    .locator('[role="button"][aria-pressed]')
    .filter({ has: page.locator("span", { hasText: new RegExp(`^${words}$`) }) });

// ---- E3 · goc-nhin-luu-that ---------------------------------------------------------------------------------------------

test("goc-nhin-luu-that: a view filtered to one property type with the direction hidden opens again with the same units, and is stored by the type's code", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "E3 measures 1440");
  test.setTimeout(240_000);
  const w = await world(browser, info, "goc-nhin", {
    A: {},
    N: { own: { propertySubType: "Townhouse" } },
    B: { own: { propertySubType: "Single Family Residence" } },
    E: { own: { propertySubType: "Single Family Residence" } },
  });
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  expect(await shownKeys(page, w), "đối chứng: trước khi lọc").toEqual(["A", "B", "E", "N"]);
  await filterButton(page, TYPE).click();
  await option(page, VILLA).click();
  await page.keyboard.press("Escape");
  await expect(popover(page)).toHaveCount(0);
  await tickDisplay(page, HEADER[FACES]!);
  await page.keyboard.press("Escape");

  const checkView = async (when: string) => {
    await expect
      .poll(() => shownKeys(page, w), { message: `goc-nhin-luu-that: tập căn ${when}` })
      .toEqual(["B", "E"]);
    const shown = await headerIds(page);
    expect(shown, `goc-nhin-luu-that: cột Hướng ${when}`).not.toContain(FACES);
    expect(shown).toEqual(expect.arrayContaining([TYPE, FLOOR]));
    expect(await wordsOf(cellOf(page, w.id["B"]!, TYPE))).toBe(VILLA);
  };
  await checkView("trước khi lưu");

  const NAME = "[MAU] Biệt thự của tôi";
  await page
    .getByRole("button", { name: label("AddSavedView") })
    .first()
    .click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill(NAME);
  await dialog.getByLabel("Tên").press("Enter");
  await expect(dialog).toBeHidden();
  await page.waitForURL((u) => u.searchParams.has("view"));
  const address = new URL(page.url()).search;
  await reload(page);
  await checkView("sau khi tải lại");
  // Opened again from the plain grid, by its own address.
  await openInventory(page);
  expect(await shownKeys(page, w), "bảng thường không lọc").toEqual(["A", "B", "E", "N"]);
  await openInventory(page, address);
  await checkView("khi mở lại");

  const stored = (
    await owner.query<{ view: unknown }>("select view from saved_view where user_id = $1", [
      w.people.P.id,
    ])
  ).rows;
  expect(stored).toHaveLength(1);
  const checkCode = (text: string) => {
    if (!text.includes("Single Family Residence") || text.includes(VILLA))
      throw new Error("goc-nhin-luu-that: bản ghi mang chữ thay cho mã chuẩn");
  };
  const text = JSON.stringify(stored[0]!.view);
  checkCode(text);
  expect(() => checkCode(text.replace("Single Family Residence", VILLA))).toThrow(
    "goc-nhin-luu-that: bản ghi mang chữ thay cho mã chuẩn",
  );
});

// ---- E5 · sua-tren-o ----------------------------------------------------------------------------------------------------

test("sua-tren-o: the three cells save as typed by the company, undo to the value and source before, follow the catalog again, and refuse a floor that is not one", async ({
  page,
  browser,
}, info) => {
  test.skip(!["1024", "1440"].includes(info.project.name), "a cell is edited from 1024 up");
  test.setTimeout(300_000);
  // A: an apartment of the catalog (floor 5, Đông Nam) whose floor a file said otherwise.
  const w = await world(browser, info, "sua", {
    A: { own: { floor: "8A", sources: { floor: "File" } } },
  });
  const [id, code] = [w.id["A"]!, w.code["A"]!];
  const inCatalog = await catalogRow(w.upi["A"]!);
  expect(await own(id)).toEqual({ [TYPE]: NONE, [FLOOR]: ["8A", "File"], [FACES]: NONE });
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  await reads(page, id, TYPE, FLAT);
  await reads(page, id, FLOOR, "8A");
  await reads(page, id, FACES, "Đông Nam");

  // The type: saved by its code, undone to nothing of its own.
  await choose(page, code, TYPE, VILLA);
  await reads(page, id, TYPE, VILLA);
  await expect(marksOf(page, id, TYPE)).toHaveCount(1);
  await checkSaved("sua-tren-o", id, TYPE, typed("Single Family Residence"));
  await undo(page, `${HEADER[TYPE]} `);
  await checkSaved("sua-tren-o", id, TYPE, NONE);
  await reads(page, id, TYPE, FLAT);
  await reads(page, id, FLOOR, "8A", "Hoàn tác loại hình trả lại tầng");

  // The floor: undone to the value and the source a file gave it.
  await typeFloor(page, code, "15A");
  await reads(page, id, FLOOR, "15A");
  await checkSaved("sua-tren-o", id, FLOOR, typed("15A"));
  await undo(page, `${HEADER[FLOOR]} `);
  await checkSaved("sua-tren-o", id, FLOOR, ["8A", "File"]);
  await reads(page, id, FLOOR, "8A");
  await typeFloor(page, code, "15A");
  await checkSaved("sua-tren-o", id, FLOOR, typed("15A"));

  // The direction.
  await choose(page, code, FACES, "Đông");
  await reads(page, id, FACES, "Đông");
  await checkSaved("sua-tren-o", id, FACES, typed("Đông"));

  // A reload reads the three from the database; the shared catalog did not move.
  await reload(page);
  await reads(page, id, TYPE, FLAT);
  await reads(page, id, FLOOR, "15A");
  await reads(page, id, FACES, "Đông");
  await expect(marksOf(page, id, FLOOR)).toHaveCount(1);
  await expect(marksOf(page, id, FACES)).toHaveCount(1);
  await expect(marksOf(page, id, TYPE)).toHaveCount(0);

  // «Theo danh mục» takes the own value and its source away.
  await choose(page, code, FACES, FOLLOWS);
  await checkSaved("sua-tren-o", id, FACES, NONE);
  await reads(page, id, FACES, "Đông Nam");
  await choose(page, code, TYPE, TOWN);
  await checkSaved("sua-tren-o", id, TYPE, typed("Townhouse"));
  await choose(page, code, TYPE, FOLLOWS);
  await checkSaved("sua-tren-o", id, TYPE, NONE);
  await reads(page, id, FLOOR, "15A");

  // «07» and «abc» are not floors: the cell says so, nothing is sent.
  const sent = watchEdits(page);
  for (const text of ["07", "abc"]) {
    const editor = await typeFloor(page, code, text);
    await expect(editor.getByRole("alert")).toContainText(`Chưa hiểu «${text}»`);
    await page.keyboard.press("Escape");
    await expect(editor).toHaveCount(0);
    await reads(page, id, FLOOR, "15A");
  }
  expect(sent.length, "sua-tren-o: tầng sai vẫn gửi").toBe(0);
  expect(await own(id)).toEqual({ [TYPE]: NONE, [FLOOR]: typed("15A"), [FACES]: NONE });
  expect(await catalogRow(w.upi["A"]!), "dòng danh mục").toEqual(inCatalog);

  // The break: a cell that sends the type's word. The door refuses it, and the check says the type was not written.
  await page.route("**/api/v1/listings/*", async (route) => {
    const body = route.request().postData();
    if (route.request().method() !== "PATCH" || !body) return route.fallback();
    await route.continue({ postData: body.replace("Single Family Residence", VILLA) });
  });
  await choose(page, code, TYPE, VILLA);
  await expect(
    checkSaved("sua-tren-o", id, TYPE, typed("Single Family Residence"), 3_000),
  ).rejects.toThrow("sua-tren-o: Loại hình không ghi được");
});

// ---- E5 · o-khoa --------------------------------------------------------------------------------------------------------

/** What a cell does when pressed, and why it is locked when it says so. */
type CellState = { opens: boolean; why: string | null };
type Matrix = Record<string, CellState>;

/** Where the cells read part from the table written before, or from the area cell of the same row; one line each. */
function lockDiffers(got: Matrix, want: Matrix, area: Matrix): string[] {
  const same = (a?: CellState, b?: CellState) =>
    a !== undefined && a.opens === b?.opens && a.why === b.why;
  return Object.keys(want).flatMap((key) => {
    const row = key.slice(0, key.lastIndexOf(" · "));
    return [
      ...(same(got[key], want[key]) ? [] : [`o-khoa: ${key} khác bảng viết trước`]),
      ...(same(got[key], area[row]) ? [] : [`o-khoa: ${key} khác ô ${HEADER[AREA]} cùng dòng`]),
    ];
  });
}

test("o-khoa: who opens the three cells, and on which units, is the table written before and the area cell's own answer; the door refuses who may not", async ({
  page,
  browser,
}, info) => {
  test.skip(!["1024", "1440"].includes(info.project.name), "a cell is edited from 1024 up");
  test.setTimeout(420_000);
  const w = await world(
    browser,
    info,
    "khoa",
    { A: {}, X: { end: "Closed" }, G: { end: "Withdrawn" } },
    ["K", "S"],
  );
  const units = { A: null, X: SOLD_WHY, G: GONE_WHY } as const;
  // Written before, from the permissions of today: updateListing is the list agent's, the buyer agent's and the team
  // lead's; the company admin reads.
  const EDITS: Readonly<Record<Who, boolean>> = { P: true, K: true, T: true, S: false };
  const want: Matrix = {};
  for (const who of ["P", "K", "T", "S"] as const)
    for (const [unit, why] of Object.entries(units))
      for (const field of THREE)
        want[`${who} · ${unit} · ${HEADER[field]}`] = { opens: EDITS[who] && why === null, why };
  expect(Object.keys(want)).toHaveLength(36);

  const got: Matrix = {};
  const area: Matrix = {};
  for (const who of ["P", "K", "T", "S"] as const) {
    const view = who === "P" ? page : await personPage(browser, info, w.people[who].email);
    if (who === "P") await signInWithCode(page, w.people.P.email);
    await openInventory(view);
    for (const unit of Object.keys(units)) {
      const state = async (field: string): Promise<CellState> => ({
        why: await lockOf(view, w.id[unit]!, field),
        opens: await opens(view, w.code[unit]!, field),
      });
      area[`${who} · ${unit}`] = await state(AREA);
      for (const field of THREE) got[`${who} · ${unit} · ${HEADER[field]}`] = await state(field);
    }
    // The door itself, under this person's session: a role without the edit is refused, an ended unit is for everyone.
    const change = {
      field: "unitAttributes",
      propertySubType: "Townhouse",
      floor: "9",
      directionFaces: "Bắc",
    };
    for (const unit of Object.keys(units)) {
      const id = w.id[unit]!;
      const before = await own(id);
      const allowed = EDITS[who] && unit === "A";
      const res = await view.request.fetch(`/api/v1/listings/${id}`, {
        method: "PATCH",
        data: { version: await versionOf(id), change },
      });
      expect(res.status(), `cửa ghi: ${who} · ${unit}`).toBe(
        allowed ? 200 : EDITS[who] ? 400 : 403,
      );
      if (!allowed) expect(await own(id), `${who} · ${unit} đã ghi`).toEqual(before);
      else
        await edit(view, id, {
          field: "unitAttributes",
          propertySubType: null,
          floor: null,
          directionFaces: null,
        });
    }
    if (who !== "P") await view.context().close();
  }
  expect(lockDiffers(got, want, area)).toEqual([]);
  // The break: one cell of a sold unit that opens is named, against both.
  const broken = { ...got, [`T · X · ${HEADER[FLOOR]}`]: { opens: true, why: null } };
  expect(lockDiffers(broken, want, area)).toEqual([
    `o-khoa: T · X · ${HEADER[FLOOR]} khác bảng viết trước`,
    `o-khoa: T · X · ${HEADER[FLOOR]} khác ô ${HEADER[AREA]} cùng dòng`,
  ]);
  // The breaks of the two roles, both ways: the buyer agent shut out, the company admin let in.
  for (const [who, state] of [
    ["K", { opens: false, why: null }],
    ["S", { opens: true, why: null }],
  ] as const)
    expect(lockDiffers({ ...got, [`${who} · A · ${HEADER[TYPE]}`]: state }, want, area)).toContain(
      `o-khoa: ${who} · A · ${HEADER[TYPE]} khác bảng viết trước`,
    );
});

// ---- E5 · ho-so-khop-bang -----------------------------------------------------------------------------------------------

test("ho-so-khop-bang: the three values changed in the record are what the grid, or the card's record, says right after and after a reload", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(240_000);
  const w = await world(browser, info, "ho-so", { A: { own: { propertySubType: "Townhouse" } } });
  const id = w.id["A"]!;
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  const facts = page.locator('[data-slot="phone-card"] [data-slot="listing-card-facts"]');
  const cardBefore = isPhone(page) ? await facts.allInnerTexts() : [];
  if (!isPhone(page)) {
    await reads(page, id, TYPE, TOWN);
    await reads(page, id, FLOOR, NOTHING);
  }

  const record = page.locator(`[data-slot="listing-record"][data-listing-id="${id}"]`);
  const openRecord = async () => {
    await page.locator(`[data-record-open="${id}"]`).filter({ visible: true }).first().click();
    await expect(record).toBeVisible();
    await dungYen(page);
  };
  const pick = async (field: string, words: string) => {
    const trigger = record.locator(`[data-edit-field="${field}"]`);
    await trigger.click();
    await page.getByRole("option", { name: words, exact: true }).click();
    // Whole words: «Đông» is not «Đông Nam», which the field held before.
    await expect(trigger.locator('[data-slot="select-value"]')).toHaveText(words);
  };
  await openRecord();
  await record.locator('[data-slot="record-edit"]').click();
  await pick("propertySubType", FLAT);
  await record.locator('[data-edit-field="floor"]').fill("15A");
  await pick("directionFaces", "Đông");
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(page.locator('[data-slot="record-edit-foot"]')).toBeHidden();
  await checkSaved("ho-so-khop-bang", id, TYPE, typed("Condominium"));
  await checkSaved("ho-so-khop-bang", id, FLOOR, typed("15A"));
  await checkSaved("ho-so-khop-bang", id, FACES, typed("Đông"));

  const WANT: Readonly<Record<Column, string>> = { [TYPE]: FLAT, [FLOOR]: "15A", [FACES]: "Đông" };
  const inRecord = (field: Column) =>
    record.locator(`[data-slot="listing-unit"] [data-field="${field}"] dd`).first();
  /** The value a field of the record reads, without who wrote it. */
  const saidInRecord = (field: Column) =>
    inRecord(field).evaluate((dd) => {
      const said = dd.cloneNode(true) as Element;
      for (const el of said.querySelectorAll('[data-slot="attribute-source"]')) el.remove();
      return (said.textContent ?? "").trim();
    });
  const checkMatch = (when: string, got: Record<string, string>) => {
    for (const field of THREE)
      if (got[field] !== WANT[field])
        throw new Error(`ho-so-khop-bang: ${HEADER[field]} ${when} đọc «${got[field]}»`);
  };
  const shut = async () => {
    await page.keyboard.press("Escape");
    await expect(record).toBeHidden();
  };
  const readAll = async (when: string) => {
    for (const field of THREE)
      await expect.poll(() => saidInRecord(field), { message: HEADER[field]! }).toBe(WANT[field]);
    await shut();
    if (isPhone(page)) {
      // A card shows none of the three (AC-8): its line stays as it was, and its record says them.
      expect(await facts.allInnerTexts(), "dòng của thẻ").toEqual(cardBefore);
      return;
    }
    const got = async () =>
      Object.fromEntries(
        await Promise.all(THREE.map(async (f) => [f, await wordsOf(cellOf(page, id, f))])),
      ) as Record<string, string>;
    await expect.poll(got).toEqual({ ...WANT });
    checkMatch(when, await got());
  };
  await readAll("ngay sau khi lưu");
  await reload(page);
  await openRecord();
  await readAll("sau khi tải lại");
  expect(() => checkMatch("ngay sau khi lưu", { ...WANT, [FLOOR]: NOTHING })).toThrow(
    `ho-so-khop-bang: ${HEADER[FLOOR]} ngay sau khi lưu đọc «${NOTHING}»`,
  );
});

// ---- E6 -------------------------------------------------------------------------------------------------------------------

test("doi-loai-giu-tang: a type without a floor empties the cell at once and keeps the floor in the database; the apartment again reads it", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "E6 measures 1440");
  test.setTimeout(240_000);
  const w = await world(browser, info, "doi-loai", { A: { own: { floor: "12" } } });
  const [id, code] = [w.id["A"]!, w.code["A"]!];
  const checkKept = async () => {
    const got = (await own(id))[FLOOR];
    if (JSON.stringify(got) !== JSON.stringify(typed("12")))
      throw new Error("doi-loai-giu-tang: mất tầng 12");
  };
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  await reads(page, id, FLOOR, "12");
  await expect(marksOf(page, id, FLOOR)).toHaveCount(1);
  await choose(page, code, TYPE, TOWN);
  await reads(page, id, FLOOR, NOTHING, "doi-loai-giu-tang: ô Tầng chưa trống");
  await expect(marksOf(page, id, FLOOR)).toHaveCount(0);
  await checkSaved("doi-loai-giu-tang", id, TYPE, typed("Townhouse"));
  await checkKept();
  await reload(page);
  await reads(page, id, TYPE, TOWN);
  await reads(page, id, FLOOR, NOTHING);
  await checkKept();
  await choose(page, code, TYPE, FLAT);
  await reads(page, id, FLOOR, "12", "doi-loai-giu-tang: về căn hộ chưa hiện lại tầng");
  await checkSaved("doi-loai-giu-tang", id, TYPE, typed("Condominium"));
  await reload(page);
  await reads(page, id, FLOOR, "12");
  await checkKept();
  // The break: the floor taken off with the type is told.
  const lead = await personPage(browser, info, w.people.T.email);
  await edit(lead, id, { field: "unitAttributes", floor: null });
  await lead.context().close();
  await expect(checkKept()).rejects.toThrow("doi-loai-giu-tang: mất tầng 12");
});

/** After a press: the reason shows whole on the screen and next to the cell, which is selected; none where it opens. */
async function checkSaid(
  page: Page,
  cell: Locator,
  why: string | null,
  what: string,
): Promise<void> {
  await expect(cell, `${what}: ô không được chọn`).toHaveAttribute("data-cell-focused", /.*/);
  const hint = page.locator("[data-lock-reason]");
  if (why === null) return void (await expect(hint, `${what} nói thừa`).toHaveCount(0));
  await expect(hint, `o-tang-khoa-theo-loai: ${what} không nói lý do`).toBeVisible({
    timeout: 5_000,
  });
  await expect(hint).toHaveText(`${GRID_COPY.lockedPrefix}: ${why}`);
  await dungYen(page);
  const [at, of] = [(await hint.boundingBox())!, (await cell.boundingBox())!];
  const gap = Math.max(of.y - (at.y + at.height), at.y - (of.y + of.height));
  const size = page.viewportSize()!;
  expect(gap, `${what}: câu cách ô`).toBeLessThanOrEqual(12);
  expect(at.x >= 0 && at.x + at.width <= size.width && at.y >= 0, `${what}: câu ra ngoài`).toBe(
    true,
  );
}

test("o-tang-khoa-theo-loai: the floor of a town house, a villa, a plot and a unit of no known type does not open and says why; the apartment's beside them opens", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "E6 measures 1440");
  test.setTimeout(240_000);
  const w = await world(browser, info, "khoa-tang", {
    A: {},
    N: { own: { propertySubType: "Townhouse", floor: "3" } },
    B: { own: { propertySubType: "Single Family Residence" } },
    D: { own: { propertySubType: "Unimproved Land" } },
    C: { unknown: true },
  });
  const WHY: Readonly<Record<string, string | null>> = {
    A: null,
    N: noFloor(TOWN),
    B: noFloor(VILLA),
    D: noFloor(LAND),
    C: NO_TYPE,
  };
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  const got: Record<string, CellState> = {};
  for (const key of Object.keys(WHY)) {
    got[key] = {
      why: await lockOf(page, w.id[key]!, FLOOR),
      opens: await opens(page, w.code[key]!, FLOOR),
    };
    if (WHY[key] !== null) {
      await reads(page, w.id[key]!, FLOOR, NOTHING);
      await expect(marksOf(page, w.id[key]!, FLOOR)).toHaveCount(0);
    }
  }
  const check = (seen: Record<string, CellState>) => {
    for (const [key, why] of Object.entries(WHY))
      if (seen[key]!.why !== why || seen[key]!.opens !== (why === null))
        throw new Error(`o-tang-khoa-theo-loai: căn ${key} ${JSON.stringify(seen[key])}`);
  };
  check(got);
  // A press, and a tap on a tablet that cannot rest a pointer on the cell, both show the reason beside the cell; the
  // cell is still the selected one, and an apartment's floor has nothing to say.
  const tablet = await browser.newContext({
    baseURL: info.project.use.baseURL!,
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    isMobile: true,
  });
  const touch = await tablet.newPage();
  await signInWithCode(touch, w.people.P.email);
  await openInventory(touch);
  for (const [view, press] of [
    [page, "click"],
    [touch, "tap"],
  ] as const)
    for (const [key, why] of Object.entries(WHY)) {
      const cell = cellOf(view, w.id[key]!, FLOOR);
      // In the middle: a touch near the edge is moved by the browser to the control of the cell beside it.
      await cell[press]();
      await checkSaid(view, cell, why, `${press} căn ${key}`);
    }
  // The break: the hint taken off the page is told.
  const town = cellOf(touch, w.id["N"]!, FLOOR);
  await town.tap();
  await themKieu(touch, { content: "[data-lock-reason] { display: none !important; }" });
  await expect(checkSaid(touch, town, WHY["N"]!, "tap căn N")).rejects.toThrow(
    "o-tang-khoa-theo-loai: tap căn N không nói lý do",
  );
  await tablet.close();
  // The unit of no known type opens the cell it is told to fill first.
  expect(await opens(page, w.code["C"]!, TYPE)).toBe(true);
  expect(() => check({ ...got, N: { opens: true, why: null } })).toThrow(
    "o-tang-khoa-theo-loai: căn N",
  );
});

// ---- E7 -------------------------------------------------------------------------------------------------------------------

const preview = (page: Page): Locator => page.locator('[data-slot="paste-preview"]');
type Line = { list: "đổi" | "bỏ" | "chưa hiểu"; says: string };
/** Every line of the preview, by «row id|field»: what a changed cell becomes, or what an odd one says. */
async function previewLines(page: Page): Promise<Record<string, Line>> {
  const read = async (slot: string, list: Line["list"]) =>
    (
      await preview(page)
        .locator(`[data-slot="${slot}"] [data-paste-line]`)
        .evaluateAll((els) =>
          els.map((el) => [
            el.getAttribute("data-paste-line") ?? "",
            (
              el.querySelector('[data-part="to"]') ??
              el.querySelector(".text-muted-foreground") ??
              el
            ).textContent?.trim() ?? "",
          ]),
        )
    ).map(([id, says]) => [id!, { list, says: says! }] as const);
  return Object.fromEntries([
    ...(await read("paste-changes", "đổi")),
    ...(await read("paste-skipped", "bỏ")),
    ...(await read("paste-wrong", "chưa hiểu")),
  ]);
}
async function selectCell(page: Page, id: string, field: string): Promise<void> {
  const cell = cellOf(page, id, field);
  await cell.click({ position: { x: 3, y: 3 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
}

test("dan-mot-lan: one block over the three columns, a sold unit among them, says each cell, writes the ticked ones, and one undo puts back every value and source", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "E7 measures 1440");
  test.setTimeout(300_000);
  const w = await world(browser, info, "dan", {
    A: { own: { floor: "8A", sources: { floor: "File" } } },
    B: {},
    X: { end: "Closed" },
    N: { own: { propertySubType: "Townhouse", sources: { propertySubType: "File" } } },
    E: {},
  });
  const keyOf = new Map(Object.entries(w.id).map(([key, id]) => [id, key]));
  // Written before. The type beside a floor decides it: B becomes a town house, so its floor is left out; N becomes an
  // apartment, so its floor is taken.
  const BLOCK: Readonly<Record<string, readonly [string, string, string]>> = {
    A: [FLAT, "15A", "Đông"],
    B: ["nha pho", "3", "tây"],
    X: [VILLA, "9", "Đông"],
    N: [FLAT.toUpperCase(), "9", ""],
    E: ["Chung cư mini", "07", "Đông Đông"],
  };
  const says = (raw: string, why: string) => `«${raw}» — ${why}`;
  const WANT: Readonly<Record<string, Line | undefined>> = {
    [`A|${TYPE}`]: undefined,
    [`A|${FLOOR}`]: { list: "đổi", says: "15A" },
    [`A|${FACES}`]: { list: "đổi", says: "Đông" },
    [`B|${TYPE}`]: { list: "đổi", says: TOWN },
    [`B|${FLOOR}`]: { list: "bỏ", says: says("3", noFloor(TOWN)) },
    [`B|${FACES}`]: { list: "đổi", says: "Tây" },
    [`X|${TYPE}`]: { list: "bỏ", says: says(VILLA, SOLD_WHY) },
    [`X|${FLOOR}`]: { list: "bỏ", says: says("9", SOLD_WHY) },
    [`X|${FACES}`]: { list: "bỏ", says: says("Đông", SOLD_WHY) },
    [`N|${TYPE}`]: { list: "đổi", says: FLAT },
    [`N|${FLOOR}`]: { list: "đổi", says: "9" },
    [`N|${FACES}`]: undefined,
    [`E|${TYPE}`]: {
      list: "chưa hiểu",
      says: says("Chung cư mini", "Chọn một giá trị trong danh sách."),
    },
    [`E|${FLOOR}`]: {
      list: "chưa hiểu",
      says: says("07", "Chưa hiểu «07» — gõ tầng như 7 hoặc 15A, không có số 0 đứng đầu."),
    },
    [`E|${FACES}`]: {
      list: "chưa hiểu",
      says: says("Đông Đông", "Chọn một giá trị trong danh sách."),
    },
  };
  const check = (lines: Record<string, Line>) => {
    const got = Object.fromEntries(
      Object.entries(lines).map(([at, line]) => {
        const [id, field] = at.split("|") as [string, string];
        return [`${keyOf.get(id) ?? id}|${field}`, line];
      }),
    );
    for (const [at, want] of Object.entries(WANT)) {
      const field = at.split("|")[1]!;
      if (want?.list === "đổi" && got[at]?.list !== "đổi")
        throw new Error(`dan-mot-lan: ${HEADER[field]} bị bỏ`);
    }
    expect(got, "dan-mot-lan: hộp xem trước").toEqual(
      Object.fromEntries(Object.entries(WANT).filter(([, line]) => line !== undefined)),
    );
  };

  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  const ids = await shownIds(page);
  expect(ids).toHaveLength(5);
  const before = Object.fromEntries(
    await Promise.all(ids.map(async (id) => [id, await own(id)] as const)),
  );
  await selectCell(page, ids[0]!, TYPE);
  await pasteText(page, tsv(ids.map((id) => BLOCK[keyOf.get(id)!]!)));
  await expect(preview(page)).toBeVisible();
  const lines = await previewLines(page);
  check(lines);
  // The break: the direction left out of what a paste takes.
  expect(() =>
    check(
      Object.fromEntries(
        Object.entries(lines).map(([at, line]) => [
          at,
          at.endsWith(FACES) ? { list: "bỏ" as const, says: "không sửa trên bảng" } : line,
        ]),
      ),
    ),
  ).toThrow("dan-mot-lan: Hướng bị bỏ");

  await preview(page).getByRole("button", { name: /6 ô/ }).click();
  await expect(preview(page)).toBeHidden();
  const AFTER: Readonly<Record<string, Awaited<ReturnType<typeof own>>>> = {
    A: { [TYPE]: NONE, [FLOOR]: typed("15A"), [FACES]: typed("Đông") },
    B: { [TYPE]: typed("Townhouse"), [FLOOR]: NONE, [FACES]: typed("Tây") },
    X: { [TYPE]: NONE, [FLOOR]: NONE, [FACES]: NONE },
    N: { [TYPE]: typed("Condominium"), [FLOOR]: typed("9"), [FACES]: NONE },
    E: { [TYPE]: NONE, [FLOOR]: NONE, [FACES]: NONE },
  };
  const inDatabase = async () =>
    Object.fromEntries(
      await Promise.all(Object.keys(w.id).map(async (key) => [key, await own(w.id[key]!)])),
    ) as Record<string, unknown>;
  await expect.poll(inDatabase, { timeout: 15_000, message: "dan-mot-lan: đã áp" }).toEqual(AFTER);
  await reads(page, w.id["B"]!, FLOOR, NOTHING);
  await reads(page, w.id["N"]!, FLOOR, "9");

  await undo(page, "6 ô");
  await expect
    .poll(inDatabase, { timeout: 15_000, message: "dan-mot-lan: Hoàn tác một lần" })
    .toEqual(Object.fromEntries(Object.entries(w.id).map(([key, id]) => [key, before[id]])));
  await reads(page, w.id["A"]!, FLOOR, "8A");
  await reads(page, w.id["N"]!, FLOOR, NOTHING);
  await reload(page);
  await reads(page, w.id["N"]!, TYPE, TOWN);
});

test("dan-khoi-cu: a row laid out for the fifteen older columns says, by the name of the column it lands on, what each cell would do", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "E7 measures 1440");
  test.setTimeout(240_000);
  const w = await world(browser, info, "dan-cu", { A: {} });
  const id = w.id["A"]!;
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  const occupant = label("OccupantVacant");
  const furnished = label("FurnishedFull");
  // The sheet a person already has: one cell for each of the fifteen columns, in the order they stood in before.
  const OLD_ROW = [
    w.code["A"]!,
    "[Toà dán]",
    "[Dự án dán]",
    "",
    statusLabel("Active", "sale"),
    "4,2 tỷ",
    "",
    "[Tên] dán",
    "72",
    "2",
    furnished,
    "Sổ hồng",
    "Đang vay",
    occupant,
    "01/12/2026",
  ];
  expect(OLD_ROW).toHaveLength(15);
  // Written before: from the code to the bedrooms nothing moves; the last five land three columns to the left of theirs.
  const WANT: readonly (readonly [
    field: string,
    header: string,
    list: Line["list"],
    raw: string,
  ])[] = [
    ["Listing.unitNumber", label("Unit"), "bỏ", w.code["A"]!],
    ["Listing.buildingName", label("Building"), "bỏ", "[Toà dán]"],
    ["Listing.subdivisionName", label("Subdivision"), "bỏ", "[Dự án dán]"],
    ["Listing.listPrice", label("ListPrice"), "đổi", "4,2 tỷ"],
    ["Listing.listAgentKey", label("ListAgent"), "bỏ", "[Tên] dán"],
    [AREA, HEADER[AREA]!, "đổi", "72 m²"],
    ["Unit.bedroomsTotal", label("BedroomsTotal"), "đổi", "2"],
    [TYPE, HEADER[TYPE]!, "chưa hiểu", furnished],
    [FLOOR, HEADER[FLOOR]!, "chưa hiểu", "Sổ hồng"],
    [FACES, HEADER[FACES]!, "chưa hiểu", "Đang vay"],
    ["Listing.furnished", label("Furnished"), "chưa hiểu", occupant],
    ["Listing.legalStatus", label("LegalStatus"), "đổi", "01/12/2026"],
  ];
  await selectCell(page, id, "Listing.unitNumber");
  await pasteText(page, tsv([OLD_ROW]));
  await expect(preview(page)).toBeVisible();
  const lines = await previewLines(page);
  expect(Object.keys(lines).sort(), "dan-khoi-cu: các ô nêu ra").toEqual(
    WANT.map(([field]) => `${id}|${field}`).sort(),
  );
  for (const [field, header, list, raw] of WANT) {
    const at = `${id}|${field}`;
    expect(lines[at]!.list, `dan-khoi-cu: ${header}`).toBe(list);
    expect(lines[at]!.says, `dan-khoi-cu: ${header}`).toContain(raw);
    await expect(
      preview(page).locator(`[data-paste-line="${at}"] .font-medium`).first(),
      `dan-khoi-cu: tên cột đích của «${raw}»`,
    ).toHaveText(`${label("Unit")} ${w.code["A"]!} · ${header}`);
  }
  // Nothing was written before the person applies.
  expect(await own(id)).toEqual({ [TYPE]: NONE, [FLOOR]: NONE, [FACES]: NONE });
});

test("dan-dong-them-can: a row pasted to add a unit leaves the three columns out, naming each, and the unit added has none of them", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "E7 measures 1440");
  test.setTimeout(240_000);
  const w = await world(browser, info, "dan-them", { A: {} });
  const added = sampleUnits()[60]!;
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  const fields = await headerIds(page);
  const values: Readonly<Record<string, string>> = {
    "Listing.unitNumber": sampleCodeOfUpi(added.upi),
    "Listing.listPrice": "4,65 tỷ",
    [TYPE]: TOWN,
    [FLOOR]: "15A",
    [FACES]: "Đông",
  };
  const row = fields.slice(fields.indexOf("Listing.unitNumber")).map((f) => values[f] ?? "");
  expect(row.filter(Boolean)).toHaveLength(5);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await (await reachAddRow(page)).click();
  await page.evaluate((t) => navigator.clipboard.writeText(t), tsv([row]));
  await page.keyboard.press("ControlOrMeta+V");
  await expect(pasteDialog(page)).toBeVisible();
  const said = pasteDialog(page).locator('[data-state="cot-bo-qua"]');
  await expect(said).toBeVisible();
  const skipped = await said.innerText();
  const check = (said: string) => {
    for (const field of THREE)
      if (!said.includes(`«${HEADER[field]}» (đã dán «${values[field]}»)`))
        throw new Error(`dan-dong-them-can: không nói bỏ ${HEADER[field]} — ${said}`);
  };
  check(skipped);
  expect(() => check(skipped.replace(`«${HEADER[FACES]}»`, ""))).toThrow(
    "dan-dong-them-can: không nói bỏ Hướng",
  );
  await pasteDialog(page)
    .getByRole("button", { name: IMPORT_COPY.apply(1, 0) })
    .click();
  await expect(toast(page).filter({ hasText: PASTE_ADD_COPY.applied(1) })).toBeVisible();
  const { id } = (
    await owner.query<{ id: string }>(
      "select listing_id as id from listing_units where company_id = $1 and upi = $2",
      [w.company, added.upi],
    )
  ).rows[0]!;
  expect(await own(id)).toEqual({ [TYPE]: NONE, [FLOOR]: NONE, [FACES]: NONE });
});

// ---- E14 · chong-tren-may-chu ----------------------------------------------------------------------------------------------

test("chong-tren-may-chu: edits that overlap on one unit end at what the database holds, and undo goes back to a saved price", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "E14 measures 1440");
  test.setTimeout(240_000);
  const PRICE = "Listing.listPrice";
  const BEDS = "Unit.bedroomsTotal";
  const CONFIRMED = "Listing.lastConfirmedAt";
  const w = await world(browser, info, "chong", { A: {} });
  const [id, code] = [w.id["A"]!, w.code["A"]!];
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  // Every save waits here until it is let go, then goes to the server or fails on the way.
  const held: ((how: "đi" | "lỗi") => void)[] = [];
  await page.route("**/api/v1/listings/*", async (route) => {
    if (route.request().method() !== "PATCH") return route.fallback();
    const how = await new Promise<"đi" | "lỗi">((go) => held.push(go));
    return how === "đi" ? route.continue() : route.fulfill({ status: 500, body: "" });
  });
  const answer = async (...how: ("đi" | "lỗi")[]) => {
    for (const one of how) {
      await expect.poll(() => held.length, { message: "không có lần lưu nào chờ" }).toBe(1);
      held.shift()!(one);
    }
  };
  const inDatabase = async () =>
    (
      await owner.query<{ price: string; beds: string | null; faces: string | null }>(
        "select list_price::text as price, bedrooms_total::text as beds, direction_faces as faces from listings where id = $1",
        [id],
      )
    ).rows[0]!;
  const priceOnCell = async (text: string) => {
    const editor = await editCell(page, code, PRICE);
    await editor.locator("input").fill(text);
    await editor.locator("input").press("Enter");
    await reads(page, id, PRICE, text, "giá vừa gõ");
  };

  // A block over a cell whose edit is still on its way: both values stand while it waits, and once both are saved.
  await choose(page, code, FACES, "Bắc");
  await selectCell(page, id, BEDS);
  await pasteText(page, "4");
  await preview(page).getByRole("button", { name: /1 ô/ }).click();
  await reads(page, id, BEDS, "4", "đang chờ");
  await reads(page, id, FACES, "Bắc", "chong-tren-may-chu: Hướng quay về giá trị cũ khi dán");
  await answer("đi", "đi");
  await expect(preview(page)).toBeHidden();
  await expect.poll(inDatabase).toMatchObject({ beds: "4", faces: "Bắc" });
  await reads(page, id, FACES, "Bắc", "sau khi lưu");

  // Two prices in a row, the first not saved: the cell keeps the second, and undo goes back to the saved one.
  await priceOnCell("4,1 tỷ");
  await priceOnCell("4,2 tỷ");
  await answer("lỗi", "đi");
  await expect.poll(async () => (await inDatabase()).price).toBe("4200000000");
  await reads(page, id, PRICE, "4,2 tỷ", "chong-tren-may-chu: giá quay về ảnh chụp cũ");
  await undo(page, "4,2 tỷ");
  await answer("đi");
  await expect.poll(async () => (await inDatabase()).price).toBe("4000000000");
  await reads(page, id, PRICE, "4 tỷ", "chong-tren-may-chu: Hoàn tác về giá chưa từng lưu");

  // What the row says now, the confirmed time included, is what the page reads again.
  const row = async () =>
    Object.fromEntries(
      await Promise.all(
        [PRICE, BEDS, TYPE, FLOOR, FACES, CONFIRMED].map(async (f) => [
          f,
          await wordsOf(cellOf(page, id, f)),
        ]),
      ),
    );
  const before = await row();
  await reload(page);
  await expect.poll(row, { message: "sau khi tải lại" }).toEqual(before);
});

// ---- E15 · doi-chu-tren-man ------------------------------------------------------------------------------------------------

test("doi-chu-tren-man: the admin gives the floor the company's own word on the settings screen, and the list agent reads it everywhere the column is named", async ({
  page,
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "E15 measures 1440");
  test.setTimeout(240_000);
  const OWN = "Lầu";
  const w = await world(browser, info, "doi-chu", {
    A: { own: { floor: "8" } },
    N: { own: { propertySubType: "Townhouse" } },
  });
  /** Every place that names the column, and the name it says there. */
  const named = async (): Promise<Record<string, string>> => {
    await openInventory(page);
    const said: Record<string, string> = {};
    said["tiêu đề"] = await page
      .locator(`${BODY} thead tr:first-child th[data-col-id="${FLOOR}"]`)
      .first()
      .evaluate((th) => {
        const title = th.cloneNode(true) as Element;
        title.querySelector('[data-slot="column-filter"]')?.remove();
        return (title.textContent ?? "").trim();
      });
    said["câu khoá"] = (await lockOf(page, w.id["N"]!, FLOOR)) ?? "";
    await openDisplay(page);
    said["Hiển thị"] = (
      await page
        .getByRole("menuitemcheckbox")
        .filter({ hasText: new RegExp(`^(${HEADER[FLOOR]}|${OWN})$`) })
        .allInnerTexts()
    ).join(", ");
    await page.keyboard.press("Escape");
    await selectCell(page, w.id["A"]!, FLOOR);
    await pasteText(page, "9");
    await expect(preview(page)).toBeVisible();
    said["hộp xem trước"] = (await preview(page).innerText()).includes(OWN) ? OWN : HEADER[FLOOR]!;
    await page.keyboard.press("Escape");
    await expect(preview(page)).toBeHidden();
    await page
      .locator(`${BODY} th[data-col-id="${FLOOR}"] [data-slot="column-filter"] input`)
      .first()
      .fill("8");
    const strip = page.locator('[data-slot="filter-strip"]');
    await expect(strip).toBeVisible();
    said["dải lọc"] = (await strip.innerText()).includes(`${OWN}:`) ? OWN : HEADER[FLOOR]!;
    return said;
  };
  const words = (name: string) => ({
    "tiêu đề": name,
    "câu khoá": `${TOWN} không có ${name}.`,
    "Hiển thị": name,
    "hộp xem trước": name,
    "dải lọc": name,
  });
  await signInWithCode(page, w.people.P.email);
  // The red twin is the same reading before the word is set: every place still says the standard one.
  expect(await named(), "trước khi đổi").toEqual(words(HEADER[FLOOR]!));

  const admin = await personPage(browser, info, w.people.S.email);
  await admin.goto("/settings/labels");
  await expect(admin.locator('[data-part="labels"][data-state="ready"]')).toBeVisible();
  await admin
    .getByRole("button", { name: label("AddCompanyLabel") })
    .first()
    .click();
  const form = admin.locator('[data-slot="label-dialog"]');
  await form.getByLabel("Khái niệm chuẩn", { exact: true }).click();
  for (const field of THREE)
    await expect(
      admin.getByRole("option", { name: HEADER[field]!, exact: true }),
      `doi-chu-tren-man: không chọn được ${HEADER[field]}`,
    ).toBeVisible();
  await admin.getByRole("option", { name: HEADER[FLOOR]!, exact: true }).click();
  await form.getByLabel("Chữ của sàn").fill(OWN);
  await form.getByRole("button", { name: label("SaveCompanyLabel"), exact: true }).click();
  await expect(form).toBeHidden();
  await admin.context().close();
  expect(await named(), "sau khi đổi").toEqual(words(OWN));
});

// ---- E13 · di-bang-ban-phim ------------------------------------------------------------------------------------------------

/** With BANG_HANG_DU_COT_ANH, where the walk puts its pictures: outside the records. */
const PICTURES = process.env["BANG_HANG_DU_COT_ANH"] && ".acceptance-runs/bang-hang-du-cot/anh";

/** Presses Tab until `target` has the focus, as a person with no mouse does; red when it never comes. */
async function tabTo(page: Page, target: Locator, what: string): Promise<void> {
  for (let i = 0; i < 160; i += 1) {
    if (await target.evaluateAll((els) => els.some((el) => el === document.activeElement))) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`di-bang-ban-phim: 160 lần Tab không tới ${what}`);
}

test("di-bang-ban-phim: with the keyboard alone, the three columns, the direction's filter and the reason of a town house's floor; the card on a phone, in light and dark", async ({
  page,
  browser,
}, info) => {
  test.skip(!["1440", "360"].includes(info.project.name), "the two widths of E13");
  test.setTimeout(300_000);
  const w = await world(browser, info, "phim", {
    A: { own: { floor: "15A", directionFaces: "Đông" } },
    N: { own: { propertySubType: "Townhouse" } },
    B: { own: { propertySubType: "Single Family Residence", directionFaces: "Đông" } },
    E: {},
    G: { at: 6 },
  });
  await signInWithCode(page, w.people.P.email);
  const selected = page.locator(`${BODY} td[data-cell-focused]`);
  /** Moves the selected cell with the arrows until it is this one. */
  const arrowTo = async (id: string, field: string) => {
    const columns = await headerIds(page);
    for (let i = 0; i < 60; i += 1) {
      const at = await selected.evaluateAll((tds) =>
        tds.map((td) => ({
          field: td.getAttribute("data-col-id"),
          id: td.closest("tr")?.getAttribute("data-row-id"),
          row: td.closest("tr")?.rowIndex ?? 0,
        })),
      );
      if (at.some((a) => a.id === id && a.field === field)) return;
      if (at.length === 0 || at[0]!.field !== field) {
        const from = at.length === 0 ? -1 : columns.indexOf(at[0]!.field ?? "");
        await page.keyboard.press(from > columns.indexOf(field) ? "ArrowLeft" : "ArrowRight");
        continue;
      }
      const goal = await page
        .locator(`${BODY} tr[data-row-id="${id}"]`)
        .first()
        .evaluate((tr) => (tr as HTMLTableRowElement).rowIndex);
      await page.keyboard.press(goal > at[0]!.row ? "ArrowDown" : "ArrowUp");
    }
    throw new Error(`di-bang-ban-phim: phím mũi tên không tới ô ${HEADER[field]}`);
  };
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const shot = async (step: string) => {
      if (!PICTURES) return;
      mkdirSync(PICTURES, { recursive: true });
      await dungYen(page);
      await chupAnh(page, { path: `${PICTURES}/E13-${info.project.name}-${scheme}-${step}.png` });
    };
    await openInventory(page);
    expect(await shownKeys(page, w)).toEqual(["A", "B", "E", "G", "N"]);
    await shot("1-dau-bang");
    if (isPhone(page)) {
      await tabTo(page, page.locator('[data-slot="phone-filter-button"]'), "nút «Lọc»");
      await page.keyboard.press("Enter");
      await expect(phoneFilterSheet(page)).toBeVisible();
    } else {
      await tabTo(page, page.locator(`${BODY} table[data-slot="data-grid-table"]`), "bảng");
      await arrowTo(w.id["A"]!, FACES);
      expect(await headerIds(page)).toEqual(expect.arrayContaining([...THREE]));
      await shot("2-ba-cot");
      await arrowTo(w.id["N"]!, FLOOR);
      const why = await lockOf(page, w.id["N"]!, FLOOR);
      expect(why).toBe(noFloor(TOWN));
      // A press shows the reason beside the cell, so the picture holds it.
      await cellOf(page, w.id["N"]!, FLOOR).click({ position: { x: 3, y: 3 } });
      await checkSaid(page, cellOf(page, w.id["N"]!, FLOOR), why, "E13 căn N");
      await shot("3-o-tang-nha-pho");
      if (PICTURES)
        writeFileSync(
          `${PICTURES}/E13-${info.project.name}-${scheme}-3-cau-ly-do.txt`,
          `${GRID_COPY.lockedPrefix}: ${why}\n`,
        );
      // Enter does not open it: the unit's record opens instead, and Escape leaves it.
      await page.keyboard.press("Enter");
      await expect(page.locator('[data-slot="record-panel"]')).toBeVisible();
      await expect(page.locator('[data-slot="cell-editor"]')).toHaveCount(0);
      await page.keyboard.press("Escape");
      await openInventory(page);
    }
    await tabTo(page, filterButton(page, FACES), "nút lọc của cột Hướng");
    await page.keyboard.press("Enter");
    await expect(popover(page), "di-bang-ban-phim: Enter không mở danh sách lọc").toBeVisible();
    await shot("4-danh-sach-huong");
    await tabTo(page, option(page, "Đông"), "«Đông»");
    await page.keyboard.press("Enter");
    await expect(option(page, "Đông")).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(popover(page)).toHaveCount(0);
    if (isPhone(page)) {
      await page.keyboard.press("Escape");
      await expect(phoneFilterSheet(page)).toHaveCount(0);
    }
    await expect.poll(() => shownKeys(page, w)).toEqual(["A", "B"]);
    await expect(
      page.locator('[data-slot="region-footer-count"]').filter({ visible: true }).first(),
    ).toContainText("2 / 5");
    await shot("5-da-loc-dong");
  }
});
