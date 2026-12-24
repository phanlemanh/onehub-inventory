// What the screens say of a person on the network (row ZL-4, decision 0102). One function gives the sentence, the block's own
// button and the word of the column, so the inventory, the contacts and the inbox never tell three stories. It counts no
// days: the query that reads the row says whether an invitation still holds.

/** What the network last said. `asked`: we invited them, no answer yet. `asked-us`: they invited us. */
export type Relation = "friend" | "asked" | "asked-us" | "none" | "unknown";

export type RelationView = {
  /**
   * What is known of the owner: nobody looked, a number of theirs changed, nobody was found, the person belongs to
   * another contact, or a person of ours to speak of.
   */
  known: "never" | "number-changed" | "not-found" | "attached" | "person";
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
    by: string;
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
