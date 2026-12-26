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

// The words this file reads, as they are spelled. Marks tell «tỏi» from «tới» and «năm» from «nam»: a word typed with
// other marks is another word, and a word typed with none may be any of them.
const SPELLED = new Set(
  (
    "tỷ tỉ tỏi triệu củ nghìn ngàn rưỡi rưởi nửa phẩy chấm " +
    "một mốt hai ba bốn tư năm lăm sáu bảy bẩy tám chín mười mươi chục trăm mấy vài kém lẻ hơn " +
    "mét phòng căn tầng lầu toà tháng ngày tuần giờ phút lần người khách nhà cái ngủ số tháp thứ mùng mồng quận " +
    "đường hẻm ngõ tuổi lúc mã sáng trưa chiều công tài khoản"
  ).split(" "),
);
const stripped = (s: string): string =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase();
const PLAIN = new Set([...SPELLED].map(stripped));
// Of the words that go on a price, the other words of the language spelled with the same letters. Any other spelling
// («rươi», «môt», «tứ») is that number word, typed wrong: a price it stands behind is not whole.
const GOING_ON = new Set(
  "mot hai ba bon tu nam lam sau bay tam chin muoi chuc tram ruoi nua phay cham trieu".split(" "),
);
const OTHER_WORDS = new Set(
  (
    "từ tự tử nám làm lắm lâm bày bà bá hại hài tạm tấm tắm tâm muối muỗi chúc trạm trầm bọn bón nữa chậm chăm chạm " +
    "ruồi triều"
  ).split(" "),
);

/** What stands for a word in the plain text: itself, or letters that say nothing when it is another word. */
function plainWord(typed: string): string {
  const flat = stripped(typed);
  // Both ways to place the mark of an open «oa», «oe», «uy» are one word; the list holds the newer.
  const word = typed
    .normalize("NFD")
    .replace(/([ou])([\u0300\u0301\u0303\u0309\u0323])([aey])$/iu, "$1$3$2")
    .normalize("NFC")
    .toLocaleLowerCase("vi");
  if (word === "tỉ") return "ty";
  if (word === "tối") return "dem";
  if (word === flat || !PLAIN.has(flat) || SPELLED.has(word)) return flat;
  return GOING_ON.has(flat) && !OTHER_WORDS.has(word) ? flat : "x".repeat(flat.length);
}

/** The text without marks or capitals, any run of spaces as one, and where each character stood. */
function flatten(text: string): { flat: string; at: number[] } {
  let flat = "";
  const at: number[] = [];
  const put = (char: string, from: number) => {
    flat += char;
    at.push(from);
  };
  for (const m of text.matchAll(/[\p{L}\p{M}]+|[^\p{L}\p{M}]/gsu)) {
    const [part] = m;
    if (/^\p{L}/u.test(part)) {
      const plain = plainWord(part);
      // One plain letter for each letter typed, so each stands where its own did.
      const letters = [...part.matchAll(/\p{L}\p{M}*/gu)].map((l) => m.index + l.index);
      for (let i = 0; i < plain.length; i += 1) put(plain[i]!, letters[i] ?? letters.at(-1)!);
    } else if (part === "\n") put(part, m.index);
    else if (/\s/.test(part)) {
      if (!flat.endsWith(" ")) put(" ", m.index);
    } else if (!/[\p{Cf}\p{M}]/u.test(part)) {
      const digit = part.normalize("NFKC");
      put(/^[0-9]$/.test(digit) ? digit : part[0]!, m.index);
    }
  }
  at.push(text.length);
  return { flat, at };
}

const BILLION_WORD = "(?:ty|ti|toi)";
const MILLION_WORD = "(?:trieu|tr|cu)";
const UNIT = `(?:${BILLION_WORD}|${MILLION_WORD}|t)`;
const NUMBER = "\\d+(?:[.,]\\d+)*";
// Not inside a longer number: «3 950 triệu» is no 950 triệu.
const START = "(?<![\\p{L}\\d]|\\d[., ])";
const END = "(?![\\p{L}\\d])";
// A tail is the digits after the unit («4 tỷ 650», «9tr5»); it may name its own unit («2 tỷ 750 triệu»).
const FORMS = new RegExp(
  [
    // 1 number, 2 unit, 3 tail digits, 4 the tail's own unit, 5 «rưỡi»
    `${START}(${NUMBER}) ?(${BILLION_WORD}|${MILLION_WORD})(?: ?(?:(\\d{1,3})(?![\\d/%]|[.,-]\\d| ?%)(?: ?(${MILLION_WORD}|nghin|ngan|k)${END})?|(ruoi)${END}))?(?!\\p{L})`,
    // 6, 7: «4t1», «4t15», «4t»
    `${START}(\\d+(?:[.,]\\d+)?)t(\\d{1,3})?(?![\\p{L}\\d/])`,
    // 8 a price in full đồng
    `${START}([1-9]\\d{0,2}(?:([.,])\\d{3})(?:\\9\\d{3})+|[1-9]\\d*0{5})(?![\\d]|[.,]\\d)`,
    // 10 a number alone
    `${START}(?<![/:+-])(\\d{1,3}(?:[.,]\\d{1,3})?)(?![\\p{L}\\d%/:]|[.,]\\d| ?(?:%|/)|[ -]\\d)`,
  ].join("|"),
  "gu",
);

