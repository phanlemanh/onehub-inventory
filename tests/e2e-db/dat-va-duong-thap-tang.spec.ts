// Row DT-8 (_acceptance/dat-va-duong-thap-tang) in the browser on this lane's Postgres, signed in for real
// (dang-nhap-vai.ts). rang/chay.sh picks the cases by the tag in their titles:
//   AC-1 (E2) at 360, 414, 1024 and 1440: the records of a town house and a villa of the MAU low-rise sample show the
//     eight land and road lines with the catalog's values, read from the sample file before any page opens (never
//     written by hand here); an apartment's record has none of the eight; a pending unit matched to the town house shows
//     the same eight lines as the catalog unit (the shape of DT-7 round 3).
//   AC-3 (E4) at 1440 and 360: on a town house's record the lot shape is changed, saved and reloaded: the new value with
//     the source «typed»; taken back to the catalog and reloaded: the catalog's value. On a unit whose catalog has no lot
//     shape, the own value taken back reads «—».
// Each check is a pure function that returns the pinned message of evals.yaml, or null; a break case beside it runs the
// function on a doctored value. Fixtures are written as the database owner with this run's nonce in every name and code,
// and removed in afterAll; everything the person does goes through the screen and /api/v1.
import type { Locator, Page, TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import type { ConceptCode } from "../../src/generated/labels";
import type { Role } from "../../src/generated/ontology";
import { EMPTY, formatArea, formatLength } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { LAND_ROAD_FIELDS, type LandRoadField } from "../../src/modules/listings";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { lowRiseSampleLand, seedLowRiseSample, type SampleLand } from "../db/can-mau";
import { signInWithCode } from "./dang-nhap-vai";
import { openInventory } from "./them-can-san";

// ---- the answers, from the sample file -------------------------------------------------------------------------------

const LOW_RISE_PROJECT = "mau-thap-tang";
/** A town house with all eight values, a villa with all eight, and a town house whose catalog has no lot shape. */
const TOWN_CODE = "LK01-02";
const VILLA_CODE = "BT01-01";
const NO_SHAPE_CODE = "LK01-03";

const LAND = lowRiseSampleLand();
const AREAS: ReadonlySet<LandRoadField> = new Set(["lotSizeArea", "buildingAreaTotal"]);
const LENGTHS: ReadonlySet<LandRoadField> = new Set(["lotWidth", "lotDepth", "roadWidth"]);

/** The words a value of `field` reads in, by the shared formats and the labels: what the record must start with. */
function wordOf(field: LandRoadField, value: number | string | undefined): string {
  if (value === undefined) return EMPTY;
  if (AREAS.has(field)) return formatArea(value as number);
  if (LENGTHS.has(field)) return formatLength(value as number);
  if (field === "lotShape") return label(`LotShape${value}` as ConceptCode);
  if (field === "roadFrontageType")
    return label(`RoadFrontage${String(value).replace(/ /g, "")}` as ConceptCode);
  return String(value);
}

type Answers = Readonly<Record<LandRoadField, string>>;

/** What the eight lines of `code` must read, from the sample file. */
function answersFor(code: string): Answers {
  const land: SampleLand | undefined = LAND.get(code);
  if (!land) throw new Error(`no land values for ${code} in the low-rise sample`);
  return Object.fromEntries(LAND_ROAD_FIELDS.map((f) => [f, wordOf(f, land[f])])) as Answers;
}

const keyOf = (field: LandRoadField): string => `Unit.${field}`;

// ---- pinned checks (evals.yaml) -------------------------------------------------------------------------------------

/** E2: the first land line on an apartment's record; null when it has none. */
function condominiumWrong(keys: readonly string[]): string | null {
  const f = LAND_ROAD_FIELDS.find((field) => keys.includes(keyOf(field)));
  return f ? `condominium record shows lot field ${f}` : null;
}

/** E2: the first land line a matched pending unit lacks against its catalog unit's; null when it keeps them all. */
function pendingWrong(keys: readonly string[]): string | null {
  const f = LAND_ROAD_FIELDS.find((field) => !keys.includes(keyOf(field)));
  return f ? `pending townhouse lost lot field ${f}` : null;
}

/** E2: the first line whose text does not start with the sample's value; null when all eight read right. */
function valuesWrong(
  code: string,
  shown: Readonly<Record<string, string | null>>,
  want: Answers,
): string | null {
  for (const f of LAND_ROAD_FIELDS) {
    const text = shown[keyOf(f)];
    if (text === null || text === undefined || !text.startsWith(want[f]))
      return `${code} lot field ${f} reads ${text ?? "nothing"}, expected ${want[f]}`;
  }
  return null;
}

/** E4: the source word after an own lot shape. */
function shapeSourceWrong(source: string): string | null {
  return source === label("SourceTyped")
    ? null
    : `lot shape source reads ${source || "none"}, expected Typed`;
}

/** E4: the lot shape after it was taken back to the catalog's. */
function shapeResetWrong(shown: string, catalog: string): string | null {
  return shown.startsWith(catalog)
    ? null
    : `lot shape after reset reads ${shown}, expected ${catalog}`;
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
      `dat-va-duong-thap-tang: ${what} left for teardown: ${(err as Error).message}\n`,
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

interface World {
  companyId: string;
  stamp: string;
  agent: { email: string; userId: string; name: string };
}

/** A company of this width with one list agent; the MAU low-rise project, with its land values, in the catalog. */
async function makeWorld(info: TestInfo, tag: string): Promise<World> {
  await seedLowRiseSample(owner);
  const stamp = `${tag}-${info.project.name}-${NONCE}`;
  const companyId = (
    await one<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn thử đất ${stamp}]`,
    ])
  ).id;
  made.companies.push(companyId);
  const role: Role = "ListAgent";
  const name = `[Tên] Đất ${role}`;
  const email = `dat-duong-${role.toLowerCase()}-${stamp}@example.test`;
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
  return { companyId, stamp, agent: { email, userId, name } };
}

/** An open listing of the company, kept by its list agent, on a catalog unit or a pending unit. */
async function openListing(w: World, on: { upi: string } | { pendingId: string }): Promise<string> {
  const id = (
    await one<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 9000000000, $2, $3) returning id::text`,
      [w.companyId, w.agent.userId, w.agent.name],
    )
  ).id;
  if ("upi" in on)
    await owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, w.companyId, on.upi],
    );
  else
    await owner.query(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
      [id, w.companyId, on.pendingId],
    );
  return id;
}

