// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh) in the browser on this lane's Postgres, signed in for real
// (dang-nhap-vai.ts). rang/chay.sh picks the cases by the tag in their titles:
//   AC-2 (E2) at 360, 414, 1024 and 1440: a catalog apartment, a town house and a villa of the MAU catalogs, chosen in
//     the new-unit draft and opened as records (the apartment also in its edit state): no low-rise field on the
//     apartment, no apartment field on the low-rise units, and the four low-rise fields read the values of the low-rise
//     sample file, read before any page opens.
//   AC-3 (E3, browser part) at 1440: a pending unit with the MAU low-rise project and the name of one of its rows typed
//     as its building: the draft's type already reads the catalog source with the town house before anyone presses.
//   AC-4 (E4) at 1440 and 360: in the draft of a pending unit the machine fills as an apartment, choosing the town house
//     redraws the fields with no write; saved and reloaded, the record reads the town house typed by the company; on a
//     catalog unit's record the type is changed, saved, reloaded, then taken back to the catalog's.
//   AC-6 (E11) at 1440 and 360: a unit made by hand with this run's code and no type saves, is on the inventory, opens
//     with the fields of a unit of no type and an empty type, and takes the apartment type; a listing written before
//     with no type opens the same way.
//   AC-8 (E13, new part) at 1440 and 360: a buyer agent and a company admin read the four low-rise fields of a town
//     house, get no edit button, and the listing door refuses them a type change (403).
//   anh (E10): only with BO_TRUONG_ANH=1, the pictures E10 opens, each at its width and scheme; else skipped, nothing
//     written.
// Each check is a pure function that returns the pinned message of evals.yaml, or null; a break case beside it runs the
// function on a doctored value. Fixtures are written as the database owner with this run's nonce in every name and code,
// and removed in afterAll; everything the person does goes through the screen and /api/v1.
import { mkdirSync, readFileSync } from "node:fs";

