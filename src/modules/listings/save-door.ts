// The one save door of a listing edit (roadmap row 4, _acceptance/sua-tren-o). Its outcomes are the four the real
// write path (/api/v1, row 10) will return — saved, refused (403), offline, conflict (the listing changed elsewhere) —
// so row 10 plugs its door in without changing the cell. Today the door writes to the sample listings held in memory:
// nothing goes to the browser's lasting storage, and a reload is back to the sample (supervisor note G-1311-17).
import type {
  Listing,
  ListingFeeInclusion,
  ListingFurnished,
  ListingOccupantType,
  ListingStandardStatus,
  ListingWithdrawnReason,
  OwnerCallOutcome,
} from "../../generated/ontology";

import type { ProjectChoice, ProjectOption } from "@/modules/company-config";

import {
  DETAILS_TEXT_LIMIT,
  FURNISHED_VALUES,
  OCCUPANT_VALUES,
  canMove,
  detailsLocked,
  priceLocked,
  readPrice,
  statusLocked,
  statusNeeds,
  type StatusNeed,
} from "./edit-rules";
import type { WaitingUnitRead } from "./inventory-data";
import { NEEDS_READY, OUTCOME_TARGET, outcomeFits, RECORD_ONLY_OUTCOMES } from "./owner-call";
import {
  LAND_ROAD_FIELDS,
  LAND_SOURCE_OF,
  landRoadFits,
  type LandRoadField,
  type LandRoadValues,
} from "./land-road";
import { readyToList, type ReadyCondition } from "./ready";
import {
  SOURCE_OF,
  UNIT_ATTRIBUTE_FIELDS,
  attributeFits,
  restoredSource,
  type RestoredSource,
  type ValueSource,
  type UnitAttributeField,
  type UnitAttributeValues,
} from "./unit-attributes";

/** A new price, or a status move with what it needs: what a cell or a pasted region changes (rows 4, 5). */
export type PriceOrStatusChange =
  | { field: "listPrice"; listPrice: number }
  | {
      field: "standardStatus";
      standardStatus: ListingStandardStatus;
      closePrice?: number;
      closeDate?: string;
      withdrawnReason?: ListingWithdrawnReason;
    };

/**
 * The four details edited together in the record (row 3g): only the parts named change; `null` clears a part. Legal
 * status and financing are free words (Hỏi-1 of row 3b), already trimmed; furnished and occupant type are fixed values.
 */
export type DetailsChange = {
  field: "details";
  legalStatus?: string | null;
  furnished?: ListingFurnished | null;
  financing?: string | null;
  occupantType?: ListingOccupantType | null;
};

/** One value of one of the company's own fields (row 7e), set on its cell (row 3g); `null` clears it. */
export type CustomFieldChange = {
  field: "customField";
  code: string;
  value: string | number | boolean | null;
};

/** Row DT-8: the five unit attributes of row 3h and the eight land and road values, one own-value machine. */
const OWN_FIELDS: readonly OwnField[] = [...UNIT_ATTRIBUTE_FIELDS, ...LAND_ROAD_FIELDS];
export type OwnField = UnitAttributeField | LandRoadField;
type OwnValues = UnitAttributeValues & LandRoadValues;

export const isLandRoad = (field: OwnField): field is LandRoadField =>
  (LAND_ROAD_FIELDS as readonly string[]).includes(field);

/** The source property of an own value, set and cleared with it. */
export function ownSourceOf(field: OwnField): keyof Listing {
  return isLandRoad(field) ? LAND_SOURCE_OF[field] : SOURCE_OF[field];
}

/** The source an own value is saved with: the one an undo names, else the company's. */
const writtenSource = (field: OwnField, named: RestoredSource | undefined): ValueSource =>
  named === "File" || (named === "Supplemented" && field === "propertySubType") ? named : "Typed";

/** Whether the door takes a value for that field: the rule of row 3h or of DT-8 (land-road.ts). */
function ownFits(field: OwnField, value: unknown): boolean {
  return isLandRoad(field) ? landRoadFits(field, value) : attributeFits(field, value);
}

/**
 * The company's own values of the unit attributes (row 3h) and of the land and road values (DT-8): only the attributes
 * named change. A value is written as
 * typed by the company (source Typed); `null` clears the own value and its source, so the listing follows the catalog
 * again («Lấy lại» on the screen).
 */
