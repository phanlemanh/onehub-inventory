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
  LABELLED_ACCOUNT_DIGITS,
  REDACT_MARKS,
  redactedParts,
  VIET_SURNAMES,
} from "./redact";
import { oncePerText, twinsOf } from "./split-cell";
import { VALUE_CONCEPTS } from "./targets";

/** Whether the redaction rule masks anything in a cell. A cell that only differs in its encoding holds nothing masked. */
export const holdsMasked = (raw: string): boolean =>
  redactedParts(raw).some((p) => p.was !== undefined);

/** One word of a text: as typed, in small letters, and without its marks. */
interface Word {
  typed: string;
  plain: string;
}

/**
 * The words of a text, for both sides of every comparison below: read as the rule reads it and cut at anything that is
 * not a letter or a digit, so capitals, encodings, spaces and signs around a name never tell two apart.
 */
const wordsOf = (text: string): Word[] =>
  asTheRuleReads(text)
    .toLocaleLowerCase("vi")
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter((w) => w !== "")
    .map((typed) => ({ typed, plain: fold(typed) }));
const plainOf = (texts: readonly string[]): string[] => texts.flatMap(wordsOf).map((w) => w.plain);
const digitsOf = (text: string): string => asTheRuleReads(text).replace(/[^0-9]/g, "");

const SURNAMES = new Set(plainOf(VIET_SURNAMES));
/** An honorific as typed, with its marks or with none: «cô» and «co», never «có». */
const HONORIFICS = new Set(
  [...HONORIFIC_WORDS, "a", "c"].flatMap(wordsOf).flatMap((w) => [w.typed, w.plain]),
);
const isHonorific = (w: Word | undefined) => w !== undefined && HONORIFICS.has(w.typed);
/** The dealt words of deal-words.ts with their marks: that list keeps them folded. */
export const DEALT_AS_TYPED = "đã cọc rồi đặt đang giao dịch thuê cho bán off market deposit sold";
/**
 * The words status cells are made of. In a cell typed in capitals the rule masks the name and the words after it as one
 * run («TRẦN VĂN THỬ ĐÃ CỌC»); these words are no part of the name, or every dealt cell of the file would be held back.
 * With its marks a word is judged as typed: «Đạt» is a person, «đặt» is a deposit.
 */
const STATUS_TYPED = new Set(
  [
    DEALT_AS_TYPED,
    ...Object.values(VALUE_CONCEPTS["Listing.standardStatus"] ?? {}).map((c) => label(c)),
  ]
    .flatMap(wordsOf)
    .map((w) => w.typed),
);
/** Every word of the status vocabulary without its marks: the closed list and the labels, never a list typed here. */
export const STATUS_PLAIN: ReadonlySet<string> = new Set(
  [...DEALT_WORDS, ...STATUS_TYPED].flatMap(wordsOf).map((w) => w.plain),
);
const isStatusWord = (w: Word) =>
  STATUS_TYPED.has(w.typed) || (w.typed === w.plain && STATUS_PLAIN.has(w.plain));
/** A word typed with the marks of a status word, which no name is read from. */
const isSurelyStatus = (w: Word) => w.typed !== w.plain && STATUS_TYPED.has(w.typed);

/** What the masked runs of some cells say about the people and accounts in them. Names are kept without marks. */
interface MaskedRuns {
  /** The names met after each surname: «trần văn thử», «trần thử» are both that person. */
  bySurname: Map<string, Set<string>>;
  /** The first two words of a name with no surname of the list, and mail addresses. */
  phrases: Set<string>;
  /** A name of one word, given with no surname («anh Mẫu»). */
  given: Word[];
  /** Every word of a name: one right after an honorific is that person again («chị mẫu»). */
  names: Set<string>;
  /** The digits of phones and accounts. */
  digits: Set<string>;
}

/** A middle name a person may leave out or shorten: «Nguyễn V. Mẫu» is «nguyễn văn mẫu». */
const isMiddle = (w: Word | undefined) =>
  w !== undefined && (["van", "thi"].includes(w.plain) || w.plain.length === 1);

/**
 * The words of the name that follow a surname. The word right after a surname or a middle name is the person's, even one
 * a status is made of («Nguyễn Văn Giao»), and so is the last word of the run. Past it, only the marks of a status word
 * tell it from a name: «Dat» typed without them is «Đạt» as well as «đặt», so it counts as the name.
 */
const nameAfter = (words: readonly Word[]): Word[] =>
  words.filter((w, i) => {
    const before = words[i - 1];
    return (
      !isSurelyStatus(w) ||
      i === words.length - 1 ||
      !before ||
      isMiddle(before) ||
      SURNAMES.has(before.plain)
    );
  });

/**
 * Adds a run's surnames, each with the names after it; false when the run holds none. Behind an honorific the first of
 * several words is a surname too, on the list or not: «anh Đinh Văn Mẫu».
 */
function addSurnames(words: readonly Word[], called: boolean, runs: MaskedRuns): boolean {
  let found = false;
  words.forEach((w, i) => {
    const next = words[i + 1];
    // «DANG» is the surname «Đặng» only before a word no status is made of: «DANG THUE» is a status.
    const isSurname = SURNAMES.has(w.plain) || (called && i === 0 && !isStatusWord(w));
    if (!next || !isSurname || (isStatusWord(w) && isStatusWord(next))) return;
    // A surname that ends the name («Trần Văn Lê đã cọc») is a given name there: no status word follows it.
    if (found && isStatusWord(next) && !isMiddle(words[i - 1]) && words[i - 1] !== words[0]) return;
    const known = runs.bySurname.get(w.plain) ?? new Set<string>();
    for (const n of nameAfter(words.slice(i + 1))) {
      known.add(n.plain);
      runs.names.add(n.plain);
    }
    runs.bySurname.set(w.plain, known);
    found = true;
  });
  return found;
}

