// The new-unit draft's rules (roadmap row 12, them-can; design doc «Đặc tả UX» §4, the value matrix of «Xem trước rồi
// ghi»): what the draft holds, how each step changes it, and what a value must be before anything is sent. Pure and
// browser-safe: the four draft slots, the save, the move dialog and the tests (tests/them-can-kiem.test.ts, E10) all read
// these, so each rule lives in one place. Every change returns a new state; nothing is changed in place.
import { formatDate, formatMoney, statusLabel } from "@/lib/format";
import type { ProjectChoice, ProjectOption } from "@/modules/company-config";
import {
  NO_PROJECT,
  pickOf,
  projectToSend,
  sameProjectDraft,
  type ProjectDraft,
} from "@/modules/company-config/ui";

import { PRICE_TYPED_LIMIT } from "../../add-listing-body";
import { readPrice } from "../../edit-rules";
import type { PreviousListing } from "../../reuse";
import type { LandRoadField } from "../../land-road";
import type { UnitAttributeField } from "../../unit-attributes";
import {
  codeAtPlace,
  isWholeCode,
  placeKey,
  placeOfTyped,
  placeParts,
  savedCode,
  samePlace,
  type Place,
} from "../../unit-place";
import { SEARCH_CODE_LIMIT, type FoundUnit, type UnitKeeper } from "../../unit-search-types";
import { CELL_EDIT_COPY, exactNumber } from "../cell-edit-copy";
import { ATTRIBUTE_NONE } from "../unit-attributes-edit";

import { DRAFT_COPY } from "./draft-copy";
import { PLACE_COPY } from "../place-copy";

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
  /**
   * The three fields of the place are open (row DT-6): the project, the tower and the number point at a unit, or make a
   * pending one where there is none. It stays true with a unit chosen in them.
   */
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
  /** Who keeps the open listing of the chosen or refused unit (AC-7); null: nobody; undefined: nothing was said. */
  heldBy: UnitKeeper | null | undefined;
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
  heldBy: undefined,
  errors: {},
  submitError: null,
  unitValues: {},
};

/**
 * What each part of the draft is to the person (row NQ-C, AC-7): the name of the unit, which «Mở hồ sơ» carries on by
 * itself; what they typed or chose beside it; or what the screen keeps for itself, never theirs to lose. The box «Lấy
 * lại…» is one press to make again, so it is the screen's. A new field does not compile until it has its line here.
 * The project is the unit's name in the three fields only: under a code it is given to the unit (draftTypedBesidesUnit).
 */
const DRAFT_PARTS: Record<keyof DraftState, "unit name" | "typed" | "screen"> = {
  code: "unit name",
  project: "unit name",
  buildingText: "unit name",
  unitText: "unit name",
  keeper: "typed",
  price: "typed",
  unitValues: "typed",
  chosen: "screen",
  manual: "screen",
  pricePrevious: "screen",
  reuse: "screen",
  saving: "screen",
  refusedListingId: "screen",
  heldBy: "screen",
  errors: "screen",
  submitError: "screen",
};
const partsOf = (kind: "unit name" | "typed") =>
  (Object.keys(DRAFT_PARTS) as (keyof DraftState)[]).filter((key) => DRAFT_PARTS[key] === kind);

/** The words a part of the draft holds, by field; what follows the catalog, and the last listing's price, are not words. */
function wordsIn(s: DraftState, key: keyof DraftState): Record<string, string> {
  if (key === "project") return { project: s.project.typed };
  if (key === "price") return { price: s.price === s.pricePrevious ? "" : s.price };
  if (key === "unitValues")
    return Object.fromEntries(
      Object.entries(s.unitValues).map(([f, v]) => [f, v === ATTRIBUTE_NONE ? "" : v]),
    );
  const value = s[key];
  return { [key]: typeof value === "string" ? value : "" };
}

/** Whether a part holds words now that the draft did not open with. */
function differs(now: DraftState, from: DraftState, keys: readonly (keyof DraftState)[]): boolean {
  return keys.some((key) => {
    const before = wordsIn(from, key);
    return Object.entries(wordsIn(now, key)).some(
      ([field, text]) => text.trim() !== "" && text.trim() !== (before[field] ?? "").trim(),
    );
  });
}

