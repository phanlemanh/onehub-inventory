"use client";
// One question put to GET /api/v1/catalog/units as a person types (rows 12 and DT-6): it goes out once typing stops, says
// «Đang tìm…» only after a second, keeps a failed answer as «failed» and asks again on «Thử lại». A newer question cancels
// the older one, so a slow answer never overwrites a newer one. Every state change happens in a timer or an answer, never
// in the effect itself. The search by code and words and the steps of a place both stand on this.
import { useEffect, useRef, useState } from "react";

/** The pause after the last keystroke before the search goes out (design doc §4). */
export const SEARCH_DELAY_MS = 250;
/** How long a search runs before the list says «Đang tìm…» (state ST-inventory-them-can-dang-tim). */
export const SLOW_AFTER_MS = 1000;

/** Where a question stands: nothing to ask, asked and waiting, more than a second, failed, or answered. */
export type Asked<T> =
  | { status: "idle" }
  | { status: "waiting" }
  | { status: "slow" }
  | { status: "failed" }
  | { status: "done"; answer: T };

/** One read of the units door; null when it failed, was refused or answered something `fits` does not know. */
export async function readUnitsDoor<T>(
  query: Readonly<Record<string, string>>,
  fits: (body: unknown) => body is T,
  signal: AbortSignal,
): Promise<T | null> {
  const asked = Object.entries(query)
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join("&");
  try {
    const response = await fetch(`/api/v1/catalog/units?${asked}`, { signal });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    return fits(body) ? body : null;
  } catch {
    return null;
  }
}

interface Tick {
  question: string;
  attempt: number;
}

const same = (a: Tick | null, b: Tick): boolean =>
  a !== null && a.question === b.question && a.attempt === b.attempt;

/**
 * Asks `question`; null asks nothing. `read` turns it into an answer, or null when it failed. `onAnswer` hears every
 * answer to the question still asked.
 */
export function useAsked<T>(
  question: string | null,
  read: (question: string, signal: AbortSignal) => Promise<T | null>,
  onAnswer?: (answer: T) => void,
): { view: Asked<T>; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [answered, setAnswered] = useState<(Tick & { answer: T | null }) | null>(null);
  const [slow, setSlow] = useState<Tick | null>(null);
  const latest = useRef({ read, onAnswer });
  useEffect(() => {
    latest.current = { read, onAnswer };
  });
  useEffect(() => {
    if (question === null) return;
    const tick = { question, attempt };
    const controller = new AbortController();
    const slowTimer = setTimeout(() => setSlow(tick), SLOW_AFTER_MS);
    const timer = setTimeout(() => {
      void latest.current.read(question, controller.signal).then((answer) => {
        if (controller.signal.aborted) return;
        clearTimeout(slowTimer);
        setAnswered({ ...tick, answer });
        if (answer !== null) latest.current.onAnswer?.(answer);
      });
    }, SEARCH_DELAY_MS);
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(slowTimer);
    };
  }, [question, attempt]);
  const retry = () => setAttempt((n) => n + 1);
  if (question === null) return { view: { status: "idle" }, retry };
  const now = { question, attempt };
  const view: Asked<T> = same(answered, now)
    ? answered!.answer !== null
      ? { status: "done", answer: answered!.answer }
      : { status: "failed" }
    : same(slow, now)
      ? { status: "slow" }
      : { status: "waiting" };
  return { view, retry };
}

/**
 * Whether a suggestion list is open. Pressing one of its rows closes it, except «Thử lại»: that row asks again (`again`),
 * and the answer comes into the list the person is looking at.
 */
export function useListOpen(atStart = false): {
  open: boolean;
  setOpen: (open: boolean) => void;
  again: () => void;
  onOpenChange: (next: boolean, details: { reason: string }) => void;
  /** The person left the input: an answer still on its way must not open the list over what they look at now. */
  onLeave: (shown: boolean) => void;
} {
  const [open, setOpen] = useState(atStart);
  const asking = useRef(false);
  return {
    open,
    setOpen,
    // The row's own click comes before the list closes for it.
    again: () => {
      asking.current = true;
    },
    onOpenChange: (next, details) => {
      const stays = asking.current && !next && details.reason === "item-press";
      asking.current = false;
      if (!stays) setOpen(next);
    },
    // A list in sight closes by itself, and pressing one of its rows is not leaving.
    onLeave: (shown) => {
      if (!shown) setOpen(false);
    },
  };
}