export type UnitAttributesChange = {
  field: "unitAttributes";
  /**
   * Only «Hoàn tác» names a source: it writes back a value an import brought with the source it had. Any other write is
   * the company typing, so its source is Typed. Only the kind of unit is ever Supplemented (row NT-D).
   */
  sources?: Partial<Record<OwnField, RestoredSource>>;
} & {
  [K in keyof OwnValues]?: OwnValues[K] | null;
};

/** One edit of a listing: a price or status change, the fee inclusion (row 10), its details or a custom value (3g). */
export type ListingChange =
  | PriceOrStatusChange
  | { field: "feeInclusion"; feeInclusion: ListingFeeInclusion }
  | DetailsChange
  | CustomFieldChange
  | UnitAttributesChange
  | UnitMoveChange
  | OwnerConfirmedChange
  | RecordChange
  | CallChange;

/**
 * One saved call to the owner (row 14a, AC-7): its outcome with what the outcome needs — the new price of «price
 * lowered», the close price and date of «sold here» — the details the person answered, and a note. One request, one
 * transaction: the listing's change, its events and the call. «No answer» changes nothing of the listing and carries
 * nothing but a note. The note is the server's to keep (owner_calls); the listing never holds it.
 */
export type CallChange = {
  field: "call";
  outcome: OwnerCallOutcome;
  listPrice?: number;
  closePrice?: number;
  closeDate?: string;
  details?: Omit<DetailsChange, "field">;
  note?: string | null;
  /** Row 14b: the floor the owner named, net to seller in đồng; saved with the call, never with «No answer». */
  floorPrice?: number;
};

/**
 * «Đã xác nhận với chủ nhà» (row 3c, AC-6): the person confirmed the listing with the owner just now. No value changes:
 * lastConfirmedAt becomes now and the history gets one event. Same permission as any edit (Gate 1.5, point a).
 */
export type OwnerConfirmedChange = { field: "ownerConfirmed" };

/** The parts of a listing one record change saves together, in the order they are applied. */
export const RECORD_PARTS = ["listPrice", "unitAttributes", "details"] as const;
export type RecordPart = (typeof RECORD_PARTS)[number];

/**
 * One «Lưu» of the record in edit (VP10-4, AC-6): the price, the unit attributes and the details the person changed, sent
 * and saved together — all of them or none. At least one part is named; each part keeps the rules of its own change.
 */
export type RecordChange = {
  field: "record";
  listPrice?: number;
  unitAttributes?: Omit<UnitAttributesChange, "field">;
  details?: Omit<DetailsChange, "field">;
  /**
   * Row DT-5: the project of the pending unit the listing is on; `null` takes it off. It is the unit's, so every listing
   * of the unit shows it. Not one of RECORD_PARTS: nothing on the listing changes, the server writes it (unit-project.ts).
   */
  project?: ProjectChoice | null;
  /**
   * Row NQ-B: with a project, the one the person saw the unit had (`null`: none). Another listing of the unit may have
   * changed it since, which this listing's version does not say: the server refuses the change then, as a conflict.
   */
  projectRead?: ProjectChoice | null;
  /** Row NT-D: with a project an undo gives back, who had said it and the phân khu that left with it. */
  projectSaid?: PlaceSaid;
};

/** Who said the project of a pending unit, and its phân khu. */
export interface PlaceSaid {
  source: ValueSource;
  complex?: { name: string; source: ValueSource };
}

/**
 * «Gắn sang căn khác» (row 3h, AC-10): the listing points at another unit of the shared catalog. Its own values stay; the
 * catalog's values follow the new unit. The server moves the unit link; one open listing per unit stays the database's.
 */
export type UnitMoveChange = { field: "unit"; upi: string };

