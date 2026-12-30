// The rule of the row's second round (commit 2138086ae), copied word for word from src/modules/imports/targets.ts: what it
// dropped and a later rule lets in must be an ordinary word written in ten-thuong.json, so a fix one way opens nothing.
import { fold } from "@/modules/company-config";

/**
 * Headers of the owner's name or a phone: those go on the unit's record (row 11b), never into this import (Hỏi-12). A
 * header is read by its folded words: any phrase below as whole words anywhere in it, so «SĐT chủ nhà», «Họ tên chủ nhà»,
 * «Số ĐT», «Phone» are caught while «DT» (living area) and «Ghi chú» are not.
 */
const OWNER_PHRASES = [
  // phones and other ways to reach a person
  "sdt",
  "so dt",
  "dt chu",
  "dt cn",
  "dien thoai",
  "phone",
  "tel",
  "mobile",
  "zalo",
  "lien he",
  "lien lac",
  // the owner by name
  "chu nha",
  "ten chu",
  "so chu",
  "chu can",
  "chu so huu",
].map(fold);

/** Whole headers that name a person on their own («Tên», «Họ tên»): not as words inside a longer header. */
const OWNER_WHOLE = new Set(["ten", "ho ten", "ho va ten"]);

/** Whether a folded header names the owner or a phone (see OWNER_PHRASES). */
function isOwnerFolded(folded: string): boolean {
  const bare = folded.replace(/[^a-z0-9]+/g, " ").trim();
  if (OWNER_WHOLE.has(bare)) return true;
  const padded = ` ${bare} `;
  return OWNER_PHRASES.some((p) => padded.includes(` ${p} `));
}

// What a header may hold that nobody sees: the characters Unicode calls ignorable, format or control, by their class and
// never by a list; a tab and a line break stay, they part two words.
const UNSEEN = /(?![\t\n\r])[\p{DI}\p{Cf}\p{Cc}]/gu;
/** Excel writes a character its XML cannot hold as its code: «_x000D_» is a carriage return. */
const EXCEL_CODE = /_x([0-9a-f]{4})_/gi;

