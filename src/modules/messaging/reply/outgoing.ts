// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7): what of an answer may leave the company for the reading. The one redaction
// rule of the product (imports/redact.ts) masks phones, accounts, mails and names; this file adds what a chat needs:
// links, the names of the owner and of the company's people in any case, and prices written in full, which that rule
// would take for accounts. What is lost when in doubt is a price, never a phone: once a word that names an account or an
// identity number stands anywhere in the reply or in the lines above it, no long number leaves, whatever it looks like. It
// takes names and text and nothing else, so no fact of the book can reach it. A landline typed without its area code is
// shorter than that rule measures, and is masked here. Letters drawn as digits count as digits (look-alike.ts), and beside
// a word for the code of a door or a password nothing leaves (access-code.ts). Declared limits: a third person's name in
// small letters, or in capitals with no word of address and no family name before it; such a code that no word on the
// list speaks of; a number spelled in words or split by words, and a short one, or one written as a price, that no word on
// the list speaks of.
import { NUMBER_GAP, REDACT_MARKS, redactText } from "@/modules/imports";
import { pricesIn } from "@/modules/listings";

import { namesAccessCode } from "./access-code";
import type { BurstWords } from "./burst";
import { asTypedDigits } from "./look-alike";

export interface Names {
  owner: readonly string[];
  /** The members' names, and the names on this conversation's own lines. */
  company: readonly string[];
}

export interface Outgoing {
  asked: string | null;
  said: string[];
}

/** Characters that may leave: in all, and of the company's question. */
export const LEAVING = { all: 2000, asked: 600 } as const;

/** So many lines right above the question may name the code of a door that the answer gives. */
const BESIDE = 3;

const LINK_MARK = "[link]";
const MARK = /(\[(?:SĐT|STK|email|Tên|link)\])/u;

// «co», «me», «to» are words of the language: such an ending makes a link only with a path behind it.
const LINK = new RegExp(
  "(?:https?:\\/\\/|www\\.)\\S+" +
    "|(?<![\\p{L}\\p{N}@._-])(?:[a-z0-9-]+\\.)+" +
    "(?:(?:com|vn|net|org|info|app|page|link|site|shop|online|xyz|top|dev|io)(?![\\p{L}\\p{N}@])(?:\\/\\S*)?" +
    "|[a-z]{2,}\\/\\S+)",
  "giu",
);

const DIGIT_BEFORE = new RegExp(`[+\\p{N}]${NUMBER_GAP}*$`, "u");
const DIGIT_AFTER = new RegExp(`^${NUMBER_GAP}*\\p{N}`, "u");
// Grouped by thousands up to the billions, round to a hundred thousand: how a price is written, not an account.
const FULL_PRICE = /^[1-9]\d{0,2}(?:([.,])\d{3})(?:\1\d{3}){2,}$/;
// The same for a rent, up to the tens of millions: rounder than a landline grouped that way is.
const FULL_RENT = /^[1-9]\d?([.,])\d{2}0\1(?:000)$/;
const DATE = /(?<![\d/])(?:0?[1-9]|[12]\d|3[01])\/(?:0?[1-9]|1[0-2])\/20[23]\d(?![\d/])/gu;
/** Words that name an account or an identity number, or send money to one, typed without marks or capitals. */
const LABEL = new RegExp(
  `(?<!\\p{L})(?:${[
    "s\\.? ?t\\.? ?k|tai khoan|acc(?:t|ount)?|iban|swift",
    "so tk|mbb",
    "(?:chuyen|gui|nhan|nop|ban) (?:khoan|tien|coc)|(?:chuyen|gui|nop) vao",
    "quet (?:ma|qr)|(?:viet)?qr|vi dien tu|(?:zalo|viettel|vn|shopee) ?pay|momo",
    "(?:so|ma|chu) the|the (?:atm|tin dung)|atm|visa",
    "cccd|cmnd|cmtnd|cmt|can cuoc|ho chieu|passport|dinh danh|so giay to|bang lai|gplx|ma so thue|mst|bhxh",
    "ngan hang|[a-z]*bank(?:ing)?|vietcom|viett?in|techcom|sacom|agri|shinhan|timo|cimb|hsbc|uob",
    "vcb|tcb|acb|bidv|vib|msb|scb|shb|ocb|tpb|vpb|stb|hdb|eib|lpb|ctg|ssb|ncb|nab|bab|abb|vab|klb|bvb|pgb|gpb",
  ].join("|")})(?!\\p{L})`,
  "u",
);
/**
 * Three more, which are also words of the trade: «thiết kế», «chiết khấu», «mặt bằng». Read so, one is passed over while
 * nothing else speaks of an account: see `namesAccount`.
 */
