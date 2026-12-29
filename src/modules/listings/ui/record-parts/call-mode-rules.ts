// Pure rules of the record's call mode (row 14a, ghi-cuoc-goi, AC-1 and AC-3): when the four results stand in one row,
// the five facts at the head of the panel, and the line of the last call. Every day count is a Vietnam calendar day,
// with the one function the record already uses (confirmationAge), never the machine's time zone.
import type {
  Listing,
  ListingStandardStatus,
  OwnerCallOutcome,
} from "../../../../generated/ontology";
import { floorInRange } from "@/modules/contacts";
import { priceUnchanged, readPrice } from "../../edit-rules";
import { formatMoneyPrecise } from "../../../../lib/format";
import { OUTCOMES_BY_STATUS, OWNER_CALL_NOTE_MAX, RECORD_ONLY_OUTCOMES } from "../../owner-call";
import {
  completeness,
  confirmationAge,
  type CompletenessPart,
  type CompletenessUnit,
  type MissingPart,
} from "../../record";
import type { CallChange, DetailsChange } from "../../save-door";

import type { CallChoice, CallInput, DealPath } from "./call-rules";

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
  outcome: CallPick | null;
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
  /** The net to seller was typed last and does not read, so the asking price it would give is unknown. */
  | "net"
  /** The net to seller was typed last and the brokerage rate is not one that gives an asking price from it. */
  | "broker"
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

/**
 * What the person picked among the results (row DT-2): one of row 14's four choices of an Active listing, or an
 * outcome named by itself — row 2 of an Active listing, or the one row of any other status.
 */
export type CallPick = CallChoice | OwnerCallOutcome;

/** One outcome as the call mode and the result sheet show it: the key that picks it and its row. */
export interface CallOption {
  outcome: OwnerCallOutcome;
  key: string;
  row: 1 | 2;
}

/** Row 14's four choices and B's three paths: what each outcome of an Active listing is picked with. */
const ACTIVE_ROW_ONE: Readonly<Partial<Record<OwnerCallOutcome, string>>> = {
  PriceLowered: "H",
  PriceKept: "G",
  Deposited: "1",
  SoldHere: "2",
  SoldElsewhere: "3",
  NoAnswer: "K",
};

/** The first key of row 2 of an Active listing: 1–3 are B's deal paths (decision S2 of the row). */
const ACTIVE_ROW_TWO_FIRST_KEY = 4;

/**
 * The outcomes of a call on a listing of `status`, in the contract's order (OUTCOMES_BY_STATUS). An Active listing keeps
 * H G B K and B's 1–3 on row 1 and puts the others on row 2, keys 4…; any other status has one row, keys 1…n. The same
 * outcomes for a sale and a lease; only their words differ (CALL_COPY.outcome).
 */
export function callOptions(
  status: ListingStandardStatus,
  _transaction: "sale" | "lease" = "sale",
): CallOption[] {
  const outcomes = OUTCOMES_BY_STATUS[status];
  if (status !== "Active")
    return outcomes.map((outcome, i) => ({ outcome, key: String(i + 1), row: 1 }));
  let next = ACTIVE_ROW_TWO_FIRST_KEY;
  return outcomes.map((outcome) => {
    const key = ACTIVE_ROW_ONE[outcome];
    return key === undefined ? { outcome, key: String(next++), row: 2 } : { outcome, key, row: 1 };
  });
}

/** An outcome and price read in an owner's message, which the result sheet opens with (row ZL-6). */
export interface FromMessage {
  outcome: OwnerCallOutcome;
  price: number | null;
}

/**
 * The results the sheet offers for a message: those of a call, and on an Active listing «price raised», which only a
 * message may record (owner-call.ts).
 */
export function messageOptions(options: readonly CallOption[], status: ListingStandardStatus) {
  if (status !== "Active") return options;
  const next = ACTIVE_ROW_TWO_FIRST_KEY + options.filter((o) => o.row === 2).length;
  return [...options, { outcome: "PriceRaised", key: String(next), row: 2 } satisfies CallOption];
}

/** How the sheet picks an outcome on a listing of `status`: by row 14's choices where those stand for it. */
export function pickOf(
  outcome: OwnerCallOutcome,
  status: ListingStandardStatus,
): { choice: CallPick; deal: DealPath | null } {
  if (status !== "Active") return { choice: outcome, deal: null };
  if (outcome === "PriceLowered") return { choice: "lower", deal: null };
  if (outcome === "PriceKept") return { choice: "keep", deal: null };
  if (outcome === "NoAnswer") return { choice: "no-answer", deal: null };
  if (outcome === "Deposited") return { choice: "deal", deal: "deposit" };
  if (outcome === "SoldHere") return { choice: "deal", deal: "sold-here" };
  if (outcome === "SoldElsewhere") return { choice: "deal", deal: "sold-elsewhere" };
  return { choice: outcome, deal: null };
}

/** A price as a person would type it, which reads back as the very same one; in full đồng when the short form rounds. */
export function priceTyped(price: number | null): string {
  if (price === null) return "";
  const short = formatMoneyPrecise(price);
  const read = readPrice(short);
  return read.ok && read.value === price ? short : String(price);
}

/** Whether a pick asks for a new price. */
export const asksPrice = (pick: CallPick | null): boolean =>
  pick === "lower" || pick === "PriceRaised";

