// Listings over HTTP (row 10): PATCH /api/v1/listings/[id] changes one listing by one change — its price, its status
// with what the status needs, its fee inclusion, its four details, one custom value (row 3g), its own unit values (row
// 3h) or the record's price, unit values, details and the project of its pending unit together (VP10-4, DT-5). Plain
// Request in, Response out, so the route file stays one line and tests call this directly. The door opens with the action
// of the change (activateListing for a move to Active,
// updateListing otherwise) before any data is touched; the rules of the move are the ones of edit-rules, run through
// applyChange; the write names the version the person edited, so a change made in between is a conflict, never
// overwritten. The database checks the company, the permission table and the keeper rule again (migration 013).
// Row 15 (AC-10): the record's move-to-Active button sends `via: "record-ready"`, and its move to Active is checked by
// readyToList on the locked row; without `via` (the grid) the move goes as before (Hỏi-3).
import { z } from "zod";

import { FLOOR_PRICE_MAX, FLOOR_PRICE_MIN } from "@/modules/contacts";
import { isProjectChoice, type ProjectChoice } from "@/modules/company-config";
import type { ActionName } from "@/modules/identity";
import { holdMatches, MatchesBusyError, pressAgain } from "@/modules/company-config/server";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import type { CustomFieldKind, Listing } from "../../generated/ontology";

import { readCatalogUnits } from "../catalog/server";

import {
  LISTING_COLUMNS,
  LISTING_FROM,
  PENDING_UNIT,
  toListing,
  type ListingRow,
} from "./inventory-read";
import { eventsOf } from "./events";
import {
  ASK_HEADER,
  NEEDS_READY,
  OWNER_CALL_DOOR_OUTCOMES,
  OWNER_CALL_NOTE_MAX,
  OWNER_CALL_OUTCOMES,
  PRESS_HEADER,
  RECORD_ONLY_OUTCOMES,
  UNHEARD_HEADER,
  outcomeFits,
  sourceTakes,
  type OwnerCallSource,
} from "./owner-call";
import { writeFloorPrice } from "./floor-price-write";
import { callLikeIt, movedByOwnCalls, requestKeyOf, savedByPress } from "./owner-call-once";
import { recordOwnerCall } from "./owner-calls";
import { recordListingEvents } from "./record-events";
import { readyToList, type ReadyCondition } from "./ready";
import { applyChange, type CustomCheck, type Invalid, type ListingChange } from "./save-door";
import { OPEN_STATUSES, STANDARD_STATUSES } from "./sample";
import { LAND_COLUMN, LAND_ROAD_FIELDS, LAND_SOURCE_OF } from "./land-road";
import { UNIT_ATTRIBUTE_FIELDS } from "./unit-attributes";
import { changeUnitProject } from "./unit-project";
import {
  DETAILS_TEXT_LIMIT,
  FURNISHED_VALUES,
  OCCUPANT_VALUES,
  WITHDRAWN_REASONS,
} from "./edit-rules";

export type ListingsErrorCode =
  | DoorError
  | "not-found"
  | "bad-request"
  | "invalid"
  | "conflict"
  | "listing-not-ready"
  | "floor-with-no-answer"
  | "call-recorded"
  | "matches-busy";

const STATUS: Record<ListingsErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "bad-request": 400,
  invalid: 400,
  conflict: 409,
  "listing-not-ready": 400,
  "floor-with-no-answer": 400,
  "call-recorded": 409,
  "server-error": 500,
  "matches-busy": 503,
};

function error(code: ListingsErrorCode, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error: code, ...extra }, { status: STATUS[code] });
}

/**
 * Row DT-8: the eight land and road values and their sources in the save's update, after the 24 parameters before
 * them. The read (LISTING_COLUMNS) holds them too, so a change of another field writes each back as it was.
 */
const FIRST_LAND_PARAM = 25;
const LAND_SETS = LAND_ROAD_FIELDS.map((f, i) => {
  const at = FIRST_LAND_PARAM + i * 2;
  return `${LAND_COLUMN[f]} = $${at}, ${LAND_COLUMN[f]}_source = $${at + 1}`;
}).join(", ");

const LIST_PRICE = z.number().int();

