// Pure parts of the list of what was sent to buyers (row ZL-8, AC-7): its six columns and its rows. The screen names a column's field; the
// shared grid decides how its kind looks. When the buyer answered and how many units went are worked out, so they are not of the model.
import {
  customColumn,
  typedColumn,
  type TypedColumn,
  type ValueTone,
} from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";

import type { SentOutcome, SentRow } from "../../sent";
import { SENT_COPY as C } from "./sent-copy";

/** What still needs somebody, and what is done; one on its way needs nobody. */
const TONES: Partial<Record<SentOutcome, ValueTone>> = {
  delivered: "done",
  "not-sent": "waiting",
  unclear: "waiting",
};

export function sentColumns(): TypedColumn[] {
  return [
    typedColumn({ field: "Contact.fullName", header: C.buyer }),
    {
      ...typedColumn({ field: "ConversationEntry.delivery", header: C.outcome }),
      valueLabels: C.outcomes,
      valueTones: TONES as Record<string, ValueTone>,
    },
    customColumn({ code: "replied", header: C.replied, kind: "datetime" }),
    typedColumn({ field: "ConversationEntry.wroteAt", header: C.sentAt }),
    customColumn({ code: "units", header: C.units, kind: "count" }),
    typedColumn({ field: "ConversationEntry.authorName", header: C.sender }),
  ];
}

/** One row for each message, newest first. */
export function sentGridRows(rows: readonly SentRow[]): GridRow[] {
  return [...rows]
    .sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt))
    .map((row) => ({
      id: row.entryId,
      "Contact.fullName": row.buyer,
      "ConversationEntry.delivery": row.outcome,
      "custom.replied": row.repliedAt ?? null,
      "ConversationEntry.wroteAt": row.sentAt,
      "custom.units": row.units,
      "ConversationEntry.authorName": row.sender,
    }));
}