import type { Locator, Page, Request, TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { UNIT_FIELD_SETS } from "../../src/generated/display";
import type { ConceptCode } from "../../src/generated/labels";
import type { Role } from "../../src/generated/ontology";
import { EMPTY } from "../../src/lib/format";
import { DIRECTION_VALUES } from "../../src/modules/catalog";
import { label } from "../../src/modules/company-config";
import { unitSectionFields, type UnitField } from "../../src/modules/listings/field-set";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { LOW_RISE_SAMPLE_FILE, seedLowRiseSample } from "../db/can-mau";
import { chupAnh } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import {
  buildingInput,
  codeInput,
  dropDraft,
  openDraft,
  recordPanel,
  saveButton,
  startByHand,
} from "./them-can-ban-nhap";
import { openInventory } from "./them-can-san";

// ---- the model's sets, as the screens key them ----------------------------------------------------------------------

/** A field's data-field on the record and the draft: the building keeps the listing's copy of its name (unit-fields.ts). */
const keyOf = (field: UnitField): string =>
  field === "buildingName" ? "Listing.buildingName" : `Unit.${field}`;
/** The fields only a low-rise unit has (E2, pinned by name). */
const LOW_RISE_ONLY = ["Unit.stories", "Unit.finishLevel", "Unit.lotPosition", "Unit.lowRiseType"];
/** The fields the model gives an apartment and not a low-rise unit: the floor, the stack. */
const APARTMENT_ONLY = (UNIT_FIELD_SETS.Apartment as readonly string[])
  .filter((f) => !(UNIT_FIELD_SETS.LowRise as readonly string[]).includes(f))
  .map((f) => `Unit.${f}`);
/** Rows of the unit section that are not fields of a set: the kind of unit and the project. */
const NOT_OF_A_SET = ["Unit.unitKind", "Listing.subdivisionName"];

type SubType = "Condominium" | "Townhouse" | "Single Family Residence";
const SUB_WORD: Readonly<Record<SubType, ConceptCode>> = {
  Condominium: "SubTypeCondominium",
  Townhouse: "SubTypeTownhouse",
  "Single Family Residence": "SubTypeSingleFamily",
};
const subWord = (s: SubType): string => label(SUB_WORD[s]);
/** How a check names a kind in its message. */
type Kind = "condominium" | "townhouse" | "villa";

// ---- the MAU low-rise sample, answers read before any page opens ---------------------------------------------------------

interface LowRiseFile {
  project: { slug: string; name: string };
  rows: {
    code: string;
    units: { number: string; type: string; stories?: number; finish?: string; lot?: string }[];
  }[];
}
const LOW_RISE = JSON.parse(readFileSync(LOW_RISE_SAMPLE_FILE, "utf8")) as LowRiseFile;
/** A town house (Attached) and a villa (SemiDetached) of the sample, by their bare codes. */
const TOWN_CODE = "LK01-01";
const VILLA_CODE = "BT01-01";
/** A second town house, for the draft picture of E10. */
const TOWN_DRAFT_CODE = "LK01-02";
/** The row whose name a pending unit types as its building (AC-3): every unit of it is a town house. */
const ONE_TYPE_ROW = "LK01";

type Answers = Readonly<Record<string, string | null>>;

/** What the record and the draft must read in the four low-rise fields of `code`, from the sample file and the labels. */
function answersFor(code: string): Answers {
  for (const row of LOW_RISE.rows)
    for (const u of row.units) {
      if (`${row.code}-${u.number}` !== code) continue;
      const word = (concept: string | null) => (concept ? label(concept as ConceptCode) : null);
      return {
        "Unit.stories": u.stories === undefined ? null : String(u.stories),
        "Unit.finishLevel": word(u.finish ? `Finish${u.finish}` : null),
        "Unit.lotPosition": word(u.lot ? `Lot${u.lot}` : null),
        "Unit.lowRiseType": word(`LowRise${u.type}`),
      };
    }
  throw new Error(`no unit ${code} in ${LOW_RISE_SAMPLE_FILE}`);
}

// ---- pinned checks (evals.yaml) -------------------------------------------------------------------------------------

/**
 * E2: a field of the other kind on a record or a draft, or (S4 round 2) an apartment field missing from an apartment's
 * set, so that an empty unit section can never pass; null when the set is clean.
 */
function kindFieldsWrong(kind: Kind, where: "record" | "draft", keys: readonly string[]) {
  if (kind === "condominium") {
    const low = keys.find((k) => LOW_RISE_ONLY.includes(k));
    if (low) return `condominium ${where} shows low-rise field ${low}`;
    const gone = APARTMENT_ONLY.find((k) => !keys.includes(k));
    return gone ? `condominium ${where} lacks apartment field ${gone}` : null;
  }
  const flat = keys.find((k) => APARTMENT_ONLY.includes(k));
  return flat ? `${kind} ${where} shows apartment field ${flat}` : null;
}

/** E2: the first low-rise field of `code` whose shown value is not the catalog's. */
function valuesWrong(code: string, read: Answers, want: Answers): string | null {
  for (const key of LOW_RISE_ONLY)
    if ((read[key] ?? null) !== (want[key] ?? null))
      return `${key} of ${code} reads ${read[key] ?? "nothing"}, expected ${want[key] ?? "nothing"}`;
  return null;
}

/** E3 (browser part): the draft's type of a pending unit typed with a one-type row. */
function filledWrong(row: string, shown: string, wanted: string): string | null {
  if (shown === wanted) return null;
  if (shown === label("SourceCatalog")) return `row ${row} of one type left empty`;
  return `row ${row} filled ${shown}, expected ${wanted}`;
}

/** E4: the field set did not follow the type just chosen (before the save). */
function switchedWrong(kind: SubType, keys: readonly string[]): string | null {
  const flat = keys.some((k) => APARTMENT_ONLY.includes(k));
  return flat || !keys.includes("Unit.stories") ? `fields of ${kind} shown only after save` : null;
}

/** The source of an own value by the words the record shows after it; «none» when it shows none. */
function sourceOf(shown: readonly string[]): string {
  const word = shown.map((s) => s.trim()).find(Boolean);
  if (!word) return "none";
  if (word === label("SourceTyped")) return "Typed";
  if (word === label("SourceFile")) return "File";
  if (word === label("SourceCatalog")) return "Catalog";
  return word;
}

/** E4: the type's source after a reload. */
const typeSourceWrong = (source: string): string | null =>
  source === "Typed" ? null : `type source reads ${source}, expected Typed`;

/** E11: the record of a unit with no type did not open. */
const openWrong = (code: string, opened: boolean): string | null =>
  opened ? null : `record of ${code} failed to open`;

/** What a role met on a town house's record and at the save door, and what the listing holds after. */
interface RoleSeen {
  keys: readonly string[];
  editButtons: number;
  status: number;
  ownType: string | null;
  ownSource: string | null;
}

/**
 * E13, rights as today (the owner's answer to h-160, «a»): both roles read the four low-rise fields; a buyer agent holds
 * updateListing, so it has the edit and its type change is written as its own, «Typed»; a company admin does not, so it
 * has no edit, the door answers 403 and the listing keeps no own type.
 */
function roleWrong(role: "BuyerAgent" | "CompanyAdmin", seen: RoleSeen): string | null {
  const missing = LOW_RISE_ONLY.find((k) => !seen.keys.includes(k));
  if (missing) return `${role} record lacks low-rise field ${missing}`;
  if (role === "BuyerAgent") {
    const kept =
      seen.status === 200 && seen.ownType === "Condominium" && seen.ownSource === "Typed";
    return seen.editButtons > 0 && kept ? null : "buyer agent lost the edit of the type";
  }
  const refused = seen.editButtons === 0 && seen.status === 403 && seen.ownType === null;
  return refused ? null : "company admin can edit the type";
}

// ---- fixtures, as the database owner -------------------------------------------------------------------------------

const NONCE = `${Date.now().toString(36)}-${process.pid}`;
const made = { companies: [] as string[], users: [] as string[] };

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await cleanUp();
  await owner.end();
});

