// Guessing what a column means from its values (row NT-B, GH2 of docs/plan/pham-vi-nap-tep-1.md): pure and safe in the
// browser, run only for a column whose header no earlier layer answered. No AI. The rules are written in one place and in
// one order, so the screen and the server read the same column the same way.
import { fold, groupKey, OPTION_LIMIT, type FieldKind } from "@/modules/company-config";
import { label } from "@/modules/company-config";

import {
  bareWord,
  dealWordsAt,
  fieldReadsOf,
  hasAccents,
  holdsPersonalData,
  isAndWord,
  isWord,
  noDataHeadOf,
  spellingOf,
  WORD_CUT,
  WORDS,
} from "./split-cell";
import { STANDARD_TARGETS, VALUE_CONCEPTS, VALUE_DICTIONARY, type StandardTarget } from "./targets";

/** How many non-empty cells of a column the guess reads: enough to be sure, cheap on 5.000 rows. */
export const GUESS_SAMPLE = 200;
/** Share of the read cells a rule needs to name the column. */
const MOST = 0.8;

export type Guess =
  | { kind: "empty" }
  | { kind: "sequence" }
  /** The cells are the start of the row's unit code (a subdivision or a row of townhouses). */
  | { kind: "code-part"; options: string[] }
  | { kind: "standard"; target: StandardTarget }
  | { kind: "tie"; targets: StandardTarget[] }
  | { kind: "field"; fieldKind: FieldKind; options: string[] };

/** A header a person did not write: empty, a bare number («11.5»), or a name a program gave («Column1», «Cột 3»). */
export function isBrokenHeader(header: string): boolean {
  const f = fold(header);
  return f === "" || /^[\d.,\s%-]+$/.test(f) || /^(column|col|cot|field)\s*\d+$/.test(f);
}

const NUMBER = /^-?\d+([.,]\d+)?$/;
const numberOf = (raw: string): number | null => {
  const t = fold(raw).replace(/\s*(m2|m²|ty|tr|trieu)$/u, "");
  return NUMBER.test(t) ? Number(t.replace(",", ".")) : null;
};
const DATE_LIKE = /^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})$/;

export const YES_WORDS: ReadonlySet<string> = new Set([
  "co",
  "c",
  "x",
  "yes",
  "y",
  "roi",
  "da",
  "true",
  "1",
]);
export const NO_WORDS: ReadonlySet<string> = new Set([
  "khong",
  "k",
  "ko",
  "chua",
  "no",
  "n",
  "false",
  "0",
]);

/**
 * A yes or no as sheets write it, read by its first word: «có ảnh», «có video» → true; «chưa có ảnh», «k có ảnh» →
 * false. Null when the first word is neither. The import's boolean custom fields read cells with this same rule.
 */
export function readYesNo(raw: string): boolean | null {
  // «0,5» and «1/2» are a measure and a fraction: the digit before the mark is no answer.
  if (/^\s*\d+[.,/]\d/.test(raw)) return null;
  const first = fold(raw).split(/[\s,.;:/-]+/)[0] ?? "";
  if (YES_WORDS.has(first)) return true;
  if (NO_WORDS.has(first)) return false;
  return null;
}

/**
 * One part of a yes-or-no cell: its value, the text the field reads as written, and what goes to the note. A part that
 * gives no answer has no value and an empty `read`, and its whole text is `rest`.
 */
export interface YesNoPart {
  value: boolean | null;
  read: string;
  rest: string;
}

const firstWordOf = (text: string): string => text.split(WORD_CUT)[0] ?? "";
/**
 * Whether a word of a cell is a word of its field's name, as written or with no punctuation, as the name comes from a
 * heading («Có ảnh?», «Ảnh (thực tế)»). Only the name is cleaned, never the cell: a mark there is the person's own.
 * Accents count when both the cell and the name are written with them: «bán» is no word of «Ban công».
 */
function wordOfName(cell: string, fieldName: string): (word: string) => boolean {
  const key = hasAccents(cell) && hasAccents(fieldName) ? spellingOf : fold;
  const words = new Set(
    [...fieldName.split(WORD_CUT), ...fieldName.split(/[\s\p{P}]+/u)].map((w) => key(w)),
  );
  return (word) => words.has(key(word));
}

