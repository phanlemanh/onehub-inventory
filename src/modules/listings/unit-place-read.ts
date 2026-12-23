// Finding a unit by its place (row DT-6, them-can-theo-vi-tri; decision 0095), behind GET /api/v1/catalog/units: by words
// of its project, tower or number (AC-1), and step by step, project then tower then unit (AC-4). The shared catalog and the
// company's waiting units are one list: a waiting unit stands where it was typed, or where its code says, and one matched
// to the catalog is its catalog unit. Everything runs on the caller's client inside its withCompany, so another company's
// units and projects never come. Which spellings are one place is unit-place.ts; the folding is company-config's one rule.
import type { DbClient } from "@/modules/identity/server";
import {
  readPlaceBuildings,
  readRowlessGroups,
  readRowlessUnits,
  readRowlessUnitsLike,
  readUnitsIn,
  readUnitsLike,
  type PlaceBuildingRow,
} from "@/modules/catalog/server";
import { fold, type ProjectOption } from "@/modules/company-config";
import { catalogOptions, leadsAmong } from "@/modules/company-config/server";

import { catalogUnits, keepersOf, pendingItem, pendingUnits, withPrevious } from "./unit-found";
import {
  inBuilding,
  placeKey,
  placeOfPending,
  rowlessInBuilding,
  samePlace,
  standsAt,
  type Place,
} from "./unit-place";
import { openListingsOf } from "./unit-search-place";
import {
  FOUND_PLACES_LIMIT,
  FOUND_UNITS_LIMIT,
  type FoundUnit,
  type PlaceBuilding,
  type PlaceBuildings,
  type PlaceSearch,
  type PlaceUnits,
} from "./unit-search-types";

/** A project as a question names it: the catalog's, or one the company made. */
export type ProjectRef = { subdivisionKey: string } | { pendingSubdivisionId: string };

/** A waiting unit of the company with its place and the project it is in, if any. */
interface Waiting {
  id: string;
  /** The catalog unit it was matched to: that unit stands for it. */
  upi: string | null;
  place: Place;
  /** The phân khu written on it, if any (row NT-D). */
  complex: string | null;
  project: ProjectOption | null;
  /** The company's own project it is in, whatever project that counts as. */
  madeId: string | null;
}

const refKey = (ref: ProjectRef): string =>
  "subdivisionKey" in ref ? `catalog:${ref.subdivisionKey}` : `company:${ref.pendingSubdivisionId}`;

const optionKey = (o: ProjectOption): string =>
  o.source === "catalog" ? refKey(o) : refKey({ pendingSubdivisionId: o.pendingSubdivisionId });

/**
 * Every live waiting unit of the company. A project the company made counts as the catalog's it leads to, as the add door
 * counts it (leadsAmong): the person looks for one project, not two. One whose link was taken back is itself (row DT-11).
 */
async function waitingUnits(
  c: DbClient,
  catalog: Awaited<ReturnType<typeof catalogOptions>>,
): Promise<Waiting[]> {
  const { rows } = await c.query(
    `select p.id::text, p.raw_code, p.building_text, p.unit_text, p.complex_name, p.subdivision_key,
            u.upi, s.id::text as made_id, s.name as made_name, s.subdivision_key as made_link,
            s.unlinked_at is not null as made_unlinked
       from company_pending_units p
       left join catalog_units u on u.unit_key = p.unit_key
       left join company_pending_subdivisions s on s.id = p.pending_subdivision_id
      where p.retired_at is null
      order by p.created_at, p.id`,
  );
  const bySlug = new Map(catalog.map((o) => [o.subdivisionKey, o]));
  const leadsTo = leadsAmong(catalog);
  return (
    rows as {
      id: string;
      raw_code: string;
      building_text: string | null;
      unit_text: string | null;
      complex_name: string | null;
      subdivision_key: string | null;
      upi: string | null;
      made_id: string | null;
      made_name: string | null;
      made_link: string | null;
      made_unlinked: boolean;
    }[]
  ).map((r) => ({
    id: r.id,
    upi: r.upi,
    place: placeOfPending({
      rawCode: r.raw_code,
      buildingText: r.building_text,
      unitText: r.unit_text,
    }),
    complex: r.complex_name,
    madeId: r.made_id,
    project: r.subdivision_key
      ? (bySlug.get(r.subdivision_key) ?? null)
      : r.made_id && r.made_name
        ? (leadsTo({
            name: r.made_name,
            subdivision_key: r.made_link,
            unlinked: r.made_unlinked,
          }) ?? {
            source: "company",
            pendingSubdivisionId: r.made_id,
            name: r.made_name,
          })
        : null,
  }));
}

/** Two names as a person sorts them: «Khu 2» before «Khu 10». */
export const byText = (a: string, b: string): number => a.localeCompare(b, "vi", { numeric: true });

