// What the inventory reads for one company (row 10): its listings, the unit links, the catalog units they offer and who
// keeps each one. The database read (inventory-read.ts) and the sample company (src/app) give this same shape, so the
// grid, the record, the top-bar search and the geography tree are built from it by one set of rules. Pure.
import type { Listing, Unit } from "../../generated/ontology";

import { ALL_UNIT_FIELDS, type UnitField } from "./field-set";
import type { RowRoad } from "./land-road";

import type { ProjectChoice } from "@/modules/company-config";

import { readLowRiseCode, readUnitCode } from "../catalog";

import { OPEN_STATUSES, type SampleKeeper } from "./sample";
import type { ValueSource } from "./unit-attributes";

// What the catalog says of each listing's unit, read out of this shape (row 3h).
export { catalogAttributesOf } from "./catalog-attributes";

/** Who keeps a listing, as the person viewing sees it: someone else by name, the viewer, or nobody yet. */
export type Keeper = SampleKeeper;

/** The fields of a unit's kind (DT-7) that the first fields below do not name: stack, low-rise, lot and road fields. */
export type KindFieldsRead = Partial<Pick<Unit, Exclude<UnitField, FirstField>>>;

/** The first fields of a unit, which the record reads by name; every other field of a kind is a kind field. */
type FirstField =
  | "unitNumber"
  | "buildingName"
  | "floor"
  | "livingArea"
  | "bedroomsTotal"
  | "directionFaces"
  | "propertySubType";

/** The kind fields a unit has a value for, as the record carries them (DT-7). */
export function kindFieldsOf(unit: InventoryUnitRead): KindFieldsRead {
  const first: readonly string[] = [
    "unitNumber",
    "buildingName",
    "floor",
    "livingArea",
    "bedroomsTotal",
    "directionFaces",
    "propertySubType",
  ] satisfies readonly FirstField[];
  const out: Record<string, unknown> = {};
  for (const field of ALL_UNIT_FIELDS) {
    const value = (unit as Partial<Record<UnitField, unknown>>)[field];
    if (!first.includes(field) && value !== undefined && value !== null) out[field] = value;
  }
  return out as KindFieldsRead;
}

/** A catalog unit as a listing of it shows it. */
export interface InventoryUnitRead extends KindFieldsRead {
  upi: string;
  /** Row DT-8: the road of the unit's row in the catalog, which a low-rise unit without its own road shows. */
  rowRoad?: RowRoad;
  unitNumber: string;
  /** Absent for a low-rise unit or a plot in no row (row DT-9). */
  buildingName?: string;
  subdivisionName?: string;
  /**
   * Row DT-11: which project that is — the key of the catalog's, or the id of one the company made. Two projects may have
   * one name, so units are put together by this. For the server's own work: no screen shows it and no answer carries it.
   */
  projectKey?: string;
  complexName?: string;
  floor?: string;
  livingArea?: number;
  bedroomsTotal?: number;
  directionFaces?: string;
  propertySubType?: string;
  /** Row BH-2: every active code of the unit, the shown one first; absent, the unit is found by what it shows. */
  unitCodes?: string[];
  /** Row BH-2: the unit's bare number as the catalog stores it («0501», «04»), found when typed alone. */
  bareNumber?: string;
}

/** The codes the catalog keeps for one unit (#351), each list active codes only, in the order the rule below reads. */
export interface UnitCodes {
  /** The company's own codes for the unit, newest first. */
  companyCodes?: readonly string[];
  /** The catalog's original codes, without the project prefix, earliest seen first. */
  catalogCodes?: readonly string[];
}

/** The code a unit shows, every active code it is found by, and its bare number. */
export interface UnitCodeView {
  shown: string;
  codes: string[];
  bare: string;
}

/**
 * The code a catalog unit shows on the inventory (row BH-2, decisions 19 and 24): the company's newest active code,
 * else the catalog's earliest active original code, else the stored unit number. Always a code someone stored, never one
 * composed from the building and the number.
 */
