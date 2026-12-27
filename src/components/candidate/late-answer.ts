"use client";
// An answer that comes late touches only the box that sent it (record canh-mot-khoi-mot-kieu, row NQ-B).
//
// A box a person types in (a sheet, a form in place) is left while its save is on the way, and opened again for
// something else. The answer then finds another box in its place: closing it, or writing its own error there, loses
// words that were never sent. So a box counts its openings, a send keeps the opening it left from, and the answer asks
// `still()` before it closes, clears or writes anything in the box. What the answer says to the person is told anyway.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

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

/** One thing sent and not replaced yet: `saved` says what it was saved as, once it was. */
export interface Logged<T, S> {
  value: T;
  saved?: S;
}

const NOTHING: readonly never[] = [];

/**
 * What was sent about each thing, oldest first, until a later one replaces it: a send that failed leaves the line, one
 * that was saved takes the place of all before it. So the last of the line is what the thing holds once every answer is
 * in, and the one before a send, when its turn comes, is what that send goes over. A screen that must follow the
 * answers draws from it with `subscribe` (row NQ-B).
 */
export class SentLog<T, S> {
  private readonly lines = new Map<string, readonly Logged<T, S>[]>();
  private readonly heard = new Set<() => void>();

  readonly of = (key: string): readonly Logged<T, S>[] => this.lines.get(key) ?? NOTHING;

  readonly subscribe = (onChange: () => void): (() => void) => {
    this.heard.add(onChange);
    return () => this.heard.delete(onChange);
  };

  readonly add = (
    key: string,
    value: T,
  ): {
    /** `whole`: what the thing holds by now, when the send was only a part of it. */
    saved: (as: S, whole?: T) => void;
    failed: () => void;
  } => {
    const mine: Logged<T, S> = { value };
    this.put(key, [...this.of(key), mine]);
    return {
      saved: (as, whole = value) => {
        const line = this.of(key);
        this.put(key, [{ value: whole, saved: as }, ...line.slice(line.indexOf(mine) + 1)]);
      },
      failed: () =>
        this.put(
          key,
          this.of(key).filter((one) => one !== mine),
        ),
    };
  };

  /** Another number after every change, for a screen that draws from more than one line. */
  readonly changes = (): number => this.changed;
  private changed = 0;

  private put(key: string, line: readonly Logged<T, S>[]) {
    this.lines.set(key, line);
    this.changed += 1;
    for (const tell of this.heard) tell();
  }
}

/** What the boxes of a screen sent and the screen does not show yet, by the thing each was about. */
export interface Sends<T, R> {
  /**
   * What was last sent about it: a box opened again meanwhile starts from this, and compares with it, not with the value
   * that is being replaced. A send that failed is not in it, one that was saved is until the screen shows it.
   */
  of: (key: string) => T | undefined;
  /** The answer to that send, still to come or just come. */
  ahead: (key: string) => Promise<R> | undefined;
  /**
   * The last send that was saved, shown by the screen or not: what is kept once a later one failed. `read`: the screen
   * was read again since and says itself what is kept now, which someone else may have changed. Read when asked.
   */
  saved: (key: string) => { value: T; answer: R; read: boolean } | undefined;
  /**
   * Sends. The saves of one thing go one after the other: `run` starts once the one before is answered. It gets the
   * answer of the last one that was saved, so it can send the version that one left instead of meeting it as someone
   * else's change; the answer of the one before when none was.
   */
  send: (key: string, value: T, run: (ahead: R | undefined) => Promise<R>) => Promise<R>;
}

type Sent<T, R> = { value: T; answer: Promise<R> };
type Kept<R> = { answer: R; over: unknown };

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
    /** For sends that name only the fields they change: a later one laid over an earlier one. Without it the last is all. */
    merge?: (under: T, over: T) => T;
  },
): Sends<T, R> {
  const [log] = useState(() => new SentLog<Sent<T, R>, Kept<R>>());
  useSyncExternalStore(log.subscribe, log.changes, log.changes);
  /** What was sent about a thing and the screen does not show, oldest first. */
  const standing = (key: string) =>
    log.of(key).filter(({ saved }) => {
      if (!saved) return true;
      return !(rules.caughtUp ? rules.caughtUp(key, saved.answer) : saved.over !== shown);
    });
  const last = useRef({ standing, shown, rules });
  useEffect(() => {
    last.current = { standing, shown, rules };
  });
  const send = useCallback(
    async (key: string, value: T, run: (ahead: R | undefined) => Promise<R>) => {
      const before = last.current.standing(key).at(-1)?.value;
      /** The last save that went through before this one's turn. */
      const savedBefore = () => {
        const line = log.of(key);
        return line
          .slice(
            0,
            line.findIndex((one) => one.value === mine),
          )
          .findLast((one) => one.saved);
      };
      const mine: Sent<T, R> = {
        value,
        answer: (async () => {
          if (!before) return run(undefined);
          const answer = await before.answer.catch(() => undefined);
          return run(savedBefore()?.saved?.answer ?? answer);
        })(),
      };
      const sent = log.add(key, mine);
      try {
        const answer = await mine.answer;
        const { rules: now, standing: stands, shown: over } = last.current;
        if (now.saved(answer)) {
          const under = savedBefore();
          const whole =
            now.merge && under && stands(key).includes(under)
              ? now.merge(under.value.value, value)
              : value;
          sent.saved({ answer, over }, { ...mine, value: whole });
        } else {
          sent.failed();
          now.failed?.(answer);
        }
        return answer;
      } catch (error) {
        sent.failed();
        throw error;
      }
    },
    [log],
  );
  const saved = useCallback(
    (key: string) => {
      const one = log.of(key).findLast((x) => x.saved);
      if (!one?.saved) return undefined;
      const read = !last.current.standing(key).includes(one);
      return { value: one.value.value, answer: one.saved.answer, read };
    },
    [log],
  );
  return {
    of: (key) => {
      const sent = standing(key).map((one) => one.value.value);
      return rules.merge && sent.length > 0 ? sent.reduce(rules.merge) : sent.at(-1);
    },
    ahead: (key) => standing(key).at(-1)?.value.answer,
    saved,
    send,
  };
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