/** The number in a unit's number first, then its text: the order the catalog read gives (place-read.ts). */
function byUnit(a: string, b: string): number {
  const number = (s: string) => {
    const digits = s.replace(/\D/g, "");
    return digits === "" ? Infinity : Number(digits);
  };
  const [x, y] = [number(a), number(b)];
  return x === y ? (a < b ? -1 : a > b ? 1 : 0) : x - y;
}

/** The nouns a person may put between the names («dự án smart toà s1.05 căn 12»); they name a part, not a place. */
const NOUNS = /(^| )(du an|toa|day|can)(?= |$)/g;

/** The words asked for, folded; the nouns stay only when nothing else was typed. */
function wordsOf(text: string): string[] {
  const folded = fold(text);
  const bare = folded.replace(NOUNS, " ").trim();
  return [...new Set((bare || folded).split(/\s+/))].filter((w) => w !== "");
}

/** A tower of one project with the texts words are looked for in. */
interface Tower {
  project: ProjectOption | null;
  /** The tower's name; null gathers a project's units that stand in none. */
  name: string | null;
  /** The catalog rows that are this tower: more than one only when the catalog spells one tower twice. */
  keys: string[];
  /** «project complex tower», folded. */
  all: string;
  /** «complex tower», folded: a tower is offered only when a word names it. */
  own: string;
}

const towerKey = (project: ProjectOption | null, name: string | null | undefined): string =>
  `${project ? optionKey(project) : ""}\n${placeKey(name) ?? ""}`;

function towersOf(
  options: readonly ProjectOption[],
  buildings: readonly PlaceBuildingRow[],
  waiting: readonly Waiting[],
  rowless: readonly { subdivisionKey: string }[],
): Map<string, Tower> {
  const towers = new Map<string, Tower>();
  const add = (
    project: ProjectOption | null,
    name: string | null,
    complex: string | null,
    key?: string,
  ) => {
    const at = towerKey(project, name);
    const known = towers.get(at);
    if (known) {
      if (key) known.keys.push(key);
      return;
    }
    const own = fold([complex, name].filter(Boolean).join(" "));
    towers.set(at, {
      project,
      name,
      keys: key ? [key] : [],
      all: `${fold(project?.name ?? "")} ${own}`,
      own,
    });
  };
  const byKey = new Map(options.map((o) => [optionKey(o), o]));
  for (const b of buildings) {
    const project = byKey.get(refKey({ subdivisionKey: b.subdivisionKey }));
    if (project) add(project, b.buildingName, b.complexName, b.buildingKey);
  }
  // A tower only waiting units name is in a phân khu when they all say the same one: else each unit answers for its own.
  const own = waiting.filter((w) => !w.upi);
  const said = new Map<string, Set<string>>();
  for (const w of own) {
    const at = towerKey(w.project, w.place.building);
    said.set(at, (said.get(at) ?? new Set()).add(fold(w.complex ?? "")));
  }
  for (const w of own) {
    const one = said.get(towerKey(w.project, w.place.building))!.size === 1;
    add(w.project, w.place.building?.trim() || null, one ? w.complex : null);
  }
  for (const g of rowless)
    add(byKey.get(refKey({ subdivisionKey: g.subdivisionKey }))!, null, null);
  return towers;
}

/** The found units of catalog keys and waiting ids, in this order, each with its open and its latest closed listing. */
export async function foundUnits(
  c: DbClient,
  refs: readonly ({ unitKey: string } | { pendingId: string })[],
): Promise<FoundUnit[]> {
  const units = await catalogUnits(
    c,
    refs.flatMap((r) => ("unitKey" in r ? [r.unitKey] : [])),
  );
  const pending = await pendingUnits(
    c,
    refs.flatMap((r) => ("pendingId" in r ? [r.pendingId] : [])),
  );
  const open = await openListingsOf(
    c,
    units.map((u) => u.upi),
    pending.map((p) => p.id),
  );
  const unitOf = new Map(units.map((u) => [u.unitKey, u]));
  const pendingOf = new Map(pending.map((p) => [p.id, p]));
  const all = refs.flatMap((r): FoundUnit[] => {
    if ("pendingId" in r) {
      const p = pendingOf.get(r.pendingId);
      return p ? [pendingItem(p, open.onPending.get(p.id))] : [];
    }
    const u = unitOf.get(r.unitKey);
    if (!u) return [];
    const listing = open.onUnit.get(u.upi);
    return [{ kind: "unit", ...u, ...(listing ? { openListingId: listing } : {}) }];
  });
  return withPrevious(c, all);
}

/**
 * The projects, towers and units that fit the typed words, none chosen (AC-1). A unit fits when every word is in its
 * project, complex, tower or number. A tower fits when every word is in its project, complex or name and one of them is in
 * the complex or the name. A project fits when a word is in its name and one of its towers, or its name alone, has the rest.
 */