const SHORT_LABEL = /(?<!\p{L})(?:t\.?k|ck|mb)(?!\p{L})/u;
const SHORT_NUMBER = "(?:\\d{1,2}[.,]\\d{1,3}|\\d{1,4})";
const TRADE_USE = new RegExp(
  `(?<!\\p{L})(?:(t\\.?k (?:dep|moi|hien dai|noi that|can ho|nha))(?!\\p{L})` +
    `|ck ?${SHORT_NUMBER} ?(?:%|(?:phan tram|tr|trieu|ty|ti)(?!\\p{L}))` +
    `|mb ?${SHORT_NUMBER} ?m2?(?![\\p{L}\\p{N}])` +
    `|mb (?:kinh doanh|ban hang|cho thue|dep|rong|tang|nha|pho|shop)(?!\\p{L}))`,
  "gu",
);
/** Who or where money goes to, without marks: some are ordinary words too, and cost a price at most. */
const RECEIVER =
  "(?<!\\p{L})(?:anh|chi|co|chu|ong|ba|bac|di|cau|em|chau|minh|toi|tui|tao|me|bo|vo|chong|nguoi|ten|cong ty|cty|a|c|e" +
  "|cua|cho|vao|qua|sang|den|ve|nhan|gui|chuyen|so|day|nay)(?!\\p{L})";
/** The shortest number such a word may name, however it is grouped. */
const LONG_NUMBER = new RegExp(`[0-9](?:${NUMBER_GAP}*[0-9]){5,}`, "gu");
/** A number read whole. */
const RUN = new RegExp(`[0-9](?:${NUMBER_GAP}*[0-9])*`, "gu");
// A unit by its floor and its place on it, then a price: «1203 3.95», «305: 4,150». As many digits as a landline has,
// told from one by the space between the two and the point in the second, which no landline is typed with.
const UNIT = "^(?:[1-9]|[0-5]\\d)(?!00)[0-3]\\d";
const SHORT_PRICE = "(?:[1-9][.,](?:\\d|\\d[1-9]|\\d{3})|[1-9]\\d[.,]\\d)$";
const UNIT_AND_PRICE = new RegExp(`${UNIT}[,:;]? +${SHORT_PRICE}`, "u");
/**
 * With its unit of money behind it a price may also stand after a dash, in the next message, be «850 triệu», or end its
 * two decimals in nought.
 */
const UNIT_AND_MONEY = new RegExp(
  `${UNIT}[,:;]?\\s+(?:[\\p{Pd}=]\\s+)?(?:${SHORT_PRICE}|[1-9]\\d?[.,]\\d0$|[1-9]\\d{2}$)`,
  "u",
);
const MONEY = /^ ?(?:tỷ|tỉ|ty|tỏi|t|triệu|trieu|tr|củ)(?![\p{L}\p{N}])/iu;
const isUnitAndPrice = (run: string, behind: string): boolean =>
  UNIT_AND_PRICE.test(run) || (UNIT_AND_MONEY.test(run) && MONEY.test(behind));