/** The upi of a unit of the MAU low-rise project by its code («LK01-02»). */
async function lowRiseUpi(code: string): Promise<string> {
  const unit = await one<{ upi: string } | undefined>(
    "select upi from catalog_units where subdivision_key = $1 and building_name || '-' || unit_number = $2",
    [LOW_RISE_PROJECT, code],
  );
  if (!unit) throw new Error(`no catalog unit ${LOW_RISE_PROJECT}/${code}`);
  return unit.upi;
}

/** The upi of one catalog apartment. */
async function apartmentUpi(): Promise<string> {
  const unit = await one<{ upi: string } | undefined>(
    "select upi from catalog_units where property_sub_type = 'Condominium' order by unit_key limit 1",
    [],
  );
  if (!unit) throw new Error("no catalog apartment");
  return unit.upi;
}

/** A pending unit of the company the catalog matched to the unit `upi`. */
async function matchedPending(w: World, code: string, upi: string): Promise<string> {
  const id = (
    await one<{ id: string }>(
      `insert into company_pending_units (company_id, raw_code, building_text, subdivision_key)
       values ($1, $2, $3, $4) returning id::text`,
      [w.companyId, code, "LK01", LOW_RISE_PROJECT],
    )
  ).id;
  await owner.query(
    `update company_pending_units set unit_key = (select unit_key from catalog_units where upi = $2), matched_at = now()
      where id = $1::uuid`,
    [id, upi],
  );
  return id;
}

