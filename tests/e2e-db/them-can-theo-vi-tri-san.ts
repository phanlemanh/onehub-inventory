// The test company of row DT-6 (tests/e2e-db/them-can-theo-vi-tri.spec.ts): no listing of its own, and two projects of the
// shared catalog made for this one test. Their names carry the test's mark, one word nobody else has, so a search by words
// answers with this test's places alone. Below it, where the three fields are on the page, how a person fills them, and the
// checks whose red sentence evals.yaml pins. Test data only: `[MAU]`, `[Tên]`, example.test.
import { randomBytes, randomInt } from "node:crypto";

import { expect, type Locator, type Page, type Request } from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { mintKey } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { label } from "../../src/modules/company-config";
import { placeText } from "../../src/modules/listings/unit-place";

import { buildingInput, isAdd, saveButton, unitTextInput } from "./them-can-ban-nhap";
import { openListing, owner, rows, type World } from "./them-can-san";
import { emptyWorld } from "./them-can-tren-luoi-san";

export interface Places {
  w: World;
  /** The word both project names end with. */
  mark: string;
  star: { slug: string; name: string };
  isle: { slug: string; name: string };
  /** A low-rise row that is in both projects, under one name. */
  row: string;
  /** The UPI of a unit made here. */
  upi: (project: "star" | "isle", tower: string, number: string) => string;
}

let made = 0;

/**
 * Two projects: «S1.05» stands in both, «S1.06» in the first alone, and one low-rise row in both with a unit of the same
 * number. «S1.05» of the first has ten units, more than a list shows.
 */
export async function placesWorld(tag: string, roles: readonly Role[]): Promise<Places> {
  made += 1;
  const w = await emptyWorld(tag, roles);
  const mark = `m${tag}${made}${Date.now().toString(36)}`;
  const star = { slug: `mau-sao-${mark}`, name: `[MAU] Phố Sao ${mark}` };
  const isle = { slug: `mau-dao-${mark}`, name: `[MAU] Đảo Xanh ${mark}` };
  const letter = () => String.fromCharCode(65 + randomInt(26));
  const row = `${letter()}${letter()}${letter()}${randomInt(100, 1000)}`;
  const key = (prefix: "bld" | "unt") => mintKey(prefix, Date.now(), [...randomBytes(16)]);
  const towers = [
    {
      project: star,
      name: "S1.05",
      units: ["1260", ...Array.from({ length: 9 }, (_, i) => `070${i + 1}`)],
      type: "Condominium" as const,
    },
    { project: star, name: "S1.06", units: ["1260"], type: "Condominium" as const },
    { project: isle, name: "S1.05", units: ["0701"], type: "Condominium" as const },
    { project: star, name: row, units: ["12"], type: "Townhouse" as const },
    { project: isle, name: row, units: ["12", "15"], type: "Townhouse" as const },
  ].map((t) => ({ ...t, buildingKey: key("bld") }));
  const upiOf = (slug: string, tower: string, number: string) => `${slug}:${tower}:${number}`;
  const statements = catalogLoadStatements({
    subdivisions: [star, isle],
    complexes: [],
    buildings: towers.map((t) => ({
      buildingKey: t.buildingKey,
      subdivisionKey: t.project.slug,
      buildingName: t.name,
      upi: `${t.project.slug}:${t.name}`,
    })),
    stacks: [],
    units: towers.flatMap((t) =>
      t.units.map((number) => ({
        unitKey: key("unt"),
        upi: upiOf(t.project.slug, t.name, number),
        subdivisionKey: t.project.slug,
        buildingKey: t.buildingKey,
        buildingName: t.name,
        unitNumber: number,
        propertyType: "Residential" as const,
        propertySubType: t.type,
      })),
    ),
    aliases: [],
  });
  for (const s of statements) await owner().query(s.text, s.values);
  return {
    w,
    mark,
    star,
    isle,
    row,
    upi: (project, tower, number) =>
      upiOf(project === "star" ? star.slug : isle.slug, tower, number),
  };
}

