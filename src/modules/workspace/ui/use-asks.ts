"use client";

// What became of the questions on Today, kept up to date by asking (row ZL-5): now and then once an owner was asked, since they
// may write at any time and write again; nothing while the tab is hidden. An answer that fails leaves on the screen what is there.
import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";

import { asking, PRESSES_ASKED, type AskMark, type AsksView } from "@/modules/messaging";
import { useAskDoor, type AskDoor, type Placed } from "@/modules/messaging/ui";

const EVERY_MS = 15_000;
/** A message is out of the house in a moment. */
const SOON_MS = 3_000;

/** After so many readings that do not know a press, a minute of them, it is not on its way any more either. */
const UNHEARD = 4;

/**
 * A question this tab pressed: its task says how it ended even when the unit is no longer this person's. When the answer was lost the
 * task is asked for by the id of the press.
 */
export type Pressed = Placed & { listingId: string; unitCode: string };
type Outcome = { state: "going" | "done" | "not-done" | "unclear"; why?: string };

/** The database says one word for a unit that went and for an owner who left it. */
const MOVED = new Set(["unit-moved", "not-allowed"]);
/**
 * What this person's own door says of the unit and of the owner that was asked; `kept` while it is theirs with that owner on it,
 * `signed-out` when the session ended, and `unknown` when the door will not tell this person.
 */
type Standing = "kept" | "owner-left" | "gone" | "signed-out" | "unknown";
/** How a question ended whose mark is on no row: `went`, with a unit that is this person's no longer. */
export type AskEnd = "went" | "moved" | "ownerChanged" | "notSent" | "signedOut" | "unclear";
/** Only of a question that did not go is there nothing more to hear. */
const awaited = (view: AsksView | null) =>
  Object.values(view?.marks ?? {}).some(({ kind }) => kind !== "not-sent");

const isLost = (answer: { ok: true } | { ok: false; why: string }) =>
  !answer.ok && (answer.why === "offline" || answer.why === "error");
/** Null: the row is there, and it says this itself or there is nothing to say. Its mark may be of a question to somebody else. */
function endOf(task: Outcome | null, stands: Standing, mark?: AskMark["kind"]): AskEnd | null {
  const kept = stands !== "gone";
  if (task?.state === "unclear") return mark === "unclear" ? null : "unclear";
  if (task?.state !== "not-done") return kept ? null : "went";
  // No reason is given to whoever keeps nothing of that owner any more, and none is known for an owner who never wrote (073): what the
  // page can see for itself is said, and nothing is guessed.
  const moved = task.why ? MOVED.has(task.why) : stands === "gone" || stands === "owner-left";
  if (!moved && stands === "signed-out") return "signedOut";
  if (!moved) return mark === "not-sent" ? null : "notSent";
  return kept ? "ownerChanged" : "moved";
}