async function one<T>(text: string, values: unknown[]): Promise<T> {
  return (await owner.query(text, values)).rows[0] as T;
}

/** Runs `statements` in one transaction; on a refusal it rolls back and says so (teardown drops the database anyway). */
async function inOneGo(what: string, statements: readonly [string, unknown[]][]): Promise<void> {
  try {
    await owner.query("begin");
    for (const [text, values] of statements) await owner.query(text, values);
    await owner.query("commit");
  } catch (err) {
    await owner.query("rollback");
    process.stderr.write(
      `bo-truong-theo-loai-hinh: ${what} left for teardown: ${(err as Error).message}\n`,
    );
  }
}

/** Removes what this file wrote: its companies with their listings and pending units, then its people. */
async function cleanUp(): Promise<void> {
  const ids = [made.companies];
  await inOneGo("companies", [
    ["delete from listing_units where company_id = any($1::uuid[])", ids],
    ["delete from listing_pending_units where company_id = any($1::uuid[])", ids],
    ["delete from listings where company_id = any($1::uuid[])", ids],
    ["delete from company_pending_units where company_id = any($1::uuid[])", ids],
    ["delete from company_members where company_id = any($1::uuid[])", ids],
    ["delete from companies where id = any($1::uuid[])", ids],
  ]);
  await inOneGo("people", [
    ["delete from identity.users where id = any($1::uuid[])", [made.users]],
  ]);
}

interface Person {
  email: string;
  userId: string;
  name: string;
}

interface World {
  companyId: string;
  stamp: string;
  people: Partial<Record<Role, Person>>;
}

/** A company of this width with one person per role asked; the MAU low-rise project in the shared catalog. */
async function makeWorld(info: TestInfo, tag: string, roles: readonly Role[]): Promise<World> {
  await seedLowRiseSample(owner);
  const stamp = `${tag}-${info.project.name}-${NONCE}`;
  const companyId = (
    await one<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn thử loại hình ${stamp}]`,
    ])
  ).id;
  made.companies.push(companyId);
  const people: Partial<Record<Role, Person>> = {};
  for (const role of roles) {
    const name = `[Tên] Loại hình ${role}`;
    const email = `loai-hinh-${role.toLowerCase()}-${stamp}@example.test`;
    const userId = (
      await one<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, name],
      )
    ).id;
    made.users.push(userId);
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [companyId, userId, name, [role]],
    );
    people[role] = { email, userId, name };
  }
  return { companyId, stamp, people };
}

/** An open listing of the company on a catalog unit or a pending unit, kept by its list agent when there is one. */
async function openListing(w: World, on: { upi: string } | { pendingId: string }): Promise<string> {
  const agent = w.people.ListAgent;
  const id = (
    await one<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 9000000000, $2, $3) returning id::text`,
      [w.companyId, agent?.userId ?? null, agent?.name ?? null],
    )
  ).id;
  if ("upi" in on)
    await owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, w.companyId, on.upi],
    );
  else
    await owner.query(
      `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
       values ($1, $2, $3, true)`,
      [id, w.companyId, on.pendingId],
    );
  return id;
}

/** A pending unit of the company: a code, and the building and project typed for it when given. */
async function pendingUnit(
  w: World,
  code: string,
  at: { building?: string; project?: string } = {},
): Promise<string> {
  return (
    await one<{ id: string }>(
      `insert into company_pending_units (company_id, raw_code, building_text, subdivision_key)
       values ($1, $2, $3, $4) returning id::text`,
      [w.companyId, code, at.building ?? null, at.project ?? null],
    )
  ).id;
}

interface CatalogUnit {
  upi: string;
  /** The bare original code a person types. */
  code: string;
}

/** A catalog apartment with a floor whose bare code names it alone (the draft's search then chooses it by itself). */
async function apartment(skip = 0): Promise<CatalogUnit> {
  const unit = await one<CatalogUnit | undefined>(
    `select u.upi, split_part(a.value, '/', 2) as code
       from catalog_units u
       join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
      where u.property_sub_type = 'Condominium' and u.floor is not null
        and (select count(*) from catalog_aliases b
              where b.kind = 'ma_goc' and split_part(b.value, '/', 2) = split_part(a.value, '/', 2)) = 1
      order by u.unit_key offset $1 limit 1`,
    [skip],
  );
  if (!unit) throw new Error("no catalog apartment with a code of its own");
  return unit;
}

/** A unit of the MAU low-rise project by its code («LK01-01»). */
async function lowRise(code: string): Promise<CatalogUnit> {
  const unit = await one<{ upi: string } | undefined>(
    "select upi from catalog_units where subdivision_key = $1 and building_name || '-' || unit_number = $2",
    [LOW_RISE.project.slug, code],
  );
  if (!unit) throw new Error(`no catalog unit ${LOW_RISE.project.slug}/${code}`);
  return { upi: unit.upi, code };
}