/** The key of a catalog unit, for a company's own code or a matched waiting unit. */
export const unitKeyOf = async (upi: string): Promise<string> =>
  (await rows<{ unit_key: string }>("select unit_key from catalog_units where upi = $1", [upi]))[0]!
    .unit_key;

/** A waiting unit of the company at a place of a catalog project. */
export async function waitingAt(
  w: World,
  code: string,
  at: { project: string; building?: string; unit?: string; unitKey?: string },
): Promise<string> {
  return (
    await rows<{ id: string }>(
      `insert into company_pending_units (company_id, raw_code, building_text, unit_text, subdivision_key, unit_key, matched_at)
       values ($1, $2, $3, $4, $5, $6, case when $6::text is not null then now() end) returning id::text`,
      [w.companyId, code, at.building ?? null, at.unit ?? null, at.project, at.unitKey ?? null],
    )
  )[0]!.id;
}

/** An open listing somebody else keeps, or nobody. */
export async function listedFor(
  w: World,
  on: { upi: string } | { pendingUnitId: string },
  keeper: { id: string; name: string } | null,
): Promise<string> {
  const id = await openListing(w, on);
  await rows(
    "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
    [id, keeper?.id ?? null, keeper?.name ?? null],
  );
  return id;
}

/** Where a listing stands, read as the owner: its project, tower and number, and whether the catalog has the unit. */
export async function placeOfListing(listing: string) {
  const [read] = await rows<{
    upi: string | null;
    project: string | null;
    tower: string | null;
    number: string | null;
    code: string | null;
  }>(
    `select u.upi, coalesce(n.name, s.name, k.name) as project, coalesce(u.building_name, p.building_text) as tower,
            coalesce(u.unit_number, p.unit_text) as number, p.raw_code as code
       from listings l
       left join listing_units lu on lu.listing_id = l.id and lu.open
       left join catalog_units u on u.upi = lu.upi
       left join catalog_nodes k on k.slug = u.subdivision_key
       left join listing_pending_units lp on lp.listing_id = l.id and lp.open
       left join company_pending_units p on p.id = lp.pending_unit_id
       left join catalog_nodes n on n.slug = p.subdivision_key
       left join company_pending_subdivisions s on s.id = p.pending_subdivision_id
      where l.id = $1`,
    [listing],
  );
  return read!;
}

// ---- the three fields ------------------------------------------------------------------------------------------------

export const projectInput = (page: Page): Locator => page.locator("#draft-project");
export const placeLine = (page: Page): Locator => page.locator('[data-slot="draft-place-text"]');
/** The rows of the open list of a step, «Thử lại» left out. */
export const stepRows = (page: Page): Locator =>
  page.locator('[data-suggestion="step"]').filter({ visible: true });
/** One kind of row of the search input's list. */
export const found = (
  page: Page,
  kind: "project" | "building" | "unit" | "place" | "retry",
): Locator => page.locator(`[data-suggestion="${kind}"]`).filter({ visible: true });
/** The titles of the open list, in order. */
export const groupTitles = async (page: Page): Promise<string[]> =>
  (
    await page
      .locator('[data-slot="autocomplete-group-label"]')
      .filter({ visible: true })
      .allTextContents()
  ).map((t) => t.trim());

export const line = (project: string, building: string | null, unit: string): string =>
  placeText({ project, building, unit });

/** Types in the search input and waits for the search of exactly that text, by code and by words. */
export async function searchPlace(page: Page, input: Locator, text: string): Promise<void> {
  const answered = page.waitForResponse((r) => {
    const url = new URL(r.url());
    return url.pathname === "/api/v1/catalog/units" && url.searchParams.get("code") === text;
  });
  await input.fill(text);
  await answered;
  await expect(input).toHaveValue(text);
}

