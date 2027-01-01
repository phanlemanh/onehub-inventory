// What the screens say of a person on the network (row ZL-4, decision 0102). One function gives the sentence, the block's own
// button and the word of the column, so the inventory, the contacts and the inbox never tell three stories. It counts no
// days: the query that reads the row says whether an invitation still holds.

import type { Relation } from "./service-protocol";

export type RelationView = {
  /**
   * What is known of the owner: nobody looked, a number of theirs changed, nobody was found, the person belongs to
   * another contact, or a person of ours to speak of.
   */
  known: "never" | "number-changed" | "not-found" | "attached" | "person";
  /** They buy and own nothing now (row ZL-8a): spoken of, greeted and counted as a buyer. */
  buyer?: true;
  /** With `buyer`: another contact was merged into this one, so a new number has to be found as a contact of its own first. */
  merged?: true;
  /** Only with `person`. */
  conversationId?: string;
  /** The later of the last lookup and the last invitation that ended; `unknown` until the network said. */
  relation: Relation;
  /** Somebody looked again since the invitation ended, or since the person was found, and found nobody. */
  missed: boolean;
  /** The conversation has messages. */
  talked: boolean;
  /** The last one, of the person spoken of. One that did not go is none. */
  invitation?: {
    /** `asked`: it went, or a later lookup said so. */
    state: "going" | "asked" | "unclear";
    at: string;
    /** Missing when this person may not know who invited (row ZL-8a). */
    by?: string;
    mine: boolean;
    /** It went, and it is not past day 30. */
    held: boolean;
    /** Somebody looked since it ended unclear, or since day 30 of one that went. */
    lookedSince: boolean;
  };
};

/** Which sentence; the words are the block's own. */
export type Says =
  | "none"
  | "friend"
  | "asked-us"
  | "pending"
  | "unknown"
  | "asked"
  | "going"
  | "unclear"
  | "still-unclear"
  | "not-found"
  | "attached"
  | "number-changed";

export type ZaloColumn = "not-looked" | "not-friend" | "asked" | "friend" | "not-found" | "unclear";

export type Standing = {
  /** Null: nothing to say, nobody looked yet. */
  says: Says | null;
  /** The button of the block itself; the look beside the number is not counted here. */
  offers: "invite" | "look" | null;
  column: ZaloColumn;
};

const BY_RELATION: Record<Relation, Standing> = {
  friend: { says: "friend", offers: null, column: "friend" },
  asked: { says: "pending", offers: null, column: "asked" },
  "asked-us": { says: "asked-us", offers: "invite", column: "not-friend" },
  none: { says: "none", offers: "invite", column: "not-friend" },
  unknown: { says: "unknown", offers: "invite", column: "not-friend" },
};

/** What to say of an owner, whether they may be invited, and the word of the column. */
export function standing(view: RelationView): Standing {
  const plain = BY_RELATION[view.relation];
  switch (view.known) {
    case "never":
      return { says: null, offers: null, column: "not-looked" };
    case "number-changed":
      return { says: "number-changed", offers: "look", column: "not-looked" };
    case "not-found":
      return { says: "not-found", offers: null, column: "not-found" };
    case "attached":
      return { says: "attached", offers: null, column: plain.column };
    case "person":
      break;
  }
  const invited = view.invitation;
  // Friends is the one thing that is stronger than our own mark.
  if (!invited || view.relation === "friend") return plain;
  if (invited.state === "going") return { says: "going", offers: null, column: plain.column };
  const mark: Standing = { says: "asked", offers: null, column: "asked" };
  if (invited.state === "asked") {
    if (invited.held) return mark;
    if (!invited.lookedSince) return { ...mark, offers: "look" };
    return view.relation === "asked" ? mark : plain;
  }
  if (!invited.lookedSince) return { says: "unclear", offers: "look", column: "unclear" };
  if (view.relation === "asked") return mark;
  // A lookup that found nobody, or a person the network says nothing of, leaves the question of that invitation open.
  return view.missed || view.relation === "unknown"
    ? { says: "still-unclear", offers: "invite", column: "unclear" }
    : plain;
}

/** How the brokerage's connection stands for whoever looks owners up and invites them, and what the day has left. */
export type ZaloOffer = {
  state: "connected" | "lost" | "expired";
  /** Who can scan the code again, when the session is over. */
  admins?: string[];
  lookRoom: boolean;
  inviteRoom: boolean;
  /** The text a greeting opens with. */
  greeting: string;
  /** The same for a buyer, whose share lies inside the brokerage's (row ZL-8a); only for whoever may look a buyer up. */
  buyers?: { lookRoom: boolean; inviteRoom: boolean; greeting: string };
};

/** Who has nothing left today: the whole brokerage, which is said first, or its buyers alone. Null: there is room. */
export function fullFor(
  offer: ZaloOffer,
  view: RelationView | undefined,
  room: "lookRoom" | "inviteRoom",
): "brokerage" | "buyers" | null {
  if (!offer[room]) return "brokerage";
  return view?.buyer && offer.buyers?.[room] === false ? "buyers" : null;
}

/**
 * What a page of contacts reads beside its list. `relations` holds every contact the person may look up and no other;
 * null when they could not be read. `talks` names the conversation a record opens for a contact (row ZL-5): only those who
 * have one with a message are in it.
 */
export type ZaloPeople = {
  offer: ZaloOffer;
  relations: Record<string, RelationView> | null;
  talks?: Record<string, string>;
};

/** A name and a picture are read for two minutes after the lookup ended, on the server and on the page alike (AC-8). */
export const NAME_MS = 120_000;

/** What the person who pressed reads of a lookup. The id of the person it found never leaves the server. */
export type LookupView =
  | { state: "going" }
  | { state: "missing" }
  /** A reason of the service, `not-found`, or `unclear` when the chat app gave no answer; none when nobody can say why. */
  | { state: "ended"; why?: string }
  | FoundView;
export type FoundView = {
  state: "found";
  relation: Relation;
  name?: string;
  avatarUrl?: string;
  /** How much longer the server lets the name and the picture be read: no page keeps them past it (AC-8). */
  leftMs?: number;
  /** Where an invitation would go; absent while the person is tied to no owner of a unit one keeps. */
  conversationId?: string;
  /** The person belongs to another contact of the brokerage. */
  attached?: true;
};