/** A building of the catalog where every unit is an apartment: a pending unit typed with it is guessed one (Hỏi-4 a). */
async function apartmentTower(): Promise<{ project: string; building: string }> {
  const tower = await one<{ project: string; building: string } | undefined>(
    `select subdivision_key as project, building_name as building from catalog_units
      group by subdivision_key, building_name
     having bool_and(property_sub_type = 'Condominium') and count(*) > 1
      order by subdivision_key, building_name limit 1`,
    [],
  );
  if (!tower) throw new Error("no catalog building of apartments only");
  return tower;
}

const listingRow = (id: string) =>
  one<{
    standard_status: string;
    property_sub_type: string | null;
    property_sub_type_source: string | null;
    version: number;
  }>(
    "select standard_status, property_sub_type, property_sub_type_source, version from listings where id = $1",
    [id],
  );

// ---- the screen ------------------------------------------------------------------------------------------------------

/** Runs the test only in these projects of playwright.db.config.ts. */
function only(info: TestInfo, sizes: readonly string[]): void {
  test.skip(!sizes.includes(info.project.name), `runs at ${sizes.join(" and ")}`);
}

const record = (page: Page, id: string): Locator =>
  page.locator(`[data-slot="listing-record"][data-listing-id="${id}"]`);
const unitPart = (r: Locator): Locator => r.locator('[data-slot="listing-unit"]');
const typeRow = (r: Locator): Locator => unitPart(r).locator('[data-field="Unit.propertySubType"]');
const draftUnit = (page: Page): Locator => page.locator('[data-slot="draft-unit"]');
const draftType = (page: Page): Locator => page.locator('[data-draft-field="propertySubType"]');

/** The data-field keys inside `scope`, in their order; the kind of unit and the project left out. */
async function keysIn(scope: Locator): Promise<string[]> {
  const keys = await scope
    .locator("[data-field]")
    .evaluateAll((els) => els.map((e) => e.getAttribute("data-field") ?? ""));
  return keys.filter((k) => k !== "" && !NOT_OF_A_SET.includes(k));
}

/** Opens the record of `id` from its address, or null when it does not come up. */
async function tryRecord(page: Page, id: string): Promise<Locator | null> {
  await openInventory(page, `?record=${id}`);
  const r = record(page, id);
  const shown = await r.waitFor({ state: "visible", timeout: 20_000 }).then(
    () => true,
    () => false,
  );
  return shown ? r : null;
}

async function openRecord(page: Page, id: string): Promise<Locator> {
  const r = await tryRecord(page, id);
  expect(r, `record ${id}`).not.toBeNull();
  return r!;
}

/** The value of each low-rise field: the record's text, or the draft's read row; null where the row is not drawn. */
async function lowRiseValues(scope: Locator, where: "record" | "draft"): Promise<Answers> {
  const out: Record<string, string | null> = {};
  for (const key of LOW_RISE_ONLY) {
    const cell = scope.locator(
      `[data-field="${key}"] ${where === "record" ? "dd" : '[data-slot="record-field-text"]'}`,
    );
    out[key] = (await cell.count()) > 0 ? (await cell.first().innerText()).trim() : null;
  }
  return out;
}

/** Picks the option `name` in a Base UI select, within the list its trigger names (another may offer the same words). */
async function choose(page: Page, trigger: Locator, name: string): Promise<void> {
  await trigger.click();
  const list = await trigger.getAttribute("aria-controls");
  const scope = list ? page.locator(`[id="${list}"]`) : page;
  await scope.getByRole("option", { name, exact: true }).click();
  await expect(trigger).toContainText(name);
}

/** Every POST and PATCH to /api/v1 the page sends from now on. */
function watchWrites(page: Page): Request[] {
  const sent: Request[] = [];
  page.on("request", (r) => {
    if (["POST", "PATCH"].includes(r.method()) && new URL(r.url()).pathname.startsWith("/api/v1/"))
      sent.push(r);
  });
  return sent;
}

/**
 * Types a code in the draft and waits until the draft chose that one unit (its rows are drawn). A bare low-rise code
 * finds no unit without a project (catalog/resolve.ts, «needs project»): as a person does today, the draft takes it
 * from the near codes of a neighbour in its row, `<unit> · <row> · <complex>`.
 */
async function chooseInDraft(
  page: Page,
  code: string,
  how: "catalog" | "pending" | "low-rise" = "catalog",
): Promise<void> {
  if (how === "low-rise") {
    const [row, unit] = code.split("-") as [string, string];
    await codeInput(page).fill(`${row}-${unit === "01" ? "02" : "01"}`);
    await page.getByRole("option", { name: new RegExp(`^${unit} · ${row} · `) }).click();
  } else await codeInput(page).fill(code);
  const row = how === "pending" ? "Listing.unitNumber" : "Listing.buildingName";
  await expect(draftUnit(page).locator(`[data-field="${row}"]`)).toBeVisible();
}

