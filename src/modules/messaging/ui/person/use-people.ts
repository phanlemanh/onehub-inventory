"use client";

// What one page knows of the owners on the network (row ZL-4): what was read with the page, and what this person's own presses
// brought since. It asks the network only on a press, one owner at a time (SP-3). Names and pictures live here, in memory, and
// go when the record leaves the screen; nothing is written in the browser's storage.
import { createContext, use, useSyncExternalStore } from "react";

import { notifyResult } from "@/components/templates/notify";

import type { FoundView, LookupView, RelationView, ZaloPeople } from "../../relation";
import { lookupSentence } from "../inbox/copy";
import type { Drafts } from "../inbox/drafts";
import { ask } from "../inbox/inbox-api";
import { ended, nobodyKnows, settle, type Settled } from "../inbox/press";
import { lookupEnd } from "../inbox/use-inbox";
import { notGoneSentence, PERSON_COPY } from "./copy";

/** Who the last lookup found, for the one who pressed. */
export type Card = Pick<FoundView, "name" | "avatarUrl" | "conversationId" | "attached">;
type Spot = {
  looking?: true;
  card?: Card;
  /** A sentence only the one who pressed reads. */
  said?: string;
  /** The lookup came to nothing: looking again is the next step. */
  failed?: true;
};
/** An open greeting keeps the person it was opened for, whatever is read again meanwhile. */
export type Box = {
  conversationId: string;
  view: RelationView;
  /** The words it opened with. */
  opened: string;
  sending?: true;
  problem?: string;
};
type End = {
  taskId?: string;
  found?: FoundView;
  said?: string;
  missed?: true;
  /** Nobody is signed in any more: nothing else is asked. */
  out?: true;
};
/** The number being typed for a new owner of a unit. */
type Typed = { digits: string; looking?: true; end?: End };

type State = {
  offer: ZaloPeople["offer"] | null;
  relations: ZaloPeople["relations"];
  spots: Record<string, Spot>;
  typed: Record<string, Typed>;
  boxes: Record<string, Box>;
};

const SIGNED_OUT: End = { said: lookupSentence("signed-out")!, out: true };
const NEVER: RelationView = { known: "never", relation: "unknown", missed: false, talked: false };
const without = <T>(all: Record<string, T>, key: string) =>
  Object.fromEntries(Object.entries(all).filter(([k]) => k !== key));
const cardOf = ({ name, avatarUrl, conversationId, attached }: FoundView): Card => ({
  ...(name && { name }),
  ...(avatarUrl && { avatarUrl }),
  ...(conversationId && { conversationId }),
  ...(attached && { attached }),
});
/** What a lookup says of somebody, for as long as the server's own answer is missing. */
export const viewOf = ({ attached, conversationId, relation }: FoundView): RelationView => ({
  ...NEVER,
  known: attached ? "attached" : "person",
  relation,
  ...(conversationId && { conversationId }),
});

export class People {
  private state: State;
  private listeners = new Set<() => void>();
  /** How many blocks of a contact are on the screen. */
  private blocks = new Map<string, number>();
  /** Saved while the lookup of their number was still on its way. */
  private savedAs = new Map<Typed, string>();

  constructor(private given: ZaloPeople | null) {
    this.state = {
      offer: given?.offer ?? null,
      relations: given?.relations ?? null,
      spots: {},
      typed: {},
      boxes: {},
    };
  }
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  snapshot = () => this.state;
  private put(change: Partial<State>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }
  private spot(contactId: string, spot: Spot) {
    this.put({ spots: { ...this.state.spots, [contactId]: spot } });
  }
  private know(contactId: string, view: RelationView) {
    const { relations } = this.state;
    if (relations) this.put({ relations: { ...relations, [contactId]: view } });
  }
  private offer(change: Partial<ZaloPeople["offer"]>) {
    if (this.state.offer) this.put({ offer: { ...this.state.offer, ...change } });
  }

  /** The list was read again. An open greeting keeps its person; what was read shows when it closes. */
  list = (people: ZaloPeople | null) => {
    if (people === this.given) return;
    this.given = people;
    this.put({ offer: people?.offer ?? null, relations: people?.relations ?? null });
  };

  /** A block of this contact is on the screen, until the function it gives is called. */
  watch = (contactId: string) => {
    this.blocks.set(contactId, (this.blocks.get(contactId) ?? 0) + 1);
    return () => {
      this.blocks.set(contactId, this.blocks.get(contactId)! - 1);
      // A block drawn again at once is the same visit.
      setTimeout(() => {
        const spot = this.state.spots[contactId];
        if (this.blocks.get(contactId) === 0 && spot)
          this.spot(contactId, spot.looking ? { looking: true } : {});
      });
    };
  };

