"use client";
// Draft slot of the unit record template (design/patterns/ho-so-can.md, draft state): what the draft's summary shows
// before the save, in the read record's shape. AC-1: once a unit is chosen the summary reads «project · kind of
// property» like the read record's line under status and price, and the price the person typed, read by row 4's rule.
// Filled by row 12 `them-can`. Only that row edits this file; the record frame reads it through ./order.ts.
import { readPrice } from "../../edit-rules";
import type { FoundUnit } from "../../unit-search-types";

import { useDraft } from "./draft-state";
import type { DraftPartProps } from "./types";

/** The summary's two values; each is null while the draft has none. */
export interface DraftSummary {
  /** «project · kind of property» of the chosen catalog unit, as the read record joins them. */
  place: string | null;
  /** The typed asking price, once its rule reads it. */
  price: number | null;
}

/** The read record's place line for a chosen unit: a pending unit has no project or kind yet. */
export function placeOf(
  unit: FoundUnit | null,
  kinds: Readonly<Record<string, string>>,
): string | null {
  if (!unit || unit.kind !== "unit") return null;
  const parts = [unit.subdivisionName, unit.propertySubType && kinds[unit.propertySubType]].filter(
    (part): part is string => Boolean(part),
  );
  return parts.length > 0 ? parts.join(" · ") : null;
}

/** The typed price as a number, or null while it is empty or not understood. */
export function priceOf(typed: string): number | null {
  const read = readPrice(typed);
  return read.ok ? read.value : null;
}

/** The draft's summary values, read from the draft as it stands. */
export function useDraftSummary({ labels }: DraftPartProps): DraftSummary {
  const draft = useDraft();
  return {
    place: placeOf(draft.chosen, labels.propertyTypeValues),
    price: priceOf(draft.price),
  };
}