/** The record's one «Sửa», a type chosen, its «Lưu»; waits until the edit state has closed. */
async function editType(page: Page, r: Locator, to: SubType): Promise<void> {
  await r.locator('[data-slot="record-edit"]').click();
  await choose(page, r.locator('[data-edit-field="propertySubType"]'), subWord(to));
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(page.locator('[data-slot="record-edit-foot"]')).toBeHidden();
}

// ---- AC-2 · E2 -------------------------------------------------------------------------------------------------------

interface Case {
  kind: Kind;
  unit: CatalogUnit;
  answers: Answers | null;
}

test("AC-2 · fields by type", async ({ page }, info) => {
  test.setTimeout(240_000);
  const w = await makeWorld(info, "ac2", ["ListAgent"]);
  const cases: Case[] = [
    { kind: "condominium", unit: await apartment(), answers: null },
    { kind: "townhouse", unit: await lowRise(TOWN_CODE), answers: answersFor(TOWN_CODE) },
    { kind: "villa", unit: await lowRise(VILLA_CODE), answers: answersFor(VILLA_CODE) },
  ];
  await signInWithCode(page, w.people.ListAgent!.email);
  await openInventory(page);

  // The new-unit draft: each unit chosen by its code, before the company has a listing on it.
  for (const c of cases) {
    await openDraft(page);
    await chooseInDraft(page, c.unit.code, c.kind === "condominium" ? "catalog" : "low-rise");
    expect(kindFieldsWrong(c.kind, "draft", await keysIn(draftUnit(page)))).toBeNull();
    if (c.answers)
      expect(
        valuesWrong(c.unit.code, await lowRiseValues(draftUnit(page), "draft"), c.answers),
      ).toBeNull();
    await dropDraft(page);
  }

  // The records of the same three units.
  for (const c of cases) {
    const r = await openRecord(page, await openListing(w, { upi: c.unit.upi }));
    expect(kindFieldsWrong(c.kind, "record", await keysIn(unitPart(r)))).toBeNull();
    if (c.answers)
      expect(
        valuesWrong(c.unit.code, await lowRiseValues(unitPart(r), "record"), c.answers),
      ).toBeNull();
    if (c.kind !== "condominium") continue;
    // The apartment's edit state draws no low-rise input either.
    await r.locator('[data-slot="record-edit"]').click();
    const edit = r.locator('[data-slot="record-edit-unit"]');
    await expect(edit).toBeVisible();
    expect(kindFieldsWrong(c.kind, "record", await keysIn(edit))).toBeNull();
    await page.locator('[data-slot="record-edit-cancel"]').click();
    await expect(edit).toHaveCount(0);
  }

  // Break: the filter by kind dropped, a floor drawn for a town house, a catalog value read wrong.
  expect(kindFieldsWrong("condominium", "record", ["Unit.floor", "Unit.stories"])).toBe(
    "condominium record shows low-rise field Unit.stories",
  );
  expect(kindFieldsWrong("townhouse", "record", ["Unit.stories", "Unit.floor"])).toBe(
    "townhouse record shows apartment field Unit.floor",
  );
  expect(kindFieldsWrong("condominium", "draft", [])).toBe(
    `condominium draft lacks apartment field ${APARTMENT_ONLY[0]}`,
  );
  const town = answersFor(TOWN_CODE);
  const wrong = { ...town, "Unit.finishLevel": label("FinishFinished") };
  expect(valuesWrong(TOWN_CODE, wrong, town)).toBe(
    `Unit.finishLevel of ${TOWN_CODE} reads ${label("FinishFinished")}, expected ${town["Unit.finishLevel"]}`,
  );
});

// ---- AC-3 · E3, browser part ---------------------------------------------------------------------------------------

test("AC-3 · the draft of a pending unit typed with a one-type row reads the town house", async ({
  page,
}, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "ac3", ["ListAgent"]);
  const code = `ZZ-${w.stamp}-DAY`;
  await pendingUnit(w, code, { building: ONE_TYPE_ROW, project: LOW_RISE.project.slug });
  await signInWithCode(page, w.people.ListAgent!.email);
  await openInventory(page);
  await openDraft(page);
  await chooseInDraft(page, code, "pending");
  // Read before anyone presses the select: the choice that follows the catalog, with the machine's town house.
  const wanted = `${label("SourceCatalog")} · ${subWord("Townhouse")}`;
  await expect
    .poll(async () => filledWrong(ONE_TYPE_ROW, (await draftType(page).innerText()).trim(), wanted))
    .toBeNull();
  expect(kindFieldsWrong("townhouse", "draft", await keysIn(draftUnit(page)))).toBeNull();
  await dropDraft(page);

  // Break: nothing filled, or the wrong type filled.
  expect(filledWrong(ONE_TYPE_ROW, label("SourceCatalog"), wanted)).toBe(
    `row ${ONE_TYPE_ROW} of one type left empty`,
  );
  const flat = `${label("SourceCatalog")} · ${subWord("Condominium")}`;
  expect(filledWrong(ONE_TYPE_ROW, flat, wanted)).toBe(
    `row ${ONE_TYPE_ROW} filled ${flat}, expected ${wanted}`,
  );
});

