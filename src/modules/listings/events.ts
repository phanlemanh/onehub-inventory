// The one rule of a listing's history (row 3c, _acceptance/lich-su-cua-can; decision 0057): which events a change
// writes, decided from the listing before and after the change. Pure, browser-safe. The writer is record-events.ts, in
// the same transaction as the change; rows 12 and 15 build their events here too, never a second rule.
//
// Allow-list, not deny-list: old → new is kept only for a field classed "value"; every other changed field is kept by
// name ({ changed: true }), so free text — which may hold a name or a phone number — never reaches the history, and a
// field a later row adds is kept by name until someone classes it.
import type { CustomFieldKind, Listing, ListingEventKind } from "../../generated/ontology";

import { LAND_SOURCE_OF } from "./land-road";
import type { ListingChange } from "./save-door";
import { SOURCE_OF } from "./unit-attributes";

/** What one changed field keeps in the history: its old and new value, or only that it changed. */
export type FieldTrace =
  { from: unknown; to: unknown; sourceFrom?: unknown; sourceTo?: unknown } | { changed: true };

/** One event before it is written: its kind and what changed, one key per field. */
export interface ListingEventDraft {
  kind: ListingEventKind;
  change: Record<string, FieldTrace | unknown>;
}

/** How a property of Listing enters the history. */
export type FieldClass = "value" | "name-only" | "not-an-event";

/**
 * Every property of the generated Listing type, classed once. A case fails when the type gains a property missing here
 * (xep-loai-du-truong). The sources of a unit's own values travel with their value.
 */
export const FIELD_CLASS: Readonly<Record<keyof Listing, FieldClass>> = {
  id: "not-an-event",
  companyId: "not-an-event",
  // The catalog's words for the unit; a move of the unit is kept as `unit` (Gate 1.5, point d).
  subdivisionName: "not-an-event",
  complexName: "not-an-event",
  buildingName: "not-an-event",
  unitNumber: "not-an-event",
  standardStatus: "value",
  listPrice: "value",
  closePrice: "value",
  closeDate: "value",
  withdrawnReason: "value",
  // Stamped by every save; the confirmation itself is its own event.
  lastConfirmedAt: "not-an-event",
  // Row 19b: stamped by the database when the list price or the fee condition changes; «Đổi giá» already tells it.
  priceSetAt: "not-an-event",
  originalEntryTimestamp: "not-an-event",
  furnished: "value",
  occupantType: "value",
  feeInclusion: "value",
  legalStatus: "name-only",
  financing: "name-only",
  // The list agent is out of this row (contract «Out of scope»).
  listAgentKey: "not-an-event",
  listAgentFullName: "not-an-event",
  version: "not-an-event",
  livingArea: "value",
  livingAreaSource: "value",
  floor: "value",
  floorSource: "value",
  bedroomsTotal: "value",
  bedroomsTotalSource: "value",
  directionFaces: "value",
  directionFacesSource: "value",
  propertySubType: "value",
  propertySubTypeSource: "value",
  stories: "value",
  storiesSource: "value",
  finishLevel: "value",
  finishLevelSource: "value",
  lotPosition: "value",
  lotPositionSource: "value",
  lowRiseType: "value",
  lowRiseTypeSource: "value",
  listingContractDate: "value",
  purchaseContractPrice: "value",
  // Row DT-8: the eight land and road values are measures and model words, no free text.
  lotSizeArea: "value",
  lotSizeAreaSource: "value",
  buildingAreaTotal: "value",
  buildingAreaTotalSource: "value",
  lotWidth: "value",
  lotWidthSource: "value",
  lotDepth: "value",
  lotDepthSource: "value",
  lotShape: "value",
  lotShapeSource: "value",
  roadFrontageType: "value",
  roadFrontageTypeSource: "value",
  roadWidth: "value",
  roadWidthSource: "value",
  openSides: "value",
  openSidesSource: "value",
  // Per field, by the kind of the company's field (see CUSTOM_VALUE_KINDS).
  customFields: "value",
  // Row 18b (Hỏi-9): a removed listing leaves every reader, its history included, so the removal is no history entry.
  removedAt: "not-an-event",
  removedBy: "not-an-event",
};

/** The kinds of the company's own fields whose old → new is kept; text (and an unknown kind) is kept by name. */
export const CUSTOM_VALUE_KINDS: readonly CustomFieldKind[] = [
  "number",
  "date",
  "single_select",
  "boolean",
];