// Row 3g: the four details of the record, each optional, null clears; words already trimmed, at most 200.
const DETAILS = {
  legalStatus: z.string().trim().min(1).max(DETAILS_TEXT_LIMIT).nullable().optional(),
  furnished: z
    .enum(FURNISHED_VALUES as [string, ...string[]])
    .nullable()
    .optional()
    .transform((v) => v as Listing["furnished"] | null | undefined),
  financing: z.string().trim().min(1).max(DETAILS_TEXT_LIMIT).nullable().optional(),
  occupantType: z
    .enum(OCCUPANT_VALUES as [string, ...string[]])
    .nullable()
    .optional()
    .transform((v) => v as Listing["occupantType"] | null | undefined),
};

// Row 3h: the listing's own unit values (migration 020). `null` takes the catalog's value again; a value's kind is
// checked by the rule of edit (attributeFits in save-door), so the shapes here only keep out what is no value at all.
const UNIT_ATTRIBUTES = {
  livingArea: z.number().nullable().optional(),
  floor: z.string().max(8).nullable().optional(),
  bedroomsTotal: z.number().int().nullable().optional(),
  directionFaces: z.string().max(16).nullable().optional(),
  propertySubType: z.string().max(32).nullable().optional(),
  // Row DT-8: the eight land and road values (migration 059), checked by landRoadFits in the save door.
  lotSizeArea: z.number().nullable().optional(),
  buildingAreaTotal: z.number().nullable().optional(),
  lotWidth: z.number().nullable().optional(),
  lotDepth: z.number().nullable().optional(),
  lotShape: z.string().max(32).nullable().optional(),
  roadFrontageType: z.string().max(32).nullable().optional(),
  roadWidth: z.number().nullable().optional(),
  openSides: z.number().int().nullable().optional(),
  // Only «Hoàn tác» names a source, to write back a value a file brought (plan decision, ledger d-…-23) or the kind of
  // unit the machine supplied (row NT-D).
  sources: z
    .partialRecord(
      z.enum([...UNIT_ATTRIBUTE_FIELDS, ...LAND_ROAD_FIELDS]),
      z.enum(["File", "Supplemented"]),
    )
    .refine((s) =>
      Object.entries(s).every(([f, source]) => source === "File" || f === "propertySubType"),
    )
    .optional(),
};

/**
 * A call's note (row 14a, Hỏi-5): composed (NFC) and trimmed, at most 500 characters a person sees — the table counts
 * the same way (char_length) — and an empty note is none. A NUL, which the database's text refuses, is refused here.
 */
const NOTE = z.string().transform((raw, ctx) => {
  const text = raw.normalize("NFC").trim();
  if ([...text].length > OWNER_CALL_NOTE_MAX || text.includes("\u0000")) {
    ctx.addIssue({ code: "custom", message: "note" });
    return z.NEVER;
  }
  return text === "" ? null : text;
});

const SAID_BY = z.enum(["Typed", "File", "Supplemented"]);
const PLACE_SAID = z
  .object({
    source: SAID_BY,
    complex: z
      .object({ name: z.string().trim().min(1).max(200), source: SAID_BY })
      .strict()
      .optional(),
  })
  .strict();
// Row 14a: one saved call to the owner — its outcome, what the outcome needs, the details answered, a note.
const CALL = z
  .object({
    field: z.literal("call"),
    outcome: z.enum(OWNER_CALL_DOOR_OUTCOMES),
    listPrice: LIST_PRICE.optional(),
    closePrice: z.number().int().optional(),
    closeDate: z.iso.date().optional(),
    details: z.object(DETAILS).strict().optional(),
    note: NOTE.optional(),
    // Row 14b: the owner's floor, net to seller in whole đồng, saved with the call (AC-6).
    floorPrice: z.number().int().min(FLOOR_PRICE_MIN).max(FLOOR_PRICE_MAX).optional(),
  })
  .strict();
/** The same call read in a message of the owner (row ZL-6), which may also raise the price. */
export const ReplyCallBody = CALL.extend({ outcome: z.enum(OWNER_CALL_OUTCOMES) });