/** E3 (S4 round 1): a pending unit matched to a catalog unit reads that unit's own type, never its row's guess. */
function matchedWrong(shown: string, wanted: string): string | null {
  return shown === wanted
    ? null
    : `matched pending unit read ${shown}, expected its catalog unit's ${wanted}`;
}

test("AC-3 · a pending unit matched to a catalog apartment keeps the apartment, draft and add door alike", async ({
  page,
}, info) => {
  only(info, ["1440"]);
  const w = await makeWorld(info, "ac3k", ["ListAgent"]);
  const flat = await apartment(1);
  const code = `ZZ-${w.stamp}-KHOP`;
  // Typed with the one-type row of town houses, so a guess around it would say Townhouse; matched to an apartment.
  const pendingId = await pendingUnit(w, code, {
    building: ONE_TYPE_ROW,
    project: LOW_RISE.project.slug,
  });
  await one(
    `update company_pending_units set unit_key = (select unit_key from catalog_units where upi = $2), matched_at = now()
      where id = $1::uuid returning id`,
    [pendingId, flat.upi],
  );
  await signInWithCode(page, w.people.ListAgent!.email);
  await openInventory(page);
  await openDraft(page);
  await chooseInDraft(page, code, "pending");
  const wanted = `${label("SourceCatalog")} · ${subWord("Condominium")}`;
  await expect
    .poll(async () => matchedWrong((await draftType(page).innerText()).trim(), wanted))
    .toBeNull();
  // The add door keeps what the draft keeps for that type: a floor typed for the apartment is saved.
  await page.locator("#draft-unit-floor").fill("7");
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const id = await recordPanel(page).getAttribute("data-record-id");
  const saved = await one<{ floor: string | null }>("select floor from listings where id = $1", [
    id,
  ]);
  expect(saved.floor, "the floor typed for the matched apartment").toBe("7");

  // Break: the row's guess read in place of the catalog unit's own type.
  const guessed = `${label("SourceCatalog")} · ${subWord("Townhouse")}`;
  expect(matchedWrong(guessed, wanted)).toBe(
    `matched pending unit read ${guessed}, expected its catalog unit's ${wanted}`,
  );
});

// ---- AC-4 · E4 -------------------------------------------------------------------------------------------------------

test("AC-4 · change the type", async ({ page }, info) => {
  only(info, ["1440", "360"]);
  test.setTimeout(240_000);
  const w = await makeWorld(info, "ac4", ["ListAgent"]);
  const tower = await apartmentTower();
  const code = `ZZ-${w.stamp}-CH`;
  await pendingUnit(w, code, tower);
  const flat = await apartment();
  const listed = await openListing(w, { upi: flat.upi });
  await signInWithCode(page, w.people.ListAgent!.email);
  await openInventory(page);

  // The draft: the machine filled an apartment; the town house redraws the fields before any write.
  const writes = watchWrites(page);
  await openDraft(page);
  await chooseInDraft(page, code, "pending");
  await expect(draftUnit(page).locator('[data-field="Unit.floor"]')).toBeVisible();
  await choose(page, draftType(page), subWord("Townhouse"));
  await expect
    .poll(async () => switchedWrong("Townhouse", await keysIn(draftUnit(page))), {
      timeout: 3_000,
    })
    .toBeNull();
  expect(writes.length, "writes before «save»").toBe(0);
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  // Positive control (S4 round 2): the watcher sees the save's own write, so the zero above is a measured zero.
  expect(writes.length, "the save's write is seen").toBeGreaterThanOrEqual(1);
  const id = await recordPanel(page).getAttribute("data-record-id");
  expect(id, "the new listing").toBeTruthy();

  // Reloaded: the town house, typed by the company, as the server returns it.
  let r = await openRecord(page, id!);
  await expect(typeRow(r).locator("dd")).toContainText(subWord("Townhouse"));
  const source = sourceOf(
    await typeRow(r).locator('[data-slot="attribute-source"]').allInnerTexts(),
  );
  expect(typeSourceWrong(source)).toBeNull();

  // A catalog unit's record: changed, saved and reloaded, then taken back to the catalog's type.
  r = await openRecord(page, listed);
  await editType(page, r, "Townhouse");
  r = await openRecord(page, listed);
  await expect(typeRow(r).locator("dd")).toContainText(subWord("Townhouse"));
  await typeRow(r).locator('[data-slot="attribute-differs"]').first().click();
  await page.getByRole("button", { name: label("RevertToCatalog"), exact: true }).click();
  await expect(typeRow(r).locator("dd")).toContainText(subWord("Condominium"));
  r = await openRecord(page, listed);
  await expect(typeRow(r).locator("dd")).toContainText(subWord("Condominium"));
  await expect(typeRow(r).locator('[data-slot="attribute-source"]')).toHaveCount(0);

  // Break: the set redrawn only after the save; the source lost.
  expect(switchedWrong("Townhouse", ["Unit.livingArea", "Unit.floor"])).toBe(
    "fields of Townhouse shown only after save",
  );
  expect(typeSourceWrong(sourceOf([]))).toBe("type source reads none, expected Typed");
});