/** Why a change breaks a rule; the editors never send one, so this answer means an editor let it through. */
export type Invalid =
  | { rule: "locked" }
  | { rule: "move"; from: ListingStandardStatus; to: ListingStandardStatus }
  | { rule: "price" }
  | { rule: "needs"; needs: StatusNeed[] }
  /** A detail outside its fixed values, or words longer than DETAILS_TEXT_LIMIT. */
  | { rule: "details" }
  /** A custom value the company's field does not take (the reason of checkCustomValue, row 7e). */
  | { rule: "custom"; reason: string }
  /** A unit attribute the readers of unit-attributes.ts do not take (row 3h). */
  | { rule: "attributes" }
  /** The unit to move to, or the one a new project matches (DT-5), already has an open listing of the company (row 3h). */
  | { rule: "unit-open"; unitNumber: string }
  /** The unit to move to is not in the shared catalog, or is the unit the listing already points at (row 3h). */
  | { rule: "unit" }
  /** A part of a record change breaks its own rule (VP10-4): the first such part, and why; no part is saved. */
  | { rule: "record"; part: RecordPart; why: Invalid }
  /** The unit is the catalog's, or was matched to it, so its project is the catalog's to say (row DT-5). */
  | { rule: "project-locked" }
  /** The project chosen cannot be used (row DT-5); `options` are the catalog's projects that share the name. */
  | {
      rule: "project";
      problem: "project-unknown" | "project-ambiguous" | "project-name";
      options?: ProjectOption[];
    }
  /** A record change that names no part. */
  | { rule: "record-empty" }
  /** The record's move-to-Active button (row 15, via "record-ready") on a listing that misses these, in order. */
  | { rule: "not-ready"; missing: ReadyCondition[] }
  /** A call whose outcome does not match what it carries, «no answer» with details or a price (row 14a). */
  | { rule: "call" };

export type SaveOutcome =
  /** `matched`: the project chosen has the unit's code, so the unit is the catalog's from now on (row DT-5). */
  | { kind: "saved"; listing: Listing; matched?: true }
  | { kind: "refused" }
  | { kind: "offline" }
  /** The listing changed (or was removed: no `current`) since the person read it. */
  | { kind: "conflict"; current?: Listing }
  | { kind: "invalid"; why: Invalid }
  /** The session ended (401): the person signs in again (row 3g, debt of row 10). */
  | { kind: "expired" }
  /** The server failed or its answer could not be read (row 3g, debt of row 10). */
  | { kind: "fault" };

/** Whether one of the company's fields takes a value: checkCustomValue of the company layer, handed in by the caller. */
export type CustomCheck = (
  code: string,
  value: string | number | boolean,
) => { ok: true } | { ok: false; reason: string };

const isText = (v: unknown): v is string | null | undefined =>
  v === undefined ||
  v === null ||
  (typeof v === "string" && v.trim() === v && v !== "" && v.length <= DETAILS_TEXT_LIMIT);
const isOneOf = <T>(set: readonly T[], v: unknown): boolean =>
  v === undefined || v === null || set.includes(v as T);

/** A listing with one part set, or taken off when the value is null. */
function withPart<K extends keyof Listing>(
  listing: Listing,
  key: K,
  value: Listing[K] | null | undefined,
): Listing {
  if (value === undefined) return listing;
  const next = { ...listing };
  if (value === null) delete next[key];
  else next[key] = value;
  return next;
}

export interface SaveRequest {
  id: string;
  /** The version the person edited; another save in between makes this one a conflict. */
  version: number;
  change: ListingChange;
  /** When the edit happened: an edit of price or status counts as confirmed with the owner now. */
  at: string;
  /** Row 15: the record's move-to-Active button, whose move the door checks with readyToList (AC-10). */
  via?: "record-ready";
}

export interface ListingSaveDoor {
  save(request: SaveRequest): Promise<SaveOutcome>;
}

