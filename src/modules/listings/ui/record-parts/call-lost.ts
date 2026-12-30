"use client";
// Row NQ-C, AC-6: a call that was sent and never answered may have been kept by the server. The next save of that unit is
// then refused because the listing moved, most likely by that very call: «changed elsewhere, save it again» would lead the
// person to keep it twice, so the refusal is told as the lost answer was, look at the history first.
//
// The marks live in the frame around every signed-in page, not with the open call, the grid or Today: a call closed after
// a lost answer and opened again is the same call to the person, and the grid is drawn anew at every filter, a look-up or
// a visit to Today between them. One mark for each unit: calling one owner after another is the everyday work, so what
// happens to one unit says nothing about the lost answer of another. In memory only, and they go with the person and the
// company they were made for.
//
// A mark holds the version the call was sent over. The page may be read again before the person comes back to the unit
// (every other call that goes through does that): the unit then stands at a newer version, perhaps the one the lost call
// left, and the server would keep a second call instead of refusing it. So the next save asks here first, at the press and
// again as it leaves: it may have waited for a call of the same unit whose answer was lost meanwhile.
//
// Row mot-lan-luu-mot-dong: every press of a call has a code of its own (`Press`), and the server keeps one call for one
// code. So the same words pressed again after a lost answer go under the code they had, and only what the page cannot know
// is asked. Which of the five cases a press is in, and what it then carries, is the table of
// _acceptance/mot-lan-luu-mot-dong/design.md; `call` below is that table. It holds wherever a call is recorded: the call
// mode and the sheet, opened from a record or from Today. A save that is no call has no code and keeps to `going`, `moved`,
// `failed` and `saved`.
import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { onSessionChanged } from "@/modules/identity";

import type { OwnerCallOutcome } from "../../../../generated/ontology";
import { CALL_RETRY_MINUTES, callContent, RECORD_ONLY_OUTCOMES } from "../../owner-call";
import type { CallChange } from "../../save-door";

import { mayBeSaved, type CallFailure } from "./call-copy";

/** What one press of a call carries to the server, and what came back about it. */
export interface Press {
  key: string;
  /**
   * Asks the person first about a call like it kept just now: «yes», this very press too; «own», this very press alone;
   * «another», any but this one.
   */
  ask: false | "another" | "own" | "yes";
  /** How many other calls of the unit the server may have kept over the version this one goes over, unheard here. */
  unheard: number;
  /** Nothing was kept: a call like it was, then. */
  at?: string;
  /** The unit takes that result no second time. */
  once?: boolean;
  /** It had been kept before; the listing came back with a change since. */
  kept?: boolean;
}

/** One press of a call of a unit, from the moment it is pressed. */
export interface CallTurn {
  /** Every call of the unit pressed before is answered, and told here; undefined when there is none. */
  ahead: Promise<void> | undefined;
  /** What became of this one is told. */
  over: () => void;
  /**
   * Asked as it leaves, over `version`: what it carries, or the lost answer to tell instead of sending. `online`: whether
   * it really leaves; with no network it stays here and nothing of it is unsure.
   */
  leaves: (version: number, online: boolean) => { press: Press } | { look: CallFailure };
  /**
   * What to tell for a save that failed. `again`: the call may have been kept, and pressing save again keeps one.
   * `look`: another one may have been, so the history comes first.
   */
  failed: (why: CallFailure) => { why: CallFailure; again: boolean; look: boolean };
  saved: () => void;
  /** The server asks whether this is another call; it kept nothing of this press. */
  asked: () => void;
}

/** A call pressed: its words, the opening it was pressed in, and what it left with. */
interface Sent {
  content: string;
  outcome: OwnerCallOutcome;
  opening: object;
  /** Of the first time these words left under this code; null while they never did. */
  key: string | null;
  at: number;
  ask: Press["ask"];
  /** The list price that stood when it was pressed, which its own price was judged by. */
  standing: number | undefined;
}
/** One whose answer never came. `told`: the person was sent to the history for it. */
interface Unsure {
  why: CallFailure;
  version: number;
  told: boolean;
  /** Null for a save that is no call: it names no press. */
  call: Sent | null;
}

