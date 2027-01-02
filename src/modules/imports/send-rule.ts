// What of a file may leave the machine for the column guess (row NT-E, AC-2): an allow-list. A cell goes out as typed
// only when the WHOLE cell is something known: a number, a date, a code, a phrase of a closed value set, or a field word
// with its number. Everything else is «[chữ]», so a person's name needs no rule of its own here: it is simply not
// known. Eight grading rounds of guessing which words are names (redact.ts) each left new spellings open. A header is
// still read by that name rule, plus the honorifics typed without marks; its limits are declared in AC-2. One plain
// word of HEADER_PLAIN_WORDS after an honorific stays in a header (row NT-K2, Hỏi-3), never in a cell. A number of seven
// digits or more is asked once more, in a cell and in a header (short-numbers.ts).
import { fold } from "@/modules/company-config";

import {
  HEADER_FOLDED,
  HEADER_PHRASES,
  HEADER_PLAIN_WORDS,
  NUMBER_FIELD_WORDS,
  WORD_GROUPS,
} from "./known-words";
import { isFormulaError } from "./mark";
import { GLUE, isSignLetter, plainFigure, plainForms } from "./odd-forms";
import { REDACT_MARKS, redactCell, redactText } from "./redact";
import { heldCells, maskHeaderNumbers } from "./short-numbers";

/** At most this many distinct values of a column leave the machine (AC-2). */
export const EXAMPLE_LIMIT = 8;
/** Each value is cut to this many characters (AC-2). */
export const EXAMPLE_LENGTH = 60;
// Nothing the rule knows is this long, and some patterns of redact.ts take quadratic time: a longer text is not read.
const READ_LIMIT = 1000;
/** Stands for a cell whose text the rule does not know. */
export const TEXT_MARK = "[chữ]";

type Rows = readonly (readonly string[])[];

const trimSigns = (s: string) => s.replace(/^[\s.,;:!]+|[\s.,;:!]+$/g, "");
/** Lower case with its marks, one space between words, no sign at either end. */
const asWritten = (s: string) =>
  trimSigns(s.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " "));
/** The same without marks. */
const bare = (s: string) => trimSigns(fold(s));
const hasMarks = (s: string) => asWritten(s) !== bare(s);

const GROUPS = WORD_GROUPS.map((g) => ({
  name: g.name,
  written: new Set(g.phrases.map(asWritten)),
  bare: new Set([...g.phrases.map(bare), ...g.folded]),
}));

/**
 * The closed value sets a cell is a whole phrase of. A cell typed with marks must match with them («Đạt» is not «dat»);
 * one typed without is matched without.
 */
function groupsOf(text: string): string[] {
  const written = asWritten(text);
  const plain = bare(text);
  return GROUPS.filter(
    (g) => g.written.has(written) || (written === plain && g.bare.has(plain)),
  ).map((g) => g.name);
}

const ANY_MARK = /\[(?:SĐT|STK|email)\]/;
const ONLY_MARK = /^\[(?:SĐT|STK|email)\]$/;
/** The cell as typed, its mark when it is nothing but a phone, an account or a mail, null when it mixes one with text. */
function numbersOf(raw: string): string | null {
  const masked = redactCell(raw);
  if (ONLY_MARK.test(masked)) return masked;
  return ANY_MARK.test(masked) ? null : raw.normalize("NFC");
}