/** The listing after a change, or the rule it breaks. Pure: the sample door and row 10's server share it. */
export function applyChange(
  listing: Listing,
  change: ListingChange,
  at: string,
  custom?: CustomCheck,
): { ok: true; listing: Listing } | { ok: false; why: Invalid } {
  if (change.field === "record") return applyRecord(listing, change, at);
  if (change.field === "call") return applyCall(listing, change, at);
  const confirmed = { ...listing, version: listing.version + 1, lastConfirmedAt: at };
  if (change.field === "details") {
    if (detailsLocked(listing.standardStatus)) return { ok: false, why: { rule: "locked" } };
    const fine =
      isText(change.legalStatus) &&
      isText(change.financing) &&
      isOneOf(FURNISHED_VALUES, change.furnished) &&
      isOneOf(OCCUPANT_VALUES, change.occupantType);
    if (!fine) return { ok: false, why: { rule: "details" } };
    let next: Listing = confirmed;
    next = withPart(next, "legalStatus", change.legalStatus);
    next = withPart(next, "furnished", change.furnished);
    next = withPart(next, "financing", change.financing);
    next = withPart(next, "occupantType", change.occupantType);
    return { ok: true, listing: next };
  }
  if (change.field === "ownerConfirmed") {
    // A sold or withdrawn listing is no longer offered: nothing to confirm with its owner.
    if (detailsLocked(listing.standardStatus)) return { ok: false, why: { rule: "locked" } };
    return { ok: true, listing: confirmed };
  }
  if (change.field === "unit") {
    // The link moves with the listing's details: a sold or withdrawn listing stays on the unit it was sold on.
    if (detailsLocked(listing.standardStatus)) return { ok: false, why: { rule: "locked" } };
    return { ok: true, listing: confirmed };
  }
  if (change.field === "unitAttributes") {
    if (detailsLocked(listing.standardStatus)) return { ok: false, why: { rule: "locked" } };
    const named = OWN_FIELDS.filter((f) => change[f] !== undefined);
    if (named.length === 0 || named.some((f) => change[f] !== null && !ownFits(f, change[f])))
      return { ok: false, why: { rule: "attributes" } };
    const next: Listing = { ...confirmed };
    const fields = next as unknown as Record<string, unknown>;
    for (const f of named) {
      const value = change[f];
      if (value === null) {
        delete fields[f];
        delete fields[ownSourceOf(f)];
      } else {
        fields[f] = value;
        fields[ownSourceOf(f)] = writtenSource(f, change.sources?.[f]);
      }
    }
    return { ok: true, listing: next };
  }
  if (change.field === "customField") {
    if (detailsLocked(listing.standardStatus)) return { ok: false, why: { rule: "locked" } };
    const values = { ...((listing.customFields as Record<string, unknown> | undefined) ?? {}) };
    if (change.value === null) delete values[change.code];
    else {
      const check = custom?.(change.code, change.value) ?? { ok: true };
      if (!check.ok) return { ok: false, why: { rule: "custom", reason: check.reason } };
      values[change.code] = change.value;
    }
    return { ok: true, listing: { ...confirmed, customFields: values } };
  }
  if (change.field === "listPrice") {
    if (priceLocked(listing.standardStatus)) return { ok: false, why: { rule: "locked" } };
    if (!Number.isInteger(change.listPrice) || !readPrice(String(change.listPrice)).ok)
      return { ok: false, why: { rule: "price" } };
    return { ok: true, listing: { ...confirmed, listPrice: change.listPrice } };
  }
  if (change.field === "feeInclusion") {
    // The fee inclusion goes with the price: a sold listing keeps both as they were.
    if (priceLocked(listing.standardStatus)) return { ok: false, why: { rule: "locked" } };
    return { ok: true, listing: { ...confirmed, feeInclusion: change.feeInclusion } };
  }
  const from = listing.standardStatus;
  const to = change.standardStatus;
  if (statusLocked(from)) return { ok: false, why: { rule: "locked" } };
  if (!canMove(from, to)) return { ok: false, why: { rule: "move", from, to } };
  const needs = statusNeeds(to, change);
  if (needs.length > 0) return { ok: false, why: { rule: "needs", needs } };
  return {
    ok: true,
    listing: {
      ...confirmed,
      standardStatus: to,
      ...(to === "Closed" ? { closePrice: change.closePrice, closeDate: change.closeDate } : {}),
      ...(to === "Withdrawn" ? { withdrawnReason: change.withdrawnReason } : {}),
    },
  };
}

/** The change of one part of a record change, as that part's own change kind. */
function partChange(change: RecordChange, part: RecordPart): ListingChange | undefined {
  if (part === "listPrice")
    return change.listPrice === undefined
      ? undefined
      : { field: "listPrice", listPrice: change.listPrice };
  const value = change[part];
  return value === undefined ? undefined : ({ ...value, field: part } as ListingChange);
}

/**
 * A record change: its parts in the order of RECORD_PARTS, each by the rules of its own kind, on one copy. The first part
 * that breaks its rule stops it and nothing is applied; a locked part makes the whole change locked. The version rises by
 * one and the edit counts as confirmed once, however many parts it names.
 */
