// Which side of a deal a line of a conversation belongs to, and which sides a person reads (row ZL-8a, the table of the
// contract). The side is written with the line and never worked out again from the units of today.

/** `list` and `buyer` are the two sides of a deal; `none`: no side yet; `unclear`: only a team lead can tell. */
export type EntrySide = "none" | "list" | "buyer" | "unclear";

/** Who the person of the conversation is at the moment the line is written. */
export type PersonNow = {
  /** The conversation is tied to a contact. */
  tied: boolean;
  buyerType: boolean;
  ownsNow: boolean;
  everOwned: boolean;
};

/** `other`: a team lead, an admin, or someone who holds both agent roles. */
export type Writer = "list-agent" | "buyer-agent" | "other";

type LineKind = "in" | "out" | "note" | "assign" | "confirm";

const OF_WRITER: Record<Writer, EntrySide> = {
  "list-agent": "list",
  "buyer-agent": "buyer",
  other: "unclear",
};

/**
 * For a line written now. Lines from before migration 082 are placed by that migration's own table: what a buyer who once was
 * an owner wrote then is `unclear`, since nobody knows which of the two it was about.
 */
export function sideOf(
  kind: LineKind,
  person: PersonNow,
  writer: Writer = "other",
  asksAboutUnit = false,
): EntrySide {
  // Giving a conversation to someone and confirming a number are work on an owner, whoever the person is.
  if (kind === "assign" || kind === "confirm") return "list";
  if (!person.tied) return "none";
  if (!person.buyerType) return person.ownsNow || person.everOwned ? "list" : "none";
  if (!person.ownsNow) return "buyer";
  const side = kind === "in" ? "unclear" : OF_WRITER[writer];
  // A question about a unit is put to its owner, so it needs nobody to sort it (the owner, 26/12).
  return side === "unclear" && asksAboutUnit ? "list" : side;
}

/**
 * Why a person may open a conversation. One person may have several reasons. Give only those that hold at this moment:
 * `buyer-agent` not while the person stands on a unit, unless this same agent keeps one of theirs; `assigned` not while the
 * person carries a buyer type.
 */
export type SeenAs = "company" | "keeper" | "assigned" | "buyer-agent";

const READS: Record<SeenAs, readonly EntrySide[]> = {
  company: ["none", "list", "buyer", "unclear"],
  keeper: ["none", "list"],
  assigned: ["none", "list"],
  "buyer-agent": ["buyer"],
};

/**
 * The sides read for these reasons. The one exception is not here, since it is about a line and not about a side: whoever
 * wrote an unclear line reads it back while it is unclear (the owner, 25/12).
 */
export function sidesRead(as: readonly SeenAs[]): readonly EntrySide[] {
  return [...new Set(as.flatMap((reason) => READS[reason]))];
}