export interface LostCall {
  /**
   * A call of this unit is on its way from the press on. `ahead`: every call of it pressed before is answered, and told
   * here; undefined when there is none. `over`: this one is.
   */
  going: (listingId: string) => { ahead: Promise<void> | undefined; over: () => void };
  /**
   * The press of a call. `opening`: the open mode or sheet it is pressed in. `agreed`: to keep one more, when asked.
   * `standing`: the list price that stands at the press.
   */
  call: (
    listingId: string,
    change: CallChange,
    opening: object,
    agreed?: boolean,
    standing?: number,
  ) => CallTurn;
  /**
   * Asked at the press: the lost answer to tell first, when the unit has one of other words. Told once: the press after it
   * sends.
   */
  lookFirst: (listingId: string, change: CallChange, version: number) => CallFailure | null;
  /**
   * These very words were sent before over the same list price, and the network was lost before the answer: what was asked
   * about their price then is answered (the owner's word of 30/12). Over another price that stands now, or after a failure
   * of the server, it is asked again. Whether they are one call is another matter: `call` sees to it in every case.
   */
  sentBefore: (listingId: string, change: CallChange, standing: number | undefined) => boolean;
  /** The lost answer to tell of a call whose outcome no longer `fits` the unit, once; null while a call is on its way. */
  unsure: (listingId: string, fits: (outcome: OwnerCallOutcome) => boolean) => CallFailure | null;
  saved: (listingId: string) => void;
  /** A saved call left the unit at this `version`; for the call mode with no grid around it to remember. */
  left: (listingId: string, version: number) => void;
  /** The newest version known of the unit: the one the page read, or the one its last saved call left. */
  newest: (listingId: string, version: number) => number;
  /**
   * Asked before a save leaves: the lost answer to tell instead of sending, when the unit has one and now stands at
   * another `version` than the call was sent over. Told once: the press after it sends.
   */
  moved: (listingId: string, version: number) => CallFailure | null;
  /**
   * What to tell for a save that failed. `sent` is the version it was sent over, null when it never left the device (no
   * network). `before`: an earlier save of this unit was sent and never answered, so it may have been kept. Then a refusal
   * is told as that lost answer, once: the save after it speaks for itself. An answer about something else (the role,
   * the session, a value) says nothing about the lost one and leaves the mark.
   */
  failed: (
    listingId: string,
    why: CallFailure,
    sent: number | null,
  ) => { why: CallFailure; before: boolean };
}

/** What the server tells two calls apart by when it is asked: the outcome and the note. */
const likeOf = (c: CallChange) => JSON.stringify([c.outcome, c.note ?? null]);