function applyRecord(
  listing: Listing,
  change: RecordChange,
  at: string,
): { ok: true; listing: Listing } | { ok: false; why: Invalid } {
  let next = listing;
  let named = 0;
  for (const part of RECORD_PARTS) {
    const one = partChange(change, part);
    if (one === undefined) continue;
    named += 1;
    const out = applyChange(next, one, at);
    if (!out.ok)
      return {
        ok: false,
        why: out.why.rule === "locked" ? out.why : { rule: "record", part, why: out.why },
      };
    next = out.listing;
  }
  if (change.project !== undefined) {
    if (detailsLocked(listing.standardStatus)) return { ok: false, why: { rule: "locked" } };
    named += 1;
  }
  if (named === 0) return { ok: false, why: { rule: "record-empty" } };
  return { ok: true, listing: { ...next, version: listing.version + 1, lastConfirmedAt: at } };
}

/**
 * The changes an outcome of a call makes to the listing, in the order they apply — the details answered, the price, then
 * the outcome's own change — as ordinary change kinds (the same as row 14's panel writes). An empty list for an outcome
 * that only records (row DT-2, Hỏi-4); "bad" when the outcome does not fit the listing's status (OUTCOMES_BY_STATUS) or
 * the call carries what its outcome does not take.
 */
export function callParts(
  change: CallChange,
  status: ListingStandardStatus,
): ListingChange[] | "bad" {
  const { outcome, listPrice, closePrice, closeDate, details, floorPrice } = change;
  if (!outcomeFits(status, outcome)) return "bad";
  if (RECORD_ONLY_OUTCOMES.has(outcome))
    return details === undefined &&
      listPrice === undefined &&
      floorPrice === undefined &&
      closePrice === undefined &&
      closeDate === undefined
      ? []
      : "bad";
  const newPrice = outcome === "PriceLowered" || outcome === "PriceRaised";
  const pricing = newPrice || outcome === "DetailsCompleted";
  if (!pricing && listPrice !== undefined) return "bad";
  if (outcome !== "SoldHere" && (closePrice !== undefined || closeDate !== undefined)) return "bad";
  if (newPrice && listPrice === undefined) return "bad";
  const parts: ListingChange[] = [];
  if (details !== undefined) parts.push({ ...details, field: "details" });
  if (listPrice !== undefined) parts.push({ field: "listPrice", listPrice });
  const target = OUTCOME_TARGET[outcome];
  if (outcome === "PriceKept") parts.push({ field: "ownerConfirmed" });
  else if (outcome === "SoldHere")
    parts.push({ field: "standardStatus", standardStatus: "Closed", closePrice, closeDate });
  else if (target === "Withdrawn")
    parts.push({
      field: "standardStatus",
      standardStatus: "Withdrawn",
      withdrawnReason: outcome === "SoldElsewhere" ? "sold_elsewhere" : "owner_changed_mind",
    });
  else if (target !== undefined) parts.push({ field: "standardStatus", standardStatus: target });
  return parts;
}

/**
 * A call (row 14a, row DT-2): its parts in order, each by the rules of its own kind, on one copy; the version rises by
 * one and the call counts as confirmed once. «Details completed» and «owner resumed» move to Active only a listing that
 * is ready to list once the call's own details and price are in (readyToList, as the record's button). A record-only
 * outcome leaves the listing as it is: same version, same confirmation.
 */
function applyCall(
  listing: Listing,
  change: CallChange,
  at: string,
): { ok: true; listing: Listing } | { ok: false; why: Invalid } {
  const parts = callParts(change, listing.standardStatus);
  if (parts === "bad") return { ok: false, why: { rule: "call" } };
  if (parts.length === 0) return { ok: true, listing };
  let next = listing;
  for (const one of parts) {
    if (one.field === "standardStatus" && NEEDS_READY.has(change.outcome)) {
      const ready = readyToList(next);
      if (!ready.ready) return { ok: false, why: { rule: "not-ready", missing: ready.missing } };
    }
    const out = applyChange(next, one, at);
    if (!out.ok) return out;
    next = out.listing;
  }
  return { ok: true, listing: { ...next, version: listing.version + 1, lastConfirmedAt: at } };
}

/**
 * The project a pending unit had, for an undo; with who said it and its phân khu when it had one (row NT-D). A unit that
 * came through the link of a project the company made goes back through it, so taking the link back still finds it
 * (row DT-11); a link taken back meanwhile leads it to the company's project, where the unit would be by now.
 */
