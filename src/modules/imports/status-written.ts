// Row NT-S (AC-3): which words of a file's status cell a listing's history may keep. The history only grows and every
// role of the company reads it, so nothing personal may reach it. No rule here looks for a name: names are written in
// more ways than a rule can list. A cell is kept only when each of its parts is one whole phrase of the closed list
// below; whatever else a cell holds is a word nobody has read, and the cell stays out. Pure and safe in the browser.
import { fold, label } from "@/modules/company-config";

import { VALUE_CONCEPTS } from "./targets";

/** The status phrases sheets use, with their marks, besides the labels of the statuses themselves. */
export const KNOWN_STATUS_PHRASES: readonly string[] = [
  ...[
    "đã cọc",
    "cọc rồi",
    "đã cọc rồi",
    "đặt cọc",
    "đã đặt cọc",
    "cọc",
    "chưa cọc",
    "deposit",
    "deposit paid",
  ],
  ...["đang giao dịch", "under offer", "pending", "closed"],
  ...[
    "đang thuê",
    "đã cho thuê",
    "đang cho thuê",
    "đã thuê",
    "thuê",
    "cho thuê",
    "chưa cho thuê",
    "chưa thuê",
  ],
  ...["for rent", "rented", "leased", "off market", "off"],
  ...[
    "đã bán",
    "bán rồi",
    "đã bán rồi",
    "chưa bán",
    "bán",
    "đang bán",
    "for sale",
    "sold",
    "sold out",
  ],
  ...[
    "còn",
    "còn hàng",
    "còn trống",
    "trống",
    "đang trống",
    "hết",
    "hết hàng",
    "vacant",
    "available",
    "active",
  ],
  ...["giữ chỗ", "đã giữ chỗ", "đang giữ chỗ", "tạm giữ", "reserved", "hold", "on hold", "held"],
  ...[
    "chưa mở bán",
    "mở bán",
    "đang mở bán",
    "tạm dừng",
    "ngừng bán",
    "dừng bán",
    "inactive",
    "withdrawn",
  ],
];

/** The words of a text in small letters and one encoding; a digit is a word like another, and no phrase holds one. */
const wordsOf = (text: string): string[] =>
  text
    .normalize("NFC")
    .toLocaleLowerCase("vi")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((w) => w !== "");

const PHRASES = [
  ...KNOWN_STATUS_PHRASES,
  ...Object.values(VALUE_CONCEPTS["Listing.standardStatus"] ?? {}).map((c) => label(c)),
].map((phrase) => wordsOf(phrase).map((typed) => ({ typed, plain: fold(typed) })));

/**
 * A part is typed with the phrase's own marks, or with none at all: «đặt cọc» or «dat coc», never «Đạt cọc» and never
 * «dat cọc», which may be a person called Đạt and a deposit.
 */
const isPhrase = (words: readonly string[]): boolean =>
  PHRASES.some(
    (phrase) =>
      phrase.length === words.length &&
      (phrase.every((p, i) => words[i] === p.typed) ||
        phrase.every((p, i) => words[i] === p.plain)),
  );

/** What parts a cell: a line break or any sign, but a hyphen that joins two letters («off-market»). */
const PART_SIGNS = /(?!(?<=\p{L}\p{M}*)-(?=\p{L}))(?:[\r\n]|[^\p{L}\p{M}\p{N}\s])+/u;

/** Whether a cell says nothing but known status phrases, one whole phrase in each part: «off-market / sold». */
export function saysOnlyStatus(raw: string): boolean {
  const parts = raw
    .normalize("NFC")
    .split(PART_SIGNS)
    .map(wordsOf)
    .filter((words) => words.length > 0);
  return parts.length > 0 && parts.every(isPhrase);
}
