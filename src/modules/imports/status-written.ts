// Row NT-S (AC-3): which status cells of a file must not go to a listing's history, a book that only grows and that every
// role of the company reads. Two answers, both from the one redaction rule (redact.ts), never from a second look for
// names: a cell the rule masks, and a cell that writes again a name or an account the rule masked anywhere in the file.
// The rule's declared limit stands and is not widened here: a name in lower case that no cell of the file writes in a
// form the rule masks is not seen. Pure and safe in the browser.
import { fold, label } from "@/modules/company-config";

import { DEALT_WORDS } from "./deal-words";
import {
  asTheRuleReads,
  HONORIFIC_WORDS,
  REDACT_MARKS,
  redactedParts,
  VIET_SURNAMES,
} from "./redact";
import { oncePerText, twinsOf } from "./split-cell";
import { VALUE_CONCEPTS } from "./targets";

/** Whether the redaction rule masks anything in a cell. A cell that only differs in its encoding holds nothing masked. */
export const holdsMasked = (raw: string): boolean =>
  redactedParts(raw).some((p) => p.was !== undefined);

/**
 * The words of a text, for both sides of every comparison below: read as the rule reads it, folded, cut at anything that
 * is not a letter or a digit, so capitals, marks, encodings, spaces and signs around a name never tell two apart.
 */
const wordsOf = (text: string): string[] =>
  fold(asTheRuleReads(text))
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w !== "");
const digitsOf = (text: string): string => asTheRuleReads(text).replace(/[^0-9]/g, "");

const SURNAMES = new Set(VIET_SURNAMES.flatMap(wordsOf));
const HONORIFICS = new Set([...HONORIFIC_WORDS, "a", "c"].flatMap(wordsOf));
/**
 * The words status cells are made of. In a cell typed in capitals the rule masks the name and the words after it as one
 * run («TRẦN VĂN THỬ ĐÃ CỌC»); these words are never a name, or every «Đã cọc» of the file would be held back.
 */
const STATUS_WORDS = new Set(
  [
    ...DEALT_WORDS,
    ...Object.values(VALUE_CONCEPTS["Listing.standardStatus"] ?? {}).map((c) => label(c)),
  ].flatMap(wordsOf),
);
const isNameWord = (w: string) => !STATUS_WORDS.has(w);

/** What the masked runs of some cells say about the people and accounts in them. */
interface MaskedRuns {
  /** Neighbouring words a name is written again by: its surname and the next word, or a mail address. */
  phrases: Set<string>;
  /** A name given with no surname («anh Mẫu»), as neighbouring words. */
  given: Set<string>;
  /** Every word of a name: one right after an honorific is that person again («chị mẫu»). */
  names: Set<string>;
  /** The digits of phones and accounts. */
  digits: Set<string>;
}

/**
 * Each surname of a run with the words after it, up to one that is no status word: a run in capitals may start before the
 * name, and «Đang» without its marks is the surname «Đặng», so «đang bán» alone is never a name.
 */
function surnamesOf(words: readonly string[]): string[] {
  return words.flatMap((w, i) => {
    if (!SURNAMES.has(w) || i + 1 >= words.length) return [];
    const name = words.findIndex((x, j) => j >= i && isNameWord(x));
    return name < 0 ? [] : [words.slice(i, Math.max(i + 2, name + 1)).join(" ")];
  });
}

function maskedRunsOf(cells: Iterable<string>): MaskedRuns {
  const runs: MaskedRuns = {
    phrases: new Set(),
    given: new Set(),
    names: new Set(),
    digits: new Set(),
  };
  for (const raw of cells)
    for (const { text, was } of redactedParts(raw)) {
      if (was === undefined) continue;
      const words = wordsOf(was);
      if (text === REDACT_MARKS.name) {
        for (const w of words.filter(isNameWord)) runs.names.add(w);
        const surnamed = surnamesOf(words);
        const end = words.findIndex((w) => !isNameWord(w));
        if (surnamed.length > 0) for (const p of surnamed) runs.phrases.add(p);
        else if (end !== 0) runs.given.add(words.slice(0, end < 0 ? words.length : end).join(" "));
      } else if (text === REDACT_MARKS.email) runs.phrases.add(words.join(" "));
      else if (digitsOf(was) !== "") runs.digits.add(digitsOf(was));
    }
  return runs;
}

/** Whether a text writes one of the runs again, with any other words around it. */
function writesAgain(raw: string, runs: MaskedRuns, given: boolean): boolean {
  const words = wordsOf(raw);
  const text = ` ${words.join(" ")} `;
  const number = digitsOf(raw);
  const holds = (phrases: Iterable<string>) => [...phrases].some((p) => text.includes(` ${p} `));
  return (
    holds(runs.phrases) ||
    (given && holds(runs.given)) ||
    words.some((w, i) => runs.names.has(w) && HONORIFICS.has(words[i - 1] ?? "")) ||
    [...runs.digits].some((d) => number.includes(d))
  );
}

/**
 * The rows whose text the history never takes: the masked cells of the status column, the cells that hold the words of
 * one whole (row NT-C3's twins), and the cells that write again a name or an account masked in any cell of the file. A
 * name of one word with no surname counts alone only when the status column itself masks it: a file's column of people
 * is full of them, and «đã thanh toán» is no person because an owner is «anh Thanh».
 */
export function heldRowsOf(cells: readonly string[], others: Iterable<string> = []): number[] {
  const data = oncePerText(holdsMasked);
  const distinct = [...new Set(cells)].filter((raw) => raw.trim() !== "");
  const masked = distinct.filter(data);
  const own = maskedRunsOf(masked);
  const twin = masked.length > 0 ? twinsOf(cells, { data, part: data }) : () => false;
  const held = new Set(
    distinct.filter((raw) => data(raw) || twin(raw) || writesAgain(raw, own, true)),
  );
  // Only a cell with a word no status is made of, or with a long number, can name anybody: most files have none, and
  // then no other column is read. A text of another column is redacted only when it shares one of those words.
  const open = distinct.filter((raw) => !held.has(raw));
  const words = new Set(open.flatMap((raw) => wordsOf(raw).filter(isNameWord)));
  if (words.size > 0) {
    const near = [...new Set(others)].filter((raw) => wordsOf(raw).some((w) => words.has(w)));
    const theirs = maskedRunsOf(near);
    for (const raw of open) if (writesAgain(raw, theirs, false)) held.add(raw);
  }
  return cells.flatMap((raw, r) => (held.has(raw) ? [r] : []));
}