/** A mail typed with a space before its sign. */
const LOOSE_MAIL = /[^\s@]+\s+@\s*[^\s@]+\.[^\s@]+|[^\s@]+@\s+[^\s@]+\.[^\s@]+/gu;
/** A unit code: its digits are no part of the number that follows, «S1.01-0905 4,1 tỷ». */
const UNIT_CODE = /(?<![\p{L}\p{N}])[a-z]{1,3}\d{0,2}(?:\.\d{1,2})?-\d{2,5}(?![\p{L}\p{N}])/giu;
/** Stands for a price while the rest is masked: a letter without case, so no number and no name runs across it. */
const HELD = "ǂ";
/** The same for a short word of the trade while accounts are looked for: «tk», and the other two. */
const TK = "ǂ";
const CK_MB = "ǁ";
/** A person or a place right after it, a word between at most. */
const USE_OF_SOMEONE = new RegExp(
  `[${TK}${CK_MB}][^\\p{L}\\p{N}]*(?:\\p{L}+[^\\p{L}\\p{N}]+)?${RECEIVER}`,
  "u",
);
/** What stands between it and a number that follows at once. A comma parts the two, except after «tk». */
const AT_ONCE = { [TK]: /^[^\p{L}\p{N}]*$/u, [CK_MB]: /^[^\p{L}\p{N},]*$/u };

/** Whether a number is written as a price in full digits is. */
function writtenAsPrice(shown: string): boolean {
  const digits = digitsOf(shown);
  if (digits.startsWith("84") && digits.length === 11) return false; // a phone with the country in front
  return FULL_RENT.test(shown) || (FULL_PRICE.test(shown) && digits.endsWith("00000"));
}

/**
 * Whether any of the lines, or two of them together, name an account or an identity number. A short word of the trade
 * does, unless every long number around it is written as a price, none follows it at once, and nobody is told of there.
 */
function namesAccount(lines: readonly string[]): boolean {
  const read = plain(
    lines
      .join("\n")
      .normalize("NFKC")
      .replace(/\p{Cf}/gu, ""),
  )
    .toLowerCase()
    .replace(new RegExp(`[${TK}${CK_MB}\\s]+`, "gu"), " ");
  if (LABEL.test(read)) return true;
  const rest = read.replace(TRADE_USE, (_use, tk?: string) => (tk ? TK : CK_MB));
  if (SHORT_LABEL.test(rest)) return true;
  const first = rest.search(new RegExp(`[${TK}${CK_MB}]`, "u"));
  if (first < 0) return false;
  if (USE_OF_SOMEONE.test(rest)) return true;
  const receiver = new RegExp(RECEIVER, "u");
  return [...rest.matchAll(LONG_NUMBER)].some((m) => {
    if (!writtenAsPrice(m[0])) return true;
    if (m.index < first) return receiver.test(rest.slice(m.index + m[0].length, first));
    const last = Math.max(rest.lastIndexOf(TK, m.index), rest.lastIndexOf(CK_MB, m.index));
    const mark = rest[last] as keyof typeof AT_ONCE;
    return (
      AT_ONCE[mark].test(rest.slice(last + 1, m.index)) ||
      receiver.test(rest.slice(first + 1, m.index))
    );
  });
}

/**
 * A number right behind letters and a hyphen. From seven digits on it is a landline, not a unit code, unless it reads as
 * a unit and its price: a code with a digit before its hyphen («S1.01-0905») is none of these.
 */
const BEHIND_LETTERS = /(?<=(?<![\p{L}\p{N}])\p{L}+\p{Pd}\n?)\p{N}(?:[^\p{L}\p{N}]*\p{N})*/gu;
/** The letters of a block: one, or a few no word is made of. Those that stand for a telephone name no block. */
const BLOCK =
  /(?<!\p{L})(?!(?:dt|sdt|sd|dd|nr|cq|lh|hl|tl|zl|fx)\p{Pd})(?:[a-z]|[b-df-hj-np-tv-z]{2,3})\p{Pd}\n?$/iu;

/** Whether the number that begins at `at`, behind letters and a hyphen, is a landline. */
function isLandline(text: string, at: number, typed: string): boolean {
  const run = typed.normalize("NFKC");
  if (digitsOf(run).length < 7) return false;
  return !BLOCK.test(text.slice(0, at)) || !isUnitAndPrice(run, text.slice(at + typed.length));
}