  /** Our own server's word on one owner; the network is not asked. False when it did not answer. */
  read = async (contactId: string): Promise<boolean> => {
    const answer = await ask<Omit<ZaloPeople, "relations"> & { relation: RelationView }>(
      `/relations/${contactId}`,
    );
    const { relations } = this.state;
    if (answer.ok) {
      this.put({ offer: answer.body.offer });
      this.know(contactId, answer.body.relation);
    } else if (answer.why === "forbidden" && relations)
      this.put({ relations: without(relations, contactId) });
    return answer.ok || answer.why === "forbidden";
  };

  look = async (contactId: string) => {
    if (this.state.spots[contactId]?.looking) return;
    this.spot(contactId, { looking: true });
    await this.land(contactId, await this.lookup("/lookups/contact", { contactId }));
  };

  /** What a lookup came to, at the owner it is about. */
  private async land(contactId: string, end: End) {
    const before = this.state.relations?.[contactId];
    if (!end.out && !(await this.read(contactId))) {
      if (end.found) this.know(contactId, viewOf(end.found));
      else if (end.missed && (!before || before.known === "never"))
        this.know(contactId, { ...NEVER, known: "not-found" });
    }
    // Nobody looks at this owner any more: the name and the picture are for the one visit.
    const seen = this.blocks.get(contactId) !== 0;
    this.spot(contactId, {
      ...(seen && end.found && { card: cardOf(end.found) }),
      ...(seen && end.said && { said: end.said, ...(!end.missed && { failed: true }) }),
    });
  }

  private async lookup(path: string, body: object): Promise<End> {
    const requestId = crypto.randomUUID();
    const press = { again: false, over: () => {} };
    const placed = await settle(press, () =>
      ask<{ taskId: string }>(path, "POST", { ...body, requestId }),
    );
    if (placed.ok) return this.result(placed.body.taskId);
    if (this.closed(placed.why, "lookRoom")) return {};
    if (placed.why.startsWith("signed-out")) return SIGNED_OUT;
    return { said: lookupSentence(placed.why === "forbidden" ? "forbidden" : "error")! };
  }
  private async result(taskId: string): Promise<End> {
    const end = await ended<LookupView>(`/lookups/${taskId}`);
    if (end === "signed-out") return SIGNED_OUT;
    if (end?.state === "found") return { taskId, found: end };
    const why = lookupEnd(end?.state === "ended" ? end.why : undefined);
    return { taskId, said: lookupSentence(why)!, ...(why === "not-found" && { missed: true }) };
  }
  /** What stops everybody of the brokerage: one locked line says it, wherever the button was. */
  private closed(why: string, room: "lookRoom" | "inviteRoom"): boolean {
    if (why === "day-full") this.offer({ [room]: false });
    else if (why === "expired") this.offer({ state: "expired" });
    else if (why === "not-connected") this.put({ offer: null });
    else return false;
    return true;
  }

  private type(listingId: string, typed: Typed | null) {
    const others = without(this.state.typed, listingId);
    this.put({ typed: typed ? { ...others, [listingId]: typed } : others });
  }
  lookNumber = async (listingId: string, digits: string) => {
    if (this.state.typed[listingId]?.looking) return;
    const typed: Typed = { digits, looking: true };
    this.type(listingId, typed);
    const end = await this.lookup("/lookups/number", { listingId, phone: digits });
    const contactId = this.savedAs.get(typed);
    this.savedAs.delete(typed);
    if (contactId) await this.tie(contactId, end);
    // Another number is in the field by now: this answer is about nobody on the screen.
    else if (this.state.typed[listingId] === typed) this.type(listingId, { digits, end });
  };
  /** The number in the field is another one, or the field is gone. */
  retype = (listingId: string, digits: string) => {
    if (this.state.typed[listingId]?.digits === digits) this.type(listingId, null);
  };

  /** The owner was saved: what was found of their number goes with them, without another lookup. */
  saved = (listingId: string, contactId: string) => {
    const typed = this.state.typed[listingId];
    this.type(listingId, null);
    if (!this.state.offer || !this.state.relations) return;
    if (!typed) return void this.read(contactId);
    this.spot(contactId, { looking: true });
    if (typed.end) void this.tie(contactId, typed.end);
    else this.savedAs.set(typed, contactId);
  };
  private async tie(contactId: string, end: End) {
    if (!end.taskId || !(end.found || end.missed)) return this.land(contactId, end);
    const { taskId } = end;
    const press = { again: false, over: () => {} };
    const tied = await settle(press, () =>
      ask<{ linked: "linked" | "missed" | "attached" }>(`/lookups/${taskId}`, "POST", {
        contactId,
      }),
    );
    // Too long ago: nothing is tied, and nobody is looked up without a press.
    if (!tied.ok) return this.land(contactId, {});
    if (tied.body.linked === "missed") return this.land(contactId, end);
    // Tied now, so the same lookup also names the conversation an invitation would go to.
    const again = await this.result(taskId);
    return this.land(contactId, again.found ? again : end);
  }