/** Every change the door takes, by its field. */
export const Change = z.discriminatedUnion("field", [
  z.object({ field: z.literal("listPrice"), listPrice: LIST_PRICE }).strict(),
  z
    .object({ field: z.literal("feeInclusion"), feeInclusion: z.enum(["Included", "Excluded"]) })
    .strict(),
  z
    .object({
      field: z.literal("standardStatus"),
      standardStatus: z.enum(
        STANDARD_STATUSES as [Listing["standardStatus"], ...Listing["standardStatus"][]],
      ),
      closePrice: z.number().int().optional(),
      closeDate: z.iso.date().optional(),
      withdrawnReason: z
        .enum(WITHDRAWN_REASONS as [string, ...string[]])
        .optional()
        .transform((v) => v as Listing["withdrawnReason"]),
    })
    .strict(),
  z.object({ field: z.literal("details"), ...DETAILS }).strict(),
  // Row 3g: one value of one of the company's own fields; its kind is checked by the company layer's rule.
  z
    .object({
      field: z.literal("customField"),
      code: z.string().min(1).max(64),
      value: z.union([z.string(), z.number(), z.boolean(), z.null()]),
    })
    .strict(),
  z.object({ field: z.literal("unitAttributes"), ...UNIT_ATTRIBUTES }).strict(),
  // Row 3h, «Gắn sang căn khác»: the unit of the shared catalog the listing points at from now on.
  z.object({ field: z.literal("unit"), upi: z.string().min(1).max(64) }).strict(),
  // Row 3c, «Đã xác nhận với chủ nhà»: no value, only the confirmation and its event.
  z.object({ field: z.literal("ownerConfirmed") }).strict(),
  CALL,
  // VP10-4: one «Lưu» of the record in edit — the price, the unit attributes and the details together, at least one.
  z
    .object({
      field: z.literal("record"),
      listPrice: LIST_PRICE.optional(),
      unitAttributes: z.object(UNIT_ATTRIBUTES).strict().optional(),
      details: z.object(DETAILS).strict().optional(),
      // Row DT-5: the project of the pending unit, or null to take it off; absent, it stays.
      project: z.custom<ProjectChoice>(isProjectChoice).nullable().optional(),
      // Row NQ-B: the project the person saw the unit had, by its id: saying it never makes one. Without a project it
      // says nothing.
      projectRead: z
        .custom<ProjectChoice>((v) => isProjectChoice(v) && !("newSubdivisionName" in v))
        .nullable()
        .optional(),
      // Row NT-D: what an undo gives back with the project; without a project it says nothing.
      projectSaid: PLACE_SAID.optional(),
    })
    .strict()
    .refine((c) => c.projectSaid === undefined || Boolean(c.project))
    .refine((c) => c.projectRead === undefined || c.project !== undefined)
    .refine(({ field: _field, ...parts }) => Object.values(parts).some((p) => p !== undefined)),
]);
const Body = z
  .object({
    version: z.number().int().min(1),
    change: Change,
    // Row 15: the record's move-to-Active button; its move to Active must pass readyToList on the server too.
    via: z.literal("record-ready").optional(),
  })
  .strict();

/**
 * The press a call was sent by (row mot-lan-luu-mot-dong): its code, and when to ask the person before keeping it. «yes»:
 * whenever a call like it is kept already, by this very press too. «own»: by this very press only. «another»: by another
 * press only. `unheard`: how many calls of the person the page sent over this version and never heard the answer of.
 */
const Press = z.object({
  code: z.uuid().optional(),
  ask: z.enum(["yes", "own", "another"]).optional(),
  unheard: z.coerce.number().int().min(0).max(99).default(0),
});

/** What the handler needs from the identity module: its shared door and its query door. */
export interface ListingsDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
  /** The time of the change; the server's clock, not the browser's. */
  now?: () => Date;
}

/** What one request brings besides the body (row 3g): how the company's own fields take a value. */
export interface ChangeOptions {
  /**
   * The company layer's value rule (checkCustomValue of company-config) for the signed-in company, handed in by the
   * route: listings does not depend on company-config (architecture/modules.yaml). Absent: no custom value is taken.
   */
  customCheck?: () => Promise<CustomCheck>;
  /**
   * The kind of each of the company's own fields, by code (row 3c): the history keeps old → new only for a number, a
   * date, a choice or yes/no; a text, or a field not named here, is kept by name. From the same layer as customCheck.
   */
  customKinds?: () => Promise<Readonly<Record<string, CustomFieldKind>>>;
}

export interface ListingsHandlers {
  change(req: Request, id: string, options?: ChangeOptions): Promise<Response>;
}

/** Without the company layer's rule no custom value goes in: the field reads as unknown. */
const NO_CUSTOM: CustomCheck = () => ({ ok: false, reason: "field-retired" });

const INSUFFICIENT_PRIVILEGE = "42501";