/** Whether such a number begins in one of the lines and is whole only with the ones after it. */
const landlineInPieces = (lines: readonly string[]): boolean =>
  lines.some((line, i) => {
    const text = line.normalize("NFC");
    const all = [text, ...lines.slice(i + 1)].join("\n").normalize("NFC");
    return [...all.matchAll(BEHIND_LETTERS)].some(
      (m) =>
        m.index <= text.length + 1 &&
        m.index + m[0].length > text.length &&
        isLandline(all, m.index, m[0]) &&
        !isLandline(text, m.index, text.slice(m.index)),
    );
  });

/**
 * Unit codes, unless more digits follow than a short price has: together they may be a phone or an account.
 * @param after the lines that come after this one: a phone may go on there
 */
function heldCodes(
  text: string,
  after: string,
  prices: readonly { at: number }[],
): { at: number; end: number }[] {
  return [...text.matchAll(UNIT_CODE)].flatMap((m) => {
    const end = m.index + m[0].length;
    const price = prices.find((p) => p.at >= end)?.at;
    const rest = price === undefined ? `${text.slice(end)}\n${after}` : text.slice(end, price);
    const run = new RegExp(`^(?:(?:${NUMBER_GAP}|\\s)*\\p{N})*`, "u").exec(rest)![0];
    return digitsOf(run.normalize("NFKC")).length > 4 ? [] : [{ at: m.index, end }];
  });
}

/**
 * Landlines typed without their area code: eight digits or more, or seven that begin as one does, however grouped. With
 * no block before it, «2503 850 triệu» is still taken for one.
 */
const maskLandlines = (text: string): string =>
  text.replace(RUN, (run: string, at: number) => {
    const { length } = digitsOf(run);
    const priced = /[.,]\d+$/.test(run) && isUnitAndPrice(run, text.slice(at + run.length));
    return length >= 8 || (length === 7 && /^[2-9]/.test(run) && !priced)
      ? REDACT_MARKS.phone
      : run;
  });

/** The prices in full digits, which are the only ones a mask would take. */
function heldPrices(text: string): { at: number; end: number }[] {
  return pricesIn(text).filter(({ at, end }) => {
    if (!writtenAsPrice(text.slice(at, end).normalize("NFKC"))) return false;
    const before = text.slice(0, at);
    return !DIGIT_BEFORE.test(before) && !DIGIT_AFTER.test(text.slice(end));
  });
}

/**
 * Mask one line; the price in full stays as typed. `probe` is the same line with that price held out of sight, and
 * landlines still in it: what looks like one may be the first half of a longer number.
 * @param account an account is spoken of around it: then no price in full is told from one, and none stays
 */
function maskLine(raw: string, after: string, account: boolean): { shown: string; probe: string } {
  const text = raw
    .normalize("NFC")
    .replaceAll(HELD, " ")
    .replace(LOOSE_MAIL, REDACT_MARKS.email)
    .replace(LINK, LINK_MARK)
    .replace(BEHIND_LETTERS, (run: string, at: number, whole: string) =>
      isLandline(whole, at, run) ? REDACT_MARKS.phone : run,
    );
  if (account) {
    const probe = redactText(text);
    return { shown: probe.replace(LONG_NUMBER, REDACT_MARKS.account), probe };
  }
  const prices = heldPrices(text);
  const dates = [...text.matchAll(DATE)]
    .map((m) => ({ at: m.index, end: m.index + m[0].length }))
    .filter(
      ({ at, end }) => !DIGIT_BEFORE.test(text.slice(0, at)) && !DIGIT_AFTER.test(text.slice(end)),
    );
  const held = [...prices, ...dates, ...heldCodes(text, after, prices)].sort((a, b) => a.at - b.at);
  let rest = "";
  let from = 0;
  for (const { at, end } of held) {
    rest += text.slice(from, at) + HELD;
    from = end;
  }
  const probe = redactText(rest + text.slice(from));
  if (probe.split(HELD).length - 1 !== held.length) {
    const all = redactText(text);
    return { shown: maskLandlines(all), probe: all };
  }
  let i = 0;
  const shown = maskLandlines(probe).replaceAll(HELD, () => {
    const { at, end } = held[i++]!;
    return text.slice(at, end);
  });
  return { shown, probe };
}

const plain = (s: string): string =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").normalize("NFC");
const escape = (s: string): string => s.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");

