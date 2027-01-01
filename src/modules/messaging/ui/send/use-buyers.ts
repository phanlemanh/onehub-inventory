"use client";

// The search behind the choice of a buyer (row ZL-8), with the pauses of the project field (row DT-5): one question once typing rests,
// and an answer to an older text is dropped, so a slow one never overwrites a newer one.
import { useEffect, useRef, useState } from "react";

import type { BuyersAsked, BuyersView } from "../../buyers";

/** The pause after the last keystroke; with nothing typed it is asked at once. */
const REST_MS = 250;
/** How long it runs before «Đang tìm…» is said. */
const SLOW_MS = 1_000;

/** Null: it could not be read. */
export type FindBuyers = (of: BuyersAsked) => Promise<BuyersView | null>;
export type BuyersState =
  { is: "waiting" } | { is: "slow" } | { is: "failed" } | { is: "read"; view: BuyersView };

type Tick = { words: string; attempt: number };
const isOf = (of: Tick | null, now: Tick) => of?.words === now.words && of.attempt === now.attempt;

/** `words` null: somebody is chosen, and nothing is asked. */
export function useBuyers(
  find: FindBuyers,
  words: string | null,
): { state: BuyersState; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [heard, setHeard] = useState<(Tick & { view: BuyersView | null }) | null>(null);
  const [slow, setSlow] = useState<Tick | null>(null);
  const door = useRef(find);
  useEffect(() => {
    door.current = find;
  });
  useEffect(() => {
    if (words === null) return;
    const tick = { words, attempt };
    let over = false;
    const late = setTimeout(() => setSlow(tick), SLOW_MS);
    const rest = setTimeout(
      () =>
        void door.current({ words }).then((view) => {
          if (over) return;
          clearTimeout(late);
          setHeard({ ...tick, view });
        }),
      words ? REST_MS : 0,
    );
    return () => {
      over = true;
      clearTimeout(rest);
      clearTimeout(late);
    };
  }, [words, attempt]);

  const retry = () => setAttempt((n) => n + 1);
  const now = { words: words ?? "", attempt };
  if (words !== null && isOf(heard, now))
    return { state: heard!.view ? { is: "read", view: heard!.view } : { is: "failed" }, retry };
  return { state: { is: words !== null && isOf(slow, now) ? "slow" : "waiting" }, retry };
}