export type SaveOutcome =
  /** `repeated`: this very press was kept before; nothing was written now. */
  | { kind: "saved"; listing: Listing; matched?: true; repeated?: true }
  /** Nothing was written: a call like it was saved then, and the person says whether this is another one. */
  /** `once`: the unit takes that result no second time, so there is nothing to ask. */
  | { kind: "recorded"; calledAt: string; once?: true }
  | { kind: "not-found" }
  | { kind: "conflict"; current: Listing }
  | { kind: "invalid"; why: unknown }
  | { kind: "not-ready"; missing: ReadyCondition[] }
  | { kind: "forbidden" };

/** A change refused inside the transaction: thrown so that everything written before it rolls back, then answered. */
class Refused extends Error {
  constructor(readonly outcome: Exclude<SaveOutcome, { kind: "saved" }>) {
    super(outcome.kind);
  }
}

/** The action of the permission table a change runs. */
export const actionOf = (change: ListingChange): ActionName =>
  change.field === "standardStatus" && change.standardStatus === "Active"
    ? "activateListing"
    : "updateListing";

/**
 * Moves the listing's unit link (row 3h, AC-10), or says why not: the unit is not in the catalog or is the same one, or
 * the company already has an open listing on it, on the catalog link or on a pending unit matched to it (named by its unit
 * number). The unique index of 013 still guards a race on the catalog link. A listing on a pending unit of the company
 * (row 12, AC-8, migration 025) moves too: its pending link is closed and marked moved, the pending unit stays as it is,
 * and the listing gets a catalog link.
 */
async function moveUnit(
  c: DbClient,
  id: string,
  from: string,
  to: string,
): Promise<Invalid | null> {
  if (to === from) return { rule: "unit" };
  const [unit] = await readCatalogUnits(c, [to]);
  if (!unit) return { rule: "unit" };
  // A pending unit matched to the catalog since keeps its open listing on the pending link: it counts for that catalog
  // unit too, as it does for the import (Listing rule one-open-listing).
  const taken = await c.query(
    `select 1 from listing_units where upi = $1 and open and listing_id <> $2
     union all
     select 1 from listing_pending_units p
       join company_pending_units cpu on cpu.id = p.pending_unit_id
       join catalog_units u on u.unit_key = cpu.unit_key
      where u.upi = $1 and p.open and p.listing_id <> $2
     limit 1`,
    [to, id],
  );
  if ((taken.rowCount ?? 0) > 0) return { rule: "unit-open", unitNumber: unit.unitNumber };
  if (!from.startsWith(PENDING_UNIT)) {
    await c.query("update listing_units set upi = $2 where listing_id = $1", [id, to]);
    return null;
  }
  // Row 12: off the pending unit, onto the catalog unit, in the caller's transaction (migration 025).
  const moved = await c.query(
    `update listing_pending_units set moved_at = now(), open = false
      where listing_id = $1 and moved_at is null`,
    [id],
  );
  if (moved.rowCount !== 1) return { rule: "unit" };
  // Open by the one list of open statuses (sample.ts), not a copy of it written into the query.
  await c.query(
    `insert into listing_units (listing_id, company_id, upi, open)
     select l.id, l.company_id, $2, l.standard_status = any($3::text[])
       from listings l where l.id = $1`,
    [id, to, [...OPEN_STATUSES]],
  );
  return null;
}

/** The unit number of a locked listing row: its catalog unit's, or the company's own code of its pending unit. */
async function unitNumberOf(c: DbClient, row: ListingRow): Promise<string | undefined> {
  if (row.upi.startsWith(PENDING_UNIT)) return row.pending_code ?? undefined;
  const [unit] = await readCatalogUnits(c, [row.upi]);
  return unit?.unitNumber;
}

/** Who saves: the person of the session, and how far their permission for this change reaches. */
export type SaveActor = Pick<OpenedDoor, "scope"> & { ctx: { userId: string } };

export interface SaveInput {
  id: string;
  /** The version the person saw. */
  version: number;
  change: ListingChange;
  via?: "record-ready";
}

export interface SaveOptions {
  /** The time of the change; the server's clock, not the browser's. */
  now?: () => Date;
  custom?: CustomCheck;
  customKinds?: ChangeOptions["customKinds"];
  /** Where a call was heard; a phone call unless said (row ZL-6). */
  source?: OwnerCallSource;
  /**
   * The press a phone call was sent by (row mot-lan-luu-mot-dong); a reply recorded from the owner's message has a press
   * of its own.
   */
  press?: SavePress;
}