const COUNTED =
  "(?:pn|wc|m2|met|phong|can|tang|lau|toa|thang|nam|ngay|tuan|gio|phut|lan|nguoi|khach|cai|ngu|phan tram)";
// «4 ngày mai» counts no days and «4 căn 0905» no units: the number stands alone, and may be a price.
const NO_COUNT =
  "(?! (?:ngay (?:mai|kia|nay)|(?:thang|tuan|nam) nay|(?:can|phong|tang|lau|toa) \\d))";
// Right behind a price a number may be its tail: «4 tỷ 1 sáng mai đăng».
const TAIL_OF = `\\d ?${UNIT}`;
const CODE_LETTERS = "[bcdfghjklmnpqrstvwxyz]{1,3}";
// Numbers that are no price, taken out before any price is looked for. Whatever number is left at the end, neither one
// of these nor a price read whole, makes the text one with an unread price: what is not known is never passed over.
const NO_PRICE = new RegExp(
  [
    // a phone, an account under its label
    "(?<!\\d)(?:0|\\+ ?84)(?:[ .-]?\\d){9}(?!\\d)",
    "(?<!\\p{L})(?:stk|tk|tai khoan)[^\\d\\n]{0,12}\\d(?:[ .-]?\\d){5,}",
    // a unit code or a block: «S1.01-0905», «A1205», «S1.02», «B2»
    // of letters no word is made of, or long enough: «còn3.9» and «giá4.1» are words with a price stuck to them
    `(?<![\\p{L}\\d]|\\d )(?:${CODE_LETTERS}\\d*|[a-z]{1,4}\\d+)(?:\\.[a-z\\d]+)?-\\d{1,5}(?:[a-z]\\d*)?(?![\\p{L}\\d]|[.,]\\d)`,
    "(?<![\\p{L}\\d]|\\d )(?!(?:gia|con|de|la|ban|ha|lay|chot)-)[a-z]{1,4}-\\d{3,5}(?:[a-z]\\d*)?(?![\\p{L}\\d]|[.,]\\d)",
    `(?<![\\p{L}\\d])(?:${CODE_LETTERS}\\d{1,5}(?:\\.\\d{2})?|[aeiou](?:\\d{3,5}|\\d{1,2}\\.\\d{2}|\\d{1,2}(?=[ -]\\d{3,5})))(?:[ -]{1,3}\\d{3,5}(?! ?${UNIT}(?!\\p{L})))?(?![\\p{L}\\d]|[.,]\\d)`,
    // a number told by the word before it: «căn 0905», «tầng 16», «ngày 20», «năm 2026»
    "(?<=(?<!\\p{L})(?:tang|lau|can|phong|so|toa|block|thap|ngay|thang|thu|mung|mong|quan|q|duong|hem|ngo|tuoi|nam|luc|ma)[ .:]{0,2})" +
      `\\d{1,5}(?:[a-z]\\d{1,2})?(?![\\p{L}\\d]|[.,/-]\\d| ?${UNIT}(?!\\p{L}))`,
    // a date, a time
    `(?<![\\d.,/-])\\d{1,2}/(?:1[0-2]|0?[1-9])(?:/\\d{2,4})?(?![\\p{L}\\d/]|[.,-]\\d| ?${UNIT}(?!\\p{L}))`,
    `(?<![\\p{L}\\d.,/-]|${TAIL_OF} )\\d{1,2} ?(?:h|g|gio)(?: ?\\d{2})?(?![\\p{L}\\d])`,
    `(?<![\\p{L}\\d.,/-]|\\d |${TAIL_OF}[ .,-]{1,3})\\d{1,2} (?:sang|trua|chieu|dem)(?!\\p{L})`,
    // a count, unless it may be the tail of a price: «4 tỷ 2 căn»
    `(?<![\\p{L}\\d.,/-]|\\d |${UNIT} )\\d+(?:${NO_COUNT} ?(?:${COUNTED}(?!\\p{L})|%)|[.,]\\d+ ?(?:(?:m2|met)(?!\\p{L})|%))`,
  ].join("|"),
  "gu",
);

