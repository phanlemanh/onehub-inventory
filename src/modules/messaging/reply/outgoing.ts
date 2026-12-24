// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7): what of an answer may leave the company for the reading. The one redaction
// rule of the product (imports/redact.ts) masks phones, accounts, mails and names; this file adds what a chat needs:
// links, the names of the owner and of the company's people in any case, and prices written in full, which that rule
// would take for accounts. What is lost when in doubt is a price, never a phone. It takes names and text and nothing
// else, so no fact of the book can reach it. Declared limits: a third person's name in small letters, and a number
// spelled in words or split by words.
import { NUMBER_GAP, REDACT_MARKS, redactText } from "@/modules/imports";
import { foldWords, pricesIn } from "@/modules/listings";

import type { BurstWords } from "./burst";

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
const BANK_BEFORE = /(?:bank|ngan hang|vcb|tcb|cccd|cmnd|can cuoc)[^a-z0-9]*$/;
/** Stands for a price while the rest is masked: a letter without case, so no number and no name runs across it. */
const HELD = "ǂ";

/** Whether the words end in one that names an account: the redaction rule is asked, not copied. */
const namesAccount = (before: string): boolean =>
  !redactText(`${before.slice(-40)}123456`).endsWith("123456") ||
  BANK_BEFORE.test(foldWords(before.slice(-40)));

/** The prices in full digits, which are the only ones the redaction rule would mask. */
function heldPrices(text: string): { at: number; end: number }[] {
  return pricesIn(text).filter(({ at, end }) => {
    const shown = text.slice(at, end).normalize("NFKC");
    if (!FULL_PRICE.test(shown)) return false;
    const digits = shown.replace(/\D/g, "");
    if (!digits.endsWith("00000")) return false;
    if (digits.startsWith("84") && digits.length === 11) return false; // a phone with the country in front
    const before = text.slice(0, at);
    return (
      !DIGIT_BEFORE.test(before) && !DIGIT_AFTER.test(text.slice(end)) && !namesAccount(before)
    );
  });
}

/** Mask one line; the price in full stays as typed. `probe` is the same line with that price held out of sight. */
function maskLine(raw: string): { shown: string; probe: string } {
  const text = raw.normalize("NFC").replaceAll(HELD, " ").replace(LINK, LINK_MARK);
  const held = heldPrices(text);
  let rest = "";
  let from = 0;
  for (const { at, end } of held) {
    rest += text.slice(from, at) + HELD;
    from = end;
  }
  const probe = redactText(rest + text.slice(from));
  if (probe.split(HELD).length - 1 !== held.length) {
    const all = redactText(text);
    return { shown: all, probe: all };
  }
  let i = 0;
  const shown = probe.replaceAll(HELD, () => {
    const { at, end } = held[i++]!;
    return text.slice(at, end);
  });
  return { shown, probe };
}

const plain = (s: string): string =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").normalize("NFC");
const escape = (s: string): string => s.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");

// Words of an address book that are nobody's name: «Chị [Tên] chủ nhà», «[Tên] sale».
const NOT_NAMES = new Set(
  (
    "anh chi co chu ong ba em bac di cau mr ms mrs chu nha can ho moi gioi sale bds ban thue mua san phong toa " +
    "van zalo khach hang cong ty"
  ).split(" "),
);
// Without marks these read as words of an answer: «van giu gia», «thu 6», «nam sau», «hai ty».
const ORDINARY = new Set(
  (
    "an ba ban bao bay binh bon bot can cao cha chi chin cho chu co coc con cuoi da dan dang dao dat de den di dinh " +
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

interface NameWords {
  /** Masked wherever they stand. */
  anywhere: Set<string>;
  /** Masked after a form of address only. */
  addressed: Set<string>;
}

function wordsOfNames(names: Names): NameWords {
  const anywhere = new Set<string>();
  const addressed = new Set<string>();
  for (const name of [...names.owner, ...names.company])
    for (const part of name.normalize("NFC").split(/[^\p{L}\p{M}\s]+/u)) {
      const all = part.toLocaleLowerCase("vi").split(/\s+/).filter(Boolean);
      // A form of address or a trade word at either end is no part of the name; in the middle it is («Thị Hà An»).
      let from = 0;
      let to = all.length;
      while (from < to - 1 && NOT_NAMES.has(plain(all[from]!))) from += 1;
      while (to > from + 1 && NOT_NAMES.has(plain(all[to - 1]!))) to -= 1;
      const words = all.slice(from, to);
      if (words.length === 0) continue;
      // The whole name, and every shorter way to say its end: «Nguyễn Thị Thử Mẫu», «Thử Mẫu», «Mẫu».
      for (let i = 0; i < words.length; i += 1) {
        const tail = words.slice(i).join(" ");
        const bare = plain(tail);
        if (i < words.length - 1) {
          anywhere.add(tail);
          anywhere.add(bare);
        } else if (tail.length > 1) {
          anywhere.add(tail);
          if (bare !== tail) (ORDINARY.has(bare) ? addressed : anywhere).add(bare);
        }
      }
    }
  return { anywhere, addressed };
}

const oneOf = (words: Set<string>): string =>
  [...words]
    .sort((a, b) => b.length - a.length)
    .map((w) => escape(w).replaceAll(" ", "[\\s_.-]+"))
    .join("|");

function maskNames(text: string, { anywhere, addressed }: NameWords): string {
  const START = "(?<![\\p{L}\\p{M}\\p{N}])";
  const END = "(?![\\p{L}\\p{M}\\p{N}])";
  return text
    .split(MARK)
    .map((piece, i) => {
      if (i % 2 === 1) return piece;
      let out = piece;
      if (addressed.size > 0)
        out = out.replace(
          new RegExp(`${START}(${ADDRESS})(?:${oneOf(addressed)})${END}`, "giu"),
          `$1${REDACT_MARKS.name}`,
        );
      if (anywhere.size > 0)
        out = out.replace(
          new RegExp(`${START}(?:${oneOf(anywhere)})${END}`, "giu"),
          (found: string, at: number, whole: string) =>
            // «4 tỷ năm», «năm tỷ» with an owner called Năm: a number, not a person.
            NUMBER_WORD.test(found) &&
            (UNIT_BEFORE.test(whole.slice(0, at)) ||
              UNIT_AFTER.test(whole.slice(at + found.length)))
              ? found
              : REDACT_MARKS.name,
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
  const lines = [burst.asked ?? "", ...burst.said].map(maskLine);
  // Last look, over all lines as one text: a phone sent in two messages, an account under its label.
  const together = lines.map((l) => l.probe).join("\n");
  if (digitsOf(redactText(together)) !== digitsOf(together)) return null;

  const words = wordsOfNames(names);
  const [question, ...said] = lines.map((l) => maskNames(l.shown, words));
  const length = said.reduce((n, s) => n + s.length, 0);
  if (length > LEAVING.all) return null;
  const asked = lastOf(question!, Math.min(LEAVING.asked, LEAVING.all - length));
  return { asked: asked === "" ? null : asked, said };
}
