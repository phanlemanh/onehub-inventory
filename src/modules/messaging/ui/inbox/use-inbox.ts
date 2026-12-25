"use client";

// The inbox of the person, kept up to date by asking (row ZL-2): the open conversation often, the list now and then, nothing
// while the tab is hidden. What is on screen stays there when an answer fails, unless it says the person may not read it.
import { useEffect, useState, useSyncExternalStore } from "react";

import type { ConversationView, EntryView, InboxView } from "../../conversation";
import type { NotDone } from "../../service-protocol";
import { useDrafts, type Drafts, type Pane } from "./drafts";
import { ask, type Answer, type Problem } from "./inbox-api";
import { settle, wait } from "./press";

const TALK_MS = 3_000;
const LIST_MS = 15_000;
const TASK_MS = 1_000;
/** A little longer than a task can last. */
const TASK_TRIES = 90;

export type Done = { ok: true } | { ok: false; why: Problem | "not-found" | "conflict" | string };
export type Lookup =
  | "found"
  | "not-found"
  | "attached"
  | "refused"
  | "offline"
  | "waited"
  | "not-allowed"
  | "wrong-account"
  | "unsupported"
  | "unclear"
  | "day-full"
  | "signed-out"
  | "forbidden"
  | "error";
/** Why a lookup found nobody the person can write to, as the task says it. */
export type LookupReason = NotDone | "not-found" | "attached" | "number-changed";
/** «unclear» is only for a lookup the chat app left without an answer; what failed otherwise is tried again. */
const LOOKUP_ENDS: Record<LookupReason, Lookup> = {
  refused: "refused",
  offline: "offline",
  waited: "waited",
  "not-allowed": "forbidden",
  "not-found": "not-found",
  attached: "attached",
  "wrong-account": "error",
  unsupported: "error",
  "number-changed": "error",
};
const endOf = (why: string): Lookup =>
  (LOOKUP_ENDS as Partial<Record<string, Lookup>>)[why] ?? "error";

/** The panel of a person (row ZL-4) has a sentence of its own for each of these. */
const NAMED_ENDS = new Set<Lookup>([
  "not-found",
  "attached",
  "refused",
  "offline",
  "waited",
  "not-allowed",
  "wrong-account",
  "unsupported",
]);
export const lookupEnd = (why: string | undefined): Lookup =>
  NAMED_ENDS.has(why as Lookup) ? (why as Lookup) : "unclear";

type Asked = "list" | "talk";
type Shown = {
  inbox: InboxView | null;
  /** The contact of the address. The conversation goes on under another one after a merge. */
  contact: string | null;
  conversation: ConversationView | null;
  /** There is no conversation here to read; `gone`: there was one a moment ago. */
  missing: boolean;
  gone: boolean;
  /** What the last answer about each was; one that is well says nothing about the other. */
  problems: Record<Asked, Problem | null>;
};
const NOTHING: Shown = {
  inbox: null,
  contact: null,
  conversation: null,
  missing: false,
  gone: false,
  problems: { list: null, talk: null },
};
/** The one that asks most of the person comes first. */
const WORST: Problem[] = ["forbidden", "signed-out", "offline", "error"];
const worst = ({ list, talk }: Shown["problems"]) =>
  WORST.find((problem) => problem === list || problem === talk) ?? null;
const lastSeq = (view: ConversationView | null) => view?.entries.at(-1)?.seq ?? 0;

/** The newest page over what was read before it; entries only ever grow by their place. */
function joined(before: ConversationView | null, page: ConversationView): ConversationView {
  const from = page.entries[0]?.seq ?? Infinity;
  const older = before?.id === page.id ? before.entries.filter((e) => e.seq < from) : [];
  // With a gap between the two, what was read before is no longer the page before this one.
  if (older.length === 0 || lastSeq(before) < from) return page;
  return { ...page, entries: [...older, ...page.entries], more: before!.more };
}

/** Somebody unknown stands at no contact: their conversation has only its own address. */
function talkPath(contact: string | null, id: string | null, more: Record<string, string> = {}) {
  const asked = new URLSearchParams({ ...(contact && id && { conversation: id }), ...more });
  const query = asked.size > 0 ? `?${asked}` : "";
  return `${contact ? `/inbox/${contact}` : `/conversations/${id}`}${query}`;
}

class InboxFeed {
  private shown = NOTHING;
  private listeners = new Set<() => void>();
  private contact: string | null = null;
  private named: string | null = null;
  /** The conversation on the screen. Another one of this contact that becomes the newest never takes its place. */
  private pinned: string | null = null;
  /** The conversations read since the page opened, so that going back shows one at once. */
  private read = new Map<string, ConversationView>();
  /**
   * The last place of each conversation that the server answered with. What the person wrote is shown before it is read
   * back, so it says nothing about a message that took a place before it.
   */
  private seen = new Map<string, number>();
  private tickets = { list: { asked: 0, shown: 0 }, talk: { asked: 0, shown: 0 } };
  private timers: { list?: ReturnType<typeof setTimeout>; talk?: ReturnType<typeof setTimeout> } =
    {};
  private live = false;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  snapshot = () => this.shown;
  private show(change: Partial<Shown>) {
    this.shown = { ...this.shown, ...change };
    for (const listener of this.listeners) listener();
  }

