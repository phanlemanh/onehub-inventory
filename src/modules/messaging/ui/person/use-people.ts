"use client";

// What one page knows of the owners on the network (row ZL-4): what was read with the page, and what this person's own presses
// brought since. It asks the network only on a press, one owner at a time (SP-3). Names and pictures live here, in memory, and
// go when the record leaves the screen, two minutes after the lookup ended at the latest (AC-8); nothing is written in the
// browser's storage.
import { createContext, use, useSyncExternalStore } from "react";

import { notifyResult } from "@/components/templates/notify";
import type { DrawnPerson } from "@/modules/contacts/ui";

import {
  NAME_MS,
  type FoundView,
  type LookupView,
  type RelationView,
  type ZaloPeople,
} from "../../relation";
import { lookupSentence } from "../inbox/copy";
import type { Drafts } from "../inbox/drafts";
import { askFor, ended, nobodyKnows, settle, type Ask, type Settled } from "../inbox/press";
import { notFoundSentence, notGoneSentence, PERSON_COPY } from "./copy";

/** Who the last lookup found, for the one who pressed. */
export type Card = Pick<FoundView, "name" | "avatarUrl" | "conversationId" | "attached">;
type Spot = {
  looking?: true;
  /** Of a buyer: the last three digits of the number being looked up. */
  tail?: string;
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
  /** When the name and the picture go, wherever they are shown by then. */
  until?: number;
  /** They have gone: looking again is the way to see who it was. */
  unnamed?: true;
  said?: string;
  missed?: true;
  /** Somebody unknown who wrote before: looking again says the same. */
  held?: true;
  /** Nobody is signed in any more: nothing else is asked. */
  out?: true;
  /** Not theirs to look up any more. */
  barred?: true;
};
/** The number being typed for a new owner of a unit. */
type Typed = { digits: string; looking?: true; end?: End };

type State = {
  offer: ZaloPeople["offer"] | null;
  relations: ZaloPeople["relations"];
  /** The conversation of each owner who has one with a message (row ZL-5). */
  talks: Record<string, string>;
  spots: Record<string, Spot>;
  typed: Record<string, Typed>;
  boxes: Record<string, Box>;
  /** Not said while our own server is asked whether it still holds: only the room it took is kept. */
  held: Record<string, RelationView>;
};

const SIGNED_OUT: End = { said: lookupSentence("signed-out")!, out: true };
/** Nobody is known behind the number there is now. */
const LOST = new Set<RelationView["known"]>(["never", "number-changed"]);
/** Somebody or something was known, and nothing is now: the number it was known of is gone. */
export const isGone = (was: RelationView | undefined, is: RelationView | undefined): boolean =>
  was !== undefined && is !== undefined && !LOST.has(was.known) && LOST.has(is.known);
const NEVER: RelationView = { known: "never", relation: "unknown", missed: false, talked: false };
const without = <T>(all: Record<string, T>, key: string) =>
  Object.fromEntries(Object.entries(all).filter(([k]) => k !== key));
const cardOf = ({ name, avatarUrl, conversationId, attached }: FoundView): Card => ({
  ...(name && { name }),
  ...(avatarUrl && { avatarUrl }),
  ...(conversationId && { conversationId }),
  ...(attached && { attached }),
});
const nameless = (end: End): End => {
  if (!end.found) return end;
  const { name: _name, avatarUrl: _avatar, ...found } = end.found;
  return { ...end, found, unnamed: true };
};
/** What a lookup says of somebody, for as long as the server's own answer is missing. */
export const viewOf = ({ attached, conversationId, relation }: FoundView): RelationView => ({
  ...NEVER,
  known: attached ? "attached" : "person",
  relation,
  ...(conversationId && { conversationId }),
});

