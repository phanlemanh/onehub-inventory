// What went to buyers through the brokerage's own account (row ZL-8): browser-safe types of the doors `GET /api/v1/messaging/sent` and
// `GET /api/v1/messaging/sent/[entry]`. Whoever may read the message may read its row: no rule of its own.
import type { NotSentReason } from "./conversation";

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
  moved?: "unit-not-active" | "unit-not-ready" | "unit-changed";
};
export type SentRecord = SentRow & {
  text: string;
  words: string;
  why?: NotSentReason;
  cards: readonly SentCard[];
};
