// The new-unit draft's rules (roadmap row 12, them-can; design doc «Đặc tả UX» §4, the value matrix of «Xem trước rồi
// ghi»): what the draft holds, how each step changes it, and what a value must be before anything is sent. Pure and
// browser-safe: the four draft slots, the save, the move dialog and the tests (tests/them-can-kiem.test.ts, E10) all read
// these, so each rule lives in one place. Every change returns a new state; nothing is changed in place.
import { formatDate, formatMoney, statusLabel } from "@/lib/format";
import { NO_PROJECT, sameProjectDraft, type ProjectDraft } from "@/modules/company-config/ui";

import { PRICE_TYPED_LIMIT } from "../../add-listing-body";
import { readPrice } from "../../edit-rules";
import type { PreviousListing } from "../../reuse";
import type { LandRoadField } from "../../land-road";
import type { UnitAttributeField } from "../../unit-attributes";
import { SEARCH_CODE_LIMIT, type FoundUnit } from "../../unit-search-types";
import { CELL_EDIT_COPY, exactNumber } from "../cell-edit-copy";

import { DRAFT_COPY } from "./draft-copy";

/** The longest code, tower or unit a person may type: the limits of a pending unit (migration 010, add-listing.ts). */
export const DRAFT_TEXT_LIMIT = SEARCH_CODE_LIMIT;

/** The draft's values that can carry an error under their input (T8). */
export type DraftField =
  "code" | "project" | "buildingText" | "unitText" | "price" | "keeper" | DraftUnitField;

/** A unit value the draft keeps: the five of row 3h and, since row DT-8, the eight land and road values. */
export type DraftUnitField = UnitAttributeField | LandRoadField;

/** The line right above the foot button: why the whole save did not go through, and whether «Thử lại» can help. */
export interface SubmitError {
  message: string;
  retry: boolean;
}

/** Everything the draft holds, shared by its four slots (draft-state.ts keeps one of these). */
export interface DraftState {
  /** The code as typed; trimmed only when it is read. */
  code: string;
  /** The unit chosen in the suggestions: a catalog unit or a pending unit of the company. */
  chosen: FoundUnit | null;
  /** «Tạo căn tay»: the typed code becomes a pending unit of the company, with the tower and unit typed. */
  manual: boolean;
  /** Row DT-5: the project of a unit the catalog does not have; kept only while the draft's unit can take one. */
  project: ProjectDraft;
  buildingText: string;
  unitText: string;
  /** The list agent chosen to keep the unit; null: the session itself. */
  keeper: string | null;
  price: string;
  /** The price text filled from the previous listing, so turning the box off takes back only what it put there. */
  pricePrevious: string | null;
  /** The box «Lấy lại…» as the person set it; null: its default for the chosen unit (reuseByDefault). */
  reuse: boolean | null;
  saving: boolean;
  /** The open listing the server named when it refused the save (someone added the unit meanwhile): «Mở hồ sơ». */
  refusedListingId: string | null;
  errors: Readonly<Partial<Record<DraftField, string>>>;
  submitError: SubmitError | null;
  /**
   * Row DT-7 (Hỏi-5 a): the unit values typed beside the unit, as typed; a field absent follows the catalog. A value
   * stays when the kind changes, so it comes back when the kind does (AC-5).
   */
  unitValues: Readonly<Partial<Record<DraftUnitField, string>>>;
}

export const EMPTY_DRAFT: DraftState = {
  code: "",
  chosen: null,
  manual: false,
  project: NO_PROJECT,
  buildingText: "",
  unitText: "",
  keeper: null,
  price: "",
  pricePrevious: null,
  reuse: null,
  saving: false,
  refusedListingId: null,
  errors: {},
  submitError: null,
  unitValues: {},
};

const without = (errors: DraftState["errors"], ...fields: DraftField[]): DraftState["errors"] =>
  Object.fromEntries(Object.entries(errors).filter(([f]) => !fields.includes(f as DraftField)));

