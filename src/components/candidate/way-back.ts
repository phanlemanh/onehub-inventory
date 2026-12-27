"use client";
// The way back to a box that was left while it saved and whose save failed (row hop-hoi-mot-cach-tra-loi).
//
// Leaving a box while it saves closes it at once and clears its fields; the answer comes later. When the save failed, what
// was typed is still worth something, so the box hands it to its SCREEN, which outlives the box and the record it stood in,
// and one notice that stays says what was not saved and brings the box back. The words are in this module's memory only,
// never in the browser's stores, and go with the screen, the session and the company.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import {
  dismissStaying,
  notifyResult,
  OPEN_BOX,
  type StayingNotice,
} from "@/components/templates/notify";

import { leaveOpenRecord } from "./record-panel";

/** What a box held when its save left it, and what the answer said: `errors` by field, or under `form`. */
export interface Left<D> {
  draft: D;
  errors: Readonly<Record<string, string>>;
}

export type OnLeft<D> = (
  left: Left<D> & {
    /** What was being saved, for the sentence that says it is gone. */
    name: string;
    /** The sentence of the notice: the one said today. */
    message: string;
    /** Whether the server still has what the box was about; null when it cannot be asked. */
    there?: () => Promise<boolean | null>;
    /** Says it elsewhere than among the notices, and returns how to take it down again. */
    tell?: (stay: StayingNotice) => () => void;
  },
) => void;

/** What a box that hands its words back takes: the words it opens on again, and where they go when it is left. */
export interface WayBackProps<D> {
  start?: Left<D> | undefined;
  onLeft?: OnLeft<D> | undefined;
}

/**
 * Whether the same words can be sent again after a refusal of this status: not by someone signed out (401) or without
 * the right (403), and not about a record that is gone (404). Then the notice says so and offers no way back.
 */
export const canSendAgain = (status: number): boolean => ![401, 403, 404].includes(status);

/** How long the server is asked whether the record is still there; after that the box opens, and its save finds out. */
const ASKED_FOR_MS = 5_000;
const unknown = () => new Promise<null>((answer) => setTimeout(() => answer(null), ASKED_FOR_MS));

/**
 * The library of the notices gives the focus back to where it was as soon as it leaves them: it would take it from the box
 * that opens. Let go of first, it goes back before.
 */
function leaveNotice(): void {
  const on = document.activeElement;
  if (on instanceof HTMLElement && on.closest("[data-sonner-toaster]")) on.blur();
}

/** The words of each notice that stands, by its id. A notice put away or dropped takes its words along. */
const held = new Map<string, { left: unknown; away: () => void }>();
let made = 0;
/** Which session and company the page is in: a save sent in an earlier one has no way back in this one. */
let turn = 0;
const heard = new Set<() => void>();
const subscribe = (hear: () => void) => {
  heard.add(hear);
  return () => void heard.delete(hear);
};
const turnNow = () => turn;

function drop(id: string): void {
  const notice = held.get(id);
  if (held.delete(id)) notice?.away();
}

/** Drops every way back there is: another screen, another company, a sign-out. */
export function dropWaysBack(): void {
  for (const id of [...held.keys()]) drop(id);
  turn += 1;
  for (const hear of heard) hear();
}

/**
 * Held by the screen that owns the boxes. A box calls the `offer` it was drawn with when its send began. `back` is the box
 * to draw again, `n` another number each time, for its key; a screen whose box stands elsewhere opens it itself: `open`.
 * `forget` lets go of the words `about` picks out, notice and box alike: what they hold may not stay on the page any more.
 * `resume` is the way back taken from the list instead of the notice: true when there were words, and their box opens.
 */
export function useWayBack<D>(open?: (left: Left<D>) => void): {
  back: (Left<D> & { n: number }) | null;
  close: () => void;
  offer: OnLeft<D>;
  forget: (about: (draft: D) => boolean) => void;
  resume: (about: (draft: D) => boolean) => boolean;
} {
  const since = useSyncExternalStore(subscribe, turnNow, turnNow);
  const [back, setBack] = useState<(Left<D> & { n: number }) | null>(null);
  /** The notices this screen stands behind while it is on the page; null once it is not. */
  const mine = useRef<Set<string> | null>(null);
  const opened = useRef(0);
  const opener = useRef(open);
  useEffect(() => {
    opener.current = open;
  });
  useEffect(() => {
    const ids = new Set<string>();
    mine.current = ids;
    return () => {
      mine.current = null;
      for (const id of ids) drop(id);
    };
  }, []);

  const offer = useCallback<OnLeft<D>>(
    ({ name, message, there, tell, draft, errors }) => {
      if (!mine.current || since !== turn) {
        notifyResult({ message });
        return;
      }
      const id = `way-back-${(made += 1)}`;
      const notice = {
        left: { draft, errors } satisfies Left<D>,
        away: () => dismissStaying(id),
      };
      held.set(id, notice);
      mine.current.add(id);
      let asking = false;
      const press = async () => {
        if (asking) return;
        asking = true;
        const still = there ? await Promise.race([there().catch(() => null), unknown()]) : true;
        asking = false;
        if (!held.has(id)) return;
        if (still === false) {
          drop(id);
          notifyResult({ message: FRAME_COPY.reopenGone(name) });
          return;
        }
        // Another box was opened while the server was asked: this one waits, its notice comes back when that one closes.
        if (there && document.querySelector(OPEN_BOX)) return;
        leaveOpenRecord(() => {
          if (!held.has(id)) return;
          leaveNotice();
          drop(id);
          if (opener.current) opener.current(notice.left);
          else setBack({ ...notice.left, n: (opened.current += 1) });
        });
      };
      const stay: StayingNotice = {
        id,
        label: FRAME_COPY.reopen,
        onPress: () => void press(),
        onAway: () => void held.delete(id),
      };
      if (tell) notice.away = tell(stay);
      else notifyResult({ message, stay });
    },
    [since],
  );
  const close = useCallback(() => setBack(null), []);
  /** The last words left of those `about` picks out, taken off the page with their notices. */
  const take = useCallback((about: (draft: D) => boolean): Left<D> | null => {
    let last: Left<D> | null = null;
    for (const id of mine.current ?? []) {
      const left = held.get(id)?.left as Left<D> | undefined;
      if (!left || !about(left.draft)) continue;
      last = left;
      drop(id);
    }
    return last;
  }, []);
  const forget = useCallback(
    (about: (draft: D) => boolean) => {
      take(about);
      setBack((now) => (now && about(now.draft) ? null : now));
    },
    [take],
  );
  const resume = useCallback(
    (about: (draft: D) => boolean): boolean => {
      const left = take(about);
      if (left) setBack({ ...left, n: (opened.current += 1) });
      return left !== null;
    },
    [take],
  );
  return useMemo(
    () => ({ back, close, offer, forget, resume }),
    [back, close, offer, forget, resume],
  );
}
