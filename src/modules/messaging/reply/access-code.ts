// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7): whether an answer may hold what opens a home: the code of a door, a
// password. Such a code looks like any other short number or word, so none is masked and none is looked for: where a word
// of one is spoken, nothing of the answer leaves. All that is lost is a suggestion.

const DOOR = "(?:cua|cong|khoa|ket|tu dien)";
const any = (of: readonly string[]) =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${of.join("|")})(?!\\p{L})`, "u");

/** Words that mean nothing else: enough by themselves, whatever stands around them and however the code is written. */
const SURE = any([
  `(?:ma|day) ?(?:so )?(?:(?:cua|mo|cai|dat|vao|ra) )?(?:${DOOR}|vao|ra vao|thang may|pin|bao mat|bao ve|an ninh|xac (?:nhan|thuc|minh)|dang nhap|truy cap|kich hoat|otp|wi ?fi)`,
  "(?:mat|m) ?khau|mat ?ma|pass ?(?:word|code|key)|pwd|pw|key ?code|otp|code|wi ?fi",
  `(?:hop|chia|the) ?(?:khoa|chia|key|tu|${DOOR})|van tay|smart ?lock`,
  // Also «to hand over a lease», and «we».
  "pass(?! (?:lai|coc|hop dong|hd|can|gap|cho|nhuong|noi that|luon|het|bot)(?!\\p{L}))",
  `(?:pas|pin|mk) (?:${DOOR}|la|vao|nha|phong|may)`,
  "(?:bam|an|nhap|go|quay) (?:so|ma|phim)",
  // A number right behind them, whatever is said of it after.
  "(?:ma|mk|pin|pas)(?: so)?(?: moi)?(?: la| day)? ?\\d{3,}|(?:bam|nhap) ?\\d{3,}",
]);

/** Words with another meaning too, as the side a door looks to: enough where a number stands that is said to be nothing. */
const MAYBE = any([
  DOOR,
  "ma|mk|pin|pas|bam|nhap|vao nha|ra vao|thang may|sanh|door|gate|lock|key",
]);
/** And where they are given a value, of letters as well: «khoá: …». */
const GIVEN = new RegExp(`(?<![\\p{L}\\p{N}])(?:${DOOR}|ma|mk|pin) ?[:=]`, "u");
/** As it is keyed in: a star or a hash at either end. */
const KEYED = /(?<![\p{L}\p{N}])(?:\*\s*\d{3,}|\d{3,}\s*[#*])/u;

/** «mà», «của», «công»: common words that without their marks would read as «mã», «cửa», «cổng». */
const OTHER_WORDS = /(?<!\p{L})(?:mà|của|công|cộng|kết)(?!\p{L})/gu;

/** What a number is said to be: a price, a size, a time, a unit of a block, a phone. Such a one opens nothing. */
const SAID_TO_BE: readonly RegExp[] = [
  /(?<![\p{L}\p{N}])[a-z]{1,3}\d{1,2}(?:[.-]\d{2})?-\d{2,4}[a-z]?\d{0,2}(?![\p{L}\p{N}])/gu,
  /(?<!\p{N})[1-9]\d{0,2}(?:[.,]\d{3}){2,3}(?![.,]?\d)/gu,
  /(?<![\p{L}\p{N}])\d{1,2}(?:[.,]\d+)? ?(?:ty|ti)(?: ?\d{1,3})?(?![\p{L}\p{N}])/gu,
  /(?<![\p{L}\p{N}])(?:\d{1,4}|\d[.,]\d{3}) ?(?:trieu|tr)(?: ?\d{1,3})?(?![\p{L}\p{N}])/gu,
  /(?<![\p{L}\p{N}])\d{1,3}(?:[.,]\d+)? ?(?:t|m2|m|met|thang|nam|ngay|%)(?: ?\d{1,3})?(?![\p{L}\p{N}])/gu,
  /(?<!\p{L})(?:can|toa|lo)(?: ho| so)? ?\d{1,4}[a-z]?(?![\p{L}\p{N}])/gu,
  // Not after a door: there the number may be what opens it.
  /(?<!(?<!\p{L})(?:cua|cong|khoa|ket|ma)(?!\p{L}).*)(?<!\p{L})(?:phong|tang)(?: so)? ?\d{1,4}[a-z]?(?![\p{L}\p{N}])/gsu,
  /(?<![\p{N}/-])(?:0?[1-9]|[12]\d|3[01])[/-](?:0?[1-9]|1[0-2])(?:[/-](?:20)?\d{2})?(?![\p{N}/-])/gu,
  /(?<!\p{N})(?:0|\+?84)(?:[ .-]?\d){9}(?!\p{N})/gu,
];
/** Three digits or more, however they are parted, or among letters; or a word that ends or starts with two. */
const A_NUMBER =
  /\p{N}(?:[\s.,:-]{0,3}\p{N}){2,}|(?=\p{L}*\p{N})(?:\p{L}*\p{N}){3,}|\p{L}{3,}\p{N}{2,}|\p{N}{2,}\p{L}{3,}/u;

export function namesAccessCode(lines: readonly string[]): boolean {
  const text = lines
    .join("\n")
    .normalize("NFKC")
    .replace(/\p{Cf}/gu, "")
    .toLowerCase()
    .normalize("NFC")
    .replace(OTHER_WORDS, "|")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d");
  // However a word is parted: «mat_khau», «m.khẩu».
  const words = text.replace(/[\s._\-/]+/gu, " ");
  const said = text.replace(/\s+/gu, " ");
  if (SURE.test(words) || SURE.test(said) || GIVEN.test(words) || KEYED.test(text)) return true;
  if (!MAYBE.test(words)) return false;
  // Line by line: the end of one number and the start of the next are not one number.
  return SAID_TO_BE.reduce((left, one) => left.replace(one, "|"), text)
    .split("\n")
    .some((line) => A_NUMBER.test(line));
}