  /** Opens the greeting for the person the block speaks of at this press. */
  open = (contactId: string, drafts: Drafts) => {
    const view = this.state.relations?.[contactId];
    if (!view?.conversationId || !this.state.offer) return;
    const { conversationId } = view;
    const opened = this.state.offer.greeting;
    drafts.begin(conversationId, "greeting", opened);
    this.box(contactId, { conversationId, view, opened });
  };
  close = (contactId: string) => this.put({ boxes: without(this.state.boxes, contactId) });
  private box(contactId: string, box: Box) {
    this.put({ boxes: { ...this.state.boxes, [contactId]: box } });
  }

  /** One press, one invitation (SP-3), to the conversation the box was opened for. True once the box is closed. */
  invite = async (
    contactId: string,
    name: string,
    greeting: string,
    drafts: Drafts,
  ): Promise<boolean> => {
    const box = this.state.boxes[contactId];
    if (!box || box.sending) return false;
    const { problem: _problem, ...open } = box;
    const { conversationId } = box;
    this.box(contactId, { ...open, sending: true });
    const press = drafts.press(conversationId, "greeting", greeting);
    const placed = await settle(press, () =>
      ask<{ taskId: string }>("/invitations", "POST", {
        requestId: press.id,
        conversationId,
        greeting,
      }),
    );
    const stay = (why?: string) => {
      this.box(contactId, { ...open, ...(why && { problem: notGoneSentence(why) }) });
      return false;
    };
    const over = async (view: RelationView, said?: string) => {
      if (!(await this.read(contactId))) this.know(contactId, view);
      const spot = this.state.spots[contactId] ?? {};
      if (said) this.spot(contactId, { ...spot, said });
      this.close(contactId);
      return true;
    };
    if (!placed.ok) {
      const { why } = placed;
      if (this.closed(why, "inviteRoom")) return stay();
      if (why === "number-changed") return over({ ...NEVER, known: "number-changed" });
      if (why === "old-account") return over(box.view, notGoneSentence("wrong-account"));
      if (OVER.has(why)) return over(box.view);
      return stay(unplaced(placed));
    }
    const end = await ended<{ state: string; why?: string; now?: string; at?: string }>(
      `/tasks/${placed.body.taskId}`,
    );
    if (end === "signed-out") return stay("signed-out-unsure");
    const asked = (state: "asked" | "unclear"): RelationView => ({
      ...box.view,
      invitation: {
        state,
        at: (end && end.at) || new Date().toISOString(),
        by: "",
        mine: true,
        held: true,
        lookedSince: false,
      },
    });
    if (end?.state === "done") {
      drafts.forget(conversationId, "greeting");
      if (end.now === "friend") return over({ ...box.view, relation: "friend" });
      await over(asked("asked"));
      notifyResult({ message: PERSON_COPY.sent(name) });
      return true;
    }
    // No reason given: what is known now says it, or the owner is no longer this person's and their block goes.
    if (end?.state === "not-done" && !end.why) return over(box.view);
    if (end?.state === "not-done" && end.why !== "number-changed") return stay(end.why);
    if (end?.why === "number-changed") return over({ ...NEVER, known: "number-changed" });
    return over(asked("unclear"));
  };
}
/** The person was invited by somebody else, or there is something to do first: what is read next says it. */
const OVER = new Set(["asked", "friend", "look-first", "never-wrote"]);
const unplaced = (end: Settled<unknown> & { ok: false }) =>
  nobodyKnows(end)
    ? end.why === "signed-out-unsure"
      ? end.why
      : "unsure"
    : end.why === "forbidden"
      ? "not-allowed"
      : end.why;

export const PeopleContext = createContext<People | null>(null);

/** The owners of this page, and what is known of them now. Null where the page lent nothing. */
export function usePeople(): [People, State] | null {
  const people = use(PeopleContext);
  const state = useSyncExternalStore(
    people?.subscribe ?? NOTHING.subscribe,
    people?.snapshot ?? NOTHING.snapshot,
    people?.snapshot ?? NOTHING.snapshot,
  );
  return people && state ? [people, state] : null;
}
const NOTHING = { subscribe: () => () => {}, snapshot: () => null };