const COUNTED_TAIL = new RegExp(`^ ${COUNTED}(?!\\p{L})`, "u");
const WORD_NUMBER =
  "(?:mot|hai|ba|bon|tu|nam|lam|sau|bay|tam|chin|muoi|chuc|tram|may|vai|kem|le|hon)";
const GOES_ON = new RegExp(
  `^[ .,-]{0,3}(?:${WORD_NUMBER}|ruoi|nua|phay|cham|nghin|ngan)(?!\\p{L})`,
  "u",
);
/** A digit right behind a price is a part of it this reader does not know: «4 tỷ-1», «4 tỷ 1oo», «4tr5em». */
const DIGIT_BEHIND = /^[ .,-]?\d/;
const DIGIT_WORD = "(?:mot|hai|ba|bon|tu|nam|lam|sau|bay|tam|chin|muoi)";
const TIME_AFTER =
  "(?! ?(?:nua|xxx|truoc|nay|sau|toi|hom|ngay|thang|tuan|nam|gio|lan|nguoi|can|phong))";
const PRICE_IN_WORDS = new RegExp(
  "(?<!\\p{L})(?:" +
    [
      `${WORD_NUMBER} (?:${BILLION_WORD}|${MILLION_WORD})`,
      "(?<!cong )(?:ty|trieu)",
      // «xxx» stands for «nữa»
      // «ba chín», «bốn rưỡi», «bốn phẩy hai»; not «năm sau», «ba năm nữa»
      `(?!nam sau)${DIGIT_WORD} (?:mot|hai|ba|bon|tu|nam|lam|sau|bay|tam|chin|ruoi|phay|cham)(?!\\p{L})${TIME_AFTER}`,
      // «để bốn nhé»
      `(?:de|xuong|ha|chot|gia|giam|bot|con|lay) ${DIGIT_WORD}(?= ?(?:$|[\\n.,!]|(?:nhe|nha|em|thoi|di|a)(?!\\p{L})))`,
    ].join("|") +
    ")(?!\\p{L})",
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

function findAll(text: string): { found: Found[]; left: string } {
  const { flat, at } = flatten(text);
  let left = flat.replace(NO_PRICE, (m) => "#".repeat(m.length));
  const found: Found[] = [];
  for (const m of left.matchAll(FORMS)) {
    const from = m.index;
    let to = from + m[0].length;
    const { bare, value: whole } = valueOf(m);
    let value = whole;
    let tail = m[3] !== undefined && m[4] === undefined;
    let rest = left.slice(to);
    // «12tr 1 tháng»: a rent for one month, not 12,1.
    if (tail && m[3] === "1" && /^tr/.test(m[2]!) && /^ thang(?!\p{L})/u.test(rest)) {
      value = read(`${m[1]!} tr`);
      to = from + m[0].trimEnd().length - 1;
      rest = "";
      tail = false;
    }
    const sure =
      value !== null &&
      !GOES_ON.test(rest) &&
      !DIGIT_BEHIND.test(rest) &&
      !(tail && COUNTED_TAIL.test(rest));
    found.push({ at: at[from]!, end: at[to]!, bare, value: value ?? NaN, sure });
  }
  left = left.replace(FORMS, (m) => "#".repeat(m.length));
  return { found, left };
}

/** Every price of the text that is read whole, where it stands in the text as given. */
export const pricesIn = (text: string): SaidPrice[] =>
  findAll(text)
    .found.filter((p) => p.sure)
    .map(({ at, end, bare, value }) => ({ at, end, bare, value }));

/**
 * Whether the text holds a price this reader does not read whole: a number that goes on in words («4 tỉ mốt»), one said
 * in words («năm tỷ hai»), one that means two things («4 tỷ 50»), or any number it cannot account for («3,9-4 tỷ»).
 * Whoever acts on a price must then stay silent.
 */
export function hasUnreadPrice(text: string): boolean {
  const { found, left } = findAll(text);
  return found.some((p) => !p.sure) || /\d/.test(left) || PRICE_IN_WORDS.test(left);
}

/**
 * How far a price may stand from the list price: past it the unit was misread («12t» for a rent of 12 triệu), or the
 * number is how much to take off («giảm 2 triệu»).
 */
const SAME_UNIT = 2;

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
