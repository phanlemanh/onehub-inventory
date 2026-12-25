"use client";

// What became of the questions on Today, kept up to date by asking (row ZL-5): now and then once an owner was asked, since they
// may write at any time and write again; nothing while the tab is hidden. An answer that fails leaves on the screen what is there.
import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";

import type { AskMark, AsksView } from "@/modules/messaging";
import { useAskDoor, type AskDoor } from "@/modules/messaging/ui";

const EVERY_MS = 15_000;
/** A message is out of the house in a moment. */
const SOON_MS = 3_000;

/** A question this tab pressed: its task says how it ended even when the unit is no longer this person's. */
export type Pressed = { listingId: string; unitCode: string; taskId: string };
type Outcome = { state: "going" | "done" | "not-done" | "unclear"; why?: string };

/** Reasons that mean the message stayed because the unit went to somebody else. */
const MOVED = new Set(["unit-moved", "not-allowed"]);
/** Only of a question that did not go is there nothing more to hear. */
const awaited = (view: AsksView | null) =>
  Object.values(view?.marks ?? {}).some(({ kind }) => kind !== "not-sent");

class AsksFeed {
  private view: AsksView | null;
  private door: AskDoor | null = null;
  private listeners = new Set<() => void>();
  private pressed = new Map<string, Pressed>();
  private live = false;
  private asked = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(
    private from: AsksView | null | undefined,
    /** A unit this tab asked about is no longer this person's; `unsent`: and the question never went. */
    private gone: (unitCode: string, unsent: boolean) => void = () => {},
  ) {
    this.view = from ?? null;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  snapshot = () => this.view;
  private show(view: AsksView) {
    this.view = view;
    for (const listener of this.listeners) listener();
  }

  /** What the page was read with. */
  given(from: AsksView | null | undefined) {
    if (from === this.from) return;
    this.from = from;
    if (!from) return;
    this.asked += 1;
    this.show(from);
    this.plan();
  }

  start(door: AskDoor, gone: (unitCode: string, unsent: boolean) => void) {
    this.door = door;
    this.gone = gone;
    const seen = () => {
      const live = document.visibilityState !== "hidden";
      if (live === this.live) return;
      this.live = live;
      if (live) void this.again();
      else clearTimeout(this.timer);
    };
    const online = () => void (this.live && this.again());
    this.live = document.visibilityState !== "hidden";
    if (this.view === null && this.live) void this.again();
    else this.plan();
    document.addEventListener("visibilitychange", seen);
    window.addEventListener("online", online);
    return () => {
      document.removeEventListener("visibilitychange", seen);
      window.removeEventListener("online", online);
      clearTimeout(this.timer);
      this.live = false;
      this.asked += 1;
      this.door = null;
    };
  }

  private plan(ms = EVERY_MS) {
    clearTimeout(this.timer);
    if (!this.live || (this.view !== null && !awaited(this.view) && this.pressed.size === 0))
      return;
    this.timer = setTimeout(() => void this.again(), ms);
  }

  again = async () => {
    const { door } = this;
    if (!door) return;
    clearTimeout(this.timer);
    const ticket = (this.asked += 1);
    const answer = await door<AsksView>("/asks");
    if (ticket !== this.asked) return;
    if (answer.ok) {
      this.show(answer.body);
      this.follow(door, answer.body);
    }
    this.plan();
  };

  /** Of what was pressed here: what is read back needs no following, and a unit that is gone says how its question ended. */
  private follow(door: AskDoor, view: AsksView) {
    for (const [taskId, press] of this.pressed) {
      const kind = view.marks[press.listingId]?.kind;
      if (kind === "sending") continue;
      if (kind || view.reach.includes(press.listingId)) this.pressed.delete(taskId);
      else void this.ending(door, press);
    }
  }
  private async ending(door: AskDoor, { taskId, unitCode }: Pressed) {
    const answer = await door<Outcome>(`/tasks/${taskId}`);
    // Somebody who may not be told is asked for no longer; a lost answer, and a task that goes on, come with the next turn.
    const lost = !answer.ok && (answer.why === "offline" || answer.why === "error");
    if (lost || (answer.ok && answer.body.state === "going")) return;
    if (!this.pressed.delete(taskId)) return;
    this.gone(
      unitCode,
      answer.ok && answer.body.state === "not-done" && MOVED.has(answer.body.why ?? ""),
    );
  }

  /** A press just now, shown before it is read back. An answer still on its way was asked for before it. */
  sent = (listingId: string, mark: AskMark, press?: Pressed | "") => {
    this.asked += 1;
    if (press) this.pressed.set(press.taskId, press);
    const view = this.view ?? { zalo: null, reach: [], marks: {} };
    this.show({ ...view, marks: { ...view.marks, [listingId]: mark } });
    this.plan(SOON_MS);
  };
}

/** `first`: what the page was read with; null when that failed, and undefined on the sample company, which has no messages. */
export function useAsks(
  first: AsksView | null | undefined,
  onGone: (unitCode: string, unsent: boolean) => void,
) {
  const door = useAskDoor();
  const [feed] = useState(() => new AsksFeed(first));
  const view = useSyncExternalStore(feed.subscribe, feed.snapshot, feed.snapshot);
  const gone = useEffectEvent(onGone);
  const on = first !== undefined;
  useEffect(() => feed.given(first), [feed, first]);
  useEffect(
    () => (door && on ? feed.start(door, (unit, unsent) => gone(unit, unsent)) : undefined),
    [feed, door, on],
  );
  return { view: on ? view : null, again: feed.again, sent: feed.sent };
}
