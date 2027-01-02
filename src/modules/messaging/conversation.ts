// The inbox as its screen reads it (row ZL-2), and the two rules it shows: whether an owner waits for an answer, and why a
// message cannot be sent right now. Safe in the browser.
import type { KeptUnit, UnitBeside, UnkeptUnit } from "@/modules/listings";

import type { EntrySide } from "./entry-side";
import type { LockView } from "./lock";
import type { InCharge } from "./places";
import type { RelationView, ZaloOffer } from "./relation";
import type { RecordedLine } from "./reply/view";
import type { SentCard } from "./sent";
import type { NotDone } from "./service-protocol";

/**
 * What the service may give, and what the product knows by itself. `locked`: the conversation was locked meanwhile (row ZL-3).
 * `unit-moved`: it asked about a unit that had another keeper, or another owner, when it was about to go (row ZL-5).
 */
export type NotSentReason = NotDone | "number-changed" | "locked" | "unit-moved";

/**
 * The unit a message asks about, and who may send it again: only its keeper of now (row ZL-5). `gone`: the unit was removed from the
 * inventory since, so nobody may, and nothing of it is told.
 */
export type AskOf =
  ({ unitCode: string } & ({ again: true } | { holder: string | null })) | { gone: true };

/** Why a message with the card of a unit was stopped after the press: the unit is not what the person looked at (row ZL-7). */
export type CardStop =
  "unit-changed" | "unit-not-active" | "unit-not-ready" | "unit-not-kept" | "unit-not-theirs";

/** What a message with a photo brings to the screen (row ZL-7). Never where the photo is: only the id of the message. */
export type PhotoOnLine = {
  /** The owner's words that came inside the same message. */
  caption?: string;
  /** The chat service said once that it no longer has it. */
  gone?: true;
  /** The units it is in, of those the reader keeps. */
  units: { listingId: string; code: string }[];
  /** It is in a unit the reader does not keep; which one is not said. */
  elsewhere?: true;
  /** Photos sent together carry the same set, and their place in it: they may arrive in another order. */
  set?: { id: string; index: number };
};

/** Which press made it, said to the one who pressed alone: an answer that was lost is found again by it (row ZL-7). */
type Pressed = { press?: string };

export type EntryView = {
  /** Which side of a deal the line belongs to (row ZL-8a); sent only to whoever may place a line. */
  side?: EntrySide;
} & (
  | {
      id: string;
      seq: number;
      kind: "in";
      body: "text" | "photo" | "file" | "voice" | "sticker" | "other" | "unreadable";
      text?: string;
      cut?: true;
      /** Of a photo that can be shown here; without it, it is seen on the phone. */
      photo?: PhotoOnLine;
      wroteAt: string;
    }
  | ({ id: string; seq: number; kind: "note"; text: string; author: string; at: string } & Pressed)
  /** The conversation was given to somebody, or taken back when `to` is null (row ZL-3). */
  | {
      id: string;
      seq: number;
      kind: "assign";
      author: string | null;
      to: string | null;
      at: string;
    }
  /** Somebody called the owner, who said that it was them who wrote (row ZL-3). */
  | { id: string; seq: number; kind: "confirm"; author: string; at: string }
  | (Pressed & {
      id: string;
      seq: number;
      kind: "out";
      text: string;
      author: string;
      at: string;
      delivery: "sending" | "delivered" | "not-sent" | "unclear";
      why?: NotSentReason | CardStop;
      /** Only of a message sent from a row of Today. */
      ask?: AskOf;
      /** It carried the card of a unit; which one is said to its keeper alone (row ZL-7). */
      card?: { listingId?: string; code?: string };
      /** The units a buyer was sent (row ZL-8); only for whoever may open them. */
      cards?: readonly SentCard[] | undefined;
    })
);

/** What was said or noted; the other lines say what was done about the conversation. */
export type Words = Exclude<EntryView, { kind: "assign" | "confirm" }>;

export type SendBlock =
  | "lost"
  | "expired"
  | "not-connected"
  | "number-changed"
  | "old-account"
  | "never-wrote"
  /** It is not certain that this person is the owner; `lock` says why (row ZL-3). */
  | "locked"
  | null;
/** Why nothing will be sent in one conversation again, whatever the connection does, until its owner is found in it once more. */
export type Closed = "number-changed" | "old-account";

/** Somebody who stands at no contact yet (row ZL-3, AC-6 and AC-7): what they say of themselves is a claim until a lookup finds them. */
export type Sender = {
  /** Kept as a contact of their own: their messages stay, and the name is the one somebody typed. */
  saved?: true;
  /** They gave a number: nobody looked, or nobody is found by it, or it is another person's on the chat app. */
  claim?: "unchecked" | "someone-else";
  /** That number is one of a buyer of the brokerage (row ZL-8a). Which buyer is not said. */
  ofBuyer?: true;
  /** That number can be looked up now, by this person. Of a locked conversation `lock` says it. */
  find?: true;
};

export type ConversationRow = {
  id: string;
  /** Empty for somebody unknown; `sender` is there then. */
  contactId: string | null;
  /** Empty for somebody unknown whom nobody saved: the name they have on the chat app is never kept. */
  name: string | null;
  sender?: Sender;
  units: string[];
  /** Of the lines this person reads: `done` when nothing of them is open. */
  status: "open" | "done";
  waiting: boolean;
  /** The last message this person reads; a note is not one. Missing, with its hour, only beside `beingRead`. */
  last?: EntryView;
  lastAt?: string;
  /** A line waits for the team lead to say which side it belongs to (row ZL-8a). No hour comes with it. */
  beingRead?: true;
  inCharge: InCharge[];
  /** They buy, so the conversation is given to nobody by hand (row ZL-8a); told to whoever reads the whole brokerage. */
  isBuyer?: true;
  /** Who gave it to the person of the session, until they open it. */
  givenBy?: string;
};

