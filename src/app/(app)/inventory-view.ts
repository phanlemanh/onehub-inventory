// What the screens build from one company's inventory (row 10): the grid rows, the records, the top-bar search
// suggestions and the places of the geography tree. Pure, and the same for the database read and the sample company,
// so the search, the tree and the record only ever show what the grid shows.
import { wholeName } from "@/components/candidate/grid-view";
import { formatDate } from "@/lib/format";
import {
  confirmationAge,
  kindFieldsOf,
  ownAttributesOf,
  ownLandRoadOf,
  listingsOfUnit,
  type CatalogAttributes,
  type InventoryData,
  type InventoryUnitRead,
  type OwnAttributes,
} from "@/modules/listings";
import { inventoryRows, type BuildingPlace, type ListingRecordData } from "@/modules/listings/ui";

/** The catalog does not have this unit yet: what it says of its place is what a file or a person wrote. */
const isWaiting = (data: InventoryData, upi: string): boolean => data.waiting?.[upi] !== undefined;

/** One building of one project, however its spaces were typed: as the tree tells buildings apart. */
const buildingKey = (project: string, building: string): string =>
  JSON.stringify([wholeName(project), wholeName(building)]);

/**
 * The row a unit stands in: its project by key and its building, however the names were typed (row DT-11). Two projects may
 * have one name and both a «LK01», so the name alone never joins two units; one whose project has a key is never joined
 * with one that has none.
 */
const rowKeyOf = (u: InventoryUnitRead): string | null =>
  u.subdivisionName && u.buildingName
    ? JSON.stringify([u.projectKey ?? null, buildingKey(u.subdivisionName, u.buildingName)])
    : null;

/**
 * Whether the unit is in a project only the company has (row DT-11): it says nothing of the catalog's complexes. One whose
 * project leads to the catalog has the key of the catalog's project instead.
 */
const inOwnProject = (data: InventoryData, u: InventoryUnitRead): boolean => {
  const project = data.waiting?.[u.upi]?.project;
  return (
    !!project && "pendingSubdivisionId" in project && project.pendingSubdivisionId === u.projectKey
  );
};

/**
 * Where each row stands. The catalog's units say it, also that it stands in no complex; a unit waiting for the catalog
 * says it only for a row none of them is in.
 */
function rowPlacesOf(data: InventoryData): Map<string, BuildingPlace> {
  const seen = new Map<string, BuildingPlace>();
  const add = (waiting: boolean) => {
    const settled = new Set(waiting ? seen.keys() : []);
    for (const u of data.units) {
      const row = rowKeyOf(u);
      if (row === null || isWaiting(data, u.upi) !== waiting) continue;
      const before = seen.get(row);
      if (before && (!waiting || settled.has(row) || before.complex || !u.complexName)) continue;
      seen.set(row, {
        project: u.subdivisionName!,
        ...(u.complexName ? { complex: u.complexName } : {}),
        building: u.buildingName!,
      });
    }
  };
  add(false);
  add(true);
  return seen;
}

/**
 * The same data, where a unit waiting for the catalog in a building the catalog knows takes that building's complex, over
 * the one a file gave it (row DT-9): the tree has it under that complex, and a complex with units in no row opens by its
 * name. In a building only waiting units name, one that says no complex takes the building's; its own stays.
 */
function withKnownComplexes(data: InventoryData): InventoryData {
  const places = rowPlacesOf(data);
  const inCatalog = new Set(data.units.filter((u) => !isWaiting(data, u.upi)).map(rowKeyOf));
  const given = new Map<string, string>();
  for (const u of data.units) {
    const row = rowKeyOf(u);
    if (row === null || !isWaiting(data, u.upi)) continue;
    const complex = places.get(row)?.complex;
    if (complex && (!u.complexName || inCatalog.has(row))) given.set(u.upi, complex);
  }
  if (given.size === 0) return data;
  const upiOf = new Map(data.listingUnits.map((x) => [x.listingId, x.upi]));
  const placed = <T extends object>(x: T, upi: string | undefined): T => {
    const complexName = upi === undefined ? undefined : given.get(upi);
    return complexName === undefined ? x : { ...x, complexName };
  };
  return {
    ...data,
    units: data.units.map((u) => placed(u, u.upi)),
    current: data.current.map((l) => placed(l, upiOf.get(l.id))),
  };
}

/** One grid row per current listing. */
export function rowsOf(read: InventoryData) {
  const data = withKnownComplexes(read);
  return inventoryRows({
    listings: data.current,
    listingUnits: data.listingUnits,
    units: data.units,
  });
}

/**
 * Only what the top-bar search suggests from (row 3f): the code, the building and the subdivision of each row, and
 * (row BH-2) the codes and number it is also found by and its kind of unit.
 */
export function searchRowsOf(rows: ReturnType<typeof rowsOf>) {
  return rows.map((r) => ({
    id: r.id,
    "Listing.unitNumber": r["Listing.unitNumber"],
    "Listing.buildingName": r["Listing.buildingName"],
    "Listing.subdivisionName": r["Listing.subdivisionName"],
    // Row BH-2: what finds a unit beyond its shown code (company and original codes, the bare number), and the kind
    // that tells a low-rise unit's suggestion to carry its project.
    "Unit.propertySubType": r["Unit.propertySubType"],
    ...(r.findBy ? { findBy: r.findBy } : {}),
  }));
}