// What an address book writes around a name: «Chị [Tên] chủ nhà», «[Tên] sale», «Công ty [Tên]».
const FORMS_OF_ADDRESS = "anh chị cô chú ông bà em bác dì cậu cháu mr ms mrs".split(" ");
const TRADE = (
  "khách hàng|chủ nhà|môi giới|cần bán|cho thuê|căn hộ|công ty|văn phòng|khách|chủ|nhà|sale|bđs|bds|zalo|bán|thuê|mua" +
  "|căn|sàn|phòng|toà"
).split("|");
// Without marks these read as words of an answer: «van giu gia», «thu 6», «nam sau», «hai ty».
const ORDINARY = new Set(
  (
    "an ba ban bao bay binh bon bot can cao cha chi chin cho chu co coc con cong cuoi da dan dang dao dat de den di dinh " +
    "do doi don dong du dung duoc duong em gia giu goi ha hai han hang hanh hien hiep hoa hoan hoi hom hon hong " +
    "hung huy huong khach khanh khoa khong kia kim ky la lam lan len lien loan loi long luc ly mai man mau may minh " +
    "mo moi mot mua muoi my nam nay nga ngay nghi ngoc ngung nha nhan nhat nhu ninh no o oanh on phat phong phu phuc " +
    "phuong qua quan quang quy quyen quynh ra re roi san sang sau so son sua tai tam tan tang tao tet thach thai " +
    "than thang thanh thao the thi thien thoi thu thua thue thuan thuy tien tiep tin tinh to toan toi tra trang tri " +
    "trong tron tru trung truoc truong tu tuan tuyen tuyet ty va vay van ve vi viec viet vinh vo voi vu vui xe xem " +
    "xong xuan y yen"
  ).split(" "),
);
const ADDRESS =
  "(?:anh|chị|chi|cô|chú|chu|ông|ong|bà|bác|bac|dì|cậu|cau|em|cháu|chau|tên|ten|co|ba|di|a|c|e)[\\s.:,-]+";
const NUMBER_WORD =
  /^(?:mot|mốt|hai|ba|bốn|bon|tư|tu|năm|nam|lăm|lam|sáu|sau|bảy|bay|tám|tam|chín|chin|mười|muoi)$/iu;
const UNIT_BEFORE = /(?:tỷ|tỉ|ty|ti|tỏi|toi|triệu|trieu|tr|củ|cu) $/iu;
const UNIT_AFTER = /^ (?:tỷ|tỉ|ty|ti|tỏi|toi|triệu|trieu|tr|củ|cu)(?!\p{L})/iu;

/** Names that are also verbs of an answer, where they stand as one: «hạ giá còn 4 tỷ», «cọc không thành rồi». */
const MEANT_BEFORE = /(?<!\p{L})(?:không|ko|k|chưa|hoàn) $/iu;
const MEANT_AFTER = /^ (?:giá|xuống|còn|thêm|bớt|tiếp)(?!\p{L})/iu;

/** «công ty», «văn phòng»: words of the trade, where the name «Công» or «Văn» is meant everywhere else. */
const TRADE_AFTER: Readonly<Record<string, RegExp>> = {
  công: /^ (?:ty|chứng|trình|việc|viên|nhân|nhận|tác|an|sức|khai|cộng|bằng)(?!\p{L})/iu,
  văn: /^ (?:phòng|bản|hoá)(?!\p{L})/iu,
};

const lower = (s: string): string => s.toLocaleLowerCase("vi");
const hasMarks = (s: string): boolean => plain(s) !== s.normalize("NFC");

/** One name is typed two ways: with the mark on either vowel of an open «oa», «oe», «uy». */
function spellings(word: string): string[] {
  const m =
    /^(.*?)([ou])([\u0300\u0301\u0303\u0309\u0323]?)([aey])([\u0300\u0301\u0303\u0309\u0323]?)$/u.exec(
      word.normalize("NFD"),
    );
  if (!m || !/^(?:oa|oe|uy)$/.test(m[2]! + m[4]!) || /q$/.test(m[1]!)) return [word];
  const mark = m[3]! + m[5]!;
  return [m[1]! + m[2]! + mark + m[4]!, m[1]! + m[2]! + m[4]! + mark].map((s) =>
    s.normalize("NFC"),
  );
}