// ---- the screen ------------------------------------------------------------------------------------------------------

/** Runs the test only in these projects of playwright.db.config.ts. */
function only(info: TestInfo, sizes: readonly string[]): void {
  test.skip(!sizes.includes(info.project.name), `runs at ${sizes.join(" and ")}`);
}

const record = (page: Page, id: string): Locator =>
  page.locator(`[data-slot="listing-record"][data-listing-id="${id}"]`);
const unitPart = (r: Locator): Locator => r.locator('[data-slot="listing-unit"]');
const line = (r: Locator, field: LandRoadField): Locator =>
  unitPart(r).locator(`[data-field="${keyOf(field)}"]`);

/** Opens the record of `id` from its address and waits until it is drawn. */
async function openRecord(page: Page, id: string): Promise<Locator> {
  await openInventory(page, `?record=${id}`);
  const r = record(page, id);
  await expect(r, `record ${id}`).toBeVisible({ timeout: 20_000 });
  return r;
}

/** The data-field keys of the unit section, in their order. */
const keysIn = (r: Locator): Promise<string[]> =>
  unitPart(r)
    .locator("[data-field]")
    .evaluateAll((els) => els.map((e) => e.getAttribute("data-field") ?? ""));

/** The text of each land line of the record, null where the line is not drawn. */
async function landTexts(r: Locator): Promise<Record<string, string | null>> {
  const out: Record<string, string | null> = {};
  for (const f of LAND_ROAD_FIELDS) {
    const dd = line(r, f).locator("dd");
    out[keyOf(f)] = (await dd.count()) > 0 ? (await dd.first().innerText()).trim() : null;
  }
  return out;
}

/** A choice of the edit state: the trigger opened, the option of that name pressed. */
async function choose(page: Page, trigger: Locator, name: string): Promise<void> {
  await trigger.click();
  const list = await trigger.getAttribute("aria-controls");
  const scope = list ? page.locator(`[id="${list}"]`) : page;
  await scope.getByRole("option", { name, exact: true }).click();
  await expect(trigger).toContainText(name);
}

/** The record's «Sửa», the lot shape chosen, «Lưu»; waits until the edit state has closed. */
async function editShape(page: Page, r: Locator, name: string): Promise<void> {
  await r.locator('[data-slot="record-edit"]').click();
  await choose(page, r.locator('[data-edit-field="lotShape"]'), name);
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(page.locator('[data-slot="record-edit-foot"]')).toBeHidden();
}

const sourceAfter = async (r: Locator, field: LandRoadField): Promise<string> =>
  (await line(r, field).locator('[data-slot="attribute-source"]').allInnerTexts()).join(" ").trim();

// ---- AC-1 · E2 -------------------------------------------------------------------------------------------------------

test("AC-1 · E2 · a low-rise record shows the eight land and road lines of its catalog unit", async ({
  page,
}, info) => {
  only(info, ["360", "414", "1024", "1440"]);
  test.setTimeout(240_000);
  const w = await makeWorld(info, "e2");
  const town = await openListing(w, { upi: await lowRiseUpi(TOWN_CODE) });
  const villa = await openListing(w, { upi: await lowRiseUpi(VILLA_CODE) });
  const flat = await openListing(w, { upi: await apartmentUpi() });
  const pending = await openListing(w, {
    pendingId: await matchedPending(w, `ZZ-${w.stamp}-KHOP`, await lowRiseUpi(TOWN_CODE)),
  });
  await signInWithCode(page, w.agent.email);

  for (const [id, code] of [
    [town, TOWN_CODE],
    [villa, VILLA_CODE],
  ] as const) {
    const r = await openRecord(page, id);
    expect(valuesWrong(code, await landTexts(r), answersFor(code))).toBeNull();
  }
  expect(condominiumWrong(await keysIn(await openRecord(page, flat)))).toBeNull();
  const matched = await openRecord(page, pending);
  expect(pendingWrong(await keysIn(matched))).toBeNull();
  expect(valuesWrong(TOWN_CODE, await landTexts(matched), answersFor(TOWN_CODE))).toBeNull();

  // Break: an apartment with a lot width line; a matched pending unit without its road width; a value read wrong.
  expect(condominiumWrong(["Unit.floor", "Unit.lotWidth"])).toBe(
    "condominium record shows lot field lotWidth",
  );
  expect(pendingWrong(LAND_ROAD_FIELDS.filter((f) => f !== "roadWidth").map(keyOf))).toBe(
    "pending townhouse lost lot field roadWidth",
  );
  const wrongWidth = { ...answersFor(TOWN_CODE), lotWidth: formatLength(5) };
  expect(
    valuesWrong(
      TOWN_CODE,
      Object.fromEntries(LAND_ROAD_FIELDS.map((f) => [keyOf(f), wrongWidth[f]])),
      answersFor(TOWN_CODE),
    ),
  ).toMatch(/^LK01-02 lot field lotWidth reads /);
});

