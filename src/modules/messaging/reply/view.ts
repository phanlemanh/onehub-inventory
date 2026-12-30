// What the screens get of a reply that was read, and of what was recorded from it (row ZL-6). Safe in the browser.
import type { OwnerCallOutcome } from "@/generated/ontology";
import type { ReadyCondition, UnitFacts } from "@/modules/listings";

import type { Offer } from "./judge";
import type { Shut } from "./release";

/** What the unit is offered for: three results have a word of their own on a unit to let. */
type OfTransaction = Pick<UnitFacts, "transaction">;
export type ShownOffer = Offer & OfTransaction;
export type ShownOffers =
  { kind: "one"; offer: ShownOffer } | { kind: "pick"; offers: ShownOffer[] };

export interface SuggestionView {
  id: string;
  /** The place of the message it stands under. */
  under: number;
  offers: ShownOffers;
}

/** `again`: ask once more after this many milliseconds, for the owner is still writing or the machine still reading. */
export interface ReplyAnswer {
  suggestion: SuggestionView | null;
  again?: number;
}

/** «Đã ghi cho …»: nothing of the call's note and nothing of the owner's floor, for more people see this line than those. */
export interface RecordedLine extends OfTransaction {
  listingId: string;
  /** Empty once the unit was removed: no list and no record shows it any more. */
  unitCode: string;
  outcome: OwnerCallOutcome;
  /** The asking price once it was recorded. */
  price: number | null;
  by: string;
  at: string;
  under: number;
}

/** What the page of the brokerage's channel shows of the switch. */
export interface ReadingView {
  on: boolean;
  /** Who turned it on, and when; absent while it is off. */
  by?: string;
  since?: string;
  /** Why it cannot be turned on now; with `on`, why nothing is read all the same. */
  shut: Shut | null;
  /** The readings of the day are used up. */
  spent: boolean;
  /** How many there are in a day. */
  perDay: number;
}

export type NotRecorded = "newer" | "moved" | "changed" | "not-keeper" | "locked";

export type Pressed =
  /** Now, or before with the same content. */
  | { recorded: RecordedLine }
  /** Before; what was edited here is not saved. */
  | { recordedBefore: RecordedLine }
  /** Who does not keep the unit is refused by the door itself: 403, with no answer of this kind. */
  | { notRecorded: Exclude<NotRecorded, "not-keeper"> }
  | { notReady: ReadyCondition[] }
  | { invalid: unknown };
