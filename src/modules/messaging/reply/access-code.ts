// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7): whether an answer may hold what opens a home: the code of a door, a
// password. Such a code looks like any other short number or word, so none is masked: where one is spoken of, nothing of
// the answer leaves. All that is lost is a suggestion.

const DOOR = "(?:cua|cong|khoa|ket|hop (?:khoa|chia|key))";
/** Said without marks or capitals. */
const SPOKEN = new RegExp(
  `(?<!\\p{L})(?:${[
    `(?:ma|day so) (?:so )?(?:(?:cua|mo|cai|dat) )?(?:${DOOR}|vao|ra vao|thang may|pin|bao mat|bao ve|an ninh|xac (?:nhan|thuc|minh)|dang nhap|truy cap|kich hoat|otp|wi-?fi)`,
    "ma(?: so)?(?: moi)?(?: la| day)? ?[:=]? ?\\d{3,}",
    "(?:mat|m) ?khau|mat ?ma|pass ?(?:word|code|key)|pwd|pw|key ?code|otp|code|pin (?:cua|cong|khoa|la|\\d{3,})",
    // Also «to hand over a lease», and «we».
    "pass(?! (?:lai|coc|hop dong|hd|can|gap|cho|nhuong|noi that|luon|het|bot)(?!\\p{L}))|pas (?:cua|cong|khoa|la|nha)",
    `mk(?= ?(?:${DOOR}|la|wi-?fi|may|vao|nha|phong|[:=]|\\d{3,}))`,
    "(?:bam|an|nhap|go|quay) (?:so|ma|phim)|(?:bam|nhap) \\d{3,}",
    "wi-?fi ?(?:la|ten|[:=]|\\d)",
    // The number itself, beside what it opens, unless it is money.
    `${DOOR}(?:[^\\p{L}\\p{N}]+(?:so|la|day|khu|nha|phong|chinh|truoc|sau|tren|duoi|ngoai|moi|nhe|em|chi|anh)){0,3}[^\\p{L}\\p{N}]*` +
      "\\d{4,8}(?![\\p{L}\\p{N}]|[.,]\\d|\\s?(?:ty|tr|trieu)(?!\\p{L}))",
  ].join("|")})(?!\\p{L})`,
  "u",
);
/** As it is keyed in: a star or a hash at either end. */
const KEYED = /(?<![\p{L}\p{N}])(?:\*\d{3,}|\d{3,}\s?[#*])/u;

/** «mà», «của», «công»: common words that without their marks would read as «mã», «cửa», «cổng». */
const OTHER_WORDS = /(?<!\p{L})(?:mà|của|công)(?!\p{L})/gu;

export function namesAccessCode(lines: readonly string[]): boolean {
  const text = lines
    .join("\n")
    .normalize("NFKC")
    .replace(/\p{Cf}/gu, "")
    .toLowerCase()
    .normalize("NFC")
    .replace(OTHER_WORDS, "-")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/\s+/gu, " ");
  return SPOKEN.test(text) || KEYED.test(text);
}