export type ChannelState = {
  state: "connected" | "lost" | "expired" | "not-connected";
  since?: string;
  /** Who can connect it again, when nobody else can. */
  admins?: string[];
};

export type InboxView = {
  channel: ChannelState;
  /** The last time the connection was lost for a while, for a day after it. */
  gap?: { from: string; to: string };
  /** Messages of someone not recognised yet are being kept. */
  held: boolean;
  dayHasRoom: boolean;
  /** What inviting an owner needs; absent while the brokerage is not connected (row ZL-4). */
  offer?: ZaloOffer;
  /**
   * For whoever may look a buyer up (row ZL-8a): whether the buyers' share of the day has room, and, of somebody who looks after
   * buyers of their own, whether the inbox is about buyers alone or about owners beside them.
   */
  buyers?: { dayHasRoom: boolean; mine?: "only" | "beside" };
  conversations: ConversationRow[];
  /**
   * Only for whoever looks up everybody of the brokerage (row ZL-3): whether `owners` holds them all, or those of the units
   * they keep, as when nobody asked for more. `unread`: they were asked for, and could not be read.
   */
  everyOwner?: boolean | "unread";
  /** Whom this person may look up; `buyer`: they buy, and own nothing now. */
  owners: {
    contactId: string;
    name: string;
    units: string[];
    phones: number;
    /**
     * Another one: their numbers may have changed, and what a lookup came to before is not about them (row ZL-3). Only for whoever
     * may look an owner up.
     */
    version?: number;
    found: boolean;
    /** What is known of them on the network, while no conversation of theirs has a message (row ZL-4). */
    relation?: RelationView;
    buyer?: true;
  }[];
};

export type ConversationView = Omit<ConversationRow, "last" | "lastAt" | "givenBy"> & {
  /** Whom it was given to by hand: that person may keep a unit too, which `inCharge` alone would hide. */
  assignedTo: string | null;
  /** The last time it was given or taken back. */
  assignment: string | null;
  block: SendBlock;
  /** With `locked`: why, and what this person can do about it. */
  lock?: LockView;
  /** The number they gave of themselves is what counts here, and can be corrected. */
  correctable?: true;
  /** Open, and two contacts were made one since it began (row ZL-8a): the day, who did it, and the end of the number that found them. */
  merged?: { at: string; by: string; tail?: string };
  /**
   * They sell and buy, or did, so a line may stand on the wrong side (row ZL-8a, AC-12). Told only to whoever may move a line; the
   * database says which lines were placed by a person and can be moved.
   */
  bothSides?: true;
  /** Open, by a number that may have come from this person: to be read once, before the next message. */
  lateNumber?: true;
  /** Stays when the owner was found again in another conversation, where `block` is `never-wrote`. */
  closed?: Closed;
  /** With `closed`: they have written in that other conversation, so nothing more is awaited here. */
  wroteElsewhere?: true;
  /**
   * With a block that a new lookup ends: this person may look the owner up, by one of this many numbers. Absent, somebody else has
   * to: to see an owner's numbers is another right than to look them up.
   */
  find?: { phones: number; version: number };
  /** The oldest first. */
  entries: EntryView[];
  more: boolean;
  /** The units of the owner that stand beside it: all of them, or those one keeps when it is only for these that one reads it. */
  keptUnits: UnitBeside[];
  /** What was recorded from the owner's replies here, for who may see it (row ZL-6). */
  recorded: RecordedLine[];
  /** The owner's units nobody keeps, for which a reply of these days cannot be recorded yet (row ZL-6). */
  unkept: UnkeptUnit[];
  /**
   * The units of this owner that the reader keeps themself, and why the card of one may not go (row ZL-7). Absent or empty:
   * they only read.
   */
  myUnits?: (KeptUnit & { notSendable?: "not-active" | "not-ready" })[];
};

/**
 * The owner waits when the conversation is open and the last words that surely arrived are theirs. A note, and an answer that is
 * not sent or unclear, move neither place.
 */
export function isWaiting(row: {
  status: string;
  lastInSeq: number | null;
  lastDeliveredSeq: number | null;
}): boolean {
  return (
    row.status === "open" && row.lastInSeq !== null && row.lastInSeq > (row.lastDeliveredSeq ?? 0)
  );
}

/** The two blocks a new lookup of the owner ends. */
export const endsWithLookup = (block: SendBlock) =>
  block === "number-changed" || block === "old-account";

export function closedFor(of: {
  numberChanged: boolean;
  /** The conversation belongs to the account that is connected now. */
  sameAccount: boolean;
}): Closed | null {
  if (!of.sameAccount) return "old-account";
  return of.numberChanged ? "number-changed" : null;
}

/** Why nothing can be sent in a conversation. The connection comes first: until it is back, no lookup can help either. */
export function sendBlock(of: {
  channel: ChannelState["state"];
  wrote: boolean;
  numberChanged: boolean;
  sameAccount: boolean;
  /** The owner was found on that account, in this conversation or in another. */
  foundOnAccount: boolean;
}): SendBlock {
  if (of.channel !== "connected") return of.channel;
  const closed = closedFor(of);
  if (closed) return of.foundOnAccount ? "never-wrote" : closed;
  return of.wrote ? null : "never-wrote";
}
