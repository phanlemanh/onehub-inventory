// What the unit-code input's suggestion list shows (roadmap row 12, AC-2, AC-11; state table ST-inventory-them-can-*):
// the units of the code, none chosen; the near group (label IsThisTheUnit) when none; the way to a unit made by hand; and
// the search's own line (searching, failed, nothing found). Pure: the draft and «Gắn sang căn khác» draw the same list.
import { label } from "@/modules/company-config";

import type { FoundUnit, UnitSearch } from "../../unit-search-types";

import { DRAFT_COPY } from "./draft-copy";
import { codeOf } from "./draft-rules";

/** Where a search stands: nothing to search, typed and waiting, more than a second, failed, or answered. */
export type SearchView =
  | { status: "idle" }
  | { status: "waiting" }
  | { status: "slow" }
  | { status: "failed" }
  | { status: "done"; result: UnitSearch };

/** One row of the list: a unit to choose (with the code it goes in by), the way to a unit by hand, or «Thử lại». */
export type Suggestion =
  | { key: string; kind: "unit"; unit: FoundUnit; code: string }
  | { key: string; kind: "manual"; code: string; text: string }
  | { key: string; kind: "retry" };

/** A group of rows; the near group has a title in the list itself (AC-11: no box of its own). */
export interface SuggestionGroup {
  key: string;
  label: string | null;
  items: readonly Suggestion[];
}

const keyOf = (unit: FoundUnit): string =>
  unit.kind === "unit" ? `unit:${unit.upi}` : `pending:${unit.pendingId}`;

const unitRow = (unit: FoundUnit, code: string): Suggestion => ({
  key: keyOf(unit),
  kind: "unit",
  unit,
  code,
});

/**
 * The groups of the list. `byHand`: the draft offers a unit made by hand; the move dialog does not, and lists only units
 * of the catalog, since a listing moves to a catalog unit only (PATCH {field:"unit", upi}).
 */
export function suggestionGroups(
  view: SearchView,
  typed: string,
  byHand: boolean,
): readonly SuggestionGroup[] {
  if (view.status === "failed")
    return [{ key: "retry", label: null, items: [{ key: "retry", kind: "retry" }] }];
  if (view.status !== "done") return [];
  const fits = (u: FoundUnit) => byHand || u.kind === "unit";
  const { result } = view;
  const units = result.units.filter(fits);
  if (units.length > 0)
    return [{ key: "found", label: null, items: units.map((u) => unitRow(u, typed)) }];
  const near = result.near.filter(fits);
  if (near.length > 0) {
    const manual: Suggestion[] = byHand
      ? [{ key: "manual", kind: "manual", code: typed, text: DRAFT_COPY.notThisOne() }]
      : [];
    return [
      {
        key: "near",
        label: label("IsThisTheUnit"),
        items: [...near.map((n) => unitRow(n, n.code)), ...manual],
      },
    ];
  }
  return byHand
    ? [
        {
          key: "none",
          label: null,
          items: [{ key: "manual", kind: "manual", code: typed, text: DRAFT_COPY.createByHand() }],
        },
      ]
    : [];
}

/** The search's own line at the top of the list, or null. */
export function statusLine(view: SearchView, typed: string, byHand: boolean): string | null {
  if (view.status === "slow") return DRAFT_COPY.searching;
  if (view.status === "failed") return DRAFT_COPY.searchFailed;
  if (view.status !== "done") return null;
  const fits = (u: FoundUnit) => byHand || u.kind === "unit";
  const found = view.result.units.some(fits) || view.result.near.some(fits);
  return found ? null : DRAFT_COPY.notInCatalog(typed);
}

/** The words of a row: «S1.05-1260 · S1 · <dự án>» for a catalog unit, the code and label PendingUnit for a pending one. */
export function suggestionText(s: Suggestion): string {
  if (s.kind === "retry") return DRAFT_COPY.retry;
  if (s.kind === "manual") return s.text;
  const u = s.unit;
  if (u.kind === "pending")
    // Row DT-5: one code can wait in two projects, so the row says which.
    return [DRAFT_COPY.pendingLine(u.rawCode), u.buildingText, u.project?.name]
      .filter(Boolean)
      .join(" · ");
  return [codeOf(u), u.buildingName, u.complexName ?? u.subdivisionName]
    .filter(Boolean)
    .join(" · ");
}

/** The unit a search chooses by itself: exactly one unit for the code still typed (ST-inventory-them-can-mot-can). */
export function soleUnit(result: UnitSearch, typed: string, byHand: boolean): FoundUnit | null {
  if (result.code !== typed.trim()) return null;
  const units = result.units.filter((u) => byHand || u.kind === "unit");
  return units.length === 1 ? units[0]! : null;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Whether an answer of the search has its shape; anything else reads as a failed search. */
export function isUnitSearch(body: unknown): body is UnitSearch {
  return (
    isObject(body) &&
    typeof body.code === "string" &&
    Array.isArray(body.units) &&
    Array.isArray(body.near) &&
    [...body.units, ...body.near].every(
      (u) => isObject(u) && (u.kind === "unit" || u.kind === "pending"),
    )
  );
}
