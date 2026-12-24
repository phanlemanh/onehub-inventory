"use client";

// The inbox of the person, kept up to date by asking (row ZL-2): the open conversation often, the list now and then, nothing
// while the tab is hidden. What is on screen stays there when an answer fails.
import { useEffect, useState, useSyncExternalStore } from "react";

import type { ConversationView, EntryView, InboxView } from "../../conversation";
import { ask, type Answer, type Problem } from "./inbox-api";

const TALK_MS = 3_000;
const LIST_MS = 15_000;
const TASK_MS = 1_000;
/** A little longer than a task can last. */
const TASK_TRIES = 90;
const REPEATS = 2;

export type Done = { ok: true } | { ok: false; why: Problem | "not-found" | "conflict" | string };
export type Lookup =
  | "found"
  | "not-found"
  | "attached"
  | "refused"
  | "offline"
  | "waited"
  | "unclear"
  | "day-full"
  | "signed-out"
  | "forbidden"
  | "error";
const LOOKUP_ENDS = new Set(["not-found", "attached", "refused", "offline", "waited"]);

type Shown = {
  inbox: InboxView | null;
  conversation: ConversationView | null;
  /** There is no conversation here to read; `gone`: there was one a moment ago. */
  missing: boolean;
  gone: boolean;
  problem: Problem | null;
};
const NOTHING: Shown = {
  inbox: null,
  conversation: null,
  missing: false,
  gone: false,
  problem: null,
};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const lastSeq = (view: ConversationView | null) => view?.entries.at(-1)?.seq ?? 0;

/** The newest page over what was read before it; entries only ever grow by their place. */
function joined(before: ConversationView | null, page: ConversationView): ConversationView {
  const from = page.entries[0]?.seq ?? Infinity;
  const older = before?.id === page.id ? before.entries.filter((e) => e.seq < from) : [];
  // With a gap between the two, what was read before is no longer the page before this one.
  if (older.length === 0 || lastSeq(before) < from) return page;
  return { ...page, entries: [...older, ...page.entries], more: before!.more };
}

