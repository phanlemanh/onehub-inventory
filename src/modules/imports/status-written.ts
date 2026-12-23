// Row NT-S (AC-3): which status cells of a file must not go to a listing's history, a book that only grows and that every
// role of the company reads. Two answers, both from the one redaction rule (redact.ts), never from a second look for
// names: a cell the rule masks, and a cell that writes again a name or an account the rule masked on another row of the
// column. The rule's declared limit stands: a name in lower case that no row of the column writes in a form the rule
// masks is not seen here either. Pure and safe in the browser.
import { fold, groupKey, label } from "@/modules/company-config";

import { DEALT_WORDS } from "./deal-words";
import { HONORIFIC_WORDS, REDACT_MARKS, redactedParts, VIET_SURNAMES } from "./redact";
import { oncePerText, twinsOf } from "./split-cell";
import { VALUE_CONCEPTS } from "./targets";

/** Whether the redaction rule masks anything in a cell. A cell that only differs in its encoding holds nothing masked. */
export const holdsMasked = (raw: string): boolean =>
  redactedParts(raw).some((p) => p.was !== undefined);

const SURNAMES = new Set(VIET_SURNAMES.map((w) => fold(w)));
const HONORIFICS = new Set(HONORIFIC_WORDS.map((w) => groupKey(w)));
/**
 * The words status cells are made of. In a cell typed in capitals the rule masks the name and the words after it as one
 * run («TRẦN VĂN THỬ ĐÃ CỌC»); these words are never a name, or every «Đã cọc» of the file would be held back.
 */
const STATUS_WORDS = new Set(
  [
    ...DEALT_WORDS,
    ...Object.values(VALUE_CONCEPTS["Listing.standardStatus"] ?? {}).map((c) => label(c)),
  ].flatMap((phrase) => groupKey(phrase).split(" ")),
);

/** What the column's masked runs say about the people and accounts in it, folded. */
interface MaskedRuns {
  /** Whole-word phrases a name is written again by: its surname and next word, or a name given without a surname. */
  phrases: string[];
  /** Every word of a name: one right after an honorific is that person again («chị mẫu»). */
  names: Set<string>;
  /** The digits of phones and accounts. */
  digits: string[];
}

function maskedRunsOf(cells: Iterable<string>): MaskedRuns {
  const phrases = new Set<string>();
  const names = new Set<string>();
  const digits = new Set<string>();
  for (const raw of cells)
    for (const { text, was } of redactedParts(raw)) {
      if (was === undefined) continue;
      const words = groupKey(was).split(" ");
      if (text === REDACT_MARKS.name) {
        for (const w of words) if (!STATUS_WORDS.has(w)) names.add(w);
        if (words.length > 1 && SURNAMES.has(words[0]!)) phrases.add(`${words[0]} ${words[1]}`);
        else {
          const end = words.findIndex((w) => STATUS_WORDS.has(w));
          const given = words.slice(0, end < 0 ? words.length : end);
          if (given.length > 0) phrases.add(given.join(" "));
        }
      } else if (text === REDACT_MARKS.email) phrases.add(words.join(" "));
      else digits.add(was.replace(/[^0-9]/g, ""));
    }
  return { phrases: [...phrases], names, digits: [...digits].filter((d) => d !== "") };
}

/**
 * The rows whose text the history never takes: the masked cells of the column, the cells that hold the words of one
 * whole (row NT-C3's twins), and the cells that write a masked name or account again with any other words around it.
 */
export function heldRowsOf(cells: readonly string[]): number[] {
  const data = oncePerText(holdsMasked);
  const distinct = [...new Set(cells)].filter((raw) => raw.trim() !== "");
  const masked = distinct.filter(data);
  if (masked.length === 0) return [];
  const twin = twinsOf(cells, { data, part: data });
  const runs = maskedRunsOf(masked);
  const writesAgain = (raw: string): boolean => {
    const words = groupKey(raw).split(" ");
    const text = ` ${words.join(" ")} `;
    const number = raw.normalize("NFKC").replace(/[^0-9]/g, "");
    return (
      runs.phrases.some((p) => text.includes(` ${p} `)) ||
      words.some((w, i) => runs.names.has(w) && HONORIFICS.has(words[i - 1] ?? "")) ||
      runs.digits.some((d) => number.includes(d))
    );
  };
  const held = new Set(distinct.filter((raw) => data(raw) || twin(raw) || writesAgain(raw)));
  return cells.flatMap((raw, r) => (held.has(raw) ? [r] : []));
}
