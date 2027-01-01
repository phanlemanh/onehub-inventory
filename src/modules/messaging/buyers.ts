// Whom units can be sent to (row ZL-8): browser-safe types of the door `POST /api/v1/messaging/buyers`.
/** `tails`: the last three digits of each number. A whole number, or that somebody was left out and why, is never told. */
export type Buyer = { contactId: string; name: string; tails: readonly string[] };
export type BuyersView = { buyers: readonly Buyer[]; more?: true };
/** By what was typed, or whether one contact is among them. */
export type BuyersAsked = { words: string } | { contactId: string };