// ---- AC-3 · E4 -------------------------------------------------------------------------------------------------------

test("AC-3 · E4 · an own lot shape is saved with its source and taken back to the catalog's", async ({
  page,
}, info) => {
  only(info, ["1440", "360"]);
  test.setTimeout(240_000);
  const w = await makeWorld(info, "e4");
  const town = await openListing(w, { upi: await lowRiseUpi(TOWN_CODE) });
  const noShape = await openListing(w, { upi: await lowRiseUpi(NO_SHAPE_CODE) });
  const catalogShape = answersFor(TOWN_CODE).lotShape;
  const ownShape = label("LotShapeIrregular");
  await signInWithCode(page, w.agent.email);

  // Changed, saved, reloaded: the own value with the source «typed».
  let r = await openRecord(page, town);
  await editShape(page, r, ownShape);
  r = await openRecord(page, town);
  await expect(line(r, "lotShape").locator("dd")).toContainText(ownShape);
  expect(shapeSourceWrong(await sourceAfter(r, "lotShape"))).toBeNull();

  // Taken back by the mark's «Lấy lại», reloaded: the catalog's value, no source.
  await line(r, "lotShape").locator('[data-slot="attribute-differs"]').first().click();
  await page.getByRole("button", { name: label("RevertToCatalog"), exact: true }).click();
  // The take-back is written before the reload, as in DT-7's case: a reload too soon cancels the write.
  await expect(line(r, "lotShape").locator("dd")).toContainText(catalogShape);
  r = await openRecord(page, town);
  expect(
    shapeResetWrong((await line(r, "lotShape").locator("dd").innerText()).trim(), catalogShape),
  ).toBeNull();
  await expect(line(r, "lotShape").locator('[data-slot="attribute-source"]')).toHaveCount(0);

  // A catalog with no lot shape: the own value has no mark to take back, so the edit state follows the catalog again.
  r = await openRecord(page, noShape);
  await editShape(page, r, ownShape);
  r = await openRecord(page, noShape);
  await expect(line(r, "lotShape").locator("dd")).toContainText(ownShape);
  await editShape(page, r, label("SourceCatalog"));
  r = await openRecord(page, noShape);
  // Empty after the take-back: the record leaves out an empty line outside the edit state (DT-7's rows by kind), or
  // shows «—» where it keeps one; either way, never the own value.
  // The unit's lines are drawn once its lot width shows (the sample gives LK01-03 a width but no shape).
  await expect(line(r, "lotWidth").locator("dd")).toContainText(formatLength(5));
  const emptyLine = line(r, "lotShape").locator("dd");
  expect(
    shapeResetWrong(
      (await emptyLine.count()) === 0 ? EMPTY : (await emptyLine.innerText()).trim(),
      EMPTY,
    ),
  ).toBeNull();

  // Break: the source lost on reload; the own value kept after the reset.
  expect(shapeSourceWrong("")).toBe("lot shape source reads none, expected Typed");
  expect(shapeResetWrong(ownShape, catalogShape)).toBe(
    `lot shape after reset reads ${ownShape}, expected ${catalogShape}`,
  );
});