  start() {
    const seen = () => {
      const live = document.visibilityState !== "hidden";
      if (live === this.live) return;
      this.live = live;
      if (live) this.refresh();
      else this.stopTimers();
    };
    document.addEventListener("visibilitychange", seen);
    seen();
    return () => {
      document.removeEventListener("visibilitychange", seen);
      this.live = false;
      this.stopTimers();
    };
  }
  private stopTimers() {
    clearTimeout(this.timers.list);
    clearTimeout(this.timers.talk);
  }

  private get key() {
    return `${this.contact}|${this.named ?? ""}`;
  }
  open(contact: string | null, named: string | null) {
    if (contact === this.contact && named === this.named) return;
    this.contact = contact;
    this.named = named;
    // An answer about the conversation before this one is of no use; the list on its way still is.
    this.tickets.talk.shown = this.tickets.talk.asked;
    const before = this.read.get(this.key) ?? null;
    this.pinned = named ?? before?.id ?? null;
    this.show({
      contact,
      conversation: before,
      missing: false,
      gone: false,
      ...this.told("talk", null),
    });
    clearTimeout(this.timers.talk);
    if (this.live) void this.readTalk();
  }

  /** Answers still on their way were asked before what just happened. */
  private tooLate() {
    this.tickets.talk.shown = this.tickets.talk.asked;
    this.tickets.list.shown = this.tickets.list.asked;
  }

  refresh = async () => {
    await Promise.all([this.readList(), this.readTalk()]);
  };

  /** Asks and, when the answer is still the newest, shows it; then waits for its next turn. */
  private async turn<T>(of: Asked, ms: number, path: string, show: (answer: Answer<T>) => void) {
    const tickets = this.tickets[of];
    const ticket = (tickets.asked += 1);
    clearTimeout(this.timers[of]);
    const answer = await ask<T>(path);
    if (ticket > tickets.shown) {
      tickets.shown = ticket;
      show(answer);
    }
    if (this.live && ticket === tickets.asked)
      this.timers[of] = setTimeout(
        () => void (of === "list" ? this.readList() : this.readTalk()),
        ms,
      );
  }

  private readList = () =>
    this.turn<InboxView>("list", LIST_MS, "/inbox", (answer) => {
      if (!answer.ok) return this.fail("list", answer.why);
      const listed = new Set(answer.body.conversations.map((row) => row.id));
      // A conversation that left the list while another was open is not shown again on the way back to it.
      for (const [key, view] of this.read)
        if (key !== this.key && !listed.has(view.id)) this.read.delete(key);
      this.show({ inbox: answer.body, ...this.told("list", null) });
    });

  private async readTalk() {
    const { contact, pinned, key } = this;
    if (!contact && !pinned) return;
    await this.turn<ConversationView>("talk", TALK_MS, talkPath(contact, pinned), (answer) => {
      if (answer.ok) {
        // Asked before one was open, answered after: about another conversation than the one on the screen.
        if (this.pinned && answer.body.id !== this.pinned) return;
        const before = this.shown.conversation;
        const next = joined(before, answer.body);
        this.pinned = next.id;
        this.seen.set(next.id, lastSeq(answer.body));
        this.read.set(key, next);
        this.show({ conversation: next, missing: false, gone: false, ...this.told("talk", null) });
        const moved = lastSeq(before) !== lastSeq(next) || before?.status !== next.status;
        if (before && moved) void this.readList();
      } else if (answer.why === "not-found") {
        const gone = this.shown.gone || this.shown.conversation !== null;
        // Its row, with the name and the last words, goes with it.
        if (!this.shown.missing) void this.readList();
        this.read.clear();
        this.show({ conversation: null, missing: true, gone, ...this.told("talk", null) });
      } else this.fail("talk", answer.why);
    });
  }
  private told = (of: Asked, problem: Problem | null) => ({
    problems: { ...this.shown.problems, [of]: problem },
  });
  private fail(of: Asked, why: Problem | "not-found" | "conflict") {
    if (why === "signed-out") return this.signedOut(of);
    this.show(this.told(of, why === "not-found" || why === "conflict" ? "error" : why));
  }

  /** Signed out, or locked out of the company: the doors say both the same way, and nothing that was read stays. */
  private signedOut(of: Asked) {
    this.tooLate();
    this.read.clear();
    const { problems } = this.shown;
    this.show({
      inbox: null,
      conversation: null,
      missing: false,
      gone: false,
      problems: { ...problems, list: "signed-out", [of]: "signed-out" },
    });
  }