/** Types a project's name in its field and picks the catalog's. */
export async function pickProject(page: Page, name: string): Promise<void> {
  await projectInput(page).fill(name);
  await page
    .locator('[data-slot="project-suggestions"]')
    .getByRole("option")
    .filter({ hasText: name })
    .first()
    .click();
  await expect(buildingInput(page)).toBeEnabled();
}

/** Opens a step's list and reads its rows once they are as many as `count`. */
export async function readStep(page: Page, input: Locator, count: number): Promise<string[]> {
  await input.click();
  await expect(stepRows(page)).toHaveCount(count);
  return (await stepRows(page).allTextContents()).map((t) => t.trim());
}

export async function pickStep(page: Page, input: Locator, name: string): Promise<void> {
  await input.click();
  await stepRows(page).filter({ hasText: name }).first().click();
}

/** Presses «Lưu căn» and hands back the listing the add door made. */
export async function saveDraft(page: Page): Promise<string> {
  const [answer] = await Promise.all([
    page.waitForResponse((r) => isAdd(r.request())),
    saveButton(page).click(),
  ]);
  expect(answer.status(), await answer.text()).toBe(201);
  return ((await answer.json()) as { id: string }).id;
}

/** What «Lưu căn» would send, without letting it reach the door. */
export async function wouldSend(page: Page): Promise<unknown> {
  const bodies: unknown[] = [];
  const catchAdd = async (route: import("@playwright/test").Route) => {
    if (!isAdd(route.request())) return route.continue();
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ status: 500, json: { error: "server-error" } });
  };
  await page.route("**/api/v1/listings", catchAdd);
  await saveButton(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  await expect(page.locator('[data-slot="draft-submit-error"]')).not.toHaveText("");
  await page.unroute("**/api/v1/listings", catchAdd);
  return bodies[0];
}

/** What the draft shows as chosen: the three fields and the unit, by its values under them. */
export async function heldNow(page: Page): Promise<{ building: string; unit: string }> {
  return {
    building: await buildingInput(page).inputValue(),
    unit: await unitTextInput(page).inputValue(),
  };
}

// ---- the checks with a pinned red sentence (evals.yaml) --------------------------------------------------------------

/** E2: a list found by words has no row marked, and the draft has no unit yet. */
export function expectNothingChosen(seen: { marked: number; badges: number }): void {
  if (seen.marked + seen.badges > 0) throw new Error("a row is chosen before the person chose");
}

/** E5: another project is another place. */
export function expectPlaceEmptied(held: { building: string; unit: string }): void {
  if (held.building !== "" || held.unit !== "") throw new Error("the old unit is still chosen");
}

/** E7: whoever keeps the open unit is said by name. */
export function expectNamed(shown: string | null, name: string): void {
  if (!shown?.includes(name)) throw new Error("nobody is named");
}

/** E11: what is listed and chosen is for the text now typed. */
export function expectNewAnswer(shown: readonly string[], old: string): void {
  if (shown.some((t) => t.includes(old))) throw new Error("an old answer won");
}

/** E17: a low-rise code without its project is never settled for the person. */
export function expectNotSettled(seen: { badges: number; adds: number }): void {
  if (seen.badges + seen.adds > 0) throw new Error("chosen without being asked");
}

/** E18: a new unit is never saved without its project. */
export function expectNoSave(adds: readonly Request[] | number): void {
  if ((typeof adds === "number" ? adds : adds.length) > 0)
    throw new Error("saved without a project");
}

/** E19: only a role that may add sees a way in. */
export function expectWayIn(role: Role, seen: { button: number; row: number; draft: number }) {
  const may = role === "ListAgent" || role === "TeamLead";
  const ways = seen.button + seen.row + seen.draft;
  if (!may && ways > 0) throw new Error("a way in for a role without the right");
  if (may && (seen.button === 0 || seen.row === 0)) throw new Error(`no way in for ${role}`);
}

export const WAITS = label("PendingUnit");
export const IN_CATALOG = label("InCatalog");