const PRICE_FIELDS = new Set<string>(["listPrice", "feeInclusion"]);
const STATUS_FIELDS = new Set<string>([
  "standardStatus",
  "closePrice",
  "closeDate",
  "withdrawnReason",
]);
/** The source property of each own value of a unit: the five of row 3h and the eight land and road values of DT-8. */
const OWN_SOURCE: Readonly<Record<string, keyof Listing>> = { ...SOURCE_OF, ...LAND_SOURCE_OF };
const SOURCES = new Set<string>(Object.values(OWN_SOURCE));

/** What eventsOf needs besides the two listings. */
export interface EventsContext {
  /** The kind of each of the company's own fields, by code; a code not here is kept by name. */
  customKinds?: Readonly<Record<string, CustomFieldKind>>;
  /** The catalog unit codes before and after «Gắn sang căn khác»: the unit link is not on Listing. */
  unit?: { from: string; to: string };
  /** Row DT-5: the record changed the unit's project; kept by name only, a company's project name is free text. */
  project?: boolean;
}

const norm = (v: unknown) => (v === undefined ? null : v);
const same = (a: unknown, b: unknown) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));

/** The events a change writes: none when it changed no value. */
export function eventsOf(
  before: Listing,
  after: Listing,
  change: ListingChange,
  ctx: EventsContext = {},
): ListingEventDraft[] {
  if (change.field === "ownerConfirmed") return [{ kind: "OwnerConfirmed", change: {} }];
  // Row 14a: «price kept» (and row DT-2's «owner resumed») is a confirmation with the owner, as «Đã xác nhận» is; whatever else the call changed (its
  // details) follows by the same comparison as any edit.
  if (
    change.field === "call" &&
    (change.outcome === "PriceKept" || change.outcome === "OwnerResumed")
  )
    return [
      { kind: "OwnerConfirmed", change: {} },
      ...eventsOf(before, after, { field: "details" }, ctx),
    ];
  const price: Record<string, FieldTrace> = {};
  const status: Record<string, FieldTrace> = {};
  const details: Record<string, FieldTrace> = {};
  const into = (field: string): Record<string, FieldTrace> =>
    PRICE_FIELDS.has(field) ? price : STATUS_FIELDS.has(field) ? status : details;
  for (const field of Object.keys(FIELD_CLASS) as (keyof Listing)[]) {
    const cls = FIELD_CLASS[field];
    if (cls === "not-an-event" || SOURCES.has(field)) continue;
    if (field === "customFields") {
      customTraces(before, after, ctx, details);
      continue;
    }
    const src = OWN_SOURCE[field];
    if (same(before[field], after[field]) && (!src || same(before[src], after[src]))) continue;
    into(field)[field] =
      cls === "name-only"
        ? { changed: true }
        : src
          ? {
              from: norm(before[field]),
              to: norm(after[field]),
              sourceFrom: norm(before[src]),
              sourceTo: norm(after[src]),
            }
          : { from: norm(before[field]), to: norm(after[field]) };
  }
  if (change.field === "unit" && ctx.unit && ctx.unit.from !== ctx.unit.to)
    details.unit = { from: ctx.unit.from, to: ctx.unit.to };
  if (change.field === "record" && ctx.project) details.project = { changed: true };
  const out: ListingEventDraft[] = [];
  if (Object.keys(price).length) out.push({ kind: "PriceChanged", change: price });
  if (Object.keys(status).length) out.push({ kind: "StatusChanged", change: status });
  if (Object.keys(details).length) out.push({ kind: "DetailsChanged", change: details });
  return out;
}

function customTraces(
  before: Listing,
  after: Listing,
  ctx: EventsContext,
  into: Record<string, FieldTrace>,
): void {
  const a = (before.customFields as Record<string, unknown> | undefined) ?? {};
  const b = (after.customFields as Record<string, unknown> | undefined) ?? {};
  for (const code of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
    if (same(a[code], b[code])) continue;
    const kind = ctx.customKinds?.[code];
    into[`customFields.${code}`] =
      kind && CUSTOM_VALUE_KINDS.includes(kind)
        ? { from: norm(a[code]), to: norm(b[code]) }
        : { changed: true };
  }
}

/**
 * Where a new listing came from: a file of one import, or typed by a person (row 12). Row NT-S (decision 0100): the
 * import may add the status as the file wrote it. It is the one free text the history keeps, and the import gives it only
 * after its redaction rule found no phone number and no person's name in it.
 */
export type CreatedSource =
  { kind: "File"; importRunId: string; statusWritten?: string } | { kind: "Typed" };

/** The one event of a new listing. */
export function createdEvent(source: CreatedSource): ListingEventDraft {
  return {
    kind: "Created",
    change:
      source.kind === "File"
        ? {
            source: "File",
            importRunId: source.importRunId,
            ...(source.statusWritten ? { statusWritten: source.statusWritten } : {}),
          }
        : { source: "Typed" },
  };
}