export async function searchPlaces(
  c: DbClient,
  text: string,
  viewerId: string,
): Promise<PlaceSearch> {
  const words = wordsOf(text);
  const catalog = await catalogOptions(c);
  const waiting = await waitingUnits(c, catalog);
  const made = new Map(
    waiting.flatMap((w) =>
      w.project?.source === "company" ? [[optionKey(w.project), w.project] as const] : [],
    ),
  );
  const options = [...catalog, ...made.values()];
  const offered = new Set(options.map(optionKey));
  const groups = (await readRowlessGroups(c)).filter((g) => offered.has(refKey(g)));
  const towers = [...towersOf(options, await readPlaceBuildings(c), waiting, groups).values()].sort(
    (a, b) =>
      Number(a.project === null) - Number(b.project === null) ||
      byText(a.project?.name ?? "", b.project?.name ?? "") ||
      byText(a.project ? optionKey(a.project) : "", b.project ? optionKey(b.project) : "") ||
      Number(a.name === null) - Number(b.name === null) ||
      byText(a.name ?? "", b.name ?? ""),
  );
  const missing = (holds: string) => words.filter((w) => !holds.includes(w));

  const buildings: PlaceBuilding[] = towers.flatMap((t) =>
    t.project && t.name && missing(t.all).length === 0 && missing(t.own).length < words.length
      ? [{ project: t.project, name: t.name }]
      : [],
  );
  // The catalog's units in no row, by the complex they are in: they stand where a project's units without a tower do.
  const optionOf = new Map(options.map((o) => [optionKey(o), o]));
  const inNoTower = groups.map((g) => {
    const project = optionOf.get(refKey({ subdivisionKey: g.subdivisionKey }))!;
    const words = missing(fold([project.name, g.complexName].filter(Boolean).join(" ")));
    return { ...g, project, words };
  });
  const whole = new Set([
    ...inNoTower.flatMap((g) => (g.words.length === 0 ? [optionKey(g.project)] : [])),
    ...towers.flatMap((t) =>
      t.project && missing(t.all).length === 0 ? [optionKey(t.project)] : [],
    ),
  ]);
  const projects = options
    .filter((o) => {
      const left = missing(fold(o.name)).length;
      return left < words.length && (left === 0 || whole.has(optionKey(o)));
    })
    .sort((a, b) => byText(a.name, b.name) || byText(optionKey(a), optionKey(b)));

  const at = new Map(towers.map((t, i) => [towerKey(t.project, t.name), i]));
  const atBuilding = new Map(towers.flatMap((t, i) => t.keys.map((k) => [k, i] as const)));
  const limit = FOUND_UNITS_LIMIT + 1;
  const inCatalog = await readUnitsLike(
    c,
    towers.flatMap((t) => t.keys.map((buildingKey) => ({ buildingKey, words: missing(t.all) }))),
    limit,
  );
  const inNoRow = await readRowlessUnitsLike(
    c,
    inNoTower.map((g) => ({ ...g, at: at.get(towerKey(g.project, null))! })),
    limit,
  );
  const inCompany = waiting.filter((w) => {
    if (w.upi) return false;
    const tower = towers[at.get(towerKey(w.project, w.place.building))!]!;
    const place = [tower.name, w.place.unit].filter(Boolean).join("-");
    const own = fold(`${w.complex ?? ""} ${place}`);
    return missing(tower.all).every((word) => own.includes(word));
  });
  const order = [
    ...inCatalog.map((u) => ({
      ref: { unitKey: u.unitKey } as const,
      tower: atBuilding.get(u.buildingKey)!,
      unit: u.unitNumber,
    })),
    ...inNoRow.map((u) => ({
      ref: { unitKey: u.unitKey } as const,
      tower: u.at,
      unit: u.unitNumber,
    })),
    ...inCompany.map((w) => ({
      ref: { pendingId: w.id } as const,
      tower: at.get(towerKey(w.project, w.place.building))!,
      unit: w.place.unit,
    })),
  ].sort((a, b) => a.tower - b.tower || byUnit(a.unit, b.unit));
  const units = await foundUnits(
    c,
    order.slice(0, FOUND_UNITS_LIMIT).map((o) => o.ref),
  );
  return {
    text: text.trim(),
    projects: projects.slice(0, FOUND_PLACES_LIMIT),
    buildings: buildings.slice(0, FOUND_PLACES_LIMIT),
    units,
    more:
      order.length > FOUND_UNITS_LIMIT ||
      projects.length > FOUND_PLACES_LIMIT ||
      buildings.length > FOUND_PLACES_LIMIT,
    keepers: await keepersOf(c, units, viewerId),
  };
}

/**
 * The project a question is about: the catalog's when the company joined its own project to it (row DT-11), as the add door
 * reads the same choice. The field offers such a project by the company's own name of it.
 */