/** Typing in the code input: the chosen unit no longer stands; a unit made by hand keeps going with the new code. */
export function typeCode(s: DraftState, code: string): DraftState {
  return {
    ...withReuse({ ...s }, false),
    code,
    chosen: null,
    reuse: null,
    refusedListingId: null,
    errors: without(s.errors, "code", "project"),
    submitError: null,
  };
}

/** The box's state for the chosen unit: the person's choice, else on for a withdrawn listing and off for a sold one. */
export function reuseOn(s: DraftState): boolean {
  const previous = s.chosen?.previous;
  if (!previous) return false;
  return s.reuse ?? previous.reuseByDefault;
}

/**
 * Turns the box on or off. On, an empty price takes the previous listing's price (editable); off, a price the box put
 * there and nobody changed goes again, so the new listing carries nothing of the previous one (AC-12).
 */
export function withReuse(s: DraftState, on: boolean): DraftState {
  const price = s.chosen?.previous?.listPrice;
  if (on) {
    if (s.price.trim() !== "" || price === null || price === undefined)
      return { ...s, reuse: true };
    const text = exactNumber(price);
    return {
      ...s,
      reuse: true,
      price: text,
      pricePrevious: text,
      errors: without(s.errors, "price"),
    };
  }
  const filled = s.pricePrevious !== null && s.price === s.pricePrevious;
  return { ...s, reuse: false, price: filled ? "" : s.price, pricePrevious: null };
}

/** Whether a found unit can take a project: a pending unit that has none yet (row DT-5). */
const unitTakesProject = (unit: FoundUnit): boolean => unit.kind === "pending" && !unit.project;

/** Whether the draft's unit can take a project (row DT-5): one made by hand, or a pending unit that has none yet. */
export const takesProject = (s: Pick<DraftState, "chosen" | "manual">): boolean =>
  s.chosen ? unitTakesProject(s.chosen) : s.manual;

/** Row DT-5: the project field as the person leaves it, or with what the search answered for the same text. */
export function setProject(s: DraftState, project: ProjectDraft): DraftState {
  if (sameProjectDraft(s.project, project)) return { ...s, project };
  return { ...s, project, errors: without(s.errors, "project"), submitError: null };
}

/** Choosing a unit in the suggestions (one exact unit is chosen this way by itself): its code goes in the input. */
export function chooseUnit(s: DraftState, unit: FoundUnit, code: string): DraftState {
  const cleared = withReuse(s, false);
  const next: DraftState = {
    ...cleared,
    code,
    chosen: unit,
    manual: false,
    // Row DT-5: a unit that has its project takes no other one, so a project chosen before goes.
    project: unitTakesProject(unit) ? s.project : NO_PROJECT,
    reuse: null,
    refusedListingId: null,
    errors: without(s.errors, "code", "project", "buildingText", "unitText"),
    submitError: null,
  };
  return unit.previous?.reuseByDefault ? { ...withReuse(next, true), reuse: null } : next;
}

/** «Tạo căn tay» / «Không phải — tạo căn tay»: no unit chosen, the typed code made by hand. */
export function startManual(s: DraftState, code: string): DraftState {
  return {
    ...withReuse(s, false),
    code,
    chosen: null,
    manual: true,
    reuse: null,
    refusedListingId: null,
    errors: without(s.errors, "code", "project"),
    submitError: null,
  };
}

/** One typed value of the draft. */
export function setText(
  s: DraftState,
  field: "buildingText" | "unitText" | "price",
  value: string,
): DraftState {
  return { ...s, [field]: value, errors: without(s.errors, field), submitError: null };
}

/** Row DT-7: one unit value typed beside the unit (or the subtype chosen). */
export function setUnitValue(s: DraftState, field: DraftUnitField, value: string): DraftState {
  return {
    ...s,
    unitValues: { ...s.unitValues, [field]: value },
    errors: without(s.errors, field),
    submitError: null,
  };
}