export interface SavePress {
  /** The key the table keeps for it; absent, the call names no press. */
  key?: string | undefined;
  ask?: "yes" | "own" | "another" | undefined;
  unheard: number;
}

/** What a save answers, with the id of the call it wrote when it wrote one. */
export type Saved = SaveOutcome & { callId?: string };

/**
 * Saves one change of a listing in the caller's transaction: the listing, its history, and for a call the call and the
 * floor said in it. Whoever calls it rolls the whole transaction back on any answer but "saved": some of it may be
 * written by then.
 */
export async function saveChange(
  c: DbClient,
  door: SaveActor,
  input: SaveInput,
  options: SaveOptions = {},
): Promise<Saved> {
  const { id, change } = input;
  const { custom, source = "Call" } = options;
  const { key: requestKey, ask, unheard } = options.press ?? { unheard: 0 };
  const project = change.field === "record" ? change.project : undefined;
  // A project may match the unit, and a move puts an open listing on another one: before the listing, the project
  // and the unit this writes, as every pass that matches many units takes it, so an open listing one makes at this
  // moment is seen (row NT-D, match-hold.ts). No other change puts a listing on a unit or opens a closed one.
  if (project !== undefined || change.field === "unit") await holdMatches(c, "press");
  // Read once the wait is over: the time of the change, not of the press.
  const at = (options.now?.() ?? new Date()).toISOString();
  const { rows } = await c.query(
    `select ${LISTING_COLUMNS} from ${LISTING_FROM}
      where l.id = $1 for update of l`,
    [id],
  );
  const row = (rows as ListingRow[])[0];
  if (!row) return { kind: "not-found" };
  const listing = toListing(row, undefined);
  // Row 14a (AC-10), row DT-2: only a list agent who keeps the listing saves a call on it, whatever its status; the
  // database checks the keeper and the role again on insert, and the whole save rolls back if it refuses. Which
  // outcome fits the status is the save door's rule (callParts), refused before anything is written.
  const maySaveCall = async () => {
    const roles = await c.query("select app.member_roles() as roles");
    const mine = ((roles.rows[0] as { roles: string[] | null }).roles ?? []).includes("ListAgent");
    return mine && listing.listAgentKey === door.ctx.userId;
  };
  // Row mot-lan-luu-mot-dong: a press kept before is answered from what it kept, whatever version it names: its
  // own save moved the listing. Who may save no call here is told so before anything is looked up, kept or not.
  if (requestKey && !(await maySaveCall())) return { kind: "forbidden" };
  const kept = requestKey ? await savedByPress(c, requestKey) : null;
  if (kept && change.field === "call")
    return ask === "yes" || ask === "own"
      ? {
          kind: "recorded",
          calledAt: kept.calledAt,
          ...(outcomeFits(listing.standardStatus!, change.outcome) ? {} : { once: true }),
        }
      : { kind: "saved", listing, repeated: true };
  // A call goes over the person's own calls the page never heard the answer of; over anyone else's change, never.
  if (
    listing.version !== input.version &&
    !(
      requestKey &&
      listing.version - input.version <= unheard &&
      (await movedByOwnCalls(c, id, input.version, listing.version))
    )
  )
    return { kind: "conflict", current: listing };
  // Own scope of activateListing: the unit one keeps, or one nobody keeps yet (the database checks it too).
  if (
    actionOf(change) === "activateListing" &&
    door.scope === "own" &&
    listing.listAgentKey !== undefined &&
    listing.listAgentKey !== door.ctx.userId
  )
    return { kind: "forbidden" };
  if (change.field === "call" && !requestKey && !(await maySaveCall()))
    return { kind: "forbidden" };
  // Row 15 (AC-10): the button's move to Active passes the same rule the button showed, on the locked row.
  if (
    input.via === "record-ready" &&
    change.field === "standardStatus" &&
    change.standardStatus === "Active" &&
    (listing.standardStatus === "Incomplete" || listing.standardStatus === "Hold")
  ) {
    const ready = readyToList({ ...listing, unitNumber: await unitNumberOf(c, row) });
    if (!ready.ready) return { kind: "not-ready", missing: ready.missing };
  }
  // Row DT-2: «details completed» and «owner resumed» are judged ready on the unit's number, read on the locked row.
  const judged =
    change.field === "call" && NEEDS_READY.has(change.outcome)
      ? { ...listing, unitNumber: await unitNumberOf(c, row) }
      : listing;
  if (change.field === "call" && !sourceTakes(source, change.outcome))
    return { kind: "invalid", why: { rule: "call" } };
  const next = applyChange(judged, change, at, custom);
  // Row DT-2: a call refused for readiness answers as the record's button does («listing-not-ready»).
  if (!next.ok && next.why.rule === "not-ready")
    return { kind: "not-ready", missing: next.why.missing };
  if (!next.ok) return { kind: "invalid", why: next.why };
  const l = next.listing;
  if (change.field === "unit") {
    const moved = await moveUnit(c, id, row.upi, change.upi);
    if (moved) return { kind: "invalid", why: moved };
  }
  const given =
    project === undefined
      ? undefined
      : await changeUnitProject(
          c,
          {
            pendingUnitId: row.upi.startsWith(PENDING_UNIT)
              ? row.upi.slice(PENDING_UNIT.length)
              : null,
            code: row.pending_code ?? "",
            unitKey: row.pending_unit_key,
          },
          project,
          change.field === "record" ? change.projectSaid : undefined,
          change.field === "record" ? change.projectRead : undefined,
        );
  if (given && "conflict" in given) return { kind: "conflict", current: listing };
  if (given && "refused" in given) return { kind: "invalid", why: given.refused };
  if (change.field === "call" && ask && ask !== "own") {
    const like = await callLikeIt(c, id, { outcome: change.outcome, note: change.note ?? null });
    if (like) return { kind: "recorded", calledAt: like.calledAt };
  }
  // A record-only outcome (row 14a «no answer», row DT-2): the call only — the listing, its version and its
  // history stay as they are.
  if (change.field === "call" && RECORD_ONLY_OUTCOMES.has(change.outcome)) {
    const call = await recordOwnerCall(c, id, {
      outcome: change.outcome,
      note: change.note ?? null,
      source,
      requestKey,
    });
    return { kind: "saved", listing: l, callId: call.id };
  }
  const r = await c.query(
    `update listings
        set list_price = $3, standard_status = $4, close_price = $5, close_date = $6, withdrawn_reason = $7,
            fee_inclusion = $8, last_confirmed_at = $9, legal_status = $10, furnished = $11,
            financing = $12, occupant_type = $13, custom_fields = $14::jsonb,
            living_area = $15, living_area_source = $16, floor = $17, floor_source = $18,
            bedrooms_total = $19, bedrooms_total_source = $20, direction_faces = $21,
            direction_faces_source = $22, property_sub_type = $23, property_sub_type_source = $24,
            ${LAND_SETS}, version = version + 1, updated_at = now()
      where id = $1 and version = $2
    returning id`,
    [
      id,
      listing.version,
      l.listPrice ?? null,
      l.standardStatus,
      l.closePrice ?? null,
      l.closeDate ?? null,
      l.withdrawnReason ?? null,
      l.feeInclusion ?? null,
      at,
      l.legalStatus ?? null,
      l.furnished ?? null,
      l.financing ?? null,
      l.occupantType ?? null,
      JSON.stringify(l.customFields ?? {}),
      l.livingArea ?? null,
      l.livingAreaSource ?? null,
      l.floor ?? null,
      l.floorSource ?? null,
      l.bedroomsTotal ?? null,
      l.bedroomsTotalSource ?? null,
      l.directionFaces ?? null,
      l.directionFacesSource ?? null,
      l.propertySubType ?? null,
      l.propertySubTypeSource ?? null,
      ...LAND_ROAD_FIELDS.flatMap((f) => [l[f] ?? null, l[LAND_SOURCE_OF[f]] ?? null]),
    ],
  );
  // A role whose cell does not let it change listings sees no row to change.
  if (r.rowCount !== 1) return { kind: "forbidden" };
  // Row 3c: the history of this change, in the same transaction; a change of no value writes none.
  const kinds = change.field === "customField" ? await options.customKinds?.() : undefined;
  await recordListingEvents(
    c,
    id,
    eventsOf(listing, l, change, {
      ...(kinds ? { customKinds: kinds } : {}),
      ...(change.field === "unit" ? { unit: { from: row.upi, to: change.upi } } : {}),
      ...(given?.changed ? { project: true } : {}),
    }),
  );
  // Row 14a: the call last, in the same transaction as the change and its events; row 14b: the floor said in
  // it right after, so a failure of either rolls the whole save back.
  let callId: string | undefined;
  if (change.field === "call") {
    const call = await recordOwnerCall(c, id, {
      outcome: change.outcome,
      note: change.note ?? null,
      source,
      requestKey,
      // A reply recorded from the owner's message is no call the page waits for an answer of: a page behind is told so.
      ...(source === "Call" ? { leftVersion: l.version } : {}),
    });
    callId = call.id;
    if (change.floorPrice !== undefined)
      await writeFloorPrice(c, { listingId: id, call, netAmount: change.floorPrice });
  }
  return {
    kind: "saved",
    listing: l,
    ...(given?.matched ? { matched: true } : {}),
    ...(callId === undefined ? {} : { callId }),
  };
}