const KNOWN_FORMS = new Set(FORMS_OF_ADDRESS.map(plain));

interface NameWords {
  /** Masked wherever they stand. */
  anywhere: Set<string>;
  /** Masked where a person is spoken of: after a form of address, before «đây». */
  addressed: Set<string>;
  /** Typed without marks they read as ordinary words: masked like `addressed`, and anywhere in a line with marks. */
  unmarked: Set<string>;
}

/** The words of a name without what an address book adds at either end. */
function core(words: readonly string[], marked: boolean): string[] {
  const same = (typed: string, known: string) =>
    spellings(typed).includes(known) || (!marked && typed === plain(known));
  const trades = TRADE.map((t) => t.split(" "));
  let left = [...words];
  for (let before = -1; before !== left.length && left.length > 1;) {
    before = left.length;
    if (FORMS_OF_ADDRESS.some((a) => same(left[0]!, a))) left = left.slice(1);
    for (const t of trades) {
      if (left.length > t.length && t.every((w, i) => same(left[i]!, w)))
        left = left.slice(t.length);
      const from = left.length - t.length;
      if (from > 0 && t.every((w, i) => same(left[from + i]!, w))) left = left.slice(0, from);
    }
  }
  return left;
}

function wordsOfNames(names: Names): NameWords {
  const of: NameWords = { anywhere: new Set(), addressed: new Set(), unmarked: new Set() };
  const put = (set: Set<string>, words: readonly string[]) => {
    let all = [""];
    for (const w of words) all = spellings(w).flatMap((s) => all.map((a) => (a ? `${a} ${s}` : s)));
    for (const s of all) set.add(s);
  };
  const known = new Set([...FORMS_OF_ADDRESS, ...TRADE.flatMap((t) => t.split(" "))]);
  for (const name of [...names.owner, ...names.company])
    // «Anh [Tên] S1.01-0905»: a word with a digit is a code, and parts two names.
    for (const part of name.normalize("NFC").split(/\S*\p{N}\S*|[^\p{L}\p{M}\s]+/u)) {
      const all = lower(part).split(/\s+/).filter(Boolean);
      const marked = hasMarks(part);
      const words = core(all, marked);
      // The whole name, and every shorter way to say its end: «Nguyễn Thị Thử Mẫu», «Thử Mẫu», «Mẫu». What was taken
      // for a trade word may be the name itself («tran phong»), so the entry as it stands is masked too.
      for (const said of [words, all])
        for (let i = 0; i < said.length - 1; i += 1) {
          put(of.anywhere, said.slice(i));
          of.anywhere.add(plain(said.slice(i).join(" ")));
        }
      for (const last of new Set([words.at(-1), all.at(-1)])) {
        if (last === undefined || last.length < 2) continue;
        const bare = plain(last);
        if (last in TRADE_AFTER) put(of.anywhere, [last]);
        else if (known.has(last) || (!marked && [...known].some((k) => plain(k) === last)))
          of.addressed.add(last);
        else if (last !== bare) put(of.anywhere, [last]);
        if (last === bare && !known.has(last))
          (ORDINARY.has(bare) ? of.unmarked : of.anywhere).add(bare);
        else if (last !== bare) (ORDINARY.has(bare) ? of.addressed : of.anywhere).add(bare);
      }
      // Any other word of the name is one only after a form of address: «chị [Tên]» of «Chị [Tên] vợ anh …».
      for (const w of all) if (w.length > 1 && !known.has(w) && w !== "thị") put(of.addressed, [w]);
    }
  return of;
}

const oneOf = (words: Iterable<string>): string =>
  [...words]
    .sort((a, b) => b.length - a.length)
    .map((w) => escape(w).replaceAll(" ", "[\\s_.-]+"))
    .join("|");

