// Pure rules of the record's call mode (row 14a, ghi-cuoc-goi, AC-1 and AC-3): when the four results stand in one row,
// the five facts at the head of the panel, and the line of the last call. Every day count is a Vietnam calendar day,
// with the one function the record already uses (confirmationAge), never the machine's time zone.
import type { Listing, OwnerCallOutcome } from "../../../../generated/ontology";
import { floorInRange } from "@/modules/contacts";
import { priceUnchanged, readPrice } from "../../edit-rules";
import { OWNER_CALL_NOTE_MAX } from "../../owner-call";
import {
  completeness,
  confirmationAge,
  type CompletenessPart,
  type CompletenessUnit,
  type MissingPart,
} from "../../record";
import type { CallChange, DetailsChange } from "../../save-door";

import type { CallChoice, DealPath } from "./call-rules";

/** From this panel width on the four result buttons stand in one row; below it, two rows of two. */
export const RESULT_ROW_MIN = 672;

/** How many columns the four result buttons take in a panel `panelWidth` px wide. */
export function resultColumns(panelWidth: number): 2 | 4 {
  return panelWidth >= RESULT_ROW_MIN ? 4 : 2;
}

/** The tabs of the call mode, in order. */
export type CallTab = "price" | "missing" | "history" | "compare";

/**
 * The tabs of the call mode for a listing (row 14b, AC-1): «So giá» comes last, after the three of row 14a, and only for a
 * sale — the band is of the net to seller, which a lease has none of.
 */
export function callTabs(transaction: "sale" | "lease"): readonly CallTab[] {
  return transaction === "sale"
    ? ["price", "missing", "history", "compare"]
    : ["price", "missing", "history"];
}

/** From this panel width on, «So giá» sets its two blocks side by side, each at least half of it. */
export const COMPARE_SIDE_MIN = 640;

/** Whether the two blocks of «So giá» stand side by side in a panel `panelWidth` px wide. */
export function compareSide(panelWidth: number): boolean {
  return panelWidth >= COMPARE_SIDE_MIN;
}

/** What the head of the call mode reads from a listing. */
export type CallHeadListing = Pick<
  Listing,
  | "listPrice"
  | "feeInclusion"
  | "originalEntryTimestamp"
  | "priceSetAt"
  | "lastConfirmedAt"
  | CompletenessPart
>;

/** The five facts at the head of the call mode; null where the listing has no value or no date. */
export interface CallHeadFacts {
  askingPrice: number | null;
  feeInclusion: Listing["feeInclusion"] | null;
  daysOnBoard: number | null;
  priceChangedDays: number | null;
  confirmedDays: number | null;
  /** The parts counted by the kind (AC-7): done of need, as the record's completeness part reads them. */
  completeness: { done: number; need: number; missing: MissingPart[] };
}

/**
 * The five facts of the head (AC-3): asking price with its fee condition, days on board, price set, confirmed, parts.
 * The parts are counted by the unit's kind, with the record's own rule (DT-7, AC-7).
 */
export function callHead(
  listing: CallHeadListing,
  now: Date,
  unit: CompletenessUnit = {},
): CallHeadFacts {
  const parts = completeness(listing, unit);
  return {
    askingPrice: listing.listPrice ?? null,
    feeInclusion: listing.feeInclusion ?? null,
    daysOnBoard: confirmationAge(listing.originalEntryTimestamp, now),
    priceChangedDays: confirmationAge(listing.priceSetAt, now),
    confirmedDays: confirmationAge(listing.lastConfirmedAt, now),
    completeness: { done: parts.have, need: parts.need, missing: parts.missing },
  };
}

/** The latest call of a listing as the server reads it; `note` is null for a reader who may not see it. */
export interface LastCall {
  calledAt: string;
  outcome: OwnerCallOutcome;
  note: string | null;
}

export type LastCallLine =
  { kind: "none" } | { kind: "call"; days: number; outcome: OwnerCallOutcome; note: string | null };

/** The line under the five facts (AC-3): «Gọi lần trước · N ngày trước · <kết quả> · «<ghi chú>»», or no call yet. */
export function lastCallLine(call: LastCall | null, now: Date): LastCallLine {
  if (!call) return { kind: "none" };
  return {
    kind: "call",
    days: confirmationAge(call.calledAt, now) ?? 0,
    outcome: call.outcome,
    note: call.note,
  };
}

/** The four details the call mode may answer (AC-6): the completeness parts other than the price. */
export const CALL_DETAILS = ["furnished", "legalStatus", "financing", "occupantType"] as const;
export type CallDetail = (typeof CALL_DETAILS)[number];