/** A timer stands still while the computer sleeps, so the clock is looked at this often. */
const CLOCK_MS = 5_000;
function at(until: number, over: () => void): void {
  const left = until - Date.now();
  if (left <= 0) over();
  else setTimeout(() => at(until, over), Math.min(left, CLOCK_MS));
}

export class People {
  private state: State;
  private listeners = new Set<() => void>();
  /** How many blocks of a contact are on the screen. */
  private blocks = new Map<string, number>();
  /** How many fields of a new owner are on the screen, by unit. */
  private fields = new Map<string, number>();
  /** The time a field is off the screen now; each has its own two minutes. */
  private away = new Map<string, object>();
  /** Saved while the lookup of their number was still on its way. */
  private savedAs = new Map<Typed, string>();
  /** The owners the server said are not this person's: only the server's own word brings one back. */
  private barred = new Set<string>();
  /** How many times each owner was edited: what was asked before an edit speaks of the number before it. */
  private edits = new Map<string, number>();
  /** How each contact was drawn last, by any place of the page: a record that is closed forgets, this does not. */
  private drawnAs = new Map<
    string,
    DrawnPerson & { withPage: boolean; given: ZaloPeople | null }
  >();
  /** The owners our own server is being asked about now, and how many times. */
  private asking = new Map<string, number>();
  /** Nobody is signed in any more, as far as the last answer goes. */
  out = false;

  /** The session is another person's now, or another company's: nothing is shown any more. */
  private left = false;
  private readonly ask: Ask;