function maskNames(text: string, { anywhere, addressed, unmarked }: NameWords): string {
  const START = "(?<![\\p{L}\\p{M}\\p{N}])";
  const END = "(?![\\p{L}\\p{M}\\p{N}])";
  const everywhere = hasMarks(text.replace(new RegExp(MARK, "gu"), ""))
    ? new Set([...anywhere, ...unmarked])
    : anywhere;
  // Whole names first: «Ngọc [Tên]» would leave half of one.
  const wholes = oneOf([...anywhere].filter((w) => w.includes(" ")));
  const spoken = oneOf(new Set([...addressed, ...unmarked]));
  return text
    .split(MARK)
    .map((piece, i) => {
      if (i % 2 === 1) return piece;
      let out = piece;
      if (wholes)
        out = out.replace(new RegExp(`${START}(?:${wholes})${END}`, "giu"), REDACT_MARKS.name);
      if (spoken)
        out = out
          .replace(
            new RegExp(`${START}(${ADDRESS})(?:${spoken})${END}`, "giu"),
            `$1${REDACT_MARKS.name}`,
          )
          .replace(
            new RegExp(`${START}(?:${spoken})(?=[\\s,]+(?:đây|day|nè|ne)${END})`, "giu"),
            // «anh đây», «chị đây» name nobody.
            (found: string) => (KNOWN_FORMS.has(plain(lower(found))) ? found : REDACT_MARKS.name),
          );
      if (everywhere.size > 0)
        out = out.replace(
          new RegExp(`${START}(?:${oneOf(everywhere)})${END}`, "giu"),
          (found: string, at: number, whole: string) => {
            const before = whole.slice(0, at);
            const after = whole.slice(at + found.length);
            // «4 tỷ năm», «năm tỷ» with an owner called Năm: a number, not a person.
            const number =
              NUMBER_WORD.test(found) && (UNIT_BEFORE.test(before) || UNIT_AFTER.test(after));
            const verb =
              (lower(found) === "thành" && MEANT_BEFORE.test(before)) ||
              (lower(found) === "hạ" && MEANT_AFTER.test(after)) ||
              TRADE_AFTER[lower(found)]?.test(after);
            return number || verb ? found : REDACT_MARKS.name;
          },
        );
      return out;
    })
    .join("");
}

/** The end of the question, where it asks; a mark is never cut in two. */
function lastOf(text: string, room: number): string {
  if (text.length <= room) return text;
  let from = text.length - room;
  for (const m of text.matchAll(new RegExp(MARK, "gu")))
    if (m.index < from && m.index + m[0].length > from) from = m.index + m[0].length;
  return text.slice(from).replace(/^[\uDC00-\uDFFF]/, "");
}

const digitsOf = (s: string): string => s.replace(/\D/g, "");

/** The request as it leaves, or null when the answer is too long to be read whole, or a number stays in doubt. */
export function outgoing(burst: BurstWords, names: Names): Outgoing | null {
  const typed = [burst.asked ?? "", ...burst.said];
  if (namesAccessCode([...burst.above.slice(-BESIDE), ...burst.before, ...typed])) return null;
  const account = namesAccount([...burst.above, ...typed]);
  const leaving = asTypedDigits(typed, account);
  const lines = leaving.map((line, i) => maskLine(line, leaving.slice(i + 1).join("\n"), account));
  // Last look, over all lines as one text: a phone sent in two messages, an account under its label.
  const together = lines.map((l) => l.probe).join("\n");
  if (digitsOf(redactText(together)) !== digitsOf(together)) return null;
  // The owner's own lines alone: a unit asked about and a price that answers are no landline.
  if (landlineInPieces(burst.said)) return null;
  const own = lines.slice(1).map((l) => l.probe);
  if (maskLandlines(own.join("\n")) !== own.map(maskLandlines).join("\n")) return null;
  // What is still a long number after the masks was sent in pieces.
  if (
    account &&
    lines
      .map((l) => l.shown)
      .join("\n")
      .search(LONG_NUMBER) >= 0
  )
    return null;

  const words = wordsOfNames(names);
  const [question, ...said] = lines.map((l) => maskNames(l.shown, words));
  const length = said.reduce((n, s) => n + s.length, 0);
  if (length > LEAVING.all) return null;
  const asked = lastOf(question!, Math.min(LEAVING.asked, LEAVING.all - length));
  return { asked: asked === "" ? null : asked, said };
}