// ---- AC-6 · E11 ------------------------------------------------------------------------------------------------------

test("AC-6 · unknown type opens", async ({ page }, info) => {
  only(info, ["1440", "360"]);
  test.setTimeout(240_000);
  const w = await makeWorld(info, "ac6", ["ListAgent"]);
  const before = `ZZ-${w.stamp}-CU`;
  const earlier = await openListing(w, {
    pendingId: await pendingUnit(w, before, { building: "[Toà] ZZ" }),
  });
  const code = `ZZ-${w.stamp}-TAY`;
  await signInWithCode(page, w.people.ListAgent!.email);
  await openInventory(page);

  // A unit made by hand: its building, an area and a direction, no type.
  await openDraft(page);
  await startByHand(page, code);
  await buildingInput(page).fill("[Toà] ZZ");
  await page.locator('[data-draft-field="livingArea"]').fill("72,5");
  await choose(page, page.locator('[data-draft-field="directionFaces"]'), DIRECTION_VALUES[0]);
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const id = (await recordPanel(page).getAttribute("data-record-id"))!;
  expect(await listingRow(id)).toMatchObject({
    standard_status: "Incomplete",
    property_sub_type: null,
  });
  await openInventory(page, "?status=Incomplete");
  await expect(page.locator(`[data-row-id="${id}"]`).first()).toBeVisible();

  // Reloaded: the record opens with the fields of a unit of no type, its type empty.
  let r = await tryRecord(page, id);
  expect(openWrong(code, r !== null)).toBeNull();
  expect(await keysIn(unitPart(r!))).toEqual(unitSectionFields(null).map(keyOf));
  // An empty unit value reads the empty mark of the unit part (unit-fields.ts, shownValue), not «Chưa có».
  await expect(typeRow(r!).locator("dd")).toHaveText(EMPTY);
  await editType(page, r!, "Condominium");
  r = await openRecord(page, id);
  await expect(typeRow(r).locator("dd")).toContainText(subWord("Condominium"));

  // A listing written before this row, with no type, opens the same way.
  const old = await tryRecord(page, earlier);
  expect(openWrong(before, old !== null)).toBeNull();
  await expect(typeRow(old!).locator("dd")).toHaveText(EMPTY);

  // Break: a record that throws on a missing type.
  expect(openWrong(code, false)).toBe(`record of ${code} failed to open`);
});

// ---- AC-8 · E13, new part --------------------------------------------------------------------------------------------

test("AC-8 · roles", async ({ page }, info) => {
  only(info, ["1440", "360"]);
  test.setTimeout(240_000);
  const w = await makeWorld(info, "ac8", ["ListAgent", "BuyerAgent", "CompanyAdmin"]);
  // One listing for each role, on its own town house: a write one role was let through never changes what the next
  // role opens.
  const of = {
    BuyerAgent: await openListing(w, { upi: (await lowRise(TOWN_CODE)).upi }),
    CompanyAdmin: await openListing(w, { upi: (await lowRise(TOWN_DRAFT_CODE)).upi }),
  } as const;
  for (const role of ["BuyerAgent", "CompanyAdmin"] as const) {
    const id = of[role];
    await signInWithCode(page, w.people[role]!.email);
    const r = await openRecord(page, id);
    const keys = await keysIn(unitPart(r));
    const editButtons = await r.locator('[data-slot="record-edit"]').count();
    const { version } = await listingRow(id);
    const answer = await page.request.patch(`/api/v1/listings/${id}`, {
      data: { version, change: { field: "unitAttributes", propertySubType: "Condominium" } },
    });
    const after = await listingRow(id);
    const seen: RoleSeen = {
      keys,
      editButtons,
      status: answer.status(),
      ownType: after.property_sub_type,
      ownSource: after.property_sub_type_source,
    };
    expect.soft(roleWrong(role, seen), role).toBeNull();
    await page.context().clearCookies();
  }

  // Break: the edit opened to a company admin; the edit taken from a buyer agent, at the button or at the door.
  const admin: RoleSeen = {
    keys: LOW_RISE_ONLY,
    editButtons: 0,
    status: 403,
    ownType: null,
    ownSource: null,
  };
  expect(roleWrong("CompanyAdmin", admin)).toBeNull();
  expect(roleWrong("CompanyAdmin", { ...admin, editButtons: 1 })).toBe(
    "company admin can edit the type",
  );
  expect(roleWrong("CompanyAdmin", { ...admin, status: 200, ownType: "Condominium" })).toBe(
    "company admin can edit the type",
  );
  const buyer: RoleSeen = {
    keys: LOW_RISE_ONLY,
    editButtons: 1,
    status: 200,
    ownType: "Condominium",
    ownSource: "Typed",
  };
  expect(roleWrong("BuyerAgent", buyer)).toBeNull();
  expect(roleWrong("BuyerAgent", { ...buyer, editButtons: 0 })).toBe(
    "buyer agent lost the edit of the type",
  );
  expect(roleWrong("BuyerAgent", { ...buyer, status: 403, ownType: null, ownSource: null })).toBe(
    "buyer agent lost the edit of the type",
  );
});