/** «Anh Đạt đã cọc»: one word, then the words of a status. */
const isOneWordName = (words: readonly Word[]) => words.length < 2 || isStatusWord(words[1]!);

function maskedRunsOf(cells: Iterable<string>): MaskedRuns {
  const runs: MaskedRuns = {
    bySurname: new Map(),
    phrases: new Set(),
    given: [],
    names: new Set(),
    digits: new Set(),
  };
  const addName = (words: readonly Word[], called: boolean) => {
    words.forEach((w, i) => {
      if (!isStatusWord(w) || (called && i === 0)) runs.names.add(w.plain);
    });
    if (addSurnames(words, called, runs) && !(called && isOneWordName(words))) return;
    const end = words.findIndex(isStatusWord);
    const name = words.slice(0, end < 0 ? words.length : end);
    if (name.length === 1) runs.given.push(name[0]!);
    if (name.length > 1) runs.phrases.add(`${name[0]!.plain} ${name[1]!.plain}`);
  };
  for (const raw of cells) {
    let before = "";
    for (const { text, was } of redactedParts(raw)) {
      if (was !== undefined) {
        const words = wordsOf(was);
        if (text === REDACT_MARKS.name) {
          const first = isHonorific(words[0]) && words.length > 1 ? 1 : 0;
          addName(words.slice(first), first === 1 || isHonorific(wordsOf(before).at(-1)));
        } else if (text === REDACT_MARKS.email)
          runs.phrases.add(words.map((w) => w.plain).join(" "));
        else if (digitsOf(was) !== "") runs.digits.add(digitsOf(was));
      }
      before = was ?? text;
    }
  }
  return runs;
}

/** Whether a text writes one of the runs again, with any other words around it. */
function writesAgain(raw: string, runs: MaskedRuns, given: boolean): boolean {
  const words = wordsOf(raw);
  const text = ` ${words.map((w) => w.plain).join(" ")} `;
  const number = digitsOf(raw);
  const isOneOf = (names: ReadonlySet<string>, w: Word | undefined) =>
    w !== undefined && names.has(w.plain);
  const isGiven = (w: Word) =>
    runs.given.some(
      (g) => g.typed === w.typed || (g.plain === w.plain && !STATUS_PLAIN.has(g.plain)),
    );
  return (
    words.some((w, i) => {
      if (isSurelyStatus(w)) return false;
      const names = runs.bySurname.get(w.plain);
      const next = words[i + 1];
      return (
        (names !== undefined &&
          (isOneOf(names, next) || (isMiddle(next) && isOneOf(names, words[i + 2])))) ||
        (isHonorific(words[i - 1]) && runs.names.has(w.plain)) ||
        (given && isGiven(w))
      );
    }) ||
    [...runs.phrases].some((p) => text.includes(` ${p} `)) ||
    [...runs.digits].some((d) => number.includes(d))
  );
}

/** Whether all the rule masked in a cell is status words it took for a name: «DANG THUE» reads as the surname «Đặng». */
const isOnlyStatus = (raw: string): boolean => {
  let before = "";
  return redactedParts(raw).every(({ text, was }) => {
    const called = isHonorific(wordsOf(before).at(-1));
    before = was ?? text;
    // Behind an honorific the word is a person, whatever it reads as: «Anh Dat».
    return (
      was === undefined ||
      (text === REDACT_MARKS.name && !called && wordsOf(was).every(isStatusWord))
    );
  });
};

/**
 * The rows whose text the history never takes: the masked cells of the status column, the cells that hold the words of
 * one whole (row NT-C3's twins), and the cells that write again a name or an account masked in any cell of the file. A
 * name of one word with no surname counts alone only when the status column itself masks it: a file's column of people
 * is full of them, and «đã thanh toán» is no person because an owner is «anh Thanh».
 */
export function heldRowsOf(cells: readonly string[], others: Iterable<string> = []): number[] {
  const isMasked = oncePerText(holdsMasked);
  const names = oncePerText((raw) => isMasked(raw) && !isOnlyStatus(raw));
  const distinct = [...new Set(cells)].filter((raw) => raw.trim() !== "");
  const people = distinct.filter(names);
  const own = maskedRunsOf(people);
  const twin = people.length > 0 ? twinsOf(cells, { data: names, part: names }) : () => false;
  const held = new Set(
    distinct.filter((raw) => isMasked(raw) || twin(raw) || writesAgain(raw, own, true)),
  );
  // Only a cell with a word no status is made of can name anybody: most files have none, and then no other column is
  // read. A text of another column is redacted only when it shares one of those words, or may hold the same number.
  const open = distinct.filter((raw) => !held.has(raw));
  const shared = new Set(
    open.flatMap((raw) =>
      wordsOf(raw).flatMap((w, i, all) =>
        !isStatusWord(w) || isHonorific(all[i - 1]) ? [w.plain] : [],
      ),
    ),
  );
  if (shared.size > 0) {
    // A number may be grouped another way there («123 456», «123456»): it shares no word, only its digits.
    const isNumbered = (raw: string) => digitsOf(raw).length >= LABELLED_ACCOUNT_DIGITS;
    const hasNumber = open.some(isNumbered);
    const near = [...new Set(others)].filter(
      (raw) => wordsOf(raw).some((w) => shared.has(w.plain)) || (hasNumber && isNumbered(raw)),
    );
    const theirs = maskedRunsOf(near);
    for (const raw of open) if (writesAgain(raw, theirs, false)) held.add(raw);
  }
  return cells.flatMap((raw, r) => (held.has(raw) ? [r] : []));
}