/** A word of a cell as written, where it ends, and whether a mark or «và» stands before it. */
interface CellWord {
  text: string;
  end: number;
  marked: boolean;
}

function wordsOfCell(text: string): CellWord[] {
  let end = 0;
  return [...text.matchAll(WORDS)].flatMap((m) => {
    // «và» cuts a cell as a comma does, so it is a mark before the next word and no word itself.
    if (isAndWord(m[0])) return [];
    const marked = text.slice(end, m.index).trim() !== "";
    end = m.index + m[0].length;
    return [{ text: m[0], end, marked }];
  });
}

/** The words that say a yes again right after it: «có rồi», «đã có rồi». After a no only «có» does: «chưa có». */
const YES_AGAIN = ["có", "rồi", "đã"];
const NO_AGAIN = ["có"];

/** How many words after the first say the same answer again, joined by spaces only; never the «đã» of «đã cọc». */
function againAfter(words: readonly CellWord[], value: boolean, accented: boolean): number {
  const again = value ? YES_AGAIN : NO_AGAIN;
  const ends = words.findIndex((w, i) => {
    if (i === 0) return false;
    if (w.marked || !again.some((a) => isWord(w.text, a, accented))) return true;
    const next = words.slice(i + 1).map((x) => x.text);
    return isWord(w.text, "đã") && dealWordsAt(next, accented) > 0;
  });
  return (ends < 0 ? words.length : ends) - 1;
}

/**
 * One part of a cell of a yes-or-no field, read on the raw text so `read` and `rest` keep the cell's own spelling
 * (nap-tep-co-khong-giu-chu, nap-tep-co-khong-doc-dung-nghia). The first word must be a yes or no word, else null:
 * - «N/A», and «đã» right before deal words the field's name does not have, give no answer: all of it is `rest`;
 * - words that say the same again belong to the answer («chưa có», «đã có rồi»), and so do words that all name the field
 *   («có ảnh» in «Có ảnh» or «Có ảnh?»), unless one of them past a mark is the other answer («Không, có»);
 * - any other word, or one with a mark the name does not have («có ảnh?» in «Có ảnh»), is for the note: after a yes the
 *   words that follow it, after a no the WHOLE part, so the note never says the opposite («chưa cọc», never «cọc»).
 */
export function readYesNoPart(raw: string, fieldName: string): YesNoPart | null {
  const text = raw.trim();
  const noAnswer = { value: null, read: "", rest: text };
  if (noDataHeadOf(text) !== null) return noAnswer;
  const word = firstWordOf(text);
  const accented = hasAccents(text);
  const words = wordsOfCell(text);
  const named = wordOfName(text, fieldName);
  const names = (w: CellWord) => named(w.text);
  const after = words.slice(1);
  const deal = isWord(word, "đã")
    ? dealWordsAt(
        after.map((w) => w.text),
        accented,
      )
    : 0;
  const inName = (w: CellWord) => named(bareWord(w.text));
  if (deal > 0 && !after.slice(0, deal).every(inName)) return noAnswer;
  const value = readYesNoWord(word, accented);
  if (value === null) return null;
  const again = againAfter(words, value, accented);
  const left = after.slice(again);
  const denied = left.some((w) => w.marked && readYesNoWord(w.text, accented) === !value);
  if (left.every(names) && !denied) return { value, read: text, rest: "" };
  if (!value) return { value, read: word, rest: text };
  const end = words[again]!.end;
  return { value, read: text.slice(0, end), rest: text.slice(end).trim() };
}

/** The answers that are written with an accent; any other accented word is another word, «đá», «cổ», «cô». */
const ACCENTED_ANSWERS = ["có", "rồi", "đã", "không", "chưa"];

/** One word of a cell as a yes or a no; null for any other word, one that only shares its bare letters included. */
function readYesNoWord(word: string, accented: boolean): boolean | null {
  const folded = fold(word);
  const answer = ACCENTED_ANSWERS.find((a) => fold(a) === folded);
  if (answer ? !isWord(word, answer, accented) : hasAccents(word)) return null;
  if (YES_WORDS.has(folded)) return true;
  return NO_WORDS.has(folded) ? false : null;
}