async function throughLink(c: DbClient, ref: ProjectRef): Promise<ProjectRef> {
  if ("subdivisionKey" in ref) return ref;
  const { rows } = await c.query(
    `select subdivision_key as key from company_pending_subdivisions
      where id = $1::uuid and retired_at is null and subdivision_key is not null`,
    [ref.pendingSubdivisionId],
  );
  const [link] = rows as { key: string }[];
  return link ? { subdivisionKey: link.key } : ref;
}

/** One project's towers and waiting units, with the catalog's units in no row; a project nobody has gives none. */
async function insideProject(
  c: DbClient,
  ref: ProjectRef,
): Promise<{ buildings: PlaceBuildingRow[]; waiting: Waiting[] }> {
  // A project the company made is asked for by its own id too, also once the catalog has one of that name.
  const waiting = (await waitingUnits(c, await catalogOptions(c))).filter(
    (w) =>
      (w.project !== null && optionKey(w.project) === refKey(ref)) ||
      ("pendingSubdivisionId" in ref && w.madeId === ref.pendingSubdivisionId),
  );
  const buildings = "subdivisionKey" in ref ? await readPlaceBuildings(c, ref.subdivisionKey) : [];
  return { buildings, waiting };
}

/** The towers of a project, the catalog's and those only a waiting unit names, each once (AC-4). */
export async function buildingsOfProject(c: DbClient, of: ProjectRef): Promise<PlaceBuildings> {
  const { buildings, waiting } = await insideProject(c, await throughLink(c, of));
  const names = new Map<string, string>();
  for (const name of [
    ...buildings.map((b) => b.buildingName),
    ...waiting.flatMap((w) => (w.upi ? [] : (w.place.building ?? []))),
  ]) {
    const key = placeKey(name);
    if (key && !names.has(key)) names.set(key, name.trim());
  }
  return { buildings: [...names.values()].sort(byText) };
}

/** The units of one tower of a project; with no tower, those of the project that stand in none (AC-4). */
export async function unitsOfBuilding(
  c: DbClient,
  of: ProjectRef,
  building: string | null,
  viewerId: string,
): Promise<PlaceUnits> {
  const ref = await throughLink(c, of);
  const { buildings, waiting } = await insideProject(c, ref);
  const want = placeKey(building);
  const inCatalog = await readUnitsIn(
    c,
    want
      ? buildings.filter((b) => placeKey(b.buildingName) === want).map((b) => b.buildingKey)
      : [],
  );
  const inNoRow = (await rowlessOf(c, ref)).filter((u) => rowlessInBuilding(u, building));
  const order = [
    ...[...inCatalog, ...inNoRow].map((u) => ({
      ref: { unitKey: u.unitKey } as const,
      unit: u.unitNumber,
    })),
    ...waiting
      .filter((w) => !w.upi && (placeKey(w.place.building) === want || inBuilding(w.place, want)))
      .map((w) => ({ ref: { pendingId: w.id } as const, unit: w.place.unit })),
  ].sort((a, b) => byUnit(a.unit, b.unit));
  const units = await foundUnits(
    c,
    order.map((o) => o.ref),
  );
  return { units, keepers: await keepersOf(c, units, viewerId) };
}

/** The catalog's units of a project that stand in no row (row DT-9); a company's own project has none. */
const rowlessOf = (c: DbClient, ref: ProjectRef) =>
  "subdivisionKey" in ref ? readRowlessUnits(c, ref.subdivisionKey) : Promise.resolve([]);

/**
 * The units that stand at exactly this place of a project (AC-5): of the catalog, and of the company's waiting ones. A
 * waiting unit matched to the catalog is its catalog unit, so both together are one.
 */
export async function unitsAtPlace(
  c: DbClient,
  ref: ProjectRef,
  place: Place,
): Promise<({ upi: string } | { pendingUnitId: string })[]> {
  const { buildings, waiting } = await insideProject(c, ref);
  const nameOf = new Map(
    buildings
      .filter((b) => inBuilding(place, b.buildingName))
      .map((b) => [b.buildingKey, b.buildingName]),
  );
  const upis = new Set(
    (await readUnitsIn(c, [...nameOf.keys()]))
      .filter((u) => samePlace({ building: nameOf.get(u.buildingKey), unit: u.unitNumber }, place))
      .map((u) => u.upi),
  );
  for (const u of await rowlessOf(c, ref)) if (standsAt(u, place)) upis.add(u.upi);
  const own: string[] = [];
  for (const w of waiting) {
    if (!samePlace(w.place, place)) continue;
    if (w.upi) upis.add(w.upi);
    else own.push(w.id);
  }
  return [...[...upis].map((upi) => ({ upi })), ...own.map((pendingUnitId) => ({ pendingUnitId }))];
}
