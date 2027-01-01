"use client";

// The inbox of the person, kept up to date by asking (row ZL-2): the open conversation often, the list now and then, nothing
// while the tab is hidden. What is on screen stays there when an answer fails, unless it says the person may not read it.
import { useEffect, useState, useSyncExternalStore } from "react";

import type { ConversationView, EntryView, InboxView, PhotoOnLine } from "../../conversation";
import { useDrafts, type Drafts, type Pane } from "./drafts";
import type { Answer, Problem } from "./inbox-api";
import { placeLookup, type Lookup, type Sought } from "./look-up";
import { AddsNotHeard, addEnd, pictureEnd, type PhotoDoors } from "./photo-doors";
import { doorsFor, settle, type Ask } from "./press";
import type { ChosenCard } from "./unit-card";
import type { Cards } from "./write-box";

const TALK_MS = 3_000;
const LIST_MS = 15_000;

export type Done =
  | { ok: true }
  | {
      ok: false;
      why: Problem | "not-found" | "conflict" | string;
      /** The units of the message that are others now, when they are why nothing went (row ZL-8). */
      units?: readonly string[];
      /** The card as it is now, when the unit changed since it was looked at (row ZL-7). */
      card?: ChosenCard | undefined;
    };
/**
 * What a message had beside its words. «again»: one unit, asked about from Today (row ZL-5) or carried as a card (row ZL-7);
 * «units»: those a buyer was sent (row ZL-8).
 */
export type Carried = "again" | "units";
type Moved = { units?: { listingId: string }[] };
export type { Lookup, LookupReason } from "./look-up";