/** The unit's name of a draft and nothing else: what the add row put in it, not what was typed beside it before. */
export const startOf = (s: DraftState): DraftState => ({
  ...EMPTY_DRAFT,
  code: s.code,
  project: s.project,
  buildingText: s.buildingText,
  unitText: s.unitText,
});

/** Whether closing would lose something the person put in; `from` is the draft as it opened (startOf). */
export const draftTyped = (now: DraftState, from: DraftState): boolean =>
  differs(now, from, [...partsOf("unit name"), ...partsOf("typed")]);

/** Whether something besides the unit's name would be lost: «Mở hồ sơ» shows that very unit, so its name is not. */
export const draftTypedBesidesUnit = (now: DraftState, from: DraftState): boolean =>
  differs(now, from, [
    ...partsOf("typed"),
    ...(!now.manual && takesProject(now) ? (["project"] as const) : []),
  ]);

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
    heldBy: undefined,
    errors: without(s.errors, "code", "project", "unitText"),
    submitError: null,
  };
}

/**
 * A text the add row sent into the open draft: it is searched as if typed, and a place pointed at before goes, since the
 * person now means another unit. What was filled in beside the unit stays (row 12b, AC-4, AC-8).
 */
export const searchFor = (s: DraftState, code: string): DraftState =>
  typeCode({ ...s, manual: false, project: NO_PROJECT, buildingText: "", unitText: "" }, code);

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

/** The project the field stands for: the row chosen, or the one project whose name was typed; null while it is neither. */
export function projectOf(s: Pick<DraftState, "project">): ProjectChoice | null {
  const sent = projectToSend(s.project);
  return sent.ok ? (sent.choice ?? null) : null;
}

const sameProject = (a: ProjectChoice | null, b: ProjectChoice | null): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

/**
 * Row DT-5: the project field as the person leaves it, or with what the search answered for the same text. In the three
 * fields another project is another place (row DT-6, AC-4): its tower, its number and the unit chosen go with it. The
 * first project named takes nothing away: what was typed before it was waiting for one.
 */
export function setProject(s: DraftState, project: ProjectDraft): DraftState {
  if (sameProjectDraft(s.project, project)) return { ...s, project };
  const next = { ...s, project, errors: without(s.errors, "project"), submitError: null };
  const before = projectOf(s);
  if (!s.manual || before === null || sameProject(before, projectOf(next))) return next;
  return atPlace(next, { code: "", buildingText: "", unitText: "" });
}

/** The place the three fields point at: what they hold, or what the typed code says while they are both empty. */
export function placeTyped(s: Pick<DraftState, "code" | "buildingText" | "unitText">): Place {
  const [building, unit] = [s.buildingText.trim(), s.unitText.trim()];
  if (building === "" && unit === "") return placeOfTyped(s.code) ?? { unit: "" };
  return { building: building || null, unit };
}

/** The number field holds the whole code typed, one no reader splits: the code stays as it was typed. */
const numberIsCode = (s: Pick<DraftState, "code" | "unitText">): boolean =>
  isWholeCode(s.code) && s.unitText.trim() === s.code.trim();

/** The code the draft saves its unit with: the person's own while it names the place of the three fields. */
export const codeToSave = (
  s: Pick<DraftState, "code" | "manual" | "chosen" | "buildingText" | "unitText">,
): string => (!s.manual || s.chosen || numberIsCode(s) ? s.code : savedCode(s.code, placeTyped(s)));

/** One of the fields of the place changed: no unit is chosen, and a typed code that no longer names the place goes. */
function atPlace(
  s: DraftState,
  to: Partial<Pick<DraftState, "code" | "buildingText" | "unitText">>,
): DraftState {
  const next: DraftState = {
    ...withReuse(s, false),
    ...to,
    chosen: null,
    reuse: null,
    refusedListingId: null,
    heldBy: undefined,
    errors: without(s.errors, "code", "buildingText", "unitText"),
    submitError: null,
  };
  const named = placeOfTyped(next.code);
  // Both fields emptied point at no place: the code must not stand in for them, or its search chooses the old unit again.
  const empty = next.buildingText.trim() === "" && next.unitText.trim() === "";
  const kept = !empty && (numberIsCode(next) || (named && samePlace(named, placeTyped(next))));
  return kept ? next : { ...next, code: "" };
}