export interface UnitBefore {
  /** By its name when a save just made it: the same name leads back to it. */
  project: ProjectChoice | null;
  said?: PlaceSaid;
}
export function unitBefore(waiting: WaitingUnitRead | undefined): UnitBefore {
  if (!waiting?.project) return { project: null };
  const { via, projectSource, complexName, complexSource } = waiting;
  const project = via ? { pendingSubdivisionId: via } : waiting.project;
  // A person's own word needs no naming: it is what the save writes for any project it is given. So does the project of a
  // unit from before the sources were kept: only people gave one then.
  const source = projectSource ?? "Typed";
  if (source === "Typed" && !complexName) return { project };
  return {
    project,
    said: {
      source,
      ...(complexName && complexSource
        ? { complex: { name: complexName, source: complexSource } }
        : {}),
    },
  };
}

/**
 * The record change that puts back what `change` replaced (VP10-4, «Hoàn tác»): every named part's old value, an
 * attribute with the source it had, `null` where the listing had none. Pure. `unit` says which project the unit had
 * (row DT-5); left out when the save matched the unit, whose project is the catalog's from then on and stays.
 */
export function undoRecord(before: Listing, change: RecordChange, unit?: UnitBefore): RecordChange {
  const back: RecordChange = { field: "record" };
  // A price is changed, never cleared: a listing that had none keeps the new one.
  if (change.listPrice !== undefined && before.listPrice !== undefined)
    back.listPrice = before.listPrice;
  if (change.unitAttributes !== undefined) {
    const attributes: Omit<UnitAttributesChange, "field"> = {};
    const sources: NonNullable<UnitAttributesChange["sources"]> = {};
    for (const f of OWN_FIELDS) {
      if (change.unitAttributes[f] === undefined) continue;
      const value = before[f];
      (attributes as Record<string, unknown>)[f] = value ?? null;
      const source = restoredSource(before[ownSourceOf(f)]);
      if (value !== undefined && source) sources[f] = source;
    }
    back.unitAttributes = Object.keys(sources).length > 0 ? { ...attributes, sources } : attributes;
  }
  if (change.details !== undefined) {
    const details: Omit<DetailsChange, "field"> = {};
    if (change.details.legalStatus !== undefined) details.legalStatus = before.legalStatus ?? null;
    if (change.details.furnished !== undefined) details.furnished = before.furnished ?? null;
    if (change.details.financing !== undefined) details.financing = before.financing ?? null;
    if (change.details.occupantType !== undefined)
      details.occupantType = before.occupantType ?? null;
    back.details = details;
  }
  if (change.project !== undefined && unit) {
    back.project = unit.project;
    if (unit.said) back.projectSaid = unit.said;
  }
  return back;
}

/** The outcome a failed call to the real write path means; one rule, shared with the screens' write door. */
export { writeFailure as failureOutcome } from "../../lib/write-failure";

/**
 * The save door on the sample listings, in memory. `online` says whether the device has a network: no writes while
 * offline (AGENTS.md), so an offline save or undo is refused with «offline», like the real door.
 */
export function sampleSaveDoor(
  listings: readonly Listing[],
  env: {
    online: () => boolean;
    /** Told of every request that reaches the door (the browser tests count writes through it). */
    seen?: (request: SaveRequest) => void;
  } = { online: () => true },
): ListingSaveDoor & { current(id: string): Listing | undefined } {
  const store = new Map(listings.map((l) => [l.id, l]));
  return {
    current: (id) => store.get(id),
    async save(request) {
      env.seen?.(request);
      const { id, version, change, at } = request;
      if (!env.online()) return { kind: "offline" };
      const listing = store.get(id);
      if (!listing) return { kind: "conflict" };
      if (listing.version !== version) return { kind: "conflict", current: listing };
      // Row 15: the record's button moves to Active only a listing the rule finds ready, as the server does.
      if (
        request.via === "record-ready" &&
        change.field === "standardStatus" &&
        change.standardStatus === "Active" &&
        (listing.standardStatus === "Incomplete" || listing.standardStatus === "Hold")
      ) {
        const ready = readyToList(listing);
        if (!ready.ready)
          return { kind: "invalid", why: { rule: "not-ready", missing: ready.missing } };
      }
      const next = applyChange(listing, change, at);
      if (!next.ok) return { kind: "invalid", why: next.why };
      store.set(id, next.listing);
      return { kind: "saved", listing: next.listing };
    },
  };
}
