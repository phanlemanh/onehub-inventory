"use client";
// The search behind the project field (row DT-5): GET /api/v1/catalog/projects?name=, with the pauses of the unit-code
// search (listings/ui/record-parts/draft-search.ts). Nothing is asked until the person opens the list or types. A newer
// text cancels the older search, so a slow answer never overwrites a newer one.
import { useEffect, useRef, useState } from "react";

import { PROJECT_NAME_LIMIT, type ProjectSearch } from "../index";

import { isProjectSearch, type ProjectView } from "./project-suggest";

/** The pause after the last keystroke; an open list with nothing typed asks at once. */
const SEARCH_DELAY_MS = 250;
/** How long a search runs before the list says «Đang tìm…». */
const SLOW_AFTER_MS = 1000;

async function search(name: string, signal: AbortSignal): Promise<ProjectSearch | null> {
  try {
    const response = await fetch(`/api/v1/catalog/projects?name=${encodeURIComponent(name)}`, {
      signal,
    });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    return isProjectSearch(body) ? body : null;
  } catch {
    return null;
  }
}

interface Tick {
  name: string;
  attempt: number;
}
const same = (a: Tick | null, b: Tick): boolean =>
  a !== null && a.name === b.name && a.attempt === b.attempt;

/** Searches the typed text while `asked`; `onAnswer` hears every answer for the text still typed. */
export function useProjectSearch(
  typed: string,
  asked: boolean,
  onAnswer: (result: ProjectSearch) => void,
): { view: ProjectView; retry: () => void } {
  const name = typed.trim();
  const searchable = asked && name.length <= PROJECT_NAME_LIMIT;
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<(Tick & { result: ProjectSearch | null }) | null>(null);
  const [slow, setSlow] = useState<Tick | null>(null);
  const heard = useRef(onAnswer);
  useEffect(() => {
    heard.current = onAnswer;
  });
  useEffect(() => {
    if (!searchable) return;
    const tick = { name, attempt };
    const controller = new AbortController();
    const slowTimer = setTimeout(() => setSlow(tick), SLOW_AFTER_MS);
    const timer = setTimeout(
      () => {
        void search(name, controller.signal).then((result) => {
          if (controller.signal.aborted) return;
          clearTimeout(slowTimer);
          setAnswer({ ...tick, result });
          if (result) heard.current(result);
        });
      },
      name ? SEARCH_DELAY_MS : 0,
    );
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(slowTimer);
    };
  }, [name, attempt, searchable]);
  const now = { name, attempt };
  const view: ProjectView = !searchable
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