/** Where the three fields start: a project, or a tower with its project, picked in the suggestions. */
export interface PlaceAt {
  project?: ProjectOption;
  building?: string;
}

/**
 * «Chỉ vị trí», or a project or a tower picked in the list (row DT-6, AC-1): the three fields open with what is known
 * filled in. A typed text that names a unit by itself fills the tower and the number; words were only for finding.
 */
export function openPlace(s: DraftState, at: PlaceAt = {}): DraftState {
  const named = at.project ? null : placeOfTyped(s.code);
  const keeps = s.manual && !at.project && !named;
  const open = startManual(s, named ? s.code.trim() : "");
  if (keeps) return open;
  return {
    ...open,
    project: at.project
      ? { typed: at.project.name, pick: pickOf(at.project), exact: [] }
      : open.project,
    buildingText: at.building ?? named?.building ?? "",
    unitText: named?.unit ?? "",
    errors: without(open.errors, "buildingText", "unitText"),
  };
}

/** The tower typed or picked in the three fields: another tower is another place, so its number starts again (AC-4). */
export function setPlaceBuilding(s: DraftState, text: string): DraftState {
  if (placeKey(s.buildingText) === placeKey(text)) return { ...s, buildingText: text };
  // A whole code typed as the number belongs to no tower the person took it from: it stays.
  return atPlace(s, { buildingText: text, unitText: numberIsCode(s) ? s.unitText : "" });
}

/** The number typed in the three fields; the unit chosen before no longer stands. */
export const setPlaceUnit = (s: DraftState, text: string): DraftState =>
  atPlace(s, { unitText: text });

/**
 * A unit chosen in the three fields: the same unit the search would choose by its code (AC-4), with the fields left open
 * so each step can still be changed.
 */
export function choosePlaceUnit(
  s: DraftState,
  unit: FoundUnit,
  keeper?: UnitKeeper | null,
): DraftState {
  const at = placeParts(unit);
  return {
    ...chooseUnit(s, unit, codeAtPlace(unit), keeper),
    manual: true,
    project: s.project,
    buildingText: at.building ?? "",
    unitText: at.unit ?? "",
  };
}

/** Choosing a unit in the suggestions (one exact unit is chosen this way by itself): its code goes in the input. */
export function chooseUnit(
  s: DraftState,
  unit: FoundUnit,
  code: string,
  keeper?: UnitKeeper | null,
): DraftState {
  const cleared = withReuse(s, false);
  const next: DraftState = {
    ...cleared,
    code,
    chosen: unit,
    manual: false,
    // Row DT-5: a unit that has its project takes no other one, so a project chosen before goes.
    project: unitTakesProject(unit) ? s.project : NO_PROJECT,
    // The three fields close with their place: opened again, they start from what is typed then.
    buildingText: "",
    unitText: "",
    reuse: null,
    refusedListingId: null,
    heldBy: keeper,
    errors: without(s.errors, "code", "project", "buildingText", "unitText"),
    submitError: null,
  };
  return unit.previous?.reuseByDefault ? { ...withReuse(next, true), reuse: null } : next;
}

/** The three fields open and no unit chosen, with this text in the search input. */
export function startManual(s: DraftState, code: string): DraftState {
  return {
    ...withReuse(s, false),
    code,
    chosen: null,
    manual: true,
    reuse: null,
    refusedListingId: null,
    heldBy: undefined,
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
  | "project-missing"
  | "unit-missing"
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

/**
 * What the three fields still lack (row DT-6, AC-5, Hỏi-2): a new unit has a project and a number; a tower is not asked
 * for, since a unit can stand in none.
 */
export function checkPlace(s: DraftState): readonly DraftProblemAt[] {
  if (!s.manual || s.chosen) return [];
  // The tower and the number wait for the project: while they are off, only what can be filled in now is asked for.
  if (projectOf(s) === null)
    return [{ field: "project", problem: "project-missing", message: PLACE_COPY.projectMissing() }];
  const problems: DraftProblemAt[] = [];
  if (placeTyped(s).unit.trim() === "")
    problems.push({
      field: "unitText",
      problem: "unit-missing",
      message: PLACE_COPY.unitMissing(),
    });
  return problems;
}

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
