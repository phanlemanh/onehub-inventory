// The inbox as its screen reads it (row ZL-2), and the two rules it shows: whether an owner waits for an answer, and why a
// message cannot be sent right now. Safe in the browser.
import type { KeptUnit, UnkeptUnit } from "@/modules/listings";

import type { RelationView, ZaloOffer } from "./relation";
import type { RecordedLine } from "./reply/view";

export type NotSentReason =
  "refused" | "offline" | "waited" | "not-allowed" | "wrong-account" | "number-changed";

export type EntryView =
  | {
      id: string;
      seq: number;
      kind: "in";
      body: "text" | "photo" | "file" | "voice" | "sticker" | "other" | "unreadable";
      text?: string;
      cut?: true;
      wroteAt: string;
    }
  | { id: string; seq: number; kind: "note"; text: string; author: string; at: string }
  | {
      id: string;
      seq: number;
      kind: "out";
      text: string;
      author: string;
      at: string;
      delivery: "sending" | "delivered" | "not-sent" | "unclear";
      why?: NotSentReason;
    };

export type SendBlock =
  "lost" | "expired" | "not-connected" | "number-changed" | "old-account" | "never-wrote" | null;
/** Why nothing will be sent in one conversation again, whatever the connection does, until its owner is found in it once more. */
export type Closed = "number-changed" | "old-account";

export type ConversationRow = {
  id: string;
  contactId: string;
  name: string;
  units: string[];
  status: "open" | "done";
  waiting: boolean;
  /** The last message; a note is not one. */
  last: EntryView;
  lastAt: string;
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
  conversations: ConversationRow[];
  owners: {
    contactId: string;
    name: string;
    units: string[];
    phones: number;
    found: boolean;
    /** What is known of them on the network, while no conversation of theirs has a message (row ZL-4). */
    relation?: RelationView;
  }[];
};

export type ConversationView = Omit<ConversationRow, "last" | "lastAt"> & {
  block: SendBlock;
  /** Stays when the owner was found again in another conversation, where `block` is `never-wrote`. */
  closed?: Closed;
  /** With `closed`: they have written in that other conversation, so nothing more is awaited here. */
  wroteElsewhere?: true;
  /** The oldest first. */
  entries: EntryView[];
  more: boolean;
  keptUnits: KeptUnit[];
  /** What was recorded from the owner's replies here, for who may see it (row ZL-6). */
  recorded: RecordedLine[];
  /** The owner's units nobody keeps, for which a reply of these days cannot be recorded yet (row ZL-6). */
  unkept: UnkeptUnit[];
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