/**
 * Whether the text a yes-or-no field read denies the words right after it: it names nothing, only yes and no words, and
 * says no or ends in a no word («chưa sold», «chưa có sold»). Text that names the field («chưa có sổ», or
 * «đã sang tên chưa» in a field of that name) speaks of the field alone.
 */
export function deniesNext({ value, read }: Pick<YesNoPart, "value" | "read">): boolean {
  const words = read.split(WORD_CUT).filter((w) => w !== "");
  const says = words.map((w) => readYesNoWord(w, hasAccents(read)));
  return says.every((s) => s !== null) && (!value || says.at(-1) === false);
}

/** A whole cell of a yes-or-no field: its value only when nothing is left after the yes or no word; else null (ask). */
export function readYesNoWhole(raw: string, fieldName: string): boolean | null {
  const part = readYesNoPart(raw, fieldName);
  return part && part.rest === "" ? part.value : null;
}

/** The words a closed standard value is written with: its label, and the short spellings of the dictionary. */
function wordsOf(target: StandardTarget): Set<string> {
  const out = new Set<string>();
  for (const c of Object.values(VALUE_CONCEPTS[target] ?? {})) out.add(fold(label(c)));
  for (const k of Object.keys(VALUE_DICTIONARY[target] ?? {})) out.add(k);
  return out;
}

const CLOSED_TARGETS = STANDARD_TARGETS.filter(
  (t) => VALUE_CONCEPTS[t] !== undefined || VALUE_DICTIONARY[t] !== undefined,
);

const share = (cells: readonly string[], test: (c: string) => boolean) =>
  cells.length === 0 ? 0 : cells.filter(test).length / cells.length;

/** Distinct values in first-seen order, the first spelling of each folded value kept. */
function distinctOf(cells: readonly string[]): string[] {
  const seen = new Map<string, string>();
  for (const c of cells) if (!seen.has(fold(c))) seen.set(fold(c), c.trim());
  return [...seen.values()];
}

/**
 * One option for each group of spellings (row NT-C2): «Ráp», «RÁP» and «ráp.» make one option, the spelling on most
 * cells (a tie keeps the first met); every cell then reads its group's option.
 */
function groupedOf(cells: readonly string[]): string[] {
  // Each cell as written is counted first, so the keys are worked out once per text and not once per cell: the order
  // of first meeting, and so the spelling a tie keeps, is the same (S4-r5, CI quick suite).
  const written = new Map<string, number>();
  for (const c of cells) written.set(c, (written.get(c) ?? 0) + 1);
  const groups = new Map<string, Map<string, { raw: string; cells: number }>>();
  for (const [c, count] of written) {
    const g = groupKey(c);
    const f = fold(c);
    const spellings = groups.get(g) ?? new Map<string, { raw: string; cells: number }>();
    const one = spellings.get(f) ?? { raw: c.trim(), cells: 0 };
    one.cells += count;
    spellings.set(f, one);
    groups.set(g, spellings);
  }
  return [...groups.values()].map(
    (spellings) =>
      [...spellings.values()].reduce((lead, s) => (s.cells > lead.cells ? s : lead)).raw,
  );
}

/** The choices of a field made from these cells: one per group of spellings, sorted when all of them are numbers. */
export function choicesOf(cells: readonly string[]): string[] {
  const options = groupedOf(cells);
  return options.every((o) => numberOf(o) !== null)
    ? options.toSorted((a, b) => numberOf(a)! - numberOf(b)!)
    : options;
}

/** None of the cells may hold a person's data: the whole company reads the choices of a field. */
export const mayBeChoices = (cells: readonly string[]): boolean =>
  ![...new Set(cells)].some(holdsPersonalData);

/** Whether a column reads as a list: no more choices than a field holds, and each used twice on average at least. */
export const isList = (options: readonly string[], cells: readonly string[]): boolean =>
  options.length <= OPTION_LIMIT && cells.length >= options.length * 2;

/**
 * Words inside a header that point at a standard field without naming it («Phí CN», «Làm sổ chưa»): a hint only, so
 * the column becomes one question, never a silent choice. A closed field is hinted only when some values spell it.
 */