class InboxFeed {
  private shown = NOTHING;
  private listeners = new Set<() => void>();
  private contact: string | null = null;
  private named: string | null = null;
  /** The conversations read since the page opened, so that going back shows one at once. */
  private read = new Map<string, ConversationView>();
  private tickets = { list: { asked: 0, shown: 0 }, talk: { asked: 0, shown: 0 } };
  private timers: { list?: ReturnType<typeof setTimeout>; talk?: ReturnType<typeof setTimeout> } =
    {};
  private live = false;
  /** Texts nobody knows the fate of, with the id they were sent with. */
  private unsettled = new Map<string, string>();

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
    this.show({ conversation: this.read.get(this.key) ?? null, missing: false, gone: false });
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
  private async turn<T>(
    of: "list" | "talk",
    ms: number,
    path: string,
    show: (answer: Answer<T>) => void,
  ) {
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
      if (answer.ok) this.show({ inbox: answer.body, problem: null });
      else this.fail(answer.why);
    });

  private async readTalk() {
    const { contact, named, key } = this;
    if (!contact) return;
    const path = `/inbox/${contact}${named ? `?conversation=${named}` : ""}`;
    await this.turn<ConversationView>("talk", TALK_MS, path, (answer) => {
      if (answer.ok) {
        const before = this.shown.conversation;
        const next = joined(before, answer.body);
        this.read.set(key, next);
        this.show({ conversation: next, missing: false, gone: false, problem: null });
        const moved = lastSeq(before) !== lastSeq(next) || before?.status !== next.status;
        if (before && moved) void this.readList();
      } else if (answer.why === "not-found") {
        const gone = this.shown.gone || this.shown.conversation !== null;
        this.read.clear();
        this.show({ conversation: null, missing: true, gone, problem: null });
      } else this.fail(answer.why);
    });
  }
  private fail(why: Problem | "not-found" | "conflict") {
    this.show({ problem: why === "not-found" || why === "conflict" ? "error" : why });
  }

  older = async (): Promise<void> => {
    const { conversation, key } = { conversation: this.shown.conversation, key: this.key };
    const first = conversation?.entries[0];
    if (!conversation || !first) return;
    const answer = await ask<ConversationView>(
      `/inbox/${conversation.contactId}?conversation=${conversation.id}&before=${first.seq}`,
    );
    if (!answer.ok) return this.fail(answer.why);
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

  private async write(door: "messages" | "notes", text: string, instead = ""): Promise<Done> {
    const { key } = this;
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const fate = JSON.stringify([talk.id, door, instead, text]);
    const requestId = this.unsettled.get(fate) ?? crypto.randomUUID();
    this.unsettled.set(fate, requestId);
    const path = `/conversations/${talk.id}/${door}`;
    let answer = await ask<EntryView>(path, "POST", { requestId, text });
    for (let n = 1; n <= REPEATS && !answer.ok && answer.why === "offline"; n += 1) {
      await wait(1_000);
      answer = await ask<EntryView>(path, "POST", { requestId, text });
    }
    if (!answer.ok) {
      // Stored or not, nobody can tell: the same text sent again must stay the same message.
      if (answer.why !== "offline" && answer.why !== "error") this.unsettled.delete(fate);
      void this.refresh();
      return { ok: false, why: answer.rule ?? answer.why };
    }
    this.unsettled.delete(fate);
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
  send = (text: string) => this.write("messages", text);
  /** A new message with the words of `entryId`; only a press for that same entry can repeat it. */
  resend = (entryId: string, text: string) => this.write("messages", text, entryId);
  /** The person wrote on: what is in the box from now on is another message, even with the same words. */
  typing = () => {
    const box = JSON.stringify([this.shown.conversation?.id]).slice(0, -1);
    for (const fate of this.unsettled.keys())
      if (fate.startsWith(box) && JSON.parse(fate)[2] === "") this.unsettled.delete(fate);
  };
  saveNote = (text: string) => this.write("notes", text);

  private async mark(status: "open" | "done"): Promise<Done> {
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const answer = await ask(`/conversations/${talk.id}`, "PATCH", {
      status,
      seenSeq: lastSeq(talk),
    });
    this.tooLate();
    await this.refresh();
    return answer.ok ? { ok: true } : { ok: false, why: answer.why };
  }
  finish = () => this.mark("done");
  reopen = () => this.mark("open");

  /** Looks one number up, by its place among the owner's numbers, and waits for how it ends. */
  find = async (contactId: string, phone: number): Promise<Lookup> => {
    const body = { requestId: crypto.randomUUID(), contactId, phone };
    const placed = await ask<{ taskId?: string; found?: true }>("/find", "POST", body);
    if (!placed.ok) {
      if (placed.rule === "day-full") void this.readList();
      if (placed.rule === "day-full") return "day-full";
      return placed.why === "not-found" || placed.why === "conflict" ? "error" : placed.why;
    }
    const end = placed.body.taskId ? await this.ended(placed.body.taskId) : "found";
    void this.refresh();
    return end;
  };
  private async ended(taskId: string): Promise<Lookup> {
    for (let n = 0; n < TASK_TRIES; n += 1) {
      const answer = await ask<{ state: string; why?: string }>(`/tasks/${taskId}`);
      if (answer.ok && answer.body.state !== "going") {
        const { state, why } = answer.body;
        if (why && LOOKUP_ENDS.has(why)) return why as Lookup;
        return state === "done" ? "found" : "unclear";
      }
      if (!answer.ok && answer.why !== "offline" && answer.why !== "error")
        return answer.why === "signed-out" ? "signed-out" : "unclear";
      await wait(TASK_MS);
    }
    return "unclear";
  }
}

/** The list and one conversation of a contact: the newest, unless one is named. */
export function useInbox(contactId: string | null, conversationId: string | null) {
  const [feed] = useState(() => new InboxFeed());
  const shown = useSyncExternalStore(feed.subscribe, feed.snapshot, () => NOTHING);
  useEffect(() => feed.open(contactId, conversationId), [feed, contactId, conversationId]);
  useEffect(() => feed.start(), [feed]);
  // Between the press and the effect, the screen must not show the owner before under the name of the next one.
  const stale =
    shown.conversation !== null &&
    (shown.conversation.contactId !== contactId ||
      (conversationId !== null && shown.conversation.id !== conversationId));
  return {
    ...shown,
    conversation: stale ? null : shown.conversation,
    refresh: feed.refresh,
    older: feed.older,
    send: feed.send,
    resend: feed.resend,
    typing: feed.typing,
    saveNote: feed.saveNote,
    finish: feed.finish,
    reopen: feed.reopen,
    find: feed.find,
  };
}