/**
 * Everything the call mode holds while the person is on the phone: one place for the new price and «Giá chủ báo»
 * (`price`), so a tab change loses nothing and the two fields are one number (AC-4, AC-5).
 */
export interface CallDraft {
  outcome: CallChoice | null;
  deal: DealPath | null;
  price: string;
  closePrice: string;
  closeDate: string;
  answers: Partial<Record<CallDetail, string>>;
  note: string;
  /** Row 14b: the floor the owner just named, as typed («4,1 tỷ»); "" when none. */
  floor: string;
}

/** Why the draft cannot be sent yet; the screen says it under the right field. */
export type CallProblem =
  | "no-outcome"
  | "deal"
  | "price"
  | "unchanged"
  | "close-price"
  | "note"
  | "floor-unreadable"
  | "floor-range";

/**
 * How the floor field reads (row 14b, AC-6): nothing typed, a floor in the table's range, or why not. The same range as
 * the request and the table (floorInRange).
 */
export function readFloor(
  text: string,
): null | { ok: true; value: number } | { ok: false; problem: "floor-unreadable" | "floor-range" } {
  if (text.trim() === "") return null;
  const read = readPrice(text);
  if (!read.ok) return { ok: false, problem: "floor-unreadable" };
  if (!floorInRange(read.value)) return { ok: false, problem: "floor-range" };
  return { ok: true, value: read.value };
}

/** The outcome a choice and its deal path write (OwnerCall.outcome). */
export function outcomeOf(choice: CallChoice, deal: DealPath | null): OwnerCallOutcome | null {
  if (choice === "lower") return "PriceLowered";
  if (choice === "keep") return "PriceKept";
  if (choice === "no-answer") return "NoAnswer";
  return deal === "deposit"
    ? "Deposited"
    : deal === "sold-here"
      ? "SoldHere"
      : deal === "sold-elsewhere"
        ? "SoldElsewhere"
        : null;
}

/** The note as it is sent: composed and trimmed, null when empty; "too-long" past OWNER_CALL_NOTE_MAX characters. */
export function noteOf(raw: string): string | null | "too-long" {
  const text = raw.normalize("NFC").trim();
  if ([...text].length > OWNER_CALL_NOTE_MAX) return "too-long";
  return text === "" ? null : text;
}

/** The answers the listing does not have yet, as a details change; nothing for an empty answer. */
function detailsOf(answers: CallDraft["answers"]): Omit<DetailsChange, "field"> | undefined {
  const out: Record<string, string> = {};
  for (const field of CALL_DETAILS) {
    const value = answers[field]?.trim();
    if (value) out[field] = value;
  }
  return Object.keys(out).length === 0 ? undefined : (out as Omit<DetailsChange, "field">);
}

/**
 * The one change of kind `call` a draft sends (AC-7), or why it cannot be sent. «No answer» never carries details
 * (AC-6): the answers stay on screen and are not sent.
 */
export function buildCall(
  draft: CallDraft,
  listPrice: number | null | undefined,
): { ok: true; change: CallChange; price?: number } | { ok: false; problem: CallProblem } {
  if (!draft.outcome) return { ok: false, problem: "no-outcome" };
  const outcome = outcomeOf(draft.outcome, draft.deal);
  if (!outcome) return { ok: false, problem: "deal" };
  const note = noteOf(draft.note);
  if (note === "too-long") return { ok: false, problem: "note" };
  const base = { field: "call" as const, outcome, ...(note === null ? {} : { note }) };
  // «No answer» carries no floor, whatever the field holds (AC-6); the field is locked on screen.
  if (outcome === "NoAnswer") return { ok: true, change: base };
  const floor = readFloor(draft.floor);
  if (floor && !floor.ok) return { ok: false, problem: floor.problem };
  const withFloor = floor ? { ...base, floorPrice: floor.value } : base;
  const details = detailsOf(draft.answers);
  const withDetails = details ? { ...withFloor, details } : withFloor;
  if (outcome === "PriceLowered") {
    const read = readPrice(draft.price);
    if (!read.ok) return { ok: false, problem: "price" };
    if (priceUnchanged(listPrice, read.value)) return { ok: false, problem: "unchanged" };
    return { ok: true, change: { ...withDetails, listPrice: read.value }, price: read.value };
  }
  if (outcome === "SoldHere") {
    const read = readPrice(draft.closePrice);
    if (!read.ok) return { ok: false, problem: "close-price" };
    return {
      ok: true,
      change: { ...withDetails, closePrice: read.value, closeDate: draft.closeDate },
    };
  }
  return { ok: true, change: withDetails };
}
