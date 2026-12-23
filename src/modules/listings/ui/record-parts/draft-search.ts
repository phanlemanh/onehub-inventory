"use client";
// The search behind the draft's one search input (roadmap row 12, design doc §4; row DT-6, AC-1, AC-2): the same text is
// asked as a code and as words of a place, GET /api/v1/catalog/units?code= and ?text=. A unit that has exactly this code
// answers at once, without waiting for the words; without one the list shows what the words found. The pause, «Đang tìm…»,
// «Thử lại» and the rule that an old answer never wins are draft-asked.ts.
import { SEARCH_CODE_LIMIT, type PlaceSearch, type UnitSearch } from "../../unit-search-types";

import { readUnitsDoor, useAsked } from "./draft-asked";
import { exactUnits, isPlaceSearch, isUnitSearch, type SearchView } from "./draft-suggest";

export { SEARCH_DELAY_MS, SLOW_AFTER_MS } from "./draft-asked";

interface Found {
  result: UnitSearch;
  /** Null when a unit has the code itself, or when the search by words failed. */
  places: PlaceSearch | null;
}

/** One search; null when the code could not be asked. */
async function search(typed: string, signal: AbortSignal): Promise<Found | null> {
  const byCode = readUnitsDoor({ code: typed }, isUnitSearch, signal);
  const byWords = readUnitsDoor({ text: typed }, isPlaceSearch, signal);
  const result = await byCode;
  if (!result) return null;
  return { result, places: exactUnits(result).length > 0 ? null : await byWords };
}

/**
 * Searches the typed text. `onAnswer` hears every answer for the text still typed (the draft chooses a sole unit there).
 * A text that is empty, or longer than a code can be, is not searched: the input says why.
 */
export function useUnitSearch(
  typed: string,
  onAnswer?: (result: UnitSearch) => void,
): { view: SearchView; retry: () => void } {
  const text = typed.trim();
  const { view, retry } = useAsked<Found>(
    text !== "" && text.length <= SEARCH_CODE_LIMIT ? text : null,
    search,
    (found) => onAnswer?.(found.result),
  );
  return {
    view: view.status === "done" ? { status: "done", ...view.answer } : view,
    retry,
  };
}
