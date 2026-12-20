// Row NT-C3 (nap-tep-tach-o-nhieu-nghia): a cell that means several things («Sổ hồng, chủ k nghe máy, đã bán») cut into
// its parts, and the words of a part that say the unit is sold or holds a deposit. Pure and safe in the browser. The cut
// runs before the group key of row NT-C2 (company-config groupKey), which reads «-», «,» and «/» as spaces and would leave
// nothing to cut. Every character that is not a separator stays in exactly one part, in order (AC-2).
import { fold } from "@/modules/company-config";

/** One part of a cell: its text, trimmed, and where that text sits in the cell (`raw.slice(start, end) === text`). */
export interface SplitPart {
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

/** What a part says about the unit's sale: only «sold» makes a proposal (Hỏi-2). */
export type SaleSignal = "sold";

/** Marks that always cut a cell. «+» never does: «2+1 PN» is one value (Hỏi-4). */
const CUTS = new Set([",", ";", "/", "\n", "\r"]);
/** The word «và» as Vietnamese writes it, composed or decomposed. */
const AND_WORDS = ["và", "va\u0300"];

const isSpace = (ch: string | undefined): boolean => ch !== undefined && /\s/.test(ch);

/** The length of a separator that starts at `i`, or 0 when the character there belongs to a part. */
function separatorAt(raw: string, i: number): number {
  const ch = raw[i]!;
  if (CUTS.has(ch)) return 1;
  // A dash cuts only with a space on both sides: «Sổ-hồng» and «LK-XK» are one value, and so is a lone «-».
  if (ch === "-") return isSpace(raw[i - 1]) && isSpace(raw[i + 1]) ? 1 : 0;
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
 * The parts of a cell, in order: cut at «,» «;» «/», a line break, a «-» with a space on both sides and the word «và»
 * standing alone; never at «+» nor at a «-» touching a letter. Empty parts are dropped, so a cell of one value gives one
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

/** Folded sale words (Hỏi-2): «đã bán», «bán rồi», «sold». */
const SOLD_WORDS = new Set(["da ban", "ban roi", "sold"]);
/** «đã bán» and the month it was sold: «đã bán T11», «đã bán tháng 5». */
const SOLD_IN_MONTH = /^da ban (?:t ?|thang )(?:[1-9]|1[0-2])$/;
/** Folded deposit words: they go to the note as written and only count (Cổng 1.5, d-20261220T084447Z-9). */
const DEPOSIT_WORDS = new Set(["da coc", "coc roi"]);

/** Whether a part says the unit is sold, read by its folded form; anything else, a deposit included, is null. */
export function saleSignalOf(part: string): SaleSignal | null {
  const f = fold(part);
  return SOLD_WORDS.has(f) || SOLD_IN_MONTH.test(f) ? "sold" : null;
}

/** Whether a part says the unit holds a deposit («đã cọc», «cọc rồi»): counted by the preview, never a proposal. */
export function depositOf(part: string): boolean {
  return DEPOSIT_WORDS.has(fold(part));
}
