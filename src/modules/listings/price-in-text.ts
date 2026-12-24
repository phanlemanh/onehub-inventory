// Row ZL-6 (tra-loi-thanh-ket-qua-goi): every price in a sentence an owner wrote. The span is found here; the number is
// read by readPrice, the one reader of a typed price, after the owner's spelling is turned into its own («4 tỏi 1» →
// «4 ty 1»). What is understood only in part is said to be so, never guessed. Pure and browser-safe.
import type { ListingStandardStatus } from "../../generated/ontology";

import { PRICE_SWING_ASK, readPrice } from "./edit-rules";

/** `bare`: a number with no unit («4.1», «16»), a price only beside a list price; `value` is then the number itself. */
export interface SaidPrice {
  at: number;
  end: number;
  bare: boolean;
  value: number;
}

/** The facts of one listing a reply may be recorded on: this module fills them, `messaging` judges with them. */
export interface UnitFacts {
  listingId: string;
  unitCode: string;
  version: number;
  status: ListingStandardStatus;
  transaction: "sale" | "lease";
  listPrice: number | null;
  /** The last change of price or status, confirmation, or call. */
  changedAt: Date | null;
}

/** The text without marks or capitals, one character for each of its own, and where each stood. */
function flatten(text: string): { flat: string; at: number[] } {
  let flat = "";
  const at: number[] = [];
  let index = 0;
  for (const ch of text) {
    const digit = ch.normalize("NFKC");
    const plain = /^[0-9]$/.test(digit)
      ? digit
      : ch.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase();
    for (const c of plain) {
      flat += c;
      at.push(index);
    }
    index += ch.length;
  }
  at.push(index);
  return { flat, at };
}

const BILLION_WORD = "(?:ty|ti|toi)";
const MILLION_WORD = "(?:trieu|tr|cu)";
const NUMBER = "\\d+(?:[.,]\\d+)*";
const START = "(?<![\\p{L}\\d]|\\d[.,])";
const END = "(?![\\p{L}\\d])";
// A tail is the digits after the unit («4 tỷ 650», «9tr5»); it may name its own unit («2 tỷ 750 triệu»).
const FORMS = new RegExp(
  [
    // 1 number, 2 unit, 3 tail digits, 4 the tail's own unit, 5 «rưỡi»
    `${START}(${NUMBER}) ?(${BILLION_WORD}|${MILLION_WORD})(?: ?(?:(\\d{1,3})(?!\\d|[.,]\\d)(?: ?(${MILLION_WORD}|nghin|ngan|k)${END})?|(ruoi)${END}))?(?!\\p{L})`,
    // «8tr/tháng» and «4tr5em» end above; 6, 7: «4t1», «4t15», «4t»
    `${START}(\\d+(?:[.,]\\d+)?)t(\\d{1,3})?(?![\\p{L}\\d/])`,
    // 8 a price in full đồng
    `${START}([1-9]\\d{0,2}(?:([.,])\\d{3})(?:\\9\\d{3})+|[1-9]\\d*0{5})(?![\\d]|[.,]\\d)`,
    // 10 a number alone
    `${START}(?<!\\d[ -]|[/:+-])(\\d{1,3}(?:[.,]\\d{1,3})?)(?![\\p{L}\\d%/:]|[.,]\\d| ?(?:%|/)|[ -]\\d)`,
  ].join("|"),
  "gu",
);

// A number alone is not a price after or before one of these: «tầng 16», «căn 12», «2 căn», «16 tháng».
const COUNTS_AFTER =
  /^ ?(?:pn|wc|m2|met|phong|can|tang|lau|toa|thang|nam|ngay|tuan|gio|phut|lan|nguoi|khach|nha|cai|chuc|tram|nghin|ngan|trieu|ty|ti|toi)(?!\p{L})/u;
const COUNTS_BEFORE =
  /(?:^|[^\p{L}])(?:tang|lau|can|phong|so|toa|block|thap|ngay|thang|thu|mung|mong|quan|q|duong|hem|ngo|tuoi|nam|luc|ma)[ .:]*$/u;
const COUNTED_TAIL =
  /^ (?:pn|wc|m2|phong|can|thang|nam|ngay|tuan|gio|phut|lan|nguoi|khach|cai|tang)(?!\p{L})/u;
const WORD_NUMBER =
  "(?:mot|hai|ba|bon|tu|nam|lam|sau|bay|tam|chin|muoi|chuc|tram|may|vai|kem|le|hon)";
const GOES_ON = new RegExp(`^ ?${WORD_NUMBER}(?!\\p{L})`, "u");
const PRICE_IN_WORDS = new RegExp(
  `(?<!\\p{L})${WORD_NUMBER} (?:${BILLION_WORD}|${MILLION_WORD})(?!\\p{L})`,
  "u",
);