class AsksFeed {
  private view: AsksView | null;
  private door: AskDoor | null = null;
  private listeners = new Set<() => void>();
  /** By the id of the press. */
  private pressed = new Map<string, Pressed>();
  /** How many readings did not know a press whose answer was lost. */
  private unheard = new Map<string, number>();
  private live = false;
  private asked = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(
    private from: AsksView | null | undefined,
    /** Nothing on the page says how a question of this tab ended. */
    private over: (unitCode: string, end: AskEnd) => void = () => {},
    /** `from` was read for the session before: nothing of it is shown, and it is asked for anew. */
    stale = false,
  ) {
    this.view = stale ? null : (from ?? null);
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  snapshot = () => this.view;
  /** Whether this is what the page was read with last. */
  readWith = (from: AsksView | null | undefined) => from === this.from;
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

  start(door: AskDoor, over: (unitCode: string, end: AskEnd) => void) {
    this.door = door;
    this.over = over;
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
    const press = [...this.pressed.values()]
      .filter(({ taskId }) => taskId === undefined)
      .map(({ requestId }) => requestId)
      .slice(-PRESSES_ASKED);
    const answer = await door<AsksView>(`/asks${asking({ press })}`);
    if (ticket !== this.asked) return;
    if (answer.ok) {
      this.show(answer.body);
      this.heard(press, answer.body);
      this.follow(door, answer.body, press);
    }
    this.plan();
  };

  /** What the reading says of the presses it was asked about. One about a unit that is still listed is given up after a while. */
  private heard(asked: readonly string[], { stored = [], reach }: AsksView) {
    for (const id of asked) {
      const press = this.pressed.get(id);
      const taskId = stored.find(({ requestId }) => requestId === id)?.taskId;
      if (!press) continue;
      if (taskId) this.pressed.set(id, { ...press, taskId });
      else {
        const times = (this.unheard.get(id) ?? 0) + 1;
        this.unheard.set(id, times);
        if (times >= UNHEARD && reach.includes(press.listingId)) this.pressed.delete(id);
      }
    }
  }

  /** Of what was pressed here, once nothing is on its way: its task says how it ended, which the mark of another question hides. */
  private follow(door: AskDoor, view: AsksView, asked: readonly string[]) {
    for (const press of this.pressed.values()) {
      const kind = view.marks[press.listingId]?.kind;
      const listed = kind !== undefined || view.reach.includes(press.listingId);
      // Nobody knows of it: its unit is there to ask about again, or this reading was not asked about it.
      const isOpen = press.taskId === undefined && (listed || !asked.includes(press.requestId));
      if (kind === "sending" || isOpen) continue;
      void this.ending(door, press, listed, kind);
    }
  }
  private async ending(
    door: AskDoor,
    { requestId, taskId, unitCode, listingId, contactId }: Pressed,
    listed: boolean,
    mark: AskMark["kind"] | undefined,
  ) {
    // Without a task nothing is stored, and nothing will be once the unit is another's.
    const answer = taskId
      ? await door<Outcome>(`/tasks/${taskId}`)
      : ({ ok: true, body: { state: "not-done" } as Outcome } as const);
    // Somebody who may not be told is asked for no longer; a lost answer, a session that ended, and a task that goes on come with a
    // later turn.
    if (isLost(answer) || (!answer.ok && answer.why === "signed-out")) return;
    if (answer.ok && answer.body.state === "going") return;
    // A unit whose last owner left is on no list either, and is this person's all the same.
    const isSaid = !answer.ok || answer.body.state !== "not-done" || Boolean(answer.body.why);
    const unit =
      listed && isSaid ? null : await door<object>(`/asks/${listingId}?owner=${contactId}`);
    if (unit && isLost(unit)) return;
    const stands: Standing =
      unit === null || unit.ok
        ? "kept"
        : unit.why === "not-found"
          ? "gone"
          : unit.why !== "conflict"
            ? unit.why === "signed-out"
              ? "signed-out"
              : "unknown"
            : unit.rule === "not-owner"
              ? "owner-left"
              : "kept";
    // The session is another one by now: how it ended is not theirs to hear.
    if (this.door !== door || (!taskId && stands !== "gone")) return;
    if (!this.pressed.delete(requestId)) return;
    const end = endOf(answer.ok ? answer.body : null, stands, mark);
    if (end) this.over(unitCode, end);
  }

  /** A press just now, shown before it is read back. An answer still on its way was asked for before it. */
  sent = (listingId: string, mark: AskMark, press: Pressed) => {
    this.asked += 1;
    this.pressed.set(press.requestId, press);
    this.unheard.delete(press.requestId);
    const view = this.view ?? { zalo: null, reach: [], marks: {} };
    this.show({ ...view, marks: { ...view.marks, [listingId]: mark } });
    this.plan(SOON_MS);
  };
}

/** `first`: what the page was read with; null when that failed, and undefined on the sample company, which has no messages. */
export function useAsks(
  first: AsksView | null | undefined,
  onOver: (unitCode: string, end: AskEnd) => void,
) {
  const door = useAskDoor();
  // The door is another one whenever another person or another brokerage is in front of the page: what was pressed and read before is
  // not theirs. The page itself may be read anew only later.
  const [held, setHeld] = useState(() => ({ door, feed: new AsksFeed(first) }));
  if (held.door !== door)
    setHeld({ door, feed: new AsksFeed(first, undefined, held.feed.readWith(first)) });
  const { feed } = held;
  const view = useSyncExternalStore(feed.subscribe, feed.snapshot, feed.snapshot);
  const over = useEffectEvent(onOver);
  const on = first !== undefined;
  useEffect(() => feed.given(first), [feed, first]);
  useEffect(
    () => (door && on ? feed.start(door, (unit, end) => over(unit, end)) : undefined),
    [feed, door, on],
  );
  return { door, view: on ? view : null, again: feed.again, sent: feed.sent };
}