// Units are read with their marks and after their number only: folded, «Thắng 2» is «tháng», «Tý 2» is «tỷ», and
// «Triệu 2» is a person too. «thang» typed without marks is left out for the same reason.
const UNITS = new Set([..."tỷ ty triệu trieu tr m2 m² % đ d k tháng".split(" ")]);
const CURRENCIES = new Set(["usd", "vnd"]);
const NUMBER = /^[+-]?\d+([.,]\d+)*(%|m2|m²|tỷ|ty|tr|k)?$/u;
const DATE = /^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.-]\d{1,2}([/.-]\d{2,4})?)$/;
// At most two capital letters together: «A12-05» is a code, «MAU12» could be a person.
// A run of digits has one way to match: with «{0,2}» inside the first group, forty digits and an «x» would never end.
const CODE = /^(?=.*\d)[A-ZĐ]{0,2}(\d+[A-ZĐ]{1,2})*\d*([-./][A-ZĐ]{0,2}\d+[A-ZĐ]{0,2})*$/;
const isOneToken = (text: string) => ONLY_MARK.test(text) || DATE.test(text) || CODE.test(text);
// redact.ts masks nine digits in a row; nine with letters between them («0900k 000k 012k») are the same phone.
const MOST_DIGITS = 8;
/** A mark, a date, a code, or numbers with their units. */
function isPlain(text: string): boolean {
  if (text.replace(/\D/g, "").length > MOST_DIGITS) return false;
  if (isOneToken(text)) return true;
  const tokens = text.trim().toLocaleLowerCase("vi").split(/\s+/);
  return (
    tokens.some((t) => NUMBER.test(t)) &&
    tokens.every(
      (t, i) =>
        NUMBER.test(t) || CURRENCIES.has(t) || (UNITS.has(t) && NUMBER.test(tokens[i - 1] ?? "")),
    )
  );
}

const escaped = (w: string) => w.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
const FIELD_CELL = new RegExp(
  `^(?:${NUMBER_FIELD_WORDS.map(escaped).join("|")})\\s*:?\\s*\\d+([.,]\\d+)*\\s*` +
    "(?:%|m2|m²|tỷ|ty|triệu|trieu|tr|usd|vnd|đ)?$",
  "u",
);
/** One field word, one number and its unit («DT 75m2»), with nothing the number rule would mask. */
const isFieldCell = (raw: string) =>
  redactCell(raw) === raw.normalize("NFC").replace(/²/g, "2") && FIELD_CELL.test(asWritten(raw));

const typedCells = (index: number, rows: Rows): string[] =>
  rows.map((r) => (r[index] ?? "").trim()).filter((c) => c !== "" && !isFormulaError(c));
const cellsOf = (index: number, rows: Rows): string[] =>
  typedCells(index, rows).map((c) => (c.length > READ_LIMIT ? TEXT_MARK : c));

/** The distinct values a column sends, in the order of the file. */
export function valuesToSend(index: number, rows: Rows): string[] {
  const cells = cellsOf(index, rows);
  // One word alone («Nam», «Có») may be a person. It goes out only from a column that holds nothing but one value set.
  const closed =
    new Set(cells.map(bare)).size >= 2 &&
    GROUPS.some((g) => cells.every((c) => groupsOf(c).includes(g.name)));
  // A long number may be a phone: the whole column is asked, past the eight values it sends.
  const held = heldCells(typedCells(index, rows));
  const out = new Set<string>();
  for (const raw of cells) {
    if (out.size >= EXAMPLE_LIMIT) break;
    const text = numbersOf(raw);
    const known =
      text !== null &&
      (ONLY_MARK.test(text) || !held.has(raw)) &&
      (isFieldCell(raw) ||
        isPlain(text) ||
        (groupsOf(text).length > 0 && (closed || /\s/.test(asWritten(text)))));
    out.add(known ? text.slice(0, EXAMPLE_LENGTH) : TEXT_MARK);
  }
  return [...out];
}

const HEADERS = {
  written: new Set(HEADER_PHRASES.map(asWritten)),
  bare: new Set([...HEADER_PHRASES.map(bare), ...HEADER_FOLDED]),
};
const isKnownHeader = (header: string) =>
  HEADERS.written.has(asWritten(header)) ||
  (!hasMarks(header) && HEADERS.bare.has(asWritten(header)));

// The honorifics typed without marks, in three cases of writing; a gap and a capitalised word must follow.
const BARE_HONORIFICS = "chi co chu ong ba bac di cau thim mo thay".split(" ");
const WORD = "\\p{Lu}[\\p{L}\\p{M}]*";
const JOINER =
  "(?:\\s+(?:(?:văn|thị|van|thi)\\s+)?|[^\\p{L}\\p{M}0-9\\s]|(?<=(?<![\\p{L}])\\p{Lu})\\.\\s+)";