export const HEADER_HINTS: readonly { words: string; target: StandardTarget }[] = [
  { words: "phi", target: "Listing.feeInclusion" },
  { words: "so", target: "Listing.legalStatus" },
  { words: "phap ly", target: "Listing.legalStatus" },
  { words: "gia", target: "Listing.listPrice" },
  { words: "dien tich", target: "Unit.livingArea" },
  { words: "huong", target: "Unit.directionFaces" },
  { words: "tang", target: "Unit.floor" },
  { words: "phong ngu", target: "Unit.bedroomsTotal" },
  { words: "tinh trang", target: "Listing.standardStatus" },
  { words: "noi that", target: "Listing.furnished" },
];

/** A header's folded words with a space at both ends, so a word is looked up whole («m²» reads «m2»). */
export const wordsIn = (header: string): string =>
  ` ${fold(header.replaceAll("²", "2"))
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;

type Measure = "Listing.listPrice" | "Unit.livingArea";

/**
 * When the name of a column of numbers says they are the price or the area of the unit (row NT-E, AC-10). The size of a
 * number says neither: a frontage of 5 m reads like a price of 5 billion. The name must hold a word of the measure, and
 * every other word of it must be one that keeps that meaning: «Giá bán (tỷ)» is the price, while «Giá cọc» holds a word
 * that is not here, so it is asked or left to the guess of Claude. A word missing here costs a question, not a wrong field.
 */
const MEASURE_WORDS: Record<Measure, { says: readonly string[]; keeps: readonly string[] }> = {
  "Listing.listPrice": {
    says: ["gia", "price", "asking", "rent"],
    keeps: [
      ...["ban", "thue", "chao", "rao", "tong", "thang", "th", "ty", "trieu", "tr", "dong", "vnd"],
      ...["sale", "resale", "list", "total", "month", "monthly", "per", "bn", "usd"],
    ],
  },
  "Unit.livingArea": {
    says: ["dt", "dtsd", "dttt", "dtxd", "dien tich", "thong thuy", "tim tuong", "area", "gfa"],
    keeps: [
      ...["m2", "sqm", "can", "ho", "nha", "dat", "su", "dung", "xay", "tong"],
      ...["net", "gross", "living", "floor", "land", "usable", "total"],
    ],
  },
};
/** Units of an area: alone they name it («Sqm»), and beside a price they make it one per square metre. */
const AREA_UNITS = ["m2", "sqm"];

/** The measure a header names, «both» when it names the two, and whether every word of it is known to keep that. */
function measureNamed(header: string): { measure: Measure | "both" | null; sure: boolean } {
  const words = wordsIn(header);
  const has = (w: string) => words.includes(` ${w} `);
  const { "Listing.listPrice": price, "Unit.livingArea": area } = MEASURE_WORDS;
  const saysPrice = price.says.some(has);
  const saysArea = [...area.says, ...AREA_UNITS].some(has);
  if (saysPrice && saysArea) return { measure: "both", sure: false };
  if (!saysPrice && !saysArea) return { measure: null, sure: false };
  const measure: Measure = saysPrice ? "Listing.listPrice" : "Unit.livingArea";
  const known = new Set(
    [...MEASURE_WORDS[measure].says, ...MEASURE_WORDS[measure].keeps].flatMap((w) => w.split(" ")),
  );
  return {
    measure,
    sure: words
      .trim()
      .split(" ")
      .every((w) => known.has(w)),
  };
}

/** The price or the area, when every word of the header says it: such a column takes the field before a hint does. */
export function sureMeasure(header: string): Measure | null {
  const { measure, sure } = measureNamed(header);
  return sure && measure !== "both" ? measure : null;
}

/** The standard field a header hints at, if any value agrees where the field is a closed set (see HEADER_HINTS). */
export function hintOf(
  header: string,
  cells: readonly string[],
  taken: ReadonlySet<StandardTarget>,
): StandardTarget | null {
  const padded = wordsIn(header);
  const perArea = measureNamed(header).measure === "both";
  for (const h of HEADER_HINTS) {
    if (taken.has(h.target) || !padded.includes(` ${h.words} `)) continue;
    if (perArea && (h.target === "Listing.listPrice" || h.target === "Unit.livingArea")) continue;
    if (!CLOSED_TARGETS.includes(h.target)) return h.target;
    const words = wordsOf(h.target);
    if (cells.some((c) => words.has(fold(c)))) return h.target;
  }
  return null;
}

/** Whether the numbers of a column may be read as this measure. */
function saysMeasure(target: Measure, header: string): boolean {
  // A column without a name of its own has only its numbers to go by (AC-2 of nap-tep-ghep-cot-theo-chuan).
  if (isBrokenHeader(header)) return true;
  return sureMeasure(header) === target;
}

/**
 * The whole names a person gives the running number of the rows, folded as wordsIn folds them. «TT» is not here: the
 * dictionary of headers reads it as the status before any guess.
 */
const ROW_NUMBER_NAMES: ReadonlySet<string> = new Set(["stt", "so tt", "so thu tu", "thu tu"]);
/** «No.» and «#» are matched as written: folded, «Nợ» would read as «No». */
export const saysRowNumber = (header: string): boolean =>
  /^(#|no\.?)$/i.test(header.trim()) || ROW_NUMBER_NAMES.has(wordsIn(header).trim());

export interface GuessContext {
  /** The column's header as written; left out, the column is read as one without a name. */
  header?: string;
  /** The unit code of each row, aligned with the column's cells (empty when the row has none). */
  unitCodes?: readonly string[];
  /** Standard targets another column already holds by its header: a guess never takes them. */
  taken: ReadonlySet<StandardTarget>;
  /**
   * The column has cells with a formula's error, given here as empty (row NT-H). A dropped column keeps nothing, so a
   * column of errors alone is a field of text, not an empty one. Numbers that count up are dropped only when the
   * column's name says they number the rows, or when it has neither a name nor an error: an area can count up too.
   */
  hasErrors?: boolean;
}

/**
 * What the column's values say it is, by rules in this order: empty · a running number · the start of the unit code ·
 * a closed standard field most cells spell · price or living area, when the name says so · a date · yes or
 * no · a single choice of at most 30 values that repeat · a number · text. Two standard fields that read equally well
 * are a tie, for a person to settle.
 */
export function guessColumn(cells: readonly string[], ctx: GuessContext): Guess {
  const rows: { text: string; code: string }[] = [];
  cells.forEach((text, i) => {
    if (text.trim() !== "" && rows.length < GUESS_SAMPLE)
      rows.push({ text: text.trim(), code: ctx.unitCodes?.[i]?.trim() ?? "" });
  });
  const sample = rows.map((r) => r.text);
  if (sample.length === 0)
    return ctx.hasErrors ? { kind: "field", fieldKind: "text", options: [] } : { kind: "empty" };
  // Options are every distinct value of the whole column, not of the sample: a value past the sample must still fit.
  const all = cells.filter((c) => c.trim() !== "");

  const numbers = sample.map(numberOf);
  const isCounting =
    sample.length >= 3 &&
    numbers.every((n) => n !== null && Number.isInteger(n)) &&
    numbers.filter((n, i) => i === 0 || n === numbers[i - 1]! + 1).length / sample.length >= 0.9;
  if (
    isCounting &&
    (saysRowNumber(ctx.header ?? "") || (!ctx.hasErrors && (ctx.header ?? "").trim() === ""))
  )
    return { kind: "sequence" };

  const withCode = rows.filter((r) => r.code !== "");
  if (
    withCode.length > 0 &&
    share(
      withCode.map((r) => `${r.text}\u0000${r.code}`),
      (pair) => {
        const [t, c] = pair.split("\u0000") as [string, string];
        const ft = fold(t).replace(/\s+/g, "");
        const fc = fold(c).replace(/\s+/g, "");
        return ft.length > 0 && ft.length < fc.length && fc.startsWith(ft);
      },
    ) >= MOST
  ) {
    // More than 30 parts (rows of townhouses) is still a part of the code: kept as text, not as a choice.
    const options = distinctOf(all);
    return {
      kind: "code-part",
      options: options.length <= OPTION_LIMIT && mayBeChoices(options) ? options : [],
    };
  }

  // Each cell of the sample is folded once, not once for each closed field it is held against (NT-C3, CI quick suite).
  const folded = sample.map(fold);
  const scored = CLOSED_TARGETS.filter((t) => !ctx.taken.has(t))
    .map((t) => {
      const words = wordsOf(t);
      return { t, s: share(folded, (f) => words.has(f)) };
    })
    .filter((x) => x.s >= 0.5)
    .sort((a, b) => b.s - a.s);
  if (scored.length > 0) {
    const best = scored.filter((x) => x.s === scored[0]!.s).map((x) => x.t);
    return best.length === 1
      ? { kind: "standard", target: best[0]! }
      : { kind: "tie", targets: best };
  }

  // Row NT-B (design §2): legal status is free text, but sheets write it in a few short words — «ĐLS», «có sổ»,
  // «chưa sổ», «HĐMB». Most cells in those words name the field; the cells themselves are kept as written.
  if (!ctx.taken.has("Listing.legalStatus") && share(folded, (f) => LEGAL_WORDS.test(f)) >= MOST)
    return { kind: "standard", target: "Listing.legalStatus" };

  const numeric = numbers.filter((n): n is number => n !== null);
  if (numeric.length / sample.length >= MOST) {
    const sorted = [...numeric].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)]!;
    // A handful of small whole numbers is a code (1–4 of a type), not a price or an area.
    const fewWhole = numeric.every(Number.isInteger) && new Set(numeric).size <= 10;
    const priceLike = !fewWhole && ((median >= 0.5 && median <= 60) || median >= 1e8);
    const areaLike = !fewWhole && median >= 20 && median <= 500;
    const candidates: Measure[] = [];
    if (priceLike && !ctx.taken.has("Listing.listPrice")) candidates.push("Listing.listPrice");
    if (areaLike && !ctx.taken.has("Unit.livingArea")) candidates.push("Unit.livingArea");
    // The name must say one of them; where the numbers fit both it stays the question it was.
    // Numbers that count up under a name a program gave («Column1») are most likely the rows': only a real name makes
    // a price or an area of them, or 1, 2, 3 would be written as billions with nobody asked.
    const isRowsOwn = isCounting && isBrokenHeader(ctx.header ?? "");
    const said = !isRowsOwn && candidates.some((t) => saysMeasure(t, ctx.header ?? ""));
    if (said && candidates.length === 1) return { kind: "standard", target: candidates[0]! };
    if (said && candidates.length > 1) return { kind: "tie", targets: candidates };
  }

  if (share(sample, (c) => DATE_LIKE.test(c)) >= MOST)
    return { kind: "field", fieldKind: "date", options: [] };

  const yesNo = sample.map(readYesNo);
  if (
    yesNo.filter((v) => v !== null).length / sample.length >= MOST &&
    distinctOf(sample).length > 1
  )
    return { kind: "field", fieldKind: "boolean", options: [] };

  // Measures (a price, an area) are numbers even when they repeat; only a few whole numbers read as a choice.
  if (
    numeric.length / sample.length >= MOST &&
    (!numeric.every(Number.isInteger) || new Set(numeric).size > 10)
  )
    return { kind: "field", fieldKind: "number", options: [] };

  // A choice is the text a cell reads once its sale part is out: «thô, đã bán» gives «thô» (d-20261220T094128Z-16).
  const options = choicesOf(fieldReadsOf(all));
  if (options.length >= 2 && isList(options, all) && mayBeChoices(all))
    return { kind: "field", fieldKind: "single_select", options };

  if (numeric.length / sample.length >= MOST)
    return { kind: "field", fieldKind: "number", options: [] };
  return { kind: "field", fieldKind: "text", options: [] };
}

/**
 * A legal status as sheets abbreviate it, folded: «đã làm sổ» (ĐLS, with an optional month like «T12/24» after it), «có/chưa/đang làm
 * sổ», «sổ đỏ», «sổ hồng», a sale contract (HĐMB). A bare «số 5» is not one: «sổ» must stand alone or with its kind.
 */
const LEGAL_WORDS =
  /^((dls|(da )?lam so)( t?\d{1,2}[/.-]\d{2,4})?|hdmb|(co |chua |da |dang lam |cho )?so( do| hong| rieng)?|chua lam so)$/;

/** Three distinct values of a column in the order the file has them: the examples the column step shows. */
export function examplesOf(cells: readonly string[], count = 3): string[] {
  return distinctOf(cells.filter((c) => c.trim() !== "")).slice(0, count);
}
