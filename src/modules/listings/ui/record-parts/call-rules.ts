// Row 14 (hom-nay), AC-3 – AC-6: what each outcome of a call to the owner writes. One rule for the Today list and the
// record's footer (Task 7): the panel never builds a change by itself. «Không nghe máy» writes nothing (Hỏi-3).
import type { ListingChange } from "../../save-door";

export type CallChoice = "lower" | "keep" | "deal" | "no-answer";
/** The three ways of «Đã cọc / bán» (Hỏi-8). */
export type DealPath = "deposit" | "sold-here" | "sold-elsewhere";

export const CALL_CHOICES: readonly CallChoice[] = ["lower", "keep", "deal", "no-answer"];
export const DEAL_PATHS: readonly DealPath[] = ["deposit", "sold-here", "sold-elsewhere"];

/** The key that picks each choice (AC-3), and each deal path (AC-6). */
export const CALL_KEYS: Readonly<Record<string, CallChoice>> = {
  h: "lower",
  g: "keep",
  b: "deal",
  k: "no-answer",
};
export const DEAL_KEYS: Readonly<Record<string, DealPath>> = {
  "1": "deposit",
  "2": "sold-here",
  "3": "sold-elsewhere",
};

export interface CallInput {
  /** The new price of «Hạ giá». */
  price?: number;
  deal?: DealPath;
  /** The close price and date of the sold-here path: the price is required, the date defaults to today. */
  closePrice?: number;
  closeDate?: string;
}

/** The one change an outcome writes, or null when it writes nothing (no answer, or a choice still missing its input). */
export function callChange(choice: CallChoice, input: CallInput = {}): ListingChange | null {
  switch (choice) {
    case "no-answer":
      return null;
    case "keep":
      return { field: "ownerConfirmed" };
    case "lower":
      return input.price === undefined ? null : { field: "listPrice", listPrice: input.price };
    case "deal":
      switch (input.deal) {
        case "deposit":
          return { field: "standardStatus", standardStatus: "Pending" };
        case "sold-here":
          return input.closePrice === undefined || input.closeDate === undefined
            ? null
            : {
                field: "standardStatus",
                standardStatus: "Closed",
                closePrice: input.closePrice,
                closeDate: input.closeDate,
              };
        case "sold-elsewhere":
          return {
            field: "standardStatus",
            standardStatus: "Withdrawn",
            withdrawnReason: "sold_elsewhere",
          };
        default:
          return null;
      }
  }
}
