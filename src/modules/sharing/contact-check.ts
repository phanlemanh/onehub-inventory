// Whether a text carries a way to reach a person: a phone, a run of nine digits or more, a mail address (row
// chep-1-o-gui-khach, decision 0117). The one place of this module that asks the product's redaction rule.
import { REDACT_MARKS, redactText } from "@/modules/imports";

const MARKS = [REDACT_MARKS.phone, REDACT_MARKS.account, REDACT_MARKS.email].map((mark) =>
  mark.toLowerCase(),
);

/**
 * The text as the rule is asked about it: letters in their common, small form, a letter of another script as a sign, an
 * unseen one as nothing. Numerals and symbols go in as typed. No name is read in this form, so a project called after a
 * surname is not taken for a person. The limits are the ones the contract declares (Out of scope).
 */
const asAsked = (text: string): string =>
  text
    .replace(/[\p{L}\p{M}\p{P}]+/gu, (run) => run.normalize("NFKC"))
    .toLowerCase()
    .replace(/\p{Default_Ignorable_Code_Point}/gu, "")
    .replace(/(?!\p{Script=Latin})\p{L}|\p{Lm}|\p{Lo}/gu, "·");

/** Whether the text carries a phone, a run of nine digits or more, or a mail address. */
export function carriesContact(text: string): boolean {
  const masked = redactText(asAsked(text)).toLowerCase();
  return MARKS.some((mark) => masked.includes(mark));
}