const inThreeCases = (w: string) => [w, w[0]!.toUpperCase() + w.slice(1), w.toUpperCase()];
const AFTER_BARE_HONORIFIC = new RegExp(
  `(?<![\\p{L}])((?:${BARE_HONORIFICS.flatMap(inThreeCases).join("|")})` +
    `[^\\p{L}\\p{M}0-9]+)${WORD}(?:${JOINER}${WORD})*(?![\\p{L}])`,
  "gu",
);
const A_MARK = /\[(?:Tên|SĐT|STK|email)\]/;
const PLAIN_HEADER_WORDS = new Set(HEADER_PLAIN_WORDS);
/**
 * One plain word of a column name after an honorific goes out as typed: «chú» of «Ghi chú / Note» is no honorific
 * (Hỏi-3 of row NT-K2). A run of two words or more is a name as before («Ghi chú / Note Mẫu»), and a cell never takes it.
 */
const isPlainHeaderWord = (run: string) =>
  !/\s/.test(run.trim()) && PLAIN_HEADER_WORDS.has(fold(run));

/** The marks of the rule only: a person types «[at]» too. */
const RULE_MARK = new RegExp(
  `(${Object.values<string>(REDACT_MARKS)
    .map((mark) => mark.replace(/[[\]]/g, "\\$&"))
    .join("|")})`,
  "u",
);
const isShown = (character: string) =>
  /^[\p{L}\p{N}]$/u.test(character) && !isSignLetter(character);
/** The letters and figures a text lets through. */
const shownIn = (text: string) =>
  [
    ...text
      .split(RULE_MARK)
      .filter((_, i) => i % 2 === 0)
      .join(""),
  ].filter(isShown);

