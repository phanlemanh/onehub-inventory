"use client";
// The unit-code search behind the code input (roadmap row 12; design doc §4): GET /api/v1/catalog/units?code= 250 ms
// after typing stops, «Đang tìm…» only once a second has gone by, a failed search said with «Thử lại» and the typed text
// kept. A newer code cancels the older search, so a slow answer never overwrites a newer one. Every state change happens
// in a timer or an answer, never in the effect itself.
import { useEffect, useRef, useState } from "react";

import { SEARCH_CODE_LIMIT, type UnitSearch } from "../../unit-search-types";

import { isUnitSearch, type SearchView } from "./draft-suggest";

/** The pause after the last keystroke before the search goes out (design doc §4). */
export const SEARCH_DELAY_MS = 250;
/** How long a search runs before the list says «Đang tìm…» (state ST-inventory-them-can-dang-tim). */
export const SLOW_AFTER_MS = 1000;

/** One search; null when it failed, was refused or answered something that is not a search. */
async function search(code: string, signal: AbortSignal): Promise<UnitSearch | null> {
  try {
    const response = await fetch(`/api/v1/catalog/units?code=${encodeURIComponent(code)}`, {
      signal,
    });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    return isUnitSearch(body) ? body : null;
  } catch {
    return null;
  }
}

interface Tick {
  code: string;
  attempt: number;
}

const same = (a: Tick | null, b: Tick): boolean =>
  a !== null && a.code === b.code && a.attempt === b.attempt;

/**
 * Searches the typed code. `onAnswer` hears every answer for the code still typed (the draft chooses a sole unit there).
 * A code that is empty, or longer than a code can be, is not searched: the input says why.
 */
export function useUnitSearch(
  typed: string,
  onAnswer?: (result: UnitSearch) => void,
): { view: SearchView; retry: () => void } {
  const code = typed.trim();
  const searchable = code !== "" && code.length <= SEARCH_CODE_LIMIT;
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<(Tick & { result: UnitSearch | null }) | null>(null);
  const [slow, setSlow] = useState<Tick | null>(null);
  const heard = useRef(onAnswer);
  useEffect(() => {
    heard.current = onAnswer;
  });
  useEffect(() => {
    if (!searchable) return;
    const tick = { code, attempt };
    const controller = new AbortController();
    const slowTimer = setTimeout(() => setSlow(tick), SLOW_AFTER_MS);
    const timer = setTimeout(() => {
      void search(code, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        clearTimeout(slowTimer);
        setAnswer({ ...tick, result });
        if (result) heard.current?.(result);
      });
    }, SEARCH_DELAY_MS);
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(slowTimer);
    };
  }, [code, attempt, searchable]);
  const now = { code, attempt };
  const view: SearchView = !searchable
    ? { status: "idle" }
    : same(answer, now)
      ? answer!.result
        ? { status: "done", result: answer!.result }
        : { status: "failed" }
      : same(slow, now)
        ? { status: "slow" }
        : { status: "waiting" };
  return { view, retry: () => setAttempt((n) => n + 1) };
}
