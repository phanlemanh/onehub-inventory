// What went to buyers through the brokerage's own account (row ZL-8): browser-safe types of the doors `GET /api/v1/messaging/sent` and
// `GET /api/v1/messaging/sent/[entry]`. Whoever may read the message may read its row: no rule of its own.
import type { ConversationCardMoved } from "@/generated/ontology";

import type { NotSentReason } from "./conversation";

/**
 * Why the units of a message to a buyer kept it from going, in the words of the database (migration 086): on the message itself, and
 * beside each such unit. One list for the drawer, the record and their tests; the migration is read against it.
 */
export const UNIT_MOVED = [
  "unit-not-active",
  "unit-not-ready",
  "unit-changed",
] as const satisfies readonly ConversationCardMoved[];
export type UnitMoved = (typeof UNIT_MOVED)[number];

export type SentOutcome = "sending" | "delivered" | "not-sent" | "unclear";
export type SentRow = {
  entryId: string;
  conversationId: string;
  contactId: string;
  buyer: string;
  sentAt: string;
  sender: string;
  units: number;
  outcome: SentOutcome;
  /** The id it was pressed with, for whoever pressed it and nobody else: seeing it here, their browser stops holding it for unknown. */
  press?: string;
  /** The first thing the buyer wrote after this message and before the next one that went. */
  repliedAt?: string;
};
export type SentCard = {
  /** The number the buyer saw in front of the unit. */
  position: number;
  listingId: string;
  code: string;
  /** Why it kept the message from going. */
  moved?: UnitMoved;
};
export type SentRecord = SentRow & {
  text: string;
  words: string;
  why?: NotSentReason | UnitMoved;
  cards: readonly SentCard[];
};