/** A mark that the cut at 60 characters broke off: «[S» is no letter a person typed. */
const BROKEN_MARK = /\[(?:S(?:Đ|ĐT|T|TK)?|T(?:ê|ên)?|e(?:m(?:a(?:il?)?)?)?)?$/u;

/** Where `run` stands whole in `keys` from `from` on, or else where `keys` ends in the middle of it; -1 when neither. */
function placeOf(run: readonly string[], keys: readonly string[], from: number): number {
  for (let at = from; at < keys.length; at += 1)
    if (run.slice(0, keys.length - at).every((key, i) => keys[at + i] === key)) return at;
  return -1;
}

/**
 * The name as `read` masks it, every letter and figure written as `typed` has it. A stretch that `typed` does not show is left
 * out, so the plain form opens nothing that was cut off and makes no number easier to read; a name with nothing left is still
 * a column.
 */
function asTyped(read: string, typed: string): string {
  // Without its marks: a mathematical letter keeps its mark beside it, and the plain one it was read as takes it in.
  const keyOf = (character: string) =>
    plainFigure(character).normalize("NFD").replace(/\p{M}/gu, "");
  const shown = shownIn(typed);
  const keys = shown.map(keyOf);
  let from = 0;
  const out = read
    .replace(BROKEN_MARK, "")
    .split(RULE_MARK)
    .map((stretch, i) => {
      if (i % 2 === 1) return stretch;
      const run = [...stretch].filter(isShown).map(keyOf);
      if (run.length === 0) return stretch;
      const at = placeOf(run, keys, from);
      if (at < 0) return " ";
      from = Math.min(at + run.length, shown.length);
      const letters = shown.slice(at, from);
      return [...stretch].map((c) => (isShown(c) ? (letters.shift() ?? "") : c)).join("");
    });
  let text = out.join("").replaceAll(GLUE, "").trim();
  // A mathematical letter is two units long, and the plain one it was read as is one.
  if (text.length > EXAMPLE_LENGTH) {
    while (text.length > EXAMPLE_LENGTH) text = [...text].slice(0, -1).join("");
    text = text.replace(BROKEN_MARK, "").trim();
  }
  return text === "" ? TEXT_MARK : text;
}

/** A column's header as it may leave the machine. Typed in an odd form, it is read in the plain one when that hides more. */
export function headerToSend(header: string): string {
  if (header.length > READ_LIMIT) return TEXT_MARK;
  if (isKnownHeader(header)) return header.slice(0, EXAMPLE_LENGTH);
  const typed = maskedHeader(header);
  const plain = plainForms(header, "masked");
  if (plain === header) return typed;
  const masked = maskedHeader(plain);
  // The plain form that hides nothing tells nothing: the name goes out as the signed rules leave it.
  if (masked === plain.slice(0, EXAMPLE_LENGTH) && !RULE_MARK.test(masked)) return typed;
  const read = asTyped(masked, typed);
  const shownBy = (text: string) => shownIn(plainForms(text)).length;
  return shownBy(read) < shownBy(typed.replace(BROKEN_MARK, "")) ? read : typed;
}

function maskedHeader(header: string): string {
  const named = redactText(header, { plainAfterHonorific: isPlainHeaderWord }).replace(
    AFTER_BARE_HONORIFIC,
    (found, honorific: string) =>
      // A name typed with marks would carry them on the honorific too: «Chi Phí» is a cost, not «chị».
      hasMarks(found) || A_MARK.test(found) || isPlainHeaderWord(found.slice(honorific.length))
        ? found
        : `${honorific}${REDACT_MARKS.name}`,
  );
  // Names first: the mark after «Ghi chu» would read as one.
  return maskHeaderNumbers(named, EXAMPLE_LENGTH);
}

const KNOWN_AS_HEADER = new Set(HEADER_FOLDED);
// A number with its unit inside other words («Gia 2.5 ty», «3PN») is a value a person typed, not a column name.
const FOLDED_UNITS = new Set([...[...UNITS, ...CURRENCIES].map(fold), "thang"]);
/** Numbers and unit words in any order, marks aside: «Tháng 10» is read as data here, so a doubt means no call. */
const isMeasured = (header: string) => {
  const tokens = fold(header).split(/\s+/);
  const isNumber = (t: string) => NUMBER.test(t);
  return tokens.some(isNumber) && tokens.every((t) => isNumber(t) || FOLDED_UNITS.has(t));
};
const MEASURE = /\d\s*(ty|trieu|tr|m2|m²|m|pn|br|usd|vnd)(?![a-z0-9])/;
const DATA_SHARE = 0.8;
/** A cell of numbers, codes or dates, or one with a phone, an account or a mail in it. */
const isFigure = (raw: string): boolean => {
  const text = numbersOf(raw);
  return text === null || isFieldCell(raw) || isPlain(text);
};
const isDataLike = (raw: string): boolean => isFigure(raw) || groupsOf(raw).length > 0;
const mostOf = (cells: readonly string[], test: (cell: string) => boolean) =>
  cells.length >= 2 && cells.filter(test).length / cells.length >= DATA_SHARE;
/** Whether a header reads as a cell of data: the first row of a file that has no header row holds such cells. */
function looksLikeData(header: string, cells: readonly string[]): boolean {
  const text = numbersOf(header);
  if (
    text === null ||
    isFieldCell(header) ||
    isPlain(text) ||
    isMeasured(text) ||
    MEASURE.test(fold(header))
  )
    return true;
  if (cells.some((c) => bare(c) === bare(header))) return true;
  // A value word is data when a cell under it is of its own set, unless the import knows it as a header («Sổ»).
  return (
    !KNOWN_AS_HEADER.has(bare(header)) &&
    cells.some((c) => groupsOf(c).some((g) => groupsOf(header).includes(g)))
  );
}

const COLUMNS_THAT_PROVE = 2;
const COLUMNS_THAT_EXCUSE_ONE = 4;
/**
 * Whether the header row is one for sure. Without it the first row of data would go out as column names, and a name in
 * that row with it, so unsure means no call. A column proves it when its header is text and most of its cells are data.
 * Two of them must stand over figures: text over status words may be a status the dictionary does not know.
 */
export function isHeaderRowSure(headers: readonly string[], rows: Rows): boolean {
  let proofs = 0;
  let overFigures = 0;
  let doubts = 0;
  headers.forEach((h, i) => {
    const header = h.trim();
    if (!header) return;
    const cells = cellsOf(i, rows);
    if (header.length > READ_LIMIT || looksLikeData(header, cells)) doubts += 1;
    else if (mostOf(cells, isDataLike)) {
      proofs += 1;
      if (mostOf(cells, isFigure)) overFigures += 1;
    }
  });
  return (
    overFigures >= COLUMNS_THAT_PROVE &&
    (doubts === 0 || (doubts === 1 && proofs >= COLUMNS_THAT_EXCUSE_ONE))
  );
}