/** Lower or higher is told by the price, whichever of the two was picked before the price was edited. */
export function byPrice(change: CallChange, previous: number | undefined): CallChange {
  if (change.outcome !== "PriceLowered" && change.outcome !== "PriceRaised") return change;
  if (change.listPrice === undefined || previous === undefined) return change;
  return { ...change, outcome: change.listPrice < previous ? "PriceLowered" : "PriceRaised" };
}

const CHOICES: readonly string[] = ["lower", "keep", "deal", "no-answer"];
/** Whether a pick is one of row 14's four choices, not an outcome picked by itself. */
const isChoice = (pick: CallPick): pick is CallChoice => CHOICES.includes(pick);

/** Whether a pick is one of the results of a listing of `status`. */
export function pickFits(pick: CallPick, status: ListingStandardStatus): boolean {
  if (isChoice(pick)) return status === "Active";
  return callOptions(status).some(
    (o) => o.outcome === pick && (status !== "Active" || o.row === 2),
  );
}

/** The outcome a pick and its deal path write (OwnerCall.outcome); an outcome picked by itself is itself. */
export function outcomeOf(choice: CallPick, deal: DealPath | null): OwnerCallOutcome | null {
  if (!isChoice(choice)) return choice;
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

/** Whether a pick only records the call (Hỏi-4): it carries a note, never details, a price or a floor. */
export function recordsOnly(pick: CallPick | null, deal: DealPath | null): boolean {
  const outcome = pick === null ? null : outcomeOf(pick, deal);
  return outcome !== null && RECORD_ONLY_OUTCOMES.has(outcome);
}

/**
 * The call the result sheet writes, opened from the record or from Today (row DT-2, Hỏi-3): the outcome of the pick with what it
 * needs — the new price of «price lowered» and «price raised», the
 * close price and date of «sold here» — and nothing else; null while it misses one.
 */
export function sheetCall(pick: CallPick, input: CallInput = {}): CallChange | null {
  const outcome = outcomeOf(pick, input.deal ?? null);
  if (!outcome) return null;
  if (outcome === "PriceLowered" || outcome === "PriceRaised")
    return input.price === undefined ? null : { field: "call", outcome, listPrice: input.price };
  if (outcome === "SoldHere")
    return input.closePrice === undefined || input.closeDate === undefined
      ? null
      : { field: "call", outcome, closePrice: input.closePrice, closeDate: input.closeDate };
  return { field: "call", outcome };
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

/** The price a draft sends with «details completed» (AC-5): a typed price that differs from the listing's. */
function completedPrice(
  draft: CallDraft,
  listPrice: number | null | undefined,
): { ok: true; value?: number } | { ok: false; problem: CallProblem } {
  if (draft.price.trim() === "") return { ok: true };
  const read = readPrice(draft.price);
  if (!read.ok) return { ok: false, problem: "price" };
  return priceUnchanged(listPrice, read.value) ? { ok: true } : { ok: true, value: read.value };
}

/**
 * The one change of kind `call` a draft sends (AC-7), or why it cannot be sent. A record-only outcome (row DT-2,
 * Hỏi-4) carries the note only: the answers and the floor stay on screen and are not sent. `net` is the net to seller
 * when it is the price field typed last: while it does not read, or the brokerage rate gives no asking price from it, no
 * call is sent, whatever the outcome: it would go without the price just typed (row gia-chua-ro-don-vi, AC-1).
 */
export function buildCall(
  draft: CallDraft,
  listPrice: number | null | undefined,
  net?: { text: string; rated: boolean },
): { ok: true; change: CallChange; price?: number } | { ok: false; problem: CallProblem } {
  if (!draft.outcome) return { ok: false, problem: "no-outcome" };
  const outcome = outcomeOf(draft.outcome, draft.deal);
  if (!outcome) return { ok: false, problem: "deal" };
  const note = noteOf(draft.note);
  if (note === "too-long") return { ok: false, problem: "note" };
  if (net !== undefined && !readPrice(net.text).ok) return { ok: false, problem: "net" };
  if (net !== undefined && !net.rated) return { ok: false, problem: "broker" };
  const base = { field: "call" as const, outcome, ...(note === null ? {} : { note }) };
  // A record-only outcome carries no floor and no detail, whatever the fields hold; they are locked on screen.
  if (RECORD_ONLY_OUTCOMES.has(outcome)) return { ok: true, change: base };
  const floor = readFloor(draft.floor);
  if (floor && !floor.ok) return { ok: false, problem: floor.problem };
  const withFloor = floor ? { ...base, floorPrice: floor.value } : base;
  const details = detailsOf(draft.answers);
  const withDetails = details ? { ...withFloor, details } : withFloor;
  if (outcome === "PriceLowered" || outcome === "PriceRaised") {
    const read = readPrice(draft.price);
    if (!read.ok) return { ok: false, problem: "price" };
    if (priceUnchanged(listPrice, read.value)) return { ok: false, problem: "unchanged" };
    return { ok: true, change: { ...withDetails, listPrice: read.value }, price: read.value };
  }
  if (outcome === "DetailsCompleted") {
    const price = completedPrice(draft, listPrice);
    if (!price.ok) return price;
    return price.value === undefined
      ? { ok: true, change: withDetails }
      : { ok: true, change: { ...withDetails, listPrice: price.value }, price: price.value };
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