export function unitCodeOf(unitNumber: string, codes: UnitCodes): UnitCodeView {
  const all = [...new Set([...(codes.companyCodes ?? []), ...(codes.catalogCodes ?? [])])];
  return { shown: all[0] ?? unitNumber, codes: all, bare: unitNumber };
}

/**
 * The code a pending unit shows — its own, as the company's file wrote it — and the bare number the code readers find
 * in it: floor and stack of an apartment code, the number of a low-rise one, nothing when neither reads it.
 */
export function pendingCodeOf(rawCode: string): UnitCodeView {
  const lowRise = readLowRiseCode(rawCode);
  const apartment = readUnitCode(rawCode);
  const bare = lowRise
    ? lowRise.number
    : "floor" in apartment
      ? `${apartment.floor}${apartment.stack}`
      : "";
  return { shown: rawCode, codes: [], bare };
}

/** The project a unit has now, by its key: one of the shared catalog, or one the company made (row DT-5). */
export type UnitProject = Exclude<ProjectChoice, { newSubdivisionName: string }>;

/** A pending unit the catalog has not matched: its project may change, and no project is one answer (row DT-5). */
export interface WaitingUnitRead {
  project?: UnitProject;
  /** Row DT-11: the company's project whose link led the unit to `project`; an undo sends it back through the same one. */
  via?: string;
  /** Row NT-D (AC-7): who gave the unit its project; absent for a project given before the source was kept. */
  projectSource?: ValueSource;
  /** Row NT-D: the phân khu an import gave the unit, by its name, and who said it. */
  complexName?: string;
  complexSource?: ValueSource;
  /** Settings stopped using the unit while a listing stands on it: the project is read, no longer changed. */
  retired?: true;
}

export interface InventoryData {
  /** One listing per unit: its open listing, or its newest one. */
  current: Listing[];
  /** Every other listing of those units, for the record's earlier listings (row 3b). */
  earlier: Listing[];
  /** The unit link of every listing above. */
  listingUnits: { listingId: string; upi: string }[];
  units: InventoryUnitRead[];
  /** Row DT-5: the units above that still wait for the catalog, by their key; a unit not here keeps its project. */
  waiting?: Record<string, WaitingUnitRead>;
  /** Who keeps each current listing. */
  keepers: Record<string, Keeper>;
}

/** Who keeps `listing`, seen by `viewerId`. */
export function keeperOf(
  listing: Pick<Listing, "listAgentKey" | "listAgentFullName">,
  viewerId: string,
): Keeper {
  if (!listing.listAgentKey) return null;
  if (listing.listAgentKey === viewerId) return { kind: "viewer" };
  return { kind: "other", name: listing.listAgentFullName ?? "" };
}

const isOpen = (l: Listing) => OPEN_STATUSES.includes(l.standardStatus);
const entered = (l: Listing) => l.originalEntryTimestamp ?? "";

/**
 * Splits every listing of a company into the current listing of each unit and the earlier ones: a unit's open listing
 * is its current one (one at most per company, the database holds it); without one, its newest listing.
 */
export function splitCurrent(
  listings: readonly Listing[],
  links: readonly { listingId: string; upi: string }[],
): { current: Listing[]; earlier: Listing[] } {
  const upiOf = new Map(links.map((x) => [x.listingId, x.upi]));
  const byUnit = new Map<string, Listing[]>();
  for (const l of listings) {
    const upi = upiOf.get(l.id);
    if (upi === undefined) continue;
    byUnit.set(upi, [...(byUnit.get(upi) ?? []), l]);
  }
  const currentIds = new Set<string>();
  for (const all of byUnit.values()) {
    const pick =
      all.find(isOpen) ?? [...all].sort((a, b) => entered(b).localeCompare(entered(a)))[0]!;
    currentIds.add(pick.id);
  }
  return {
    current: listings.filter((l) => currentIds.has(l.id)),
    earlier: listings.filter((l) => upiOf.has(l.id) && !currentIds.has(l.id)),
  };
}