export function newLostCall(): LostCall {
  const lost = new Map<string, Unsure[]>();
  const onWay = new Map<string, Promise<void>>();
  /** The calls of each unit pressed and not told yet, oldest first. */
  const pressed = new Map<string, Sent[]>();
  /** The calls this page told as saved, by unit and what the server compares. */
  const seen = new Set<string>();

  /** The version the last saved call of each unit left, where no grid keeps it. */
  const stands = new Map<string, number>();

  const of = (id: string) => lost.get(id) ?? [];
  const keep = (id: string, stays: (one: Unsure) => boolean) =>
    void lost.set(id, of(id).filter(stays));
  const untold = (id: string) => of(id).filter((one) => !one.told);
  const tell = (one: Unsure | undefined): CallFailure | null => {
    if (!one) return null;
    one.told = true;
    return one.why;
  };

  const going: LostCall["going"] = (id) => {
    const ahead = onWay.get(id);
    let done = () => {};
    const answered = new Promise<void>((resolve) => (done = resolve));
    // Over once the ones before it are too: the next one waits for the last alone.
    const mine = Promise.all([ahead, answered]).then(() => {
      if (onWay.get(id) === mine) onWay.delete(id);
    });
    onWay.set(id, mine);
    return { ahead, over: () => done() };
  };
  const look = (id: string, content: string, version: number) =>
    tell(
      untold(id).find((one) => (one.call ? one.call.content !== content : one.version !== version)),
    );

  return {
    going,
    call: (id, change, opening, agreed = false, standing) => {
      const content = callContent(change);
      const like = `${id} ${likeOf(change)}`;
      const mine: Sent = {
        content,
        outcome: change.outcome,
        opening,
        key: null,
        at: 0,
        ask: false,
        standing,
      };
      const beside = [...(pressed.get(id) ?? [])];
      pressed.set(id, [...beside, mine]);
      const way = going(id);
      const known = () => of(id).findLast((one) => one.call?.content === content);
      let over: number | null = null;
      return {
        ahead: way.ahead,
        over: () => {
          pressed.set(
            id,
            (pressed.get(id) ?? []).filter((one) => one !== mine),
          );
          way.over();
        },
        leaves: (version, online) => {
          const first = known()?.call;
          // Pressed while the same words were on their way: the person had not seen what became of them.
          const twin = beside.findLast((one) => one.content === content && one.key !== null);
          if (!agreed) {
            const why = look(id, content, version);
            if (why) return { look: why };
          }
          const was = agreed ? undefined : (twin ?? first ?? undefined);
          if (was) {
            const open =
              !twin &&
              was.opening === opening &&
              Date.now() - was.at <= CALL_RETRY_MINUTES * 60_000;
            Object.assign(mine, {
              key: was.key,
              at: was.at,
              opening: was.opening,
              // One like it that the page told as saved is no news: only what became of this one is.
              ask: open ? was.ask : seen.has(like) ? "own" : "yes",
            });
          } else
            Object.assign(mine, {
              key: crypto.randomUUID(),
              at: Date.now(),
              // Told to look first, or agreed: the person has decided already.
              ask: agreed || of(id).some((one) => one.told) || seen.has(like) ? false : "another",
            });
          // Agreed: the person knows of the one like it.
          if (agreed) seen.add(like);
          const unheard = of(id).filter(
            ({ call, version: left }) =>
              call !== null &&
              call.key !== mine.key &&
              left >= version &&
              !RECORD_ONLY_OUTCOMES.has(call.outcome),
          ).length;
          const press: Press = { key: mine.key!, ask: mine.ask, unheard };
          if (online) over = version;
          else mine.key = null;
          return { press };
        },
        failed: (why) => {
          if (mayBeSaved(why)) {
            if (over !== null) {
              keep(id, (one) => one.call?.key !== mine.key);
              lost.set(id, [...of(id), { why, version: over, told: false, call: mine }]);
            }
            return { why, again: known() !== undefined, look: false };
          }
          if (why !== "conflict" && why !== "invalid") return { why, again: false, look: false };
          // The server looked for this very press first: it was never kept.
          if (over !== null) keep(id, (one) => one.call?.key !== mine.key);
          else {
            const first = known();
            if (first) return { why: first.why, again: true, look: false };
          }
          const other = why === "conflict" ? tell(untold(id)[0]) : null;
          return { why: other ?? why, again: false, look: other !== null };
        },
        saved: () => {
          seen.add(like);
          keep(id, (one) => one.call !== null && one.call.content !== content);
          for (const one of of(id)) one.told = true;
        },
        asked: () => {
          for (const one of of(id)) if (one.call?.content === content) one.told = true;
        },
      };
    },
    lookFirst: (id, change, version) => look(id, callContent(change), version),
    sentBefore: (id, change, standing) => {
      const last = of(id).findLast((one) => one.call?.content === callContent(change));
      return last?.why === "offline" && last.call?.standing === standing;
    },
    unsure: (id, fits) =>
      (pressed.get(id) ?? []).length > 0
        ? null
        : tell(untold(id).find((one) => one.call && !fits(one.call.outcome))),
    saved: (id) => {
      keep(id, (one) => one.call !== null);
      for (const one of of(id)) one.told = true;
    },
    left: (id, version) => void stands.set(id, version),
    newest: (id, version) => Math.max(version, stands.get(id) ?? 0),
    moved: (id, version) => tell(untold(id).find((one) => one.version !== version)),
    failed: (id, why, sent) => {
      const first = untold(id)[0];
      if (mayBeSaved(why)) {
        if (sent !== null) {
          keep(id, (one) => one.call !== null);
          lost.set(id, [...of(id), { why, version: sent, told: false, call: null }]);
        }
        return { why, before: first !== undefined };
      }
      if (first === undefined || why !== "conflict") return { why, before: false };
      return { why: tell(first)!, before: true };
    },
  };
}

const LostCallContext = createContext<LostCall | null>(null);

/**
 * Keeps the marks for every call opened under it, and draws nothing of its own. `owner` names the person and the company:
 * with another one it starts empty, and so it does when another tab signs out or moves to another company. An answer still
 * on its way then finds the memory it left from, which nobody reads any more.
 */
export function LostCallMemory({ owner = "", children }: { owner?: string; children: ReactNode }) {
  const [held, setHeld] = useState(() => ({ owner, lost: newLostCall() }));
  if (held.owner !== owner) setHeld({ owner, lost: newLostCall() });
  useEffect(
    () => onSessionChanged(() => setHeld((now) => ({ owner: now.owner, lost: newLostCall() }))),
    [],
  );
  return createElement(LostCallContext.Provider, { value: held.lost }, children);
}

/** Which opening of a call this is: another one for another unit, and each time it opens. */
export function useOpening(listingId: string, open = true): { readonly current: object } {
  const opening = useRef<object>({});
  useEffect(
    () => () => {
      opening.current = {};
    },
    [listingId, open],
  );
  return opening;
}

/** The marks of the frame around the call; with none around it, the open call keeps its own. */
export function useLostCall(): LostCall {
  const [own] = useState(newLostCall);
  return useContext(LostCallContext) ?? own;
}
