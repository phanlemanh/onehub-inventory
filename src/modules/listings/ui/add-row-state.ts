// What Enter does in the inventory's add row (row 12b, them-can-tren-luoi; AC-3, AC-4, AC-8): add the one unit the
// code names, or open the add draft with the code. Pure: the add row reads the search of row 12 (draft-search.ts) and
// asks this rule, so the rule of which unit a code names stays soleUnit's (draft-suggest.ts).
import type { FoundUnit, UnitSearch } from "../unit-search-types";

import { soleUnit } from "./record-parts/draft-suggest";

/** What the add row knows when Enter is pressed. */
export interface AddRowInput {
  /** The input's text as typed. */
  typed: string;
  /** The search's last answer, or null before any. */
  result: UnitSearch | null;
  /** The code that answer is for: an answer for another code never adds (Review Focus 3). */
  resultFor: string;
  /** A unit the person picked in the suggestions. */
  picked: FoundUnit | null;
  /** A team lead always adds through the draft, where the list agent is chosen (AC-8). */
  draftOnly: boolean;
  /** An add is under way: a second Enter sends nothing (Review Focus 2). */
  busy: boolean;
}

/** Add one unit by its catalog id or pending id (never a bare code), open the draft with the code, or do nothing. */
export type AddRowStep =
  | { kind: "post"; unit: { upi: string } | { pendingUnitId: string } }
  | { kind: "draft"; seed: string }
  | { kind: "wait" };

const unitOf = (unit: FoundUnit): { upi: string } | { pendingUnitId: string } =>
  unit.kind === "unit" ? { upi: unit.upi } : { pendingUnitId: unit.pendingId };

export function nextOnEnter(s: AddRowInput): AddRowStep {
  const code = s.typed.trim();
  if (s.busy || (code === "" && !s.picked)) return { kind: "wait" };
  if (s.draftOnly) return { kind: "draft", seed: code };
  if (s.picked) return { kind: "post", unit: unitOf(s.picked) };
  // No answer yet for the code typed reads as no match: the draft searches it again itself.
  const sole = s.result && s.resultFor === code ? soleUnit(s.result, code, true) : null;
  return sole ? { kind: "post", unit: unitOf(sole) } : { kind: "draft", seed: code };
}

/** A unit the row added that the grid's rows do not hold yet: the page has not read the rows again. */
export interface WaitingAdd {
  id: string;
  code: string;
}

/**
 * Which added units the rows now hold, and which of those the filters hide (AC-11c). A unit the rows do not hold yet
 * keeps waiting: the grid renders again with the rows it had before the page reads them again, and that render says
 * nothing about the unit.
 */
export function settleAdded(
  waiting: readonly WaitingAdd[],
  rows: { rowIds: ReadonlySet<string>; shownIds: ReadonlySet<string> },
): { waiting: WaitingAdd[]; hidden: WaitingAdd[] } {
  const arrived = waiting.filter((added) => rows.rowIds.has(added.id));
  return {
    waiting: waiting.filter((added) => !rows.rowIds.has(added.id)),
    hidden: arrived.filter((added) => !rows.shownIds.has(added.id)),
  };
}