/** What the catalog says of the five unit attributes of each current listing's unit (row 3h); none for a pending unit. */
export function catalogAttributesOf(data: InventoryData): Record<string, CatalogAttributes> {
  const unitByUpi = new Map(data.units.map((u) => [u.upi, u]));
  const out: Record<string, CatalogAttributes> = {};
  for (const x of data.listingUnits) {
    const u = unitByUpi.get(x.upi);
    if (!u) continue;
    out[x.listingId] = {
      livingArea: u.livingArea ?? null,
      floor: u.floor ?? null,
      bedroomsTotal: u.bedroomsTotal ?? null,
      directionFaces: u.directionFaces ?? null,
      propertySubType: u.propertySubType ?? null,
    };
  }
  return out;
}

/** A listing's own values of the five unit attributes and their sources (row 3h); nothing when it has none. */
function ownOf(l: OwnAttributes): { own?: OwnAttributes } {
  const own = ownAttributesOf(l);
  return Object.keys(own).length > 0 ? { own } : {};
}

/** Row DT-8: a listing's own land and road values and their sources; nothing when it holds none of the eight. */
function ownLandOf(l: Parameters<typeof ownLandRoadOf>[0]): {
  ownLand?: ReturnType<typeof ownLandRoadOf>;
} {
  const ownLand = ownLandRoadOf(l);
  return Object.keys(ownLand).length > 0 ? { ownLand } : {};
}

/**
 * Where each building of these listings stands: its project and its complex (row 2d's tree). A unit in no row names no
 * building (row DT-9): the tree reads its complex from its row. The catalog's units say where a building stands, also
 * that it stands in no complex; a unit waiting for the catalog says it only for a building none of them is in. The tree
 * goes by names, so it has one entry for a building of two projects of one name: when two of the catalog stand in
 * different complexes it names neither, and a project only the company has never takes the catalog's building off its
 * complex (row DT-11).
 */
export function placesOf(data: InventoryData): BuildingPlace[] {
  const shown = new Map<string, { place: BuildingPlace; complexes: Set<string | null> }>();
  const ownRows = new Set(data.units.filter((u) => inOwnProject(data, u)).map(rowKeyOf));
  const rows = [...rowPlacesOf(data)].map(([row, place]) => ({ ...place, own: ownRows.has(row) }));
  const inCatalog = new Set(
    rows.filter((r) => !r.own).map((r) => buildingKey(r.project, r.building)),
  );
  for (const { project, building, complex, own } of rows) {
    const key = buildingKey(project, building);
    if (own && inCatalog.has(key)) continue;
    const at = shown.get(key) ?? { place: { project, building }, complexes: new Set() };
    at.complexes.add(complex ?? null);
    shown.set(key, at);
  }
  return [...shown.values()].map(({ place, complexes }) => {
    const [complex] = complexes;
    return complexes.size === 1 && complex ? { ...place, complex } : place;
  });
}

/**
 * The full record of every current listing (row 3b): its unit from the shared catalog and every listing of the company
 * on it, newest first, with the confirmation age counted for `now` on the Vietnam calendar. With `only`, the records of
 * those listings alone, each still with every listing of its unit: a page that opens a few does not carry the rest.
 */
export function recordsOf(
  data: InventoryData,
  now: Date,
  only?: ReadonlySet<string>,
): Record<string, ListingRecordData> {
  const all = [...data.current, ...data.earlier];
  const unitByUpi = new Map(data.units.map((u) => [u.upi, u]));
  // Row NT-D: a waiting unit's phân khu as the grid shows it, so the two never name two for one unit.
  const complexOf = new Map(withKnownComplexes(data).units.map((u) => [u.upi, u.complexName]));
  const upiOf = new Map(data.listingUnits.map((x) => [x.listingId, x.upi]));
  const records: Record<string, ListingRecordData> = {};
  for (const l of data.current) {
    if (only && !only.has(l.id)) continue;
    const upi = upiOf.get(l.id);
    const unit = upi === undefined ? undefined : unitByUpi.get(upi);
    if (!unit || upi === undefined) continue;
    records[l.id] = {
      unit: {
        // DT-7: the fields of the unit's kind (stack, low-rise, lot and road) as the catalog has them.
        ...kindFieldsOf(unit),
        unitNumber: unit.unitNumber,
        bedroomsTotal: unit.bedroomsTotal ?? null,
        livingArea: unit.livingArea ?? null,
        floor: unit.floor ?? null,
        directionFaces: unit.directionFaces ?? null,
        // Empty for a unit in no row (row DT-9), as for a waiting unit without a building: the record drops the line.
        buildingName: unit.buildingName ?? "",
        subdivisionName: unit.subdivisionName ?? null,
        propertySubType: (unit.propertySubType ??
          null) as ListingRecordData["unit"]["propertySubType"],
        // Row DT-5: the unit waits for the catalog, so its project may change.
        ...(data.waiting?.[upi]
          ? { waiting: data.waiting[upi], complexName: complexOf.get(upi) }
          : {}),
        // Row DT-8: the row's road, for a low-rise unit without a road of its own.
        ...(unit.rowRoad ? { rowRoad: unit.rowRoad } : {}),
      },
      listings: listingsOfUnit(upi, all, data.listingUnits).map(({ listing: x, number }) => ({
        id: x.id,
        number,
        standardStatus: x.standardStatus,
        listPrice: x.listPrice,
        createdOn: formatDate(x.originalEntryTimestamp),
        confirmedDays: confirmationAge(x.lastConfirmedAt, now),
        furnished: x.furnished,
        occupantType: x.occupantType,
        legalStatus: x.legalStatus,
        financing: x.financing,
        version: x.version,
        // Row 14a: the raw values the call mode's head counts from and shows (Vietnam days are counted there).
        feeInclusion: x.feeInclusion,
        originalEntryTimestamp: x.originalEntryTimestamp,
        priceSetAt: x.priceSetAt,
        lastConfirmedAt: x.lastConfirmedAt,
        ...ownOf(x),
        ...ownLandOf(x),
      })),
    };
  }
  return records;
}
