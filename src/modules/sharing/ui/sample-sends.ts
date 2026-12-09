// The sample company's sends made in this browser tab (roadmap row 16 prototype): nothing is written to a server, so
// the send screen keeps what it "sent" in the tab's session storage and Sent shows it on top of the made-up rows.
// The real company reads its sends from the database (AC-8); this file is for the sample company only.

import { useSyncExternalStore } from "react";

const KEY = "onehub:sample-sends";

/** One send made on the sample company in this tab. */
export interface SampleSend {
  id: string;
  recipientName: string;
  /** The units the link carries, as text, in the order they were picked. */
  units: string[];
  sentAt: string;
}

/** The sends of this tab, newest first; nothing when storage is unavailable or holds something else. */
export function readSampleSends(): SampleSend[] {
  try {
    const raw = globalThis.sessionStorage?.getItem(KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? (list as SampleSend[]) : [];
  } catch {
    return [];
  }
}

/** Keeps one send at the top of the tab's list. */
export function rememberSampleSend(send: SampleSend): void {
  try {
    globalThis.sessionStorage?.setItem(KEY, JSON.stringify([send, ...readSampleSends()]));
  } catch {
    // A tab that refuses storage simply does not show the send in Sent.
  }
}

const NONE: readonly SampleSend[] = [];
let lastRaw: string | null | undefined;
let lastList: readonly SampleSend[] = NONE;

/** The same list object while storage holds the same text, as useSyncExternalStore needs. */
function snapshot(): readonly SampleSend[] {
  let raw: string | null;
  try {
    raw = globalThis.sessionStorage?.getItem(KEY) ?? null;
  } catch {
    raw = null;
  }
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastList = readSampleSends();
  }
  return lastList;
}

const noChanges = () => () => undefined;

/** The tab's sample sends for a component; none on the server and on the first paint, so the two match. */
export function useSampleSends(on: boolean): readonly SampleSend[] {
  return useSyncExternalStore(
    noChanges,
    () => (on ? snapshot() : NONE),
    () => NONE,
  );
}
