// Sending listings to a customer (roadmap row 16, _acceptance/gui-link): the limits of one send and the message the
// share sheet carries. Pure and safe in the browser; the server checks the same limits again at its write door.

/** The most listings one send carries (Quỹ hàng, docs/tri-thuc/wiki/chu-de/gui.md). */
export const SEND_MAX_LISTINGS = 30;
/** The longest recipient name, in characters. */
export const RECIPIENT_NAME_MAX = 80;
/** The longest message, in characters. */
export const SEND_MESSAGE_MAX = 1000;
/** A link code: 22 base64url characters, 16 random bytes (rule code-is-random of ontology/entities/ShareLink.yaml). */
export const SHARE_CODE_PATTERN = /^[A-Za-z0-9_-]{22}$/;

/** One listing the sender may pick: only what the send screen shows, never the owner's phone or internal notes. */
export interface SendCandidate {
  id: string;
  /** Where the unit is, as the sender reads it: unit number · building · subdivision. */
  title: string;
  /** Bedrooms and area, already formatted. */
  detail: string;
  /** List price, already formatted; empty when the listing has none (it would not be ready). */
  price: string;
}

/** Why a pick, a recipient name or a message cannot be sent as it is. */
export type SendDraftProblem =
  "no-listings" | "too-many-listings" | "recipient-too-long" | "message-too-long";

/** The first problem of a draft, or null when it can be turned into a link. */
export function checkSendDraft(draft: {
  listingIds: readonly string[];
  recipientName: string;
  message: string;
}): SendDraftProblem | null {
  if (draft.listingIds.length === 0) return "no-listings";
  if (draft.listingIds.length > SEND_MAX_LISTINGS) return "too-many-listings";
  if ([...draft.recipientName].length > RECIPIENT_NAME_MAX) return "recipient-too-long";
  if ([...draft.message].length > SEND_MESSAGE_MAX) return "message-too-long";
  return null;
}

/**
 * The message the share sheet opens with, before the sender edits it: the number of units and nothing about any one
 * of them — no unit number, price, owner or internal label leaves the company in the message (SP-4); the link carries
 * the units. `unitWord` is the label of a unit, lower case; `recipientName`, when given, is how the sender greets them.
 */
export function defaultSendMessage(
  count: number,
  unitWord: string,
  recipientName?: string,
): string {
  const who = recipientName?.trim() || "anh/chị";
  return `Em gửi ${who} ${count} ${unitWord} đang bán, ${who} xem ở link dưới ạ.`;
}