  older = async (): Promise<void> => {
    const { conversation, key } = { conversation: this.shown.conversation, key: this.key };
    const first = conversation?.entries[0];
    if (!conversation || !first) return;
    const answer = await ask<ConversationView>(
      talkPath(conversation.contactId, conversation.id, { before: String(first.seq) }),
    );
    if (!answer.ok) return this.fail("talk", answer.why);
    const now = this.read.get(key);
    if (!now || now.id !== conversation.id || now.entries[0]?.seq !== first.seq) return;
    this.keep(key, {
      ...now,
      entries: [...answer.body.entries, ...now.entries],
      more: answer.body.more,
    });
  };
  private keep(key: string, view: ConversationView) {
    this.read.set(key, view);
    if (key === this.key) this.show({ conversation: view });
  }

  /** With `instead`, a new message with the words of that one; only a press for that same one can repeat it. */
  async write(drafts: Drafts, pane: Pane, text: string, instead?: string): Promise<Done> {
    const { key } = this;
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const press = drafts.press(talk.id, pane, text, instead);
    const path = `/conversations/${talk.id}/${pane === "note" ? "notes" : "messages"}`;
    const answer = await settle(press, () =>
      ask<EntryView>(path, "POST", { requestId: press.id, text }),
    );
    if (!answer.ok) {
      void this.refresh();
      return answer;
    }
    this.tooLate();
    const written = answer.body;
    const now = this.read.get(key);
    if (now?.id === talk.id && !now.entries.some((e) => e.id === written.id))
      this.keep(key, {
        ...now,
        entries: [...now.entries, written].sort((a, b) => a.seq - b.seq),
      });
    void this.refresh();
    return { ok: true };
  }

  private async mark(status: "open" | "done"): Promise<Done> {
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const answer = await ask(`/conversations/${talk.id}`, "PATCH", {
      status,
      seenSeq: this.seen.get(talk.id) ?? 0,
    });
    this.tooLate();
    await this.refresh();
    return answer.ok ? { ok: true } : { ok: false, why: answer.why };
  }
  finish = () => this.mark("done");
  reopen = () => this.mark("open");

  /** Looks one number up, by its place among the owner's numbers, and waits for how it ends. */
  find = (contactId: string, phone: number) => this.lookUp({ contactId, phone });
  /** The number this conversation still has to be checked by. */
  findHere = (conversationId: string) => this.lookUp({ conversationId });
  private async lookUp(
    what: { contactId: string; phone: number } | { conversationId: string },
  ): Promise<Lookup> {
    const body = { requestId: crypto.randomUUID(), ...what };
    const placed = await ask<{ taskId?: string; found?: true }>("/find", "POST", body);
    if (!placed.ok) {
      if (placed.rule === "day-full") void this.readList();
      if (placed.rule === "day-full") return "day-full";
      // Somebody else looked it up meanwhile: the conversation, read again, says what came of it.
      if (placed.rule === "nothing-to-look-up") {
        void this.readTalk();
        return "found";
      }
      // «offline» of a lookup is the brokerage's connection; this one is the person's own.
      return placed.why === "signed-out" || placed.why === "forbidden" ? placed.why : "error";
    }
    const { taskId } = placed.body;
    const end = taskId ? await this.ended(taskId) : "found";
    void this.refresh();
    return end;
  }
  private async ended(taskId: string): Promise<Lookup> {
    let heard = false;
    for (let n = 0; n < TASK_TRIES; n += 1) {
      const answer = await ask<{ state: string; why?: string }>(`/tasks/${taskId}`);
      heard = answer.ok;
      if (answer.ok && answer.body.state !== "going") {
        const { state, why } = answer.body;
        if (why) return endOf(why);
        return state === "done" ? "found" : state === "unclear" ? "unclear" : "error";
      }
      if (!answer.ok && answer.why !== "offline" && answer.why !== "error")
        return answer.why === "signed-out" ? "signed-out" : "error";
      await wait(TASK_MS);
    }
    return heard ? "unclear" : "error";
  }
}

/** The list and one conversation of a contact: the newest at the moment it is opened, unless one is named. */
export function useInbox(contactId: string | null, conversationId: string | null) {
  const [feed] = useState(() => new InboxFeed());
  const drafts = useDrafts();
  const shown = useSyncExternalStore(feed.subscribe, feed.snapshot, () => NOTHING);
  useEffect(() => feed.open(contactId, conversationId), [feed, contactId, conversationId]);
  useEffect(() => feed.start(), [feed]);
  // Between the press and the effect, the screen must not show the owner before under the name of the next one.
  const stale =
    shown.conversation !== null &&
    (shown.contact !== contactId ||
      (contactId === null && conversationId === null) ||
      (conversationId !== null && shown.conversation.id !== conversationId));
  return {
    ...shown,
    problem: worst(shown.problems),
    conversation: stale ? null : shown.conversation,
    refresh: feed.refresh,
    older: feed.older,
    send: (text: string) => feed.write(drafts, "reply", text),
    resend: (entryId: string, text: string) => feed.write(drafts, "reply", text, entryId),
    saveNote: (text: string) => feed.write(drafts, "note", text),
    finish: feed.finish,
    reopen: feed.reopen,
    find: feed.find,
    findHere: feed.findHere,
  };
}
