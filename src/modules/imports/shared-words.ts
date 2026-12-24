// Row NT-J (nap-tep-ai-gia-tri): the words of a sheet that say one thing in every company, by the group key of the word
// (company-config groupKey), read after the company's own spelling and before a person is asked. Kept apart from
// VALUE_DICTIONARY: that one also guides the column guess and what may be sent to the AI, and neither may move with a
// word added here. Left out on purpose (_acceptance/nap-tep-ai-gia-tri/design.md): status words, the short forms of a
// house kind, and any word two companies read differently.
import { fold } from "@/modules/company-config";

import type { StandardTarget } from "./targets";

export const SHARED_WORDS: Partial<Record<StandardTarget, Readonly<Record<string, string>>>> = {
  "Listing.furnished": {
    "day du": "Furnished",
    full: "Furnished",
    fully: "Furnished",
    "fully furnished": "Furnished",
    partly: "Partially",
    part: "Partially",
    khong: "Unfurnished",
    no: "Unfurnished",
    none: "Unfurnished",
    bare: "Unfurnished",
    unfurnished: "Unfurnished",
    tho: "Unfurnished",
  },
  "Unit.propertySubType": {
    villa: "Single Family Residence",
    "twin villa": "Single Family Residence",
    "biet thu don lap": "Single Family Residence",
    "biet thu song lap": "Single Family Residence",
    townhouse: "Townhouse",
    "nha pho lien ke": "Townhouse",
    apartment: "Condominium",
    apt: "Condominium",
    penthouse: "Condominium",
    studio: "Condominium",
    land: "Unimproved Land",
    "dat nen": "Unimproved Land",
  },
  "Unit.directionFaces": {
    south: "Nam",
    north: "Bắc",
    east: "Đông",
    west: "Tây",
    "south east": "Đông Nam",
    "north east": "Đông Bắc",
    "south west": "Tây Nam",
    "north west": "Tây Bắc",
    se: "Đông Nam",
    ne: "Đông Bắc",
    sw: "Tây Nam",
    nw: "Tây Bắc",
    e: "Đông",
    w: "Tây",
    s: "Nam",
    dn: "Đông Nam",
    db: "Đông Bắc",
    tn: "Tây Nam",
    tb: "Tây Bắc",
    d: "Đông",
    t: "Tây",
    b: "Bắc",
  },
};

/** The words of these columns left to a person, by group key: each may mean two things («n» is Nam or North). */
const KEPT_OUT: Partial<Record<StandardTarget, readonly string[]>> = {
  "Listing.furnished": ["co ban", "basic", "cb", "htcb", "ntcb", "cao cap"],
  "Unit.propertySubType": [
    "lk",
    "lk goc",
    "lk xk",
    "np",
    "sh",
    "sl",
    "tl",
    "house",
    "nha hem",
    "biet thu mini",
    "phong tro",
  ],
  "Unit.directionFaces": ["n"],
};

/** Those words with nothing between their letters: «cơ bản» is «coban». */
const KEPT_OUT_LETTERS = new Map(
  Object.entries(KEPT_OUT).map(([field, words]) => [
    field,
    new Set(words.map((w) => w.replaceAll(" ", ""))),
  ]),
);

/**
 * «Có ban công», «có bàn ghế», «có bán»: words of their own that fold to «co ban» too. Only these spellings: «có bản» may
 * be «cơ bản» typed wrong, and is asked.
 */
const HAS_BALCONY_OR_TABLE =
  /(?<!\p{L})(?:(có)\s+b[aàá]n(?!\p{L})|(co)\s+ban(?=\s+cong(?!\p{L})))/giu;

/** The text in plain letters: «Ⓝ» and a full-width «Ｎ» are N, and a sign that spells a word («™», «№») is only a sign. */
const plain = (text: string): string =>
  text
    .replace(/\p{S}/gu, (sign) => {
      const letter = sign.normalize("NFKC");
      return /^\p{L}$/u.test(letter) ? letter : " ";
    })
    .normalize("NFKC");

/**
 * Whether a cell of this column holds one of those words, alone or among others («hướng N»). Only its letters count, so
 * nothing written on, in or beside the word hides it: a doubt («N?»), a number («LK2»), its letters apart («C.B»). It is
 * not read by the group key, which keeps the signs of a doubt on a word on purpose. When it takes a cell for one that
 * holds such a word and is wrong, the cell is asked as it was before the table.
 */
export function holdsKeptOutWord(field: string, cell: string): boolean {
  const kept = KEPT_OUT_LETTERS.get(field);
  if (!kept) return false;
  const longest = Math.max(...[...kept].map((w) => w.length));
  const words = (
    plain(cell)
      .replace(HAS_BALCONY_OR_TABLE, "$1$2")
      .match(/[\p{L}\p{M}]+/gu) ?? []
  ).map(fold);
  return words.some((_, from) => {
    let run = "";
    for (let to = from; to < words.length && run.length < longest; to += 1) {
      run += words[to]!;
      if (kept.has(run)) return true;
    }
    return false;
  });
}