type Asked = "list" | "talk";
type Shown = {
  inbox: InboxView | null;
  /** The contact of the address. The conversation goes on under another one after a merge. */
  contact: string | null;
  conversation: ConversationView | null;
  /** There is no conversation here to read; `gone`: there was one a moment ago. */
  missing: boolean;
  gone: boolean;
  /** Missing because an assignment stands still: the person is a buyer (row ZL-8a). */
  paused: boolean;
  /** What the last answer about each was; one that is well says nothing about the other. */
  problems: Record<Asked, Problem | null>;
};
const NOTHING: Shown = {
  inbox: null,
  contact: null,
  conversation: null,
  missing: false,
  gone: false,
  paused: false,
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
  /** The session is another person's now, or another company's: this tab asks nothing more. */
  private left = false;
  /** Also what the blocks of the conversation ask with. */
  readonly ask: Ask;
  private readonly doors: ReturnType<typeof doorsFor>;
  constructor(private readonly drafts: Drafts) {
    this.doors = doorsFor(drafts, () => {
      this.left = true;
      this.live = false;
      this.stopTimers();
      this.tooLate();
      this.read.clear();
      this.show({ ...NOTHING, contact: this.contact });
    });
    this.ask = this.doors.ask;
  }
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
  private searching = false;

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
      paused: false,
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
    if (this.left) return;
    const tickets = this.tickets[of];
    const ticket = (tickets.asked += 1);
    clearTimeout(this.timers[of]);
    const answer = await this.ask<T>(path);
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

  /** A search goes over everybody this person may look up, who are too many to be sent every time the list is read (row ZL-3). */
  search = (on: boolean) => {
    this.searching = on;
    const every = this.shown.inbox?.everyOwner;
    if (on && (every === false || every === "unread")) void this.readList();
  };
  /** How the owner of a conversation without a message stands comes with the list too. */
  private get wantsEverybody() {
    return this.searching || this.shown.conversation?.entries.length === 0;
  }
  private readList = () => {
    const everybody = this.wantsEverybody && this.shown.inbox?.everyOwner !== undefined;
    const path = everybody ? "/inbox?owners=all" : "/inbox";
    return this.turn<InboxView>("list", LIST_MS, path, (answer) => {
      if (!answer.ok) return this.fail("list", answer.why);
      const listed = new Set(answer.body.conversations.map((row) => row.id));
      // A conversation that left the list while another was open is not shown again on the way back to it.
      for (const [key, view] of this.read)
        if (key !== this.key && !listed.has(view.id)) this.read.delete(key);
      this.show({ inbox: answer.body, ...this.told("list", null) });
      if (!everybody && this.wantsEverybody && answer.body.everyOwner === false)
        void this.readList();
    });
  };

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
        this.drafts.seen(next.entries);
        this.show({
          conversation: next,
          missing: false,
          gone: false,
          paused: false,
          ...this.told("talk", null),
        });
        const moved = lastSeq(before) !== lastSeq(next) || before?.status !== next.status;
        const isUnknown = this.wantsEverybody && this.shown.inbox?.everyOwner === false;
        if (before ? moved : isUnknown) void this.readList();
      } else if (answer.why === "not-found") {
        const { inbox, conversation } = this.shown;
        const gone = this.shown.gone || conversation !== null;
        const id = conversation?.id ?? pinned;
        if (id) this.drafts.choose(id, null);
        // Its row, with the name and the last words, goes with it at once: the list may not be read again for long, and one
        // that was asked for before this still has the row.
        if (!this.shown.missing) {
          this.tickets.list.shown = this.tickets.list.asked;
          void this.readList();
        }
        this.read.clear();
        this.show({
          ...(inbox && {
            inbox: {
              ...inbox,
              conversations: inbox.conversations.filter((row) => row.id !== id),
              owners: inbox.owners.filter((o) => o.contactId !== contact),
            },
          }),
          conversation: null,
          missing: true,
          gone,
          paused: answer.rule === "assignment-paused",
          ...this.told("talk", null),
        });
      } else this.fail("talk", answer.why);
    });
  }
  private told = (of: Asked, problem: Problem | null) => ({
    problems: { ...this.shown.problems, [of]: problem },
  });
  private fail(of: Asked, why: Problem | "not-found" | "conflict") {
    if (this.left) return;
    if (why === "signed-out" || why === "forbidden") return this.shutOut(of, why);
    // A door that cannot be reached says nothing of a session that ended or a role that is gone: only an answer lifts that.
    const { [of]: standing } = this.shown.problems;
    if (standing === "signed-out" || standing === "forbidden") return;
    this.show(this.told(of, why === "not-found" || why === "conflict" ? "error" : why));
  }

  /**
   * Signed out or locked out of the company, which the doors say the same way, or no list agent any more: nothing that was
   * read stays, whatever the next answers are.
   */
  private shutOut(of: Asked, why: "signed-out" | "forbidden") {
    this.tooLate();
    this.read.clear();
    // A card was read, too: it names a unit and its price. What the person wrote themself stays.
    this.drafts.dropCards();
    const { problems } = this.shown;
    this.show({
      inbox: null,
      conversation: null,
      missing: false,
      gone: false,
      problems: { ...problems, list: why, [of]: why },
    });
  }

  older = async (): Promise<void> => {
    const { conversation, key } = { conversation: this.shown.conversation, key: this.key };
    const first = conversation?.entries[0];
    if (!conversation || !first) return;
    const answer = await this.ask<ConversationView>(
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

  /**
   * «Gửi lại» of a message with units (row ZL-8): the server builds its text anew, so no word of it goes from here. When a unit is
   * another now, nothing went, and the answer names it.
   */
  async resendUnits(entryId: string, text: string): Promise<Done> {
    const { key, drafts } = this;
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const press = drafts.press(talk.id, "reply", text, entryId);
    let units: string[] = [];
    const answer = await settle(press, async () => {
      const said = await this.ask<{ entry: EntryView | null }>(
        `/conversations/${talk.id}/listings`,
        "POST",
        { requestId: press.id, again: entryId },
      );
      if (!said.ok) units = (said.said as Moved | undefined)?.units?.map((u) => u.listingId) ?? [];
      return said;
    });
    if (!answer.ok) {
      void this.refresh();
      return answer.why === "units-moved" ? { ...answer, units } : answer;
    }
    this.land(key, talk.id, answer.body.entry);
    return { ok: true };
  }
  /** What was just stored stands in its conversation at once, wherever the person is by now. */
  private land(key: string, talkId: string, written: EntryView | null) {
    this.tooLate();
    const now = this.read.get(key);
    if (written && now?.id === talkId && !now.entries.some((e) => e.id === written.id))
      this.keep(key, {
        ...now,
        entries: [...now.entries, written].sort((a, b) => a.seq - b.seq),
      });
    void this.refresh();
  }

  /**
   * With `instead`, a new message with the words of that one; only a press for that same one can repeat it. `again`: that message
   * asked about a unit (row ZL-5) or carried the card of one (row ZL-7), and so does this one.
   */
  async write(
    pane: Pane,
    text: string,
    instead?: string,
    again = false,
    card?: ChosenCard,
  ): Promise<Done> {
    const { key, drafts } = this;
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const press = drafts.press(talk.id, pane, text, instead, card);
    const path = `/conversations/${talk.id}/${pane === "note" ? "notes" : "messages"}`;
    const answer = await settle(press, () =>
      this.ask<EntryView>(path, "POST", {
        requestId: press.id,
        text,
        ...(again && { again: instead }),
        // The text of the card stays here: the server builds it again and compares.
        ...(card && { card: { listingId: card.listingId, digest: card.digest } }),
      }),
    );
    if (!answer.ok) {
      void this.refresh();
      return answer;
    }
    this.land(key, talk.id, answer.body);
    return { ok: true };
  }

  /** The card of a unit as it would go now, for the person to look at. */
  readCard = async (listingId: string): ReturnType<Cards["read"]> => {
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const answer = await this.ask<ChosenCard>(`/conversations/${talk.id}/cards/${listingId}`);
    if (answer.ok) return { ok: true, card: answer.body };
    // The unit went to somebody else, or the person is shut out: what is on the screen says it.
    if (answer.why !== "offline" && answer.why !== "error") void this.refresh();
    return { ok: false, why: answer.rule ?? answer.why };
  };

  /** Whoever is shut out of a photo is shut out of what was said: nothing that was read stays. */
  private refused(answer: { ok: boolean; why?: string }) {
    if (answer.why === "signed-out" || answer.why === "forbidden") this.fail("talk", answer.why);
    else if (answer.why === "not-found") void this.refresh();
  }
  /** One object for as long as the page: a photo on the screen is not asked for again. */
  readonly photos: PhotoDoors = {
    notHeard: new AddsNotHeard(),
    picture: async (entryId, size) => {
      const answer = await this.doors.picture(`/photos/${entryId}/${size}`);
      this.refused(answer);
      return pictureEnd(answer);
    },
    add: async (entryId, listingId, { full, thumb }) => {
      const form = new FormData();
      form.append("listing", listingId);
      form.append("full", full, "full");
      form.append("thumb", thumb, "thumb");
      const answer = await this.doors.form<Pick<PhotoOnLine, "units" | "elsewhere">>(
        `/photos/${entryId}/listings`,
        form,
      );
      this.refused(answer);
      if (answer.ok) this.marked(entryId, answer.body);
      return addEnd(answer);
    },
  };
  private marked(entryId: string, { units, elsewhere }: Pick<PhotoOnLine, "units" | "elsewhere">) {
    this.tooLate();
    for (const [key, view] of this.read) {
      if (!view.entries.some((entry) => entry.id === entryId)) continue;
      this.keep(key, {
        ...view,
        entries: view.entries.map((entry) => {
          if (entry.id !== entryId || entry.kind !== "in" || !entry.photo) return entry;
          const { elsewhere: _, ...photo } = entry.photo;
          return { ...entry, photo: { ...photo, units, ...(elsewhere && { elsewhere }) } };
        }),
      });
    }
  }

  private async mark(status: "open" | "done"): Promise<Done> {
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const answer = await this.ask(`/conversations/${talk.id}`, "PATCH", {
      status,
      seenSeq: this.seen.get(talk.id) ?? 0,
    });
    this.tooLate();
    await this.refresh();
    return answer.ok ? { ok: true } : { ok: false, why: answer.why };
  }
  /** Says which side of a deal a line belongs to (row ZL-8a). */
  place = async (entryId: string, side: "list" | "buyer"): Promise<Done> => {
    const talk = this.shown.conversation;
    if (!talk) return { ok: false, why: "not-found" };
    const answer = await this.ask(`/conversations/${talk.id}/entries/${entryId}`, "PATCH", {
      side,
    });
    this.tooLate();
    await this.refresh();
    return answer.ok ? { ok: true } : { ok: false, why: answer.rule ?? answer.why };
  };
  finish = () => this.mark("done");
  reopen = () => this.mark("open");

  /** Looks one number up, by its place among the owner's numbers, and waits for how it ends. */
  find = (contactId: string, phone: number, named?: (tail: string) => void) =>
    this.lookUp({ contactId, phone }, named);
  /** The number this conversation still has to be checked by. */
  findHere = (conversationId: string, named?: (tail: string) => void) =>
    this.lookUp({ conversationId }, named);
  private async lookUp(what: Sought, named?: (tail: string) => void): Promise<Lookup> {
    const { end, placed } = await placeLookup(this.ask, what, named);
    if (end === "signed-out") this.fail("list", end);
    // Not one's owner any more, or not one's role: the doors say which.
    if (placed || end === "forbidden") void this.refresh();
    else if (end === "day-full" || end === "buyer-day-full") void this.readList();
    // Somebody else looked it up meanwhile: the conversation, read again, says what came of it.
    else if (end === "found") void this.readTalk();
    return end;
  }
}

/** The list and one conversation of a contact: the newest at the moment it is opened, unless one is named. */
export function useInbox(contactId: string | null, conversationId: string | null) {
  const drafts = useDrafts();
  const [feed] = useState(() => new InboxFeed(drafts));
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
    ask: feed.ask,
    refresh: feed.refresh,
    search: feed.search,
    older: feed.older,
    send: (text: string, card?: ChosenCard) => feed.write("reply", text, undefined, false, card),
    readCard: feed.readCard,
    photos: feed.photos,
    resend: (entryId: string, text: string, carried?: Carried) =>
      carried === "units"
        ? feed.resendUnits(entryId, text)
        : feed.write("reply", text, entryId, carried === "again"),
    saveNote: (text: string) => feed.write("note", text),
    place: feed.place,
    finish: feed.finish,
    reopen: feed.reopen,
    find: feed.find,
    findHere: feed.findHere,
  };
}