// ---- pictures of E10, only with BO_TRUONG_ANH=1 -------------------------------------------------------------------------

type Scheme = "light" | "dark";
const BOTH: readonly Scheme[] = ["light", "dark"];
const LIGHT: readonly Scheme[] = ["light"];
/** Each picture E10 opens: the widths it is taken at, and in which schemes. */
const PICTURES: Readonly<Record<string, Readonly<Partial<Record<string, readonly Scheme[]>>>>> = {
  "ho-so-can-ho": { "360": BOTH, "1440": BOTH },
  "ho-so-nha-pho": { "360": BOTH, "1440": BOTH },
  "ho-so-biet-thu": { "1440": LIGHT },
  "ban-nhap-nha-pho": { "1440": LIGHT },
  "ban-nhap-chua-ro": { "1440": LIGHT },
  "ho-so-chua-ro": { "414": LIGHT },
  // S4 round 2: where the type of a unit of no kind is chosen (AC-6), «Loại hình» pressed in «Còn thiếu», its list open.
  "ho-so-chua-ro-chon": { "414": LIGHT },
};

/** The record's evidence folder when the pictures are asked for, else null: no other case writes into the record. */
function evidenceDir(): string | null {
  if (process.env["BO_TRUONG_ANH"] !== "1") return null;
  return "_acceptance/bo-truong-theo-loai-hinh/evidence";
}

/** Waits until nothing on the page moves: a half-faded panel reads wrong colours. */
async function still(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
}

/** Takes `<name>-<width>-<sang|toi>.png` in each scheme this width has; nothing when it has none. */
async function picture(page: Page, info: TestInfo, dir: string, name: string): Promise<void> {
  for (const scheme of PICTURES[name]?.[info.project.name] ?? []) {
    await page.emulateMedia({ colorScheme: scheme });
    await still(page);
    const tail = scheme === "dark" ? "toi" : "sang";
    await chupAnh(page, { path: `${dir}/${name}-${info.project.name}-${tail}.png` });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test("anh · pictures of the records and drafts by type", async ({ page }, info) => {
  const dir = evidenceDir();
  test.skip(!dir, "pictures only with BO_TRUONG_ANH=1");
  const width = info.project.name;
  test.skip(!Object.values(PICTURES).some((p) => p[width]), `no picture at ${width}`);
  test.setTimeout(240_000);
  mkdirSync(dir!, { recursive: true });
  const w = await makeWorld(info, "anh", ["ListAgent"]);
  const records: Readonly<Record<string, string>> = {
    "ho-so-can-ho": await openListing(w, { upi: (await apartment()).upi }),
    "ho-so-nha-pho": await openListing(w, { upi: (await lowRise(TOWN_CODE)).upi }),
    "ho-so-biet-thu": await openListing(w, { upi: (await lowRise(VILLA_CODE)).upi }),
    "ho-so-chua-ro": await openListing(w, {
      pendingId: await pendingUnit(w, `ZZ-${w.stamp}-CU`, { building: "[Toà] ZZ" }),
    }),
  };
  await signInWithCode(page, w.people.ListAgent!.email);
  for (const [name, id] of Object.entries(records)) {
    if (!PICTURES[name]?.[width]) continue;
    const r = await openRecord(page, id);
    await picture(page, info, dir!, name);
    if (name !== "ho-so-chua-ro" || !PICTURES["ho-so-chua-ro-chon"]?.[width]) continue;
    await r.locator('[data-slot="missing-part"][data-part="propertySubType"]').click();
    const chooser = r.locator('[data-edit-field="propertySubType"]');
    await expect(chooser).toBeFocused();
    await chooser.click();
    await expect(page.getByRole("option", { name: subWord("Condominium") })).toBeVisible();
    await picture(page, info, dir!, "ho-so-chua-ro-chon");
    await page.keyboard.press("Escape");
    await page.locator('[data-slot="record-edit-cancel"]').click();
  }
  if (PICTURES["ban-nhap-nha-pho"]?.[width]) {
    await openInventory(page);
    await openDraft(page);
    await chooseInDraft(page, TOWN_DRAFT_CODE, "low-rise");
    await picture(page, info, dir!, "ban-nhap-nha-pho");
    await dropDraft(page);
  }
  if (PICTURES["ban-nhap-chua-ro"]?.[width]) {
    await openInventory(page);
    await openDraft(page);
    await startByHand(page, `ZZ-${w.stamp}-TAY`);
    await picture(page, info, dir!, "ban-nhap-chua-ro");
    await dropDraft(page);
  }
});
