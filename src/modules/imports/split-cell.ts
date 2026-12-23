// Row NT-C3 (nap-tep-tach-o-nhieu-nghia): a cell that means several things («Sổ hồng, chủ k nghe máy, đã bán») cut into
// its parts, and the words of a part that say the unit is sold or holds a deposit. Pure and safe in the browser. The cut
// runs before the group key of row NT-C2 (company-config groupKey), which reads «-», «,» and «/» as spaces and would leave
// nothing to cut. Every character that is not a separator stays in exactly one part, in order (AC-2).
import { fold, groupKey } from "@/modules/company-config";

import { redactCell } from "./redact";

/** One part of a cell: its text, trimmed, and where that text sits in the cell (`raw.slice(start, end) === text`). */
export interface SplitPart {
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

/** What a part says about the unit's sale: only «sold» makes a proposal (Hỏi-2). */
export type SaleSignal = "sold";

/** Marks that always cut a cell. «+» never does: «2+1 PN» is one value (Hỏi-4). */
const CUTS = new Set([",", ";", "\n", "\r"]);
/** Dashes that cut with a space on both sides: «-», and the long dashes a word processor writes (d-20261220T091049Z-12). */
const DASHES = new Set(["-", "–", "—"]);
/** The word «và» as Vietnamese writes it, composed or decomposed. */
const AND_WORDS = ["và", "va\u0300"];

/**
 * What stands between two words of a cell or of a field's name: spaces, the marks above and a dash of any length, spaces
 * around it or not. The word «và» joins words too ({@link isAndWord}).
 */
const MARKS = "\\s,.;:/\\-–—";
export const WORD_CUT = new RegExp(`[${MARKS}]+`);
/** A word of a cell: what {@link WORD_CUT} leaves. */
export const WORDS = new RegExp(`[^${MARKS}]+`, "g");
export const isAndWord = (word: string): boolean => AND_WORDS.includes(word.toLowerCase());

/** The tone marks of Vietnamese: on which vowel of a word one sits is a habit of the writer, never another word. */
const TONES = /[\u0300\u0301\u0303\u0309\u0323]/g;
/** A word as it is spelled, accents included: «đá» is not «đã», «cổ» is not «có». */
export function spellingOf(word: string): string {
  const letters = word.normalize("NFD").toLowerCase();
  return letters.replace(TONES, "").normalize("NFC") + (letters.match(TONES) ?? []).join("");
}
/** Whether a text is written with accents. One that has none at all is read by its bare letters. */
export const hasAccents = (text: string): boolean => /[\p{M}đ]/iu.test(text.normalize("NFD"));
/** Words that are whole without accents too («da bò», «ban hành»): in a cell that has accents they are not «đã», «bán». */
const WHOLE_WHEN_BARE = new Set(["da", "co", "roi", "chua", "ban"]);
/**
 * Whether a word of a cell is `written`, a word spelled with its accents: the same spelling, or the bare letters of it.
 * In an `accented` cell the bare letters of another whole word are that word.
 */
export function isWord(word: string, written: string, accented = false): boolean {
  if (hasAccents(word)) return spellingOf(word) === spellingOf(written);
  const bare = fold(word);
  return bare === fold(written) && !(accented && WHOLE_WHEN_BARE.has(bare));
}

const isSpace = (ch: string | undefined): boolean => ch !== undefined && /\s/.test(ch);
const isDigit = (ch: string | undefined): boolean => ch !== undefined && /\d/.test(ch);

/** The length of a separator that starts at `i`, or 0 when the character there belongs to a part. */
function separatorAt(raw: string, i: number): number {
  const ch = raw[i]!;
  if (CUTS.has(ch)) return 1;
  // A slash between two digits is a date, «T12/24» or «11/2024», and never cuts (d-20261220T091049Z-12).
  if (ch === "/") return isDigit(raw[i - 1]) && isDigit(raw[i + 1]) ? 0 : 1;
  // A dash cuts only with a space on both sides: «Sổ-hồng» and «LK-XK» are one value, and so is a lone «-».
  if (DASHES.has(ch)) return isSpace(raw[i - 1]) && isSpace(raw[i + 1]) ? 1 : 0;
  // «và» cuts only as a word of its own, between spaces or at an edge of the cell: «vào» does not.
  if (i > 0 && !isSpace(raw[i - 1])) return 0;
  for (const word of AND_WORDS) {
    const end = i + word.length;
    if (raw.slice(i, end).toLowerCase() === word && (end === raw.length || isSpace(raw[end])))
      return word.length;
  }
  return 0;
}

/** The part between `from` and `to`, trimmed; null when only spaces are left. */
function partOf(raw: string, from: number, to: number): SplitPart | null {
  let start = from;
  let end = to;
  while (start < end && isSpace(raw[start])) start += 1;
  while (end > start && isSpace(raw[end - 1])) end -= 1;
  return start < end ? { text: raw.slice(start, end), start, end } : null;
}

/**
 * The parts of a cell, in order: cut at «,» «;», «/» unless between two digits, a line break, a «-», «–» or «—» with a
 * space on both sides and the word «và» standing alone; never at «+» nor at a dash touching a letter. Empty parts are dropped, so a cell of one value gives one
 * part and a blank cell none.
 */
export function splitCell(raw: string): SplitPart[] {
  const parts: SplitPart[] = [];
  let from = 0;
  let i = 0;
  while (i < raw.length) {
    const cut = separatorAt(raw, i);
    if (cut === 0) {
      i += 1;
      continue;
    }
    const part = partOf(raw, from, i);
    if (part) parts.push(part);
    i += cut;
    from = i;
  }
  const last = partOf(raw, from, raw.length);
  return last ? [...parts, last] : parts;
}

/** Sale words by their group key (Hỏi-2): «đã bán», «bán rồi», «sold»; marks at an edge, «đã bán.», change nothing. */
const SOLD_WORDS = new Set(["da ban", "ban roi", "sold"]);
/** «đã bán» and the month it was sold, the year may follow: «đã bán T11», «đã bán tháng 5», «đã bán T11/2024». */
const SOLD_IN_MONTH = /^da ban (?:t ?|thang )(?:[1-9]|1[0-2])(?: (?:\d{2}|\d{4}))?$/;
/** Deposit words by their group key: they go to the note as written and only count (Cổng 1.5, d-20261220T084447Z-9). */
const DEPOSIT_WORDS = new Set(["da coc", "coc roi"]);
/** The words of both lists as they are spelled, by their bare letters: «đã bẩn» and «bán rời» share the key, not the words. */
const SPELLED = new Map(["đã", "bán", "rồi", "cọc", "tháng"].map((w) => [fold(w), w]));
const spelledSo = (part: string): boolean =>
  part.split(/[\s\p{P}]+/u).every((w) => {
    const written = SPELLED.get(fold(w));
    return written === undefined || isWord(w, written);
  });

/** How a sheet writes «no data» (nap-tep-co-khong-doc-dung-nghia, AC-4), at the head of a text and as a word of its own. */
const NO_DATA_HEAD = /^(?:n\/a|n\.a\.|na)(?=$|[\s\p{P}])/iu;

/**
 * The «no data» spelling a text starts with, as written, else null. Read on the raw text, never folded: «Nam» and «nã»
 * are words of their own.
 */
export const noDataHeadOf = (text: string): string | null => NO_DATA_HEAD.exec(text)?.[0] ?? null;

/** The words of a deal; behind «đã» they say what happened to the unit, not a yes. «bàn» and «thuế» are other words. */
const DEAL_PHRASES: readonly (readonly string[])[] = [
  ["đặt", "cọc"],
  ["cọc"],
  ["cho", "thuê"],
  ["thuê"],
  ["giao", "dịch"],
  ["bán"],
];

/** A word less the marks written on it: «cọc?» and «(cọc)» are «cọc». */
export const bareWord = (word: string): string => word.replace(/\p{P}+/gu, "");

/**
 * How many of the first words make a deal phrase, 0 when none does. Words come as written, so an accent still counts and
 * a mark on a word does not; `accented` tells whether their cell is written with accents.
 */
export function dealWordsAt(words: readonly string[], accented: boolean): number {
  const bare = words.slice(0, 2).map(bareWord);
  // Without accents «ban giao» is a handover, «bàn giao», and never «bán».
  if (bare[0]?.toLowerCase() === "ban" && fold(bare[1] ?? "") === "giao") return 0;
  return (
    DEAL_PHRASES.find((p) => p.every((word, i) => isWord(bare[i] ?? "", word, accented)))?.length ??
    0
  );
}

/** Whether a part says the unit is sold, read by its group key; anything else, a deposit included, is null. */
export function saleSignalOf(part: string): SaleSignal | null {
  const f = groupKey(part);
  return (SOLD_WORDS.has(f) || SOLD_IN_MONTH.test(f)) && spelledSo(part) ? "sold" : null;
}

/** Whether a part says the unit holds a deposit («đã cọc», «cọc rồi»): counted by the preview, never a proposal. */
export function depositOf(part: string): boolean {
  return DEPOSIT_WORDS.has(groupKey(part)) && spelledSo(part);
}

/**
 * How a column splits its cells, by an allow-list of column kinds (Task 3 «Luật đọc», d-20261220T091320Z-14): a closed
 * set gives its value from the one part it reads, LegalStatus and Financing from the one part spelled as a whole cell of the
 * column, an own field only gives up its sale part. Any column not listed never splits.
 */
export type SplitKind = "closed" | "free" | "field" | "yes-no";

/**
 * How a yes-or-no field reads the first part of a cell (nap-tep-co-khong-giu-chu): the text it reads, what is left after
 * the yes or no word, and whether the text read denies the words right after it; null when the part does not start with a
 * yes or no word. An empty `read` is a text that gives no answer («đã cọc», «N/A»): its field stays empty. Passed in by the column, which knows its field's name (guess.ts readYesNoPart, deniesNext).
 */
export type YesNoReader = (part: string) => { read: string; rest: string; denies: boolean } | null;

/** Why a cell of a column that splits stays whole. */
export type WholeWhy = "one-part" | "two-parts-read" | "no-part-read" | "no-signal";

/** A split cell: the text its column reads, the parts that go to the row's note, and its signal. */
export interface SplitPlan {
  /** The text the column reads as today: the one part it read, or the cell less its sale parts. */
  read: string;
  note: string[];
  signal: SaleSignal | null;
  /** The sale words as written, when they are not whole parts of the cell (a yes-or-no field, «có đã bán»). */
  sale?: string[];
}

export type SplitOutcome = ({ split: true } & SplitPlan) | { split: false; why: WholeWhy };

/**
 * The cell less its sale parts, as written: each part kept with the separator that follows it up to the next kept part,
 * so a sale part goes with the separator next to it («hoàn thiện cơ bản - đã bán» → «hoàn thiện cơ bản»).
 */
function restOf(raw: string, parts: readonly SplitPart[], kept: readonly boolean[]): string {
  let out = "";
  let last = -1;
  parts.forEach((p, i) => {
    if (!kept[i]) return;
    if (last >= 0) out += raw.slice(parts[last]!.end, parts[last + 1]!.start);
    out += p.text;
    last = i;
  });
  return out;
}

/**
 * What a cell of a column of `kind` gives, `reads` telling whether the column reads a part as one of its values. A sale
 * part always comes out, even when no part reads or two do; the rest then stays as written and reads as today
 * (d-20261220T091049Z-13, d-20261220T094128Z-16). Without a sale part, two parts read never split, in any kind.
 */
export function planSplit(
  raw: string,
  kind: SplitKind,
  reads: (part: string) => boolean,
  yesNo?: YesNoReader,
): SplitOutcome {
  if (kind === "yes-no" && yesNo) return planYesNo(raw, yesNo);
  const parts = splitCell(raw);
  if (parts.length < 2) return { split: false, why: "one-part" };
  const sold = parts.map((p) => saleSignalOf(p.text) !== null);
  const signal: SaleSignal | null = sold.some(Boolean) ? "sold" : null;
  const read =
    kind === "field" ? [] : parts.flatMap((p, i) => (!sold[i] && reads(p.text) ? [i] : []));
  if (read.length === 1) {
    const note = parts.filter((_, i) => !sold[i] && i !== read[0]).map((p) => p.text);
    return { split: true, read: parts[read[0]!]!.text, note, signal };
  }
  if (!signal) {
    const why =
      read.length >= 2 ? "two-parts-read" : kind === "field" ? "no-signal" : "no-part-read";
    return { split: false, why };
  }
  const rest = restOf(
    raw,
    parts,
    sold.map((s) => !s),
  );
  return { split: true, read: rest, note: [], signal };
}

/**
 * Whether a part of a yes-or-no cell is its sale part: a sale part of any column, or one behind «đã», which there would
 * read as a yes («đã bán rồi», «đã sold»).
 */
function isYesNoSale(part: string): boolean {
  if (saleSignalOf(part) !== null) return true;
  const [, head = "", tail = ""] = /^[\s\p{P}]*([^\s\p{P}]+)[\s\p{P}]+(.+)$/su.exec(part) ?? [];
  return isWord(head, "đã") && saleSignalOf(tail) !== null;
}

/**
 * A yes-or-no part whose rest is a sale part and nothing else, no separator needed: «có đã bán», «có. đã bán», «có sổ đã
 * bán» in «Có sổ». Null otherwise: sale words among other words are no sale part, as in every column that splits, and a
 * no right before them denies them («chưa sold»), unless a full stop ends it («không. đã bán»).
 */
function cutBeforeSale(text: string, yesNo: YesNoReader): { read: string; sale: string } | null {
  for (const gap of text.matchAll(new RegExp(WORD_CUT, "g"))) {
    const at = gap.index + gap[0].length;
    const sale = text.slice(at);
    if (!isYesNoSale(sale)) continue;
    const head = yesNo(text.slice(0, at));
    if (!head || head.rest !== "") continue;
    if (!head.denies || gap[0].includes(".")) return { read: head.read, sale };
  }
  return null;
}

/**
 * A cell of a yes-or-no field (nap-tep-co-khong-giu-chu, nap-tep-co-khong-doc-dung-nghia). The cell less its sale parts
 * is read first, before any cut: one answer («có ảnh/video» in a field of that name) is the value with nothing to note,
 * and a text that gives no answer («đã cọc», «N/A chờ sổ») leaves the field empty and goes whole to the note, a «no data»
 * spelling alone to nothing. Otherwise the first part that is not a sale gives the value when it starts
 * with a yes or no word, and every other word of the cell goes to the note in order — what the reader leaves of its own
 * part, then the later parts; sale parts become the signal, one that follows the read text with no separator included. A
 * cell whose first part starts with no yes or no word reads as an own field of text does: only its sale parts come out,
 * and the rest asks as a whole.
 */
function planYesNo(raw: string, yesNo: YesNoReader): SplitOutcome {
  const parts = splitCell(raw);
  const sold = parts.map((p) => isYesNoSale(p.text));
  const first = sold.indexOf(false);
  const text = first >= 0 ? parts[first]!.text : "";
  const kept = sold.map((s) => !s);
  const own = restOf(raw, parts, kept);
  const whole = yesNo(own);
  if (whole && (whole.read === "" || whole.rest === "")) {
    const texts = parts.flatMap((p, i) => (sold[i] ? [p.text] : []));
    const said = whole.read === "" && noDataHeadOf(own) !== own;
    if (whole.read !== "" && texts.length === 0) return { split: false, why: "one-part" };
    return {
      split: true,
      read: whole.read,
      note: said ? [own] : [],
      signal: texts.length > 0 ? "sold" : null,
      ...(texts.length > 0 ? { sale: texts } : {}),
    };
  }
  const cut = cutBeforeSale(text, yesNo);
  const part = cut ? { read: cut.read, rest: "" } : yesNo(text);
  const sale = parts.flatMap((p, i) => (sold[i] ? [p.text] : i === first && cut ? [cut.sale] : []));
  const signal: SaleSignal | null = sale.length > 0 ? "sold" : null;
  if (!part) {
    if (parts.length < 2) return { split: false, why: "one-part" };
    if (!signal) return { split: false, why: "no-signal" };
    return { split: true, read: own, note: [], signal, sale };
  }
  const later = parts.filter((p, i) => i > first && !sold[i]).map((p) => p.text);
  const note = [...(part.rest === "" ? [] : [part.rest]), ...later];
  if (note.length === 0 && !signal) return { split: false, why: "one-part" };
  return { split: true, read: part.read, note, signal, ...(signal ? { sale } : {}) };
}

/** The sale words of a split cell as written, for the screen: those its split names, else its whole sale parts. */
export const saleTextsOf = (raw: string, plan: Pick<SplitPlan, "sale">): readonly string[] =>
  plan.sale ??
  splitCell(raw)
    .map((p) => p.text)
    .filter((t) => saleSignalOf(t) !== null);

/** Whether a cell has a «đã cọc» part: the preview counts every such cell of a column that splits (d-…-094128Z-16). */
export const hasDeposit = (raw: string): boolean => splitCell(raw).some((p) => depositOf(p.text));

/**
 * Whether a cell may hold personal data, by the rule that redacts a cell (row NT-C2, AC-1). The rule gives its text back
 * composed and with the «²» of an area as «2», so the cell is compared that way too: neither is personal data by itself.
 */
export const holdsPersonalData = (raw: string): boolean =>
  redactCell(raw.trim()) !== raw.trim().normalize("NFC").replace(/²/g, "2");

/** Whether a cell or one of its parts may hold personal data: such a cell never splits. */
export const holdsPersonalPart = (raw: string): boolean =>
  holdsPersonalData(raw) || splitCell(raw).some((p) => holdsPersonalData(p.text));

/** A rule of the text alone, worked out once per distinct text for as long as the returned function lives. */
export function oncePerText<T>(rule: (raw: string) => T): (raw: string) => T {
  const known = new Map<string, T>();
  return (raw) => {
    if (known.has(raw)) return known.get(raw)!;
    const out = rule(raw);
    known.set(raw, out);
    return out;
  };
}

/**
 * The look for personal data of the cells of one reading (one column of one file): the redaction rule runs once per
 * distinct text and part, never once per cell. A file repeats its texts on every row, and a long cell costs the rule
 * the square of its length: run per cell it made the reading of a file cost most of its time (CI quick suite, NT-C3).
 */
export interface PersonalLook {
  /** holdsPersonalData, once per text. */
  readonly data: (raw: string) => boolean;
  /** holdsPersonalPart, once per text. */
  readonly part: (raw: string) => boolean;
}

export function personalLook(): PersonalLook {
  const data = oncePerText(holdsPersonalData);
  const part = oncePerText((raw) => data(raw) || splitCell(raw).some((p) => data(p.text)));
  return { data, part };
}

/**
 * The twins of the masked cells of a column (d-20261220T084447Z-10, d-20261220T094128Z-15): a cell is one when it, or one
 * of its parts, holds the words of a masked cell, or of a masked part of one, as whole words («nguyễn văn mẫu đi vắng»
 * next to a masked «Nguyễn Văn Mẫu»). Every cell of the column counts, on any row of the file. Each distinct text is
 * looked at once, by `look` when the caller shares its own.
 */
export function twinsOf(
  cells: readonly string[],
  look: PersonalLook = personalLook(),
): (raw: string) => boolean {
  const masked = new Set<string>();
  for (const raw of new Set(cells)) {
    if (raw.trim() === "" || !look.data(raw)) continue;
    masked.add(groupKey(raw));
    for (const p of splitCell(raw)) if (look.data(p.text)) masked.add(groupKey(p.text));
  }
  const keys = [...masked];
  const holdsMasked = (text: string) => {
    const words = ` ${groupKey(text)} `;
    return keys.some((key) => words.includes(` ${key} `));
  };
  return oncePerText((raw) => holdsMasked(raw) || splitCell(raw).some((p) => holdsMasked(p.text)));
}

/**
 * The text each cell of a new own field reads once its sale part is out (d-20261220T094128Z-16): what the field's
 * choices are made of, so «thô, đã bán» gives the choice «thô». A cell that stays whole reads as written.
 */
export function fieldReadsOf(cells: readonly string[]): string[] {
  // Only a cell of several parts with a sale part changes; a column with none is read as it is, with no look for names
  // (the guess reads every cell of a column: 1200 random files took three times as long without this). Each distinct
  // text is read once: a column repeats its texts on every row.
  const sold = oncePerText((raw) => {
    const parts = splitCell(raw);
    return parts.length >= 2 && parts.some((p) => saleSignalOf(p.text) !== null);
  });
  if (!cells.some(sold)) return [...cells];
  const look = personalLook();
  const twin = twinsOf(cells, look);
  const readOf = oncePerText((raw) => {
    if (!sold(raw) || look.part(raw) || twin(raw)) return raw;
    const plan = planSplit(raw, "field", () => false);
    return plan.split ? plan.read : raw;
  });
  return cells.map(readOf);
}
