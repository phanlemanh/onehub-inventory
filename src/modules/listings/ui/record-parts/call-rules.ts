// Row 14 (hom-nay), AC-3 – AC-6: the four choices of a call to an owner, their keys and what they ask for. What a pick
// writes is one rule for every place that records a call, a kept call and nothing else: `sheetCall` (./call-mode-rules.ts).
export type CallChoice = "lower" | "keep" | "deal" | "no-answer";
/** The three ways of «deposit / sold» (Hỏi-8). */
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
  /** The new price of «lower». */
  price?: number;
  deal?: DealPath;
  /** The close price and date of the sold-here path: the price is required, the date defaults to today. */
  closePrice?: number;
  closeDate?: string;
}
