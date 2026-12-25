// What the screens get of a reply that was read, and of what was recorded from it (row ZL-6). Safe in the browser.
import type { OwnerCallOutcome } from "@/generated/ontology";
import type { ReadyCondition } from "@/modules/listings";

import type { Offers } from "./judge";
import type { Shut } from "./release";

export interface SuggestionView {
  id: string;
  /** The place of the message it stands under. */
  under: number;
  offers: Offers;
}

/** `again`: ask once more after this many milliseconds, for the owner is still writing or the machine still reading. */
export interface ReplyAnswer {
  suggestion: SuggestionView | null;
  again?: number;
}

/** «Đã ghi cho …»: nothing of the call's note and nothing of the owner's floor, for more people see this line than those. */
export interface RecordedLine {
  listingId: string;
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

export type NotRecorded = "newer" | "changed" | "not-keeper" | "locked";

export type Pressed =
  /** Now, or before with the same content. */
  | { recorded: RecordedLine }
  /** Before; what was edited here is not saved. */
  | { recordedBefore: RecordedLine }
  | { notRecorded: NotRecorded }
  | { notReady: ReadyCondition[] }
  | { invalid: unknown };
