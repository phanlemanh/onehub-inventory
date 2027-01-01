// Whether a text carries a way to reach a person: a phone, a run of nine digits or more, a mail address (row
// chep-1-o-gui-khach, decision 0117). The one place of this module that asks the product's redaction rule.
import { REDACT_MARKS, redactText } from "@/modules/imports";

const MARKS = [REDACT_MARKS.phone, REDACT_MARKS.account, REDACT_MARKS.email].map((mark) =>
  mark.toLowerCase(),
);

/**
 * The rule is asked in lower case. It masks capitalised names last, and a name glued to a number would swallow the mark
 * of that number; in lower case it reads no name, so a project called after a surname is not taken for a person either.
 */
export function carriesContact(text: string): boolean {
  const masked = redactText(text.toLowerCase()).toLowerCase();
  return MARKS.some((mark) => masked.includes(mark));
}
