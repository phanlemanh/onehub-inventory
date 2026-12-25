"use client";
// An answer that comes late touches only the box that sent it (record canh-mot-khoi-mot-kieu, row NQ-B).
//
// A box a person types in (a sheet, a form in place) is left while its save is on the way, and opened again for
// something else. The answer then finds another box in its place: closing it, or writing its own error there, loses
// words that were never sent. So a box counts its openings, a send keeps the opening it left from, and the answer asks
// `still()` before it closes, clears or writes anything in the box. What the answer says to the person is told anyway.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface Openings {
  /** The box opens, or closes: every answer still on the way belongs to an opening that is over. */
  turn: () => void;
  /** Called at the send. The function it gives says whether the box is still the one that sent. */
  sent: () => () => boolean;
}

export function useOpenings(): Openings {
  const now = useRef(0);
  const turn = useCallback(() => {
    now.current += 1;
  }, []);
  // A box that leaves the page is closed too: the one drawn next in its place never sent what is still on the way.
  useEffect(() => turn, [turn]);
  const sent = useCallback(() => {
    const from = now.current;
    return () => from === now.current;
  }, []);
  return useMemo(() => ({ turn, sent }), [turn, sent]);
}

/** What the boxes of a screen sent and the screen does not show yet, by the thing each was about. */
export interface Sends<T, R> {
  /**
   * What was last sent about it: a box opened again meanwhile starts from this, and compares with it, not with the value
   * that is being replaced. Undefined once the save failed, or once the screen shows what was saved.
   */
  of: (key: string) => T | undefined;
  /** The answer to that send, still to come or just come. */
  ahead: (key: string) => Promise<R> | undefined;
  /**
   * Sends. The saves of one thing go one after the other: `run` starts once the one before is answered and gets its
   * answer, so it can send the version that one left instead of meeting it as someone else's change.
   */
  send: (key: string, value: T, run: (ahead: R | undefined) => Promise<R>) => Promise<R>;
}

type Sent<T, R> = { value: T; answer: Promise<R>; saved?: { answer: R; over: unknown } };

/**
 * Held by the screen that owns the rows, by row and field, as a box forgets everything when it closes. What was saved
 * stands in for what the screen shows until the row was read again after the save: `caughtUp` says so by the row's
 * version, never by its value, which someone else may have changed since. Rows without a version count as read again once
 * `shown` is another one, so its screen must drop a read that began before the save.
 */
export function useSends<T, R>(
  shown: unknown,
  rules: {
    saved: (answer: R) => boolean;
    caughtUp?: (key: string, answer: R) => boolean;
    /** Not saved, or not known: a screen that lost the line reads its rows again here. */
    failed?: (answer: R) => void;
  },
): Sends<T, R> {
  const [sends, setSends] = useState<ReadonlyMap<string, Sent<T, R>>>(new Map());
  const standing = (key: string) => {
    const one = sends.get(key);
    if (!one?.saved) return one;
    const { answer, over } = one.saved;
    return (rules.caughtUp ? rules.caughtUp(key, answer) : over !== shown) ? undefined : one;
  };
  const last = useRef({ standing, shown, rules });
  useEffect(() => {
    last.current = { standing, shown, rules };
  });
  const send = useCallback(
    async (key: string, value: T, run: (ahead: R | undefined) => Promise<R>) => {
      const ahead = last.current.standing(key)?.answer;
      const answer = (async () => run(ahead && (await ahead)))();
      /** A later send of the same thing has taken the place: this answer is no longer the last word. */
      const settle = (next?: Sent<T, R>) =>
        setSends((now) => {
          if (now.get(key)?.answer !== answer) return now;
          const all = new Map(now);
          if (next) all.set(key, next);
          else all.delete(key);
          return all;
        });
      setSends((now) => new Map(now).set(key, { value, answer }));
      try {
        const got = await answer;
        const saved = last.current.rules.saved(got);
        settle(
          saved ? { value, answer, saved: { answer: got, over: last.current.shown } } : undefined,
        );
        if (!saved) last.current.rules.failed?.(got);
        return got;
      } catch (error) {
        settle();
        throw error;
      }
    },
    [],
  );
  return { of: (key) => standing(key)?.value, ahead: (key) => standing(key)?.answer, send };
}

/**
 * The words of a form that started from a send which was not saved: a field left as the form started goes back to what is
 * kept, a field typed in stays.
 */
export function untouchedTo<D extends object>(draft: D, start: D, kept: D): D {
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  return Object.fromEntries(
    Object.entries(draft).map(([k, v]) => [
      k,
      same(v, start[k as keyof D]) ? kept[k as keyof D] : v,
    ]),
  ) as D;
}