const read = (canonical: string): number | null => {
  const r = readPrice(canonical);
  return r.ok ? r.value : null;
};

/** The value of one match, and whether it was understood whole. */
function valueOf(m: RegExpMatchArray): { value: number | null; bare: boolean } {
  const [, number, unit, tail, tailUnit, half, tNumber, tTail, full, , alone] = m;
  if (alone !== undefined) return { value: Number(alone.replace(",", ".")), bare: true };
  if (full !== undefined) return { value: read(full), bare: false };
  const n = (number ?? tNumber)!;
  const own = unit !== undefined && new RegExp(`^${MILLION_WORD}$`).test(unit) ? "tr" : "ty";
  const digits = tail ?? tTail;
  if (digits === undefined && half === undefined)
    return { value: read(`${n} ${own}`), bare: false };
  // «4,1 tỷ 5»: a decimal and a tail say two things.
  if (!/^\d+$/.test(n)) return { value: null, bare: false };
  const whole = read(`${n} ${own}`);
  if (whole === null) return { value: null, bare: false };
  const step = own === "ty" ? 1_000_000_000 : 1_000_000;
  if (half !== undefined) return { value: whole + step / 2, bare: false };
  if (tailUnit !== undefined) {
    const inMillions = new RegExp(`^${MILLION_WORD}$`).test(tailUnit);
    // «2 tỷ 750 triệu», «8 triệu 500 nghìn»; the other two pairs mean nothing.
    if (inMillions !== (own === "ty")) return { value: null, bare: false };
    return { value: whole + Number(digits) * (inMillions ? 1_000_000 : 1_000), bare: false };
  }
  // «4 tỷ 50» is said for 4,05 and for 4,5: not understood.
  if (/^[1-9]0$/.test(digits!)) return { value: null, bare: false };
  return {
    value:
      own === "ty" ? read(`${n} ty ${digits}`) : Math.round(whole + Number(`0.${digits}`) * step),
    bare: false,
  };
}

interface Found extends SaidPrice {
  /** Read whole; when false the value is not to be used. */
  sure: boolean;
}

function findAll(text: string): Found[] {
  const { flat, at } = flatten(text);
  const out: Found[] = [];
  for (const m of flat.matchAll(FORMS)) {
    const from = m.index;
    const to = from + m[0].length;
    const rest = flat.slice(to);
    const { value, bare } = valueOf(m);
    if (bare && (COUNTS_AFTER.test(rest) || COUNTS_BEFORE.test(flat.slice(0, from)))) continue;
    const tail = m[3] !== undefined && m[4] === undefined;
    const sure =
      value !== null && (bare || (!GOES_ON.test(rest) && !(tail && COUNTED_TAIL.test(rest))));
    out.push({ at: at[from]!, end: at[to]!, bare, value: value ?? NaN, sure });
  }
  return out;
}

/** Every price of the text that is read whole, where it stands in the text as given. */
export const pricesIn = (text: string): SaidPrice[] =>
  findAll(text)
    .filter((p) => p.sure)
    .map(({ at, end, bare, value }) => ({ at, end, bare, value }));

/**
 * Whether the text holds a price this reader does not read whole: a number that goes on in words («4 tỉ mốt»), one said
 * in words («năm tỷ hai»), one that means two things («4 tỷ 50»). Whoever acts on a price must then stay silent.
 */
export const hasUnreadPrice = (text: string): boolean =>
  findAll(text).some((p) => !p.sure) || PRICE_IN_WORDS.test(flatten(text).flat);

/** How far a price may stand from the list price before its unit must have been misread («12t» for a rent of 12 triệu). */
const SAME_UNIT = 10;

/**
 * What a said price is for a unit: a number alone is billions for a sale and millions for a lease, and only within the
 * asking threshold of the list price. Null: not a price of this unit.
 */
export function priceBeside(
  said: Pick<SaidPrice, "bare" | "value">,
  unit: Pick<UnitFacts, "listPrice" | "transaction">,
): number | null {
  const { listPrice } = unit;
  if (!said.bare) {
    if (listPrice !== null && listPrice > 0) {
      const ratio = said.value / listPrice;
      if (ratio > SAME_UNIT || ratio < 1 / SAME_UNIT) return null;
    }
    return said.value;
  }
  if (listPrice === null || listPrice <= 0) return null;
  const value = Math.round(said.value * (unit.transaction === "sale" ? 1e9 : 1e6));
  return Math.abs(value - listPrice) / listPrice <= PRICE_SWING_ASK ? value : null;
}