export function setKeeper(s: DraftState, keeper: string | null): DraftState {
  return { ...s, keeper, errors: without(s.errors, "keeper"), submitError: null };
}

/** Why a value cannot be sent, by its own code, so a test pins the rule and the sentence apart. */
export type DraftProblem =
  | "code-empty"
  | "code-too-long"
  | "building-too-long"
  | "unit-too-long"
  | "price-too-long"
  | "price-unread";

export interface DraftProblemAt {
  field: DraftField;
  problem: DraftProblem;
  message: string;
}

/** What the draft sends of what was typed: the code trimmed, empty tower and unit left out, the price as typed. */
export interface DraftTyped {
  code: string;
  buildingText?: string;
  unitText?: string;
  listPrice?: string;
}

export type DraftCheck =
  { ok: true; value: DraftTyped } | { ok: false; problems: readonly DraftProblemAt[] };

const tooLong = (text: string): boolean => text.trim().length > DRAFT_TEXT_LIMIT;

/**
 * The rules of the typed values (design doc §4, AC-7): the code 1–80 characters once trimmed; the tower and the unit
 * at most 80 each; the price optional, read by row 4's price rule and refused with row 4's sentence.
 */
export function checkDraft(
  typed: Pick<DraftState, "code" | "buildingText" | "unitText" | "price">,
): DraftCheck {
  const problems: DraftProblemAt[] = [];
  const code = typed.code.trim();
  if (code === "")
    problems.push({ field: "code", problem: "code-empty", message: DRAFT_COPY.codeEmpty() });
  else if (tooLong(code))
    problems.push({
      field: "code",
      problem: "code-too-long",
      message: DRAFT_COPY.tooLong(DRAFT_TEXT_LIMIT),
    });
  if (tooLong(typed.buildingText))
    problems.push({
      field: "buildingText",
      problem: "building-too-long",
      message: DRAFT_COPY.tooLong(DRAFT_TEXT_LIMIT),
    });
  if (tooLong(typed.unitText))
    problems.push({
      field: "unitText",
      problem: "unit-too-long",
      message: DRAFT_COPY.tooLong(DRAFT_TEXT_LIMIT),
    });
  const price = typed.price.trim();
  if (price.length > PRICE_TYPED_LIMIT)
    problems.push({
      field: "price",
      problem: "price-too-long",
      message: DRAFT_COPY.tooLong(PRICE_TYPED_LIMIT),
    });
  else if (price !== "" && !readPrice(price).ok)
    problems.push({
      field: "price",
      problem: "price-unread",
      message: CELL_EDIT_COPY.notUnderstood(typed.price),
    });
  if (problems.length > 0) return { ok: false, problems };
  const building = typed.buildingText.trim();
  const unit = typed.unitText.trim();
  return {
    ok: true,
    value: {
      code,
      ...(building ? { buildingText: building } : {}),
      ...(unit ? { unitText: unit } : {}),
      ...(price ? { listPrice: price } : {}),
    },
  };
}

/** The draft's errors after a check: one sentence per field, the first problem of each. */
export function errorsOf(problems: readonly DraftProblemAt[]): DraftState["errors"] {
  const errors: Partial<Record<DraftField, string>> = {};
  for (const p of problems) errors[p.field] ??= p.message;
  return errors;
}

/** The line of a device without network (no write is sent while offline); null while online. */
export function offlineRefusal(online: boolean): string | null {
  return online ? null : DRAFT_COPY.needsNetwork();
}

/** «<trạng thái> · <ngày> · <giá>» of the latest closed listing (AC-12). */
export function previousLine(previous: PreviousListing): string {
  return DRAFT_COPY.previousLine(
    statusLabel(previous.standardStatus),
    formatDate(previous.on),
    formatMoney(previous.listPrice),
  );
}

/** The code a found unit is shown and sent by: the catalog's unit number, or the pending unit's code as typed. */
export const codeOf = (unit: FoundUnit): string =>
  unit.kind === "unit" ? unit.unitNumber : unit.rawCode;