export function createListingsHandlers(deps: ListingsDeps): ListingsHandlers {
  return {
    async change(req, id, options = {}) {
      try {
        if (!z.uuid().safeParse(id).success) return error("not-found");
        let input: z.infer<typeof Body>;
        try {
          const parsed = Body.safeParse(await req.json());
          if (!parsed.success) return error("bad-request");
          input = parsed.data;
        } catch {
          return error("bad-request");
        }
        const change = input.change as ListingChange;
        const press = Press.safeParse(
          change.field === "call"
            ? {
                code: req.headers.get(PRESS_HEADER) ?? undefined,
                ask: req.headers.get(ASK_HEADER) ?? undefined,
                unheard: req.headers.get(UNHEARD_HEADER) ?? undefined,
              }
            : {},
        );
        if (!press.success) return error("bad-request");
        const { code, ask, unheard } = press.data;
        // Row 14b (AC-6): a floor is said in a call that was answered; refused before anything is written.
        if (
          change.field === "call" &&
          change.outcome === "NoAnswer" &&
          change.floorPrice !== undefined
        )
          return error("floor-with-no-answer");
        const door = await deps.door(req, actionOf(change));
        if (typeof door === "string") return error(door);
        // Row DT-5: the project is the company layer's, so changing it needs that right as well.
        const project = change.field === "record" ? change.project : undefined;
        if (project !== undefined) {
          const assign = await deps.door(req, "assignPendingUnitProject");
          if (typeof assign === "string") return error(assign);
        }
        const custom =
          change.field === "customField"
            ? ((await options.customCheck?.()) ?? NO_CUSTOM)
            : undefined;
        const requestKey =
          change.field === "call" && code
            ? requestKeyOf(code, door.ctx.userId, id, change)
            : undefined;
        // One rule for every refusal: nothing written before it stays.
        const whole = async (c: DbClient) => {
          const done = await saveChange(
            c,
            door,
            { id, version: input.version, change, ...(input.via ? { via: input.via } : {}) },
            {
              ...(deps.now ? { now: deps.now } : {}),
              ...(custom ? { custom } : {}),
              ...(options.customKinds ? { customKinds: options.customKinds } : {}),
              press: { key: requestKey, ask, unheard },
            },
          );
          if (done.kind !== "saved") throw new Refused(done);
          return done;
        };
        const outcome = await pressAgain(() => deps.withCompany(door.pool, door.ctx, whole)).catch(
          (err: unknown) => {
            if (err instanceof Refused) return err.outcome;
            throw err;
          },
        );
        switch (outcome.kind) {
          case "saved":
            return Response.json({
              listing: outcome.listing,
              ...(outcome.matched ? { matched: true } : {}),
              ...(outcome.repeated ? { repeated: true } : {}),
            });
          case "recorded":
            return error("call-recorded", {
              calledAt: outcome.calledAt,
              ...(outcome.once ? { once: true } : {}),
            });
          case "conflict":
            return error("conflict", { current: outcome.current });
          case "invalid":
            return error("invalid", { why: outcome.why });
          case "not-ready":
            return error("listing-not-ready", { missing: outcome.missing });
          default:
            return error(outcome.kind);
        }
      } catch (err) {
        if ((err as { code?: string }).code === INSUFFICIENT_PRIVILEGE) return error("forbidden");
        if (err instanceof MatchesBusyError) return error("matches-busy");
        console.error("[bang-hang] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
        return error("server-error");
      }
    },
  };
}
