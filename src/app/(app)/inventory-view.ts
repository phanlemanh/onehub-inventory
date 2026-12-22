// What the screens build from one company's inventory (row 10): the grid rows, the records, the top-bar search
// suggestions and the places of the geography tree. Pure, and the same for the database read and the sample company,
// so the search, the tree and the record only ever show what the grid shows.
import { formatDate } from "@/lib/format";
import {
  confirmationAge,
  kindFieldsOf,
  ownAttributesOf,
  ownLandRoadOf,
  listingsOfUnit,
  type CatalogAttributes,
  type InventoryData,
  type OwnAttributes,
} from "@/modules/listings";
import { inventoryRows, type BuildingPlace, type ListingRecordData } from "@/modules/listings/ui";

/**
 * The same data, where a unit waiting for the catalog in a building the catalog knows takes that building's complex (row
 * DT-9): the tree has it under that complex, and a complex with units in no row opens by its name.
 */
function withKnownComplexes(data: InventoryData): InventoryData {
  const complexOf = new Map(placesOf(data).map((p) => [`${p.project}|${p.building}`, p.complex]));
  const units = data.units.map((u) => {
    const complexName = u.complexName ?? complexOf.get(`${u.subdivisionName}|${u.buildingName}`);
    return complexName === undefined ? u : { ...u, complexName };
  });
  return { ...data, units };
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
 * building (row DT-9): the tree reads its complex from its row. A unit waiting for the catalog knows no complex, so the
 * catalog's unit of the same building says it, whichever comes first.
 */
export function placesOf(data: InventoryData): BuildingPlace[] {
  const seen = new Map<string, BuildingPlace>();
  for (const u of data.units) {
    if (!u.subdivisionName || !u.buildingName) continue;
    const before = seen.get(`${u.subdivisionName}|${u.buildingName}`);
    if (before && (before.complex || !u.complexName)) continue;
    seen.set(`${u.subdivisionName}|${u.buildingName}`, {
      project: u.subdivisionName,
      ...(u.complexName ? { complex: u.complexName } : {}),
      building: u.buildingName,
    });
  }
  return [...seen.values()];
}

/**
 * The full record of every current listing (row 3b): its unit from the shared catalog and every listing of the company
 * on it, newest first, with the confirmation age counted for `now` on the Vietnam calendar.
 */
export function recordsOf(data: InventoryData, now: Date): Record<string, ListingRecordData> {
  const all = [...data.current, ...data.earlier];
  const unitByUpi = new Map(data.units.map((u) => [u.upi, u]));
  const upiOf = new Map(data.listingUnits.map((x) => [x.listingId, x.upi]));
  const records: Record<string, ListingRecordData> = {};
  for (const l of data.current) {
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
        ...(data.waiting?.[upi] ? { waiting: data.waiting[upi] } : {}),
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
