"use client";
// Row NQ-B: what a page sent from the parts of a record that are gone once left: the calls of its call sheet, and the
// projects of its waiting units (use-listing-cell-edit.tsx).
import { useState } from "react";

import type { Listing } from "@/generated/ontology";
import type { SaveOutcome } from "../../save-door";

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

  readonly add = (key: string, value: T): { saved: (as: S) => void; failed: () => void } => {
    const mine: Logged<T, S> = { value };
    this.put(key, [...this.of(key), mine]);
    return {
      saved: (as) => {
        const line = this.of(key);
        this.put(key, [{ value, saved: as }, ...line.slice(line.indexOf(mine) + 1)]);
      },
      failed: () =>
        this.put(
          key,
          this.of(key).filter((one) => one !== mine),
        ),
    };
  };

  private put(key: string, line: readonly Logged<T, S>[]) {
    this.lines.set(key, line);
    for (const tell of this.heard) tell();
  }
}

/** One call sent: the price it lowers to, when it does, and its answer. */
export interface SentCall {
  listPrice: number | undefined;
  answer?: Promise<SaveOutcome>;
}

/**
 * The calls sent for each listing, by id, and the listing the last saved one left. A sheet opened again on the same
 * listing sends after them, over the version they leave, instead of meeting them as someone else's change, and compares
 * prices with the one that stands: the last one sent, or once that failed the one before it.
 */
export type LastCalls = SentLog<SentCall, Listing>;

export function useLastCalls(): LastCalls {
  const [calls] = useState<LastCalls>(() => new SentLog());
  return calls;
}
