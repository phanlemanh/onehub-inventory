// What a call being recorded holds, as words to copy (row hom-nay-dung-khung-chung): the unit can no longer be read, so the call
// cannot be saved, and nothing else keeps what the person wrote down while talking. Pure.
import type { ConceptCode } from "../../../../generated/labels";

import { CALL_COPY } from "./call-copy";
import { answersOf } from "./call-missing";
import { CALL_MODE_COPY } from "./call-mode-copy";
import { CALL_DETAILS, type CallDraft } from "./call-mode-rules";
import { COMPARE_COPY } from "./compare-copy";
import { MISSING_PART_CONCEPT } from "../../record";

type Word = (code: ConceptCode) => string;

/** The draft of a call without what the person left as it opened: null for a price or a day nobody touched. */
export type TypedCall = Omit<CallDraft, "outcome" | "deal" | "price" | "closeDate"> & {
  /** The result as its button says it; null while none is chosen. */
  result: string | null;
  price: string | null;
  closeDate: string | null;
  /** The net typed last while it gives no asking price; null once it does, or while another price was typed last. */
  net: string | null;
  /** The rate typed for this sum, read or not; null for the one it opened with. */
  broker: string | null;
};

/** One line for each thing said, by the name its field has on the screen; the note stands last, as it was written. */
export function callInWords(typed: TypedCall, w: Word): string {
  const answers = CALL_DETAILS.map((detail): [string, string | undefined] => {
    const said = typed.answers[detail];
    const known = answersOf(detail, w).find((answer) => answer.value === said);
    return [w(MISSING_PART_CONCEPT[detail]), known?.text ?? said];
  });
  const named: readonly [string, string | null | undefined][] = [
    [CALL_MODE_COPY.results, typed.result],
    [CALL_COPY.newPrice, typed.price],
    [w("NetToSeller"), typed.net],
    [`${w("BrokerageFee")} %`, typed.broker],
    [w("ClosePrice"), typed.closePrice],
    [w("CloseDate"), typed.closeDate],
    ...answers,
    [COMPARE_COPY.field.label, typed.floor],
  ];
  const lines = named.flatMap(([name, said]) => (said?.trim() ? [`${name}: ${said.trim()}`] : []));
  return [...lines, typed.note.trim()].filter(Boolean).join("\n");
}
