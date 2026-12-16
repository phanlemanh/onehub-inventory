// The column guess as the screen sees it (row NT-E): which columns the three tiers leave open, and the shape of one
// suggestion. Browser-safe; the call itself lives in suggest.ts, the one file of this module that reaches src/ai.
import type { FieldKind } from "@/modules/company-config";

import type { ColumnMatch, ColumnWhy } from "./mark";
import type { StandardTarget, Target } from "./targets";

/** The outcomes of the three tiers a column is sent to the guess for (design 2.1). Every other outcome is never sent. */
export const ASK_WHYS: ReadonlySet<ColumnWhy> = new Set<ColumnWhy>([
  "value-tie",
  "header-hint",
  "unknown",
  "target-retired",
  "new-field",
  "code-part",
  "field-overflow",
]);

export type SuggestedMeaning =
  { standard: StandardTarget } | { custom: { name: string; kind: FieldKind; options: string[] } };

export interface Suggestion {
  index: number;
  meaning: SuggestedMeaning;
  reason: string;
}

/** The choice a press of «Đúng» makes: a standard field, or a new custom field with the suggested name and kind. */
export function targetOf(meaning: SuggestedMeaning): Target {
  return "standard" in meaning
    ? { standard: meaning.standard }
    : {
        newField: {
          name: meaning.custom.name,
          kind: meaning.custom.kind,
          options: [...meaning.custom.options],
        },
      };
}

/** True when the preview still holds a column the guess would be asked about. */
export function hasColumnsToAsk(columns: readonly ColumnMatch[]): boolean {
  return columns.some((c) => ASK_WHYS.has(c.why));
}