  constructor(
    private given: ZaloPeople | null,
    private readonly drafts: Drafts,
    private readonly leads = false,
  ) {
    this.ask = askFor(drafts, () => {
      this.put({
        offer: null,
        relations: null,
        talks: {},
        spots: {},
        typed: {},
        boxes: {},
        held: {},
      });
      this.left = true;
    });
    this.state = {
      offer: given?.offer ?? null,
      relations: given?.relations ?? null,
      talks: given?.talks ?? {},
      spots: {},
      typed: {},
      boxes: {},
      held: {},
    };
  }
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  snapshot = () => this.state;
  private put(change: Partial<State>) {
    if (this.left) return;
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
  /** What this page works out by itself while the server's own answer is missing: of a buyer it is still of a buyer. */
  private guess(contactId: string, view: RelationView) {
    const { buyer } = this.state.relations?.[contactId] ?? {};
    if (!this.barred.has(contactId)) this.know(contactId, { ...view, ...(buyer && { buyer }) });
  }
  /** Not theirs any more: nothing that was read stays. `box` stays only to say why the press did not go. */
  private bar(contactId: string, keep?: "box") {
    this.barred.add(contactId);
    const { relations, talks, spots, boxes } = this.state;
    const { card: _card, ...spot } = spots[contactId] ?? {};
    this.put({
      relations: relations && without(relations, contactId),
      talks: without(talks, contactId),
      spots: { ...spots, [contactId]: spot },
      ...(!keep && { boxes: without(boxes, contactId) }),
    });
  }
  /** The names and the pictures go with the session; the words that were being written stay for the one who signs in again. */
  private signedOut(): End {
    this.out = true;
    const { spots, typed } = this.state;
    this.put({
      spots: Object.fromEntries(
        Object.entries(spots).map(([id, { card: _card, ...spot }]) => [id, spot]),
      ),
      typed: Object.fromEntries(Object.entries(typed).filter(([, { end }]) => !end?.found)),
    });
    return SIGNED_OUT;
  }
  private offer(change: Partial<ZaloPeople["offer"]>) {
    if (this.state.offer) this.put({ offer: { ...this.state.offer, ...change } });
  }

  /** The list was read again. An open greeting keeps its person; what was read shows when it closes. */
  list = (people: ZaloPeople | null) => {
    if (people === this.given) return;
    this.given = people;
    this.barred.clear();
    const relations = people?.relations && { ...people.relations };
    // The list may have been read before an edit that was drawn meanwhile: of these our own server is asked again.
    // Not of those a list itself draws: they came with it.
    const edited = [...this.edits.keys()].filter(
      (id) => relations && id in relations && !this.drawnAs.get(id)?.withPage,
    );
    for (const id of edited) relations![id] = this.state.relations?.[id] ?? NEVER;
    const { relations: before, spots, boxes } = this.state;
    this.put({
      offer: people?.offer ?? null,
      relations: relations ?? null,
      talks: people?.talks ?? {},
    });
    // A name, a word of a lookup and a greeting are of the person they were said of.
    for (const id of new Set([...Object.keys(spots), ...Object.keys(boxes)]))
      if (isGone(before?.[id], relations?.[id])) this.leave(id);
    for (const id of edited) void this.read(id);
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
          this.spot(
            contactId,
            spot.looking ? { looking: true, ...(spot.tail && { tail: spot.tail }) } : {},
          );
      });
    };
  };

  /**
   * A place of the page draws these contacts, before the browser shows them. Another version than was drawn last, there or
   * anywhere: edited. Drawn for the first time, by a place that read them after the page was read: the person that came with
   * the page may be of a number they no longer have, so nobody is named until our own server answers.
   */
  drawn = (contacts: readonly DrawnPerson[], withPage: boolean) => {
    for (const now of contacts) {
      const old = this.drawnAs.get(now.id);
      this.drawnAs.set(now.id, { ...now, withPage, given: this.given });
      const renumbered = old?.number !== now.number;
      // A list read again brings what is known of everybody in it: hundreds may have changed, and nobody is asked about.
      const told = withPage && old?.given !== this.given;
      if (old && old.version !== now.version) {
        if (!told) this.edited(now.id, renumbered);
        else if (renumbered) {
          this.edits.set(now.id, (this.edits.get(now.id) ?? 0) + 1);
          this.leave(now.id);
        }
      }
      const view = this.state.relations?.[now.id];
      const ofPage = view && view === this.given?.relations?.[now.id] && view.known !== "never";
      if (!old && !withPage && ofPage) void this.recall(now.id, view);
    }
  };
  private recall = async (contactId: string, view: RelationView) => {
    this.know(contactId, NEVER);
    this.put({ held: { ...this.state.held, [contactId]: view } });
    await this.read(contactId);
    this.put({ held: without(this.state.held, contactId) });
  };

  /**
   * The contact was edited. The person behind the old number is not the new one's: seen to be another number, they go at once;
   * otherwise our own server says whether it is still them, and nothing stays when it does not say. The network is not asked.
   */
  edited = (contactId: string, renumbered: boolean) => {
    // Nothing is known of them, and no answer is on its way that would speak of the number before.
    if (!this.state.relations?.[contactId] && !this.asking.get(contactId)) return;
    this.edits.set(contactId, (this.edits.get(contactId) ?? 0) + 1);
    const was = this.state.relations?.[contactId];
    if (renumbered) this.forget(contactId);
    void this.read(contactId).then((said) => {
      if (!said) this.forget(contactId);
      // The page sees the last three digits alone: another number may end in the same, and only our own server knows.
      else if (isGone(was, this.state.relations?.[contactId])) this.leave(contactId);
    });
  };
  private forget(contactId: string) {
    if (!this.state.relations?.[contactId]) return;
    this.know(contactId, NEVER);
    this.leave(contactId);
  }
  /** What this person's own presses brought was about the number before. */
  private leave(contactId: string) {
    const { spots, boxes } = this.state;
    if (!spots[contactId] && !boxes[contactId]) return;
    this.put({
      spots: { ...spots, [contactId]: spots[contactId]?.looking ? { looking: true } : {} },
      // An invitation on its way is not called back by closing its box: the box says what became of it.
      ...(!boxes[contactId]?.sending && { boxes: without(boxes, contactId) }),
    });
  }

  /** Our own server's word on one owner; the network is not asked. False when it did not answer. */
  read = async (contactId: string): Promise<boolean> => {
    const edits = this.edits.get(contactId);
    this.asking.set(contactId, (this.asking.get(contactId) ?? 0) + 1);
    const answer = await this.ask<{
      offer: ZaloPeople["offer"];
      relation: RelationView;
      talk?: string;
    }>(`/relations/${contactId}`);
    this.asking.set(contactId, this.asking.get(contactId)! - 1);
    // Asked before an edit: the read that the edit started speaks for the contact as it is now.
    if (edits !== this.edits.get(contactId)) return true;
    if (answer.ok) {
      this.out = false;
      this.barred.delete(contactId);
      const { offer, talk } = answer.body;
      this.put({ offer, ...(talk && { talks: { ...this.state.talks, [contactId]: talk } }) });
      this.know(contactId, answer.body.relation);
    } else if (answer.why === "forbidden") this.bar(contactId);
    else if (answer.why === "signed-out") this.signedOut();
    return answer.ok || answer.why === "forbidden";
  };

  look = async (contactId: string) => {
    if (this.state.spots[contactId]?.looking) return;
    this.spot(contactId, { looking: true });
    const edits = this.edits.get(contactId);
    const buyer = this.state.relations?.[contactId]?.buyer === true;
    const named = (tail: string) => this.spot(contactId, { looking: true, tail });
    const end = await this.lookup("/lookups/contact", { contactId }, buyer, buyer && named);
    // It looked for the number before the edit: only what our own server says now is shown.
    await this.land(contactId, edits === this.edits.get(contactId) ? end : {});
  };

  /** What a lookup came to, at the owner it is about. */
  private async land(contactId: string, end: End) {
    const before = this.state.relations?.[contactId];
    if (!end.out && !(await this.read(contactId))) {
      if (end.barred) this.bar(contactId);
      else if (end.found) {
        const { invitation } = before ?? {};
        const same = end.found.conversationId === before?.conversationId;
        if (end.found.attached) {
          if (before?.known !== "person") this.guess(contactId, viewOf(end.found));
        } else if (!invitation) this.guess(contactId, viewOf(end.found));
        // What the page knew of an invitation holds until our own server says otherwise.
        else if (same)
          this.guess(contactId, {
            ...viewOf(end.found),
            invitation: { ...invitation, lookedSince: true },
          });
        // It is another person of this owner: the invitation was not theirs. One that still holds is kept with whom it went to.
        else if (invitation.state !== "going" && !(invitation.state === "asked" && invitation.held))
          this.guess(contactId, viewOf(end.found));
      } else if (end.missed && (!before || before.known === "never"))
        this.guess(contactId, { ...NEVER, known: "not-found" });
    }
    // Nobody looks at this owner any more: the name and the picture are for the one visit.
    const seen = this.blocks.get(contactId) !== 0;
    const { found, until = 0 } = end;
    // The number is somebody else's contact while the block speaks of the owner's other person: that has to be said too.
    const known = this.state.relations?.[contactId]?.known;
    const said =
      end.said ?? (found?.attached && known === "person" ? lookupSentence("attached")! : undefined);
    const card = seen && found && !this.out && !this.barred.has(contactId) && cardOf(found);
    this.spot(contactId, {
      ...(card && { card }),
      ...(said && { said, ...(end.said && !end.missed && !end.held && { failed: true }) }),
    });
    // The block may only be off the screen for a moment, and nobody has read yet that the press came to nothing.
    if (!seen && said)
      at(Date.now() + NAME_MS, () => {
        if (this.blocks.get(contactId) === 0 && this.state.spots[contactId]?.said === said)
          this.spot(contactId, {});
      });
    if (card)
      at(until, () => {
        const { card: now, ...spot } = this.state.spots[contactId] ?? {};
        if (now === card) this.spot(contactId, spot);
      });
  }

  private async lookup(
    path: string,
    body: object,
    buyer = false,
    named: false | ((tail: string) => void) = false,
  ): Promise<End> {
    const requestId = crypto.randomUUID();
    const press = { again: false, over: () => {} };
    const placed = await settle(press, () =>
      this.ask<{ taskId: string; tail?: string }>(path, "POST", { ...body, requestId }),
    );
    if (placed.ok) {
      if (named && placed.body.tail) named(placed.body.tail);
      return this.result(placed.body.taskId, buyer);
    }
    if (this.closed(placed.why, "lookRoom")) return {};
    if (placed.why.startsWith("signed-out")) return this.signedOut();
    if (placed.why === "forbidden")
      return { said: lookupSentence("forbidden", { ofBuyer: buyer })!, barred: true };
    return { said: lookupSentence("error")! };
  }
  private async result(taskId: string, buyer = false): Promise<End> {
    let barred = false;
    const end = await ended<LookupView>(this.ask, `/lookups/${taskId}`, () => (barred = true));
    if (end === "signed-out") return this.signedOut();
    if (end?.state === "found")
      return { taskId, found: end, until: Date.now() + (end.leftMs ?? NAME_MS) };
    const why = end?.state === "going" ? "unclear" : end?.state === "ended" ? end.why : undefined;
    // Whoever lost a buyer is told no reason: «not-allowed» is then about a contact that changed meanwhile.
    const lost = barred || why === "forbidden" || (why === "not-allowed" && !buyer);
    return {
      taskId,
      said: notFoundSentence(why, buyer),
      ...(why === "not-found" && { missed: true }),
      ...(why === "held" && { held: true }),
      ...(lost && { barred: true }),
    };
  }
  /** What stops everybody of the brokerage: one locked line says it, wherever the button was. */
  private closed(why: string, room: "lookRoom" | "inviteRoom"): boolean {
    const buyers = this.state.offer?.buyers;
    if (why === "day-full") this.offer({ [room]: false });
    else if (why === "buyer-day-full" && buyers)
      this.offer({ buyers: { ...buyers, [room]: false } });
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
    else if (this.state.typed[listingId] === typed) {
      // The field may be off the screen for a moment: the answer waits for it, the name and the picture do not.
      if (this.fields.get(listingId) === 0)
        return this.type(listingId, { digits, end: nameless(end) });
      const shown: Typed = { digits, end };
      this.type(listingId, shown);
      if (end.found && end.until)
        at(end.until, () => {
          if (this.state.typed[listingId] === shown)
            this.type(listingId, { digits, end: nameless(end) });
        });
    }
  };
  /**
   * The field of a new owner is on the screen with this number, until the function it gives is called. What was looked up goes
   * when another number is in the field; a field that was closed opens with none. Drawn again with the same number it is the
   * same press: the lookup goes on, and its answer is shown.
   */
  typing = (listingId: string, digits: string) => {
    const typed = this.state.typed[listingId];
    if (typed && typed.digits !== digits) this.type(listingId, null);
    this.away.delete(listingId);
    this.fields.set(listingId, (this.fields.get(listingId) ?? 0) + 1);
    return () => {
      this.fields.set(listingId, this.fields.get(listingId)! - 1);
      setTimeout(() => this.unseen(listingId));
    };
  };
  /** The field is off the screen: the names go at once (AC-8), and the rest too when it does not come back. */
  private unseen(listingId: string) {
    const typed = this.state.typed[listingId];
    if (!typed || this.fields.get(listingId) !== 0) return;
    const { digits, end } = typed;
    if (end?.found) this.type(listingId, { digits, end: nameless(end) });
    const away = {};
    this.away.set(listingId, away);
    at(Date.now() + NAME_MS, () => {
      if (this.away.get(listingId) !== away) return;
      this.away.delete(listingId);
      this.type(listingId, null);
    });
  }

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
      this.ask<{ linked: "linked" | "missed" | "attached" }>(`/lookups/${taskId}`, "POST", {
        contactId,
      }),
    );
    // Too long ago: nothing is tied, and nobody is looked up without a press.
    if (!tied.ok) return this.land(contactId, {});
    if (tied.body.linked === "missed") return this.land(contactId, end);
    // Tied now, so the same lookup also names the conversation an invitation would go to.
    const again = await this.result(taskId);
    return this.land(contactId, again.found || again.held ? again : end);
  }

  /** Opens the greeting for the person the block speaks of at this press. */
  open = (contactId: string) => {
    const view = this.state.relations?.[contactId];
    if (!view?.conversationId || !this.state.offer) return;
    const { conversationId } = view;
    const { greeting, buyers } = this.state.offer;
    const opened = (view.buyer && buyers?.greeting) || greeting;
    this.drafts.begin(conversationId, "greeting", opened);
    this.box(contactId, { conversationId, view, opened });
  };
  close = (contactId: string) => this.put({ boxes: without(this.state.boxes, contactId) });
  private box(contactId: string, box: Box) {
    this.put({ boxes: { ...this.state.boxes, [contactId]: box } });
  }

  /** One press, one invitation (SP-3), to the conversation the box was opened for. True once the box is closed. */
  invite = async (contactId: string, name: string, greeting: string): Promise<boolean> => {
    const box = this.state.boxes[contactId];
    if (!box || box.sending) return false;
    const { problem: _problem, ...open } = box;
    const { conversationId } = box;
    this.box(contactId, { ...open, sending: true });
    const press = this.drafts.press(conversationId, "greeting", greeting);
    const placed = await settle(press, () =>
      this.ask<{ taskId: string }>("/invitations", "POST", {
        requestId: press.id,
        conversationId,
        greeting,
      }),
    );
    const says = (why: string) => notGoneSentence(why, box.view.buyer, this.leads);
    const stay = (why?: string) => {
      this.box(contactId, { ...open, ...(why && { problem: says(why) }) });
      return false;
    };
    const over = async (view: RelationView, said?: string) => {
      if (!(await this.read(contactId))) this.guess(contactId, view);
      const spot = this.state.spots[contactId] ?? {};
      if (said) this.spot(contactId, { ...spot, said });
      this.close(contactId);
      return true;
    };
    if (!placed.ok) {
      const { why } = placed;
      if (this.closed(why, "inviteRoom")) return stay();
      if (why === "number-changed") return over({ ...NEVER, known: "number-changed" });
      if (why === "old-account") return over(box.view, says(why));
      if (why === "locked") return over(box.view, says(why));
      if (OVER.has(why)) return over(box.view);
      if (why === "forbidden") this.bar(contactId, "box");
      if (why.startsWith("signed-out")) this.signedOut();
      return stay(unplaced(placed));
    }
    const end = await ended<{ state: string; why?: string; now?: string; at?: string }>(
      this.ask,
      `/tasks/${placed.body.taskId}`,
      () => this.bar(contactId),
    );
    if (end === "signed-out") {
      this.signedOut();
      return stay("signed-out-unsure");
    }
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
      this.drafts.drop(conversationId, "greeting");
      if (end.now === "friend") return over({ ...box.view, relation: "friend" });
      await over(asked("asked"));
      if (this.drafts.held) notifyResult({ message: PERSON_COPY.sent(name) });
      return true;
    }
    // No reason given: what is known now says it, or the owner is no longer this person's and their block goes.
    if (end?.state === "not-done" && !end.why) return over(box.view);
    // A call named somebody else, or two contacts were merged: the box was opened for whoever is no longer spoken of.
    if (end?.why === "locked") return over(box.view, says(end.why));
    if (end?.state === "not-done" && end.why !== "number-changed") {
      if (end.why === "not-allowed") this.bar(contactId, "box");
      return stay(end.why);
    }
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