/** A header as a person reads it: compatible forms and Excel's codes read, what nobody sees dropped, «Ð» read as «Đ». */
function cleanHeader(header: string): string {
  return header
    .normalize("NFKC")
    .replace(EXCEL_CODE, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(UNSEEN, "")
    .replace(/[Ðð]/g, "đ");
}

// Typed without marks, «chu» and what follows may be one ordinary word («Ten chuong trinh», «So chua ban», «Ghi chu nhap
// lieu») or the owner and a name or a room («Ten chu An», «Chu nha P1203»). It is the owner's unless one of the words
// below follows: a column dropped by mistake is named on the screen, a stored name is not. A marked letter is no letter
// of these patterns, so «Tên chuẩn» and «Chủ nhận» never reach them.
const ORDINARY_CHU = [
  "ong (?:trinh|trai|nuoi|cua|muc|heo|lon|ga|vit|bo|trau|de|chim)",
  // «a» is also short for «anh» («So chu a Thanh»), so a word that is a name too needs the one after it.
  "a (?:ban|coc|co|vat|gom|lay|goi|xem|kiem|thue|bao gom|tinh thue|thanh (?:toan|ly)|xac (?:nhan|minh)|nhan (?:nha|coc|tien)|giao dich|cho thue|hoan thien|dat coc|cap nhat|tra tien)",
  "yen (?:nhuong|khoan|doi|giao|den|vien|muc|tien)",
  "c (?:nang|vu|danh|nghiep)",
].join("|");
const BARE_CHU = new RegExp(`chu(?=a|on|yen|c)(?!(?:${ORDINARY_CHU})(?!\\p{L}))`, "giu");
const ORDINARY_NHA = [
  "p (?:lieu|hang|kho|tay|them|boi)(?!\\p{L})",
  "n (?:ve|xet|biet|dang|coc|tien|ban)(?!\\p{L})",
  "c (?:hen|no|nho|viec|lai)(?!\\p{L})",
  "y cam(?!\\p{L})",
].join("|");
const BARE_CHU_NHA = new RegExp(`(chu ?nha)(?=\\p{L})(?!${ORDINARY_NHA})`, "giu");
// With their marks these are nobody else's: «Chủ nhận», «Chú cảnh quan» and «Liền hẻm» carry other marks.
const MARKED = /(chủ ?nhà|chủ ?căn|liên ?hệ|liên ?lạc)(?=\p{L})/giu;
// «Chủ nhân» on its own is the owner; «Phòng chủ nhân» and «Khu chủ nhân» are parts of the house.
const MASTER = /^\P{L}*chủ ?nhân(?!\p{L}| ?viên)|(?:của|địa ?chỉ|thông ?tin) ?chủ ?nhân/iu;
// «HSĐT», «TSĐT» and «CSĐT» are files and bodies of the state; after two letters or a word it is the phone («KHSĐT»).
const MARKED_PHONE =
  /(?<!(?<!\p{L}|(?<!\p{L})\p{L}[./_-])[htc])(sđt)|(?<=(?<!\p{L})\p{L}[./_-]\p{L})(sdt)/giu;
// «HSĐT chủ đầu tư» is a file; «HSĐT chủ» with nothing of that kind after it is «H» and the owner's phone.
const PHONE_OF =
  /(?<=(?<!\p{L})[htc])(s[đd]t)(?= ?(?:chủ(?!ng)|chu(?!\p{L}))(?! (?:[đd][aầ]u t[uư]|tr[iìuư]|quy[eề]n|[đd][oộ]ng)))/giu;
/**
 * The breaks a dropped space leaves to be seen: a capital after a small letter («EmailSĐT»), the end of «chủ», which no
 * Vietnamese syllable goes on from but «chủng» («Tên chủông»), and the phrases above with their marks and without.
 */
const breakWords = (clean: string) =>
  clean
    .replace(PHONE_OF, " $1 ")
    .replace(/(\p{Ll})(?=\p{Lu})/gu, "$1 ")
    .replace(/(chủ)(?=\p{L})(?!ng(?:đ|[^aeiouyà-ỹ]|$))/giu, "$1 ")
    .replace(BARE_CHU, "$& ")
    .replace(BARE_CHU_NHA, "$1 ")
    .replace(MARKED, "$1 ")
    .replace(MARKED_PHONE, " $& ");

/** The words of a header, folded, one space apart. A run of digits is the word «#»: a wall no phrase crosses. */
const wordsOf = (header: string) =>
  fold(header)
    .replace(/[0-9]+/g, " # ")
    .replace(/[^a-z#]+/g, " ")
    .trim();
const lettersOf = (words: string) => words.replace(/[ #]/g, "");

// Phrases no ordinary word holds, found anywhere, with their spaces or without.
const ANYWHERE = /dien ?thoai|chu ?so ?huu|phone|mobile|zalo/;
const LONGEST_WORD = 12;

/**
 * What is glued to one side of a phrase. `wholeBut(k)`: whether its letters are whole pieces once the k nearest the
 * phrase are taken away, so that `wholeBut(0)` says they are whole pieces themselves.
 */
type Glued = (letters: string, wholeBut: (k: number) => boolean) => boolean;
interface Bounded {
  find: RegExp;
  /** The letters each letter of the phrase may be typed as: with its mark, without its tone, «ủ» as «ũ», or bare. */
  typedAs: readonly string[];
  /** Whether what is glued before the phrase, or after it, makes an ordinary word of it. */
  ordinaryBefore: Glued;
  ordinaryAfter: Glued;
}
const never: Glued = () => false;
const TONES = /[\u0300\u0301\u0303\u0309\u0323]/g;
const bounded = (phrase: string, ordinaryBefore: Glued, ordinaryAfter: Glued): Bounded => ({
  find: new RegExp(`(?=(${fold(phrase).replaceAll(" ", " ?")}))`, "g"),
  typedAs: [...phrase.replaceAll(" ", "")].map(
    (c) =>
      c +
      c.normalize("NFD").replace(TONES, "").normalize("NFC") +
      c.normalize("NFD").replace("\u0309", "\u0303").normalize("NFC") +
      fold(c),
  ),
  ordinaryBefore,
  ordinaryAfter,
});
/** «HSĐT», «TSĐT», «CSĐT» are files and bodies of the state; «S DTXD» is an area, its space dropped. */
const NOT_A_PHONE = /^(?:[htc]sdt|sdtxd)$/;
/** Exactly these letters: «HSĐT» is a file, «khachSĐT», «TENANTSDT» and «SốHSĐT» are a phone. */
const exactly =
  (...words: readonly string[]): Glued =>
  (letters) =>
    words.includes(letters);
/** «Tên chung cư»: the phrase ends inside a longer syllable, with whole pieces after it; «Ten chu Nga» is not one. */
const goesOnTo =
  (end: string): Glued =>
  (letters, wholeBut) =>
    !wholeBut(0) && letters.startsWith(end) && wholeBut(end.length);
// «chu» without its mark goes on to «chưa bán», «chuyển nhượng», «chức năng», which ORDINARY_CHU has asked for already,
// and to «chuẩn» and «chung». With its mark, «chủ» is parted from what follows before this rule reads it.
const CHU_AND_VOWEL = ["a", "ong", "yen"];
const afterChu: Glued = (letters, wholeBut) =>
  CHU_AND_VOWEL.some((end) => letters.startsWith(end) && wholeBut(end.length)) ||
  goesOnTo("c")(letters, wholeBut) ||
  goesOnTo("ng")(letters, wholeBut);
const DEVELOPER = exactly("c", "k");
/**
 * Phrases an ordinary header may hold by chance once its spaces are gone. What is glued to one keeps it the owner's
 * unless it makes an ordinary word: a word nobody thought of («SĐTKH», «Sheetsđt») must not let a phone through.
 */
const BOUNDED = [
  // «HSĐT», «TSĐT», «CSĐT» as whole words (see hasBoundedPhrase); «DTXD», «DTSD», «ĐTM», «CNTT», «CNQSD», «CNC».
  bounded("sđt", never, never),
  bounded("số đt", never, never),
  bounded("đt cn", DEVELOPER, exactly("qsd", "qsdd")),
  bounded("đt chủ", DEVELOPER, afterChu),
  bounded("tên chủ", never, afterChu),
  bounded("số chủ", never, afterChu),
  // Typed without marks: «Chu nhat», «Ghi chu nhanh», and what ORDINARY_NHA lets through; «Lien hem»; «Lien lach».
  bounded("chủ nhà", never, (letters, wholeBut) =>
    ["n", "p", "c", "y"].some((end) => goesOnTo(end)(letters, wholeBut)),
  ),
  bounded("liên hệ", never, never),
  bounded("chủ căn", never, never),
  bounded("liên lạc", never, never),
];
// The same phrases typed letter by letter: «S.Đ.T», «C h ủ n h à».
const SPELLED =
  /(?:^| )(?:s d t|c h u n h a|d i e n t h o a i|t e n c h u|s o c h u|c h u c a n|l i e n h e)(?: |$)/;
// «Tel» on its own or glued to words («Telkhách», «KháchTel»), never the start of «Telegram». Read before folding:
// «Giá thực tếL1» holds «tếL».
const TEL = /tel|Tel|TEL/g;
/** «Telegram», «Telesale» and what else goes on from «tele»; «TelEmail» does not. */
const TELE = /^e(?:gram|sale|vis|com|mark|port|work)/iu;
/** What stands before «tel» in a word that ends in it, as typed: «Hộtel» is «hộ» and «tel», «Hotel» is not. */
const ENDS_IN_TEL = /^(?:ho|hos|mo|condo|novo|office|sofi|apart?(?:o|ho)|car|pas|mat|man|in)$/i;
// Only so much of a cell is read for it, so a cell of thousands of letters costs no more than a header.
const MOST_TELS = 20;
const LONGEST_BEFORE_TEL = 60;
function holdsTel(clean: string): boolean {
  return [...clean.matchAll(TEL)].slice(0, MOST_TELS).some(({ index }) => {
    const [before] = /\p{L}*$/u.exec(clean.slice(Math.max(0, index - LONGEST_BEFORE_TEL), index))!;
    const rest = clean.slice(index + "tel".length, index + LONGEST_BEFORE_TEL);
    return !(ENDS_IN_TEL.test(before) && !/^\p{L}/u.test(rest)) && !TELE.test(rest);
  });
}

const SYLLABLE =
  "(?:ngh|ng|nh|gh|gi|kh|ph|qu|th|tr|ch|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(?:ch|ng|nh|[cmnpt])?";
const PIECE = new RegExp(`^(?:sdt|dt|stk|${SYLLABLE})$`);
const LONGEST_PIECE = 9;

/**
 * Where a glued word can be cut so that the letters on one side are whole pieces: Vietnamese syllables, «sđt», «đt»,
 * «stk», or «cn» at the end. `before(i)` speaks of the first i letters, `after(i)` of the letters from i on. One pass each
 * way, whatever the length: the same split as one nested expression held the server for 95 seconds on 119 letters.
 */
function cutsOf(word: string) {
  const n = word.length;
  const endsInCn = (i: number) => i >= 2 && word.slice(i - 2, i) === "cn";
  const left = [true];
  for (let i = 1; i <= n; i += 1) {
    left[i] = false;
    for (let j = Math.max(0, i - LONGEST_PIECE); j < i && !left[i]; j += 1)
      left[i] = left[j]! && PIECE.test(word.slice(j, i));
  }
  const right: boolean[] = [];
  right[n] = true;
  for (let i = n - 1; i >= 0; i -= 1) {
    right[i] = i === n - 2 && endsInCn(n);
    for (let j = i + 1; j <= Math.min(n, i + LONGEST_PIECE) && !right[i]; j += 1)
      right[i] = right[j]! && PIECE.test(word.slice(i, j));
  }
  return {
    before: (i: number) => left[i]! || (endsInCn(i) && left[i - 2]!),
    after: (i: number) => right[i]!,
  };
}

/** The words of a header with their marks kept, letter for letter beside `wordsOf`; undefined when the two do not match. */
function markedWords(text: string, words: string): string | undefined {
  const marked = text
    .toLowerCase()
    .replace(/[0-9]+/g, " # ")
    .replace(/[^\p{Script=Latin}#]+/gu, " ")
    .trim();
  return marked.length === words.length ? marked : undefined;
}

/** Whether one of the bounded phrases stands in the words, and nothing glued to it makes an ordinary word of it. */
function hasBoundedPhrase(text: string, words: string): boolean {
  const marked = markedWords(text, words);
  /** Whether the letters carry marks the phrase does not have, and go on: «Ghi chú nhắc hẹn», «Hồ sơ chụp ảnh». */
  const isAnotherWord = (from: number, to: number, typedAs: readonly string[]) => {
    if (marked === undefined) return false;
    const typed = [...marked.slice(from, to).replace(" ", "")];
    if (typed.some((c, i) => !typedAs[i]!.includes(c))) return true;
    // A bare «chu» and a marked vowel are one syllable: «Số chuột», «Tên chuỗi».
    return typed.at(-1) === "u" && /^[^\p{ASCII}đ]/u.test(marked.charAt(to));
  };
  const list = words.split(" ");
  // For every place of the text: the word it is in, and where that word starts.
  const wordAt: number[] = [];
  const startAt: number[] = [];
  let start = 0;
  list.forEach((word, k) => {
    startAt.push(start);
    for (let i = 0; i <= word.length; i += 1) wordAt[start + i] = k;
    start += word.length + 1;
  });
  const cuts = new Map<number, ReturnType<typeof cutsOf>>();
  const cutsAt = (k: number) => {
    const known = cuts.get(k) ?? cutsOf(list[k]!);
    cuts.set(k, known);
    return known;
  };
  return BOUNDED.some(({ find, typedAs, ordinaryBefore, ordinaryAfter }) => {
    for (const match of words.matchAll(find)) {
      const [from, to] = [match.index, match.index + match[1]!.length];
      const [first, last] = [wordAt[from]!, wordAt[to]!];
      const [left, right] = [from - startAt[first]!, to - startAt[last]!];
      // The rules look no further than one word away, so a cell of thousands of letters is not copied for each phrase.
      const head = list[first]!.slice(Math.max(0, left - LONGEST_WORD), left);
      const tail = list[last]!.slice(right, right + LONGEST_WORD);
      const beforeIt = (k: number) => k <= left && cutsAt(first).before(left - k);
      const afterIt = (k: number) =>
        right + k <= list[last]!.length && cutsAt(last).after(right + k);
      if (
        !(head !== "" && ordinaryBefore(head, beforeIt)) &&
        !(tail !== "" && (ordinaryAfter(tail, afterIt) || isAnotherWord(from, to, typedAs))) &&
        !(match[1] === "sdt" && NOT_A_PHONE.test(`${head}sdt${tail}`)) &&
        !(match[1]!.startsWith("dt ") && NOT_A_PHONE.test(`${head}dt`))
      )
        return true;
    }
    return false;
  });
}

const OWNER_WHOLE_GLUED = new Set([...OWNER_WHOLE].map(lettersOf));

// A merged heading that names the owner, matched whole: «Chủ đầu tư» (the developer) and «Ghi chú» also hold «chu».
const OWNER_HEADING =
  /^(?:(?:thong ?tin|tt) ?(?:cua ?|ve ?)?)?chu(?: ?(?:ho|dat|cu|moi|dai ?dien))?$/;
/** Columns that name a person only under such a heading: «Số» or «ĐT» on its own is a number or an area. */
const UNDER_OWNER_HEADING = new Set([
  ...OWNER_WHOLE_GLUED,
  ...["ho", "so", "dt", "didong", "somay", "tendt", "hotendt"],
]);

/** Whether a two-level header («Nhóm · Cột», as headersAt joins it) is a person's column under the owner's heading. */
function isUnderOwnerHeading(header: string): boolean {
  const at = header.lastIndexOf(" · ");
  if (at < 0) return false;
  const heading = wordsOf(header.slice(0, at)).replace(/[ #]+/g, " ").trim();
  return (
    OWNER_HEADING.test(heading) && UNDER_OWNER_HEADING.has(lettersOf(wordsOf(header.slice(at))))
  );
}

/**
 * Whether a header, as typed, names the owner or a way to reach them (AC-7 of nap-tep-ghep-cot-theo-chuan): the rule
 * above on the header as it is, then on the header as a person reads it, however its words are glued or spelled.
 */
export function roundTwoRule(header: string): boolean {
  if (isOwnerFolded(fold(header))) return true;
  const clean = cleanHeader(header);
  if (MASTER.test(clean)) return true;
  const parted = breakWords(clean);
  if (holdsTel(parted)) return true;
  return [clean, parted].some((text) => {
    if (isOwnerFolded(fold(text))) return true;
    const words = wordsOf(text);
    return (
      OWNER_WHOLE_GLUED.has(lettersOf(words)) ||
      ANYWHERE.test(words) ||
      SPELLED.test(words) ||
      hasBoundedPhrase(text, words) ||
      isUnderOwnerHeading(text)
    );
  });
}
