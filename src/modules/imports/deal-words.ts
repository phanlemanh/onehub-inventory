// Row NT-S: whether a status cell of a file says the unit is already dealt with — a deposit, a deal, a lease or a sale.
// Such a cell never puts a listing on sale by the company's dictionary: a person answers it for each file. Pure and safe
// in the browser; the closed list is the contract's (_acceptance/nap-tep-trang-thai-da-giao-dich/contract.md).
import { groupKey } from "@/modules/company-config";

import { saleSignalOf, splitCell } from "./split-cell";

/** Phrases by their group key, read as whole words anywhere in a cell or in one part of it. */
const DEALT_PHRASES = [
  "da coc",
  "coc roi",
  "dat coc",
  "deposit",
  "dang giao dich",
  "dang thue",
  "da cho thue",
  "da thue",
  "off market",
  "da ban",
  "ban roi",
  "sold",
] as const;
/** Words that say it only when a cell, or one part of it, holds nothing else: «cọc tre» is not a deposit. */
const DEALT_ALONE = new Set(["coc", "thue", "off"]);
/** Every word and phrase of the list, for a reader that must not take one for a name (status-written.ts). */
export const DEALT_WORDS: readonly string[] = [...DEALT_PHRASES, ...DEALT_ALONE];
/** Right before a phrase, these turn it around: «chưa cọc». */
const NEGATIONS = new Set(["chua", "khong"]);

/** Whether a text holds one of the phrases with no negation right before it. */
function holdsPhrase(text: string): boolean {
  const words = groupKey(text).split(" ");
  return DEALT_PHRASES.some((phrase) => {
    const p = phrase.split(" ");
    return words.some(
      (_, i) => p.every((w, j) => words[i + j] === w) && !NEGATIONS.has(words[i - 1] ?? ""),
    );
  });
}

/** Whether a status cell says the unit is dealt with, in the whole cell or in one of its parts. */
export function saysDealt(raw: string): boolean {
  const texts = [raw, ...splitCell(raw).map((p) => p.text)];
  return texts.some(
    (t) => DEALT_ALONE.has(groupKey(t)) || holdsPhrase(t) || saleSignalOf(t) !== null,
  );
}
