// Where a column of an imported file can go (row 11, nhap-excel): the standard fields an import writes, the words a
// header is matched against, and the closed sets of values with the concept that names each value. Words come from
// ontology/labels.yaml through label(); the header dictionary holds the short spellings sheets use, folded.
import { fold, type FieldKind } from "@/modules/company-config";
import type { ConceptCode } from "@/generated/labels";
import type { UnitAttributeField } from "@/modules/listings";

export const STANDARD_TARGETS = [
  "unitCode",
  "Unit.buildingName",
  "Unit.livingArea",
  "Unit.bedroomsTotal",
  "Unit.directionFaces",
  "Unit.floor",
  "Unit.propertySubType",
  "Listing.listPrice",
  "Listing.feeInclusion",
  "Listing.standardStatus",
  "Listing.withdrawnReason",
  "Listing.closePrice",
  "Listing.closeDate",
  "Listing.furnished",
  "Listing.occupantType",
  "Listing.legalStatus",
  "Listing.financing",
  "Listing.lastConfirmedAt",
] as const;
export type StandardTarget = (typeof STANDARD_TARGETS)[number];

export type Target =
  | { standard: StandardTarget }
  | { custom: string }
  | { newField: { name: string; kind: FieldKind; options: string[] } }
  | { skip: true };

/** Row 3h: the import's unit attribute targets and the listing's own value each one fills (source «File»). */
export const FILE_VALUE_OF: Partial<Record<StandardTarget, UnitAttributeField>> = {
  "Unit.livingArea": "livingArea",
  "Unit.floor": "floor",
  "Unit.bedroomsTotal": "bedroomsTotal",
  "Unit.directionFaces": "directionFaces",
  "Unit.propertySubType": "propertySubType",
};

/** The concept whose label names each standard target (its column header on the inventory or the record). */
export const TARGET_CONCEPT: Record<StandardTarget, ConceptCode> = {
  unitCode: "Unit",
  "Unit.buildingName": "Building",
  "Unit.livingArea": "LivingArea",
  "Unit.bedroomsTotal": "BedroomsTotal",
  "Unit.directionFaces": "DirectionFaces",
  "Unit.floor": "UnitFloorLocation",
  "Unit.propertySubType": "PropertySubType",
  "Listing.listPrice": "ListPrice",
  "Listing.feeInclusion": "FeeInclusion",
  "Listing.standardStatus": "StandardStatus",
  "Listing.withdrawnReason": "WithdrawnReason",
  "Listing.closePrice": "ClosePrice",
  "Listing.closeDate": "CloseDate",
  "Listing.furnished": "Furnished",
  "Listing.occupantType": "OccupantType",
  "Listing.legalStatus": "LegalStatus",
  "Listing.financing": "Financing",
  "Listing.lastConfirmedAt": "LastConfirmedAt",
};

/** The 7e template target of a standard target (an import template stores field names of the display register). */
export const TEMPLATE_FIELD: Record<StandardTarget, string> = {
  unitCode: "Unit.unitNumber",
  "Unit.buildingName": "Unit.buildingName",
  "Unit.livingArea": "Unit.livingArea",
  "Unit.bedroomsTotal": "Unit.bedroomsTotal",
  "Unit.directionFaces": "Unit.directionFaces",
  "Unit.floor": "Unit.floor",
  "Unit.propertySubType": "Unit.propertySubType",
  "Listing.listPrice": "Listing.listPrice",
  "Listing.feeInclusion": "Listing.feeInclusion",
  "Listing.standardStatus": "Listing.standardStatus",
  "Listing.withdrawnReason": "Listing.withdrawnReason",
  "Listing.closePrice": "Listing.closePrice",
  "Listing.closeDate": "Listing.closeDate",
  "Listing.furnished": "Listing.furnished",
  "Listing.occupantType": "Listing.occupantType",
  "Listing.legalStatus": "Listing.legalStatus",
  "Listing.financing": "Listing.financing",
  "Listing.lastConfirmedAt": "Listing.lastConfirmedAt",
};

/**
 * Spellings sheets use for a header, folded (see fold), and the standard target with what the header says beyond it:
 * «Giá KBP» is the asking price with fees excluded. Matched only after the template and the labels.
 */
export const HEADER_DICTIONARY: Record<
  string,
  { target: StandardTarget; implies?: { feeInclusion: "Excluded" | "Included" } }
> = {
  "ma can": { target: "unitCode" },
  ma: { target: "unitCode" },
  "can so": { target: "unitCode" },
  "ma can ho": { target: "unitCode" },
  block: { target: "Unit.buildingName" },
  toa: { target: "Unit.buildingName" },
  "toa nha": { target: "Unit.buildingName" },
  dt: { target: "Unit.livingArea" },
  "dien tich": { target: "Unit.livingArea" },
  "dt (m2)": { target: "Unit.livingArea" },
  pn: { target: "Unit.bedroomsTotal" },
  "phong ngu": { target: "Unit.bedroomsTotal" },
  "so pn": { target: "Unit.bedroomsTotal" },
  huong: { target: "Unit.directionFaces" },
  tang: { target: "Unit.floor" },
  "loai can": { target: "Unit.propertySubType" },
  "loai hinh": { target: "Unit.propertySubType" },
  gia: { target: "Listing.listPrice" },
  "gia ban": { target: "Listing.listPrice" },
  "gia kbp": { target: "Listing.listPrice", implies: { feeInclusion: "Excluded" } },
  "gia bp": { target: "Listing.listPrice", implies: { feeInclusion: "Included" } },
  phi: { target: "Listing.feeInclusion" },
  tt: { target: "Listing.standardStatus" },
  "tinh trang": { target: "Listing.standardStatus" },
  "noi that": { target: "Listing.furnished" },
  "phap ly": { target: "Listing.legalStatus" },
  "ngay check": { target: "Listing.lastConfirmedAt" },
  "cap nhat": { target: "Listing.lastConfirmedAt" },
  "ngay cap nhat": { target: "Listing.lastConfirmedAt" },
  "ngay xac nhan": { target: "Listing.lastConfirmedAt" },
};

/**
 * Headers of the owner's name or a phone: those go on the unit's record (row 11b), never into this import (Hỏi-12). A
 * header is read by its folded words: any phrase below as whole words anywhere in it, so «SĐT chủ nhà», «Họ tên chủ nhà»,
 * «Số ĐT», «Phone» are caught while «DT» (living area) and «Ghi chú» are not.
 */
export const OWNER_PHRASES = [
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
export function isOwnerFolded(folded: string): boolean {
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
export function cleanHeader(header: string): string {
  return header
    .normalize("NFKC")
    .replace(EXCEL_CODE, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(UNSEEN, "")
    .replace(/[Ðð]/g, "đ");
}

/** The words of a header, folded, one space apart. A run of digits is the word «#»: a wall no phrase crosses. */
const wordsOf = (header: string) =>
  fold(header)
    .replace(/[0-9]+/g, " # ")
    .replace(/[^a-z#]+/g, " ")
    .trim();
const lettersOf = (words: string) => words.replace(/[ #]/g, "");

// Phrases no ordinary word holds, found anywhere, with their spaces or without.
const ANYWHERE = /dien ?thoai|chu ?so ?huu|phone|mobile|zalo/;
// Phrases an ordinary header may hold by chance once its spaces are gone («Chủ nhận», «HSDT», «Liền hẻm»): each counts
// only where the letters glued to it are whole pieces of their own.
const bounded = (phrases: readonly string[]) =>
  phrases.map((phrase) => ({
    find: new RegExp(`(?=(${phrase.replaceAll(" ", " ?")}))`, "g"),
    // «Emailliên hệ»: what stands before these two is often no Vietnamese word.
    anyLeft: phrase.startsWith("lien "),
  }));
const BOUNDED = bounded([
  ...["chu nha", "ten chu", "so chu", "dt chu", "chu can", "so dt", "dt cn", "sdt"],
  ...["lien he", "lien lac"],
]);
const NAME = bounded(["ten"]);
// The same phrases typed letter by letter: «S.Đ.T», «C h ủ n h à».
const SPELLED =
  /(?:^| )(?:s d t|c h u n h a|d i e n t h o a i|t e n c h u|s o c h u|c h u c a n|l i e n h e)(?: |$)/;
// «Tel» on its own, after «số» or before «chủ»; never inside «Hotel». Read before folding: «Giá thực tếL1» holds «tếL».
const TEL = /(?:^|[^\p{L}]|(?:^|[^\p{L}])[sS][oOốỐ])(?:tel|Tel|TEL)(?=$|[^\p{L}]|[cC][hH])/u;

const SYLLABLE =
  "(?:ngh|ng|nh|gh|gi|kh|ph|qu|th|tr|ch|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(?:ch|ng|nh|[cmnpt])?";
const PIECE = new RegExp(`^(?:sdt|dt|stk|${SYLLABLE})$`);
const LONGEST_PIECE = 9;
const VOWEL = /[aeiouy]/;

/**
 * Where a glued word can be cut so that the letters on one side are whole pieces: Vietnamese syllables, «sđt», «đt»,
 * «stk», or «cn» at the end. `before(i)` speaks of the first i letters, `after(i)` of the letters from i on, whose first
 * piece must open with a consonant («Số chưa bán» is not «số chủ» and «a»). One pass each way, whatever the length: the
 * same split as one nested expression held the server for 95 seconds on a header of 119 letters.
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
    after: (i: number) => right[i]! && !VOWEL.test(word[i] ?? ""),
  };
}

/** Whether one of the bounded phrases stands in the words, each glued side of it made of whole pieces. */
function hasBoundedPhrase(words: string, phrases = BOUNDED): boolean {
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
  return phrases.some(({ find, anyLeft }) => {
    for (const match of words.matchAll(find)) {
      const [from, to] = [match.index, match.index + match[1]!.length];
      const [first, last] = [wordAt[from]!, wordAt[to]!];
      const [left, right] = [from - startAt[first]!, to - startAt[last]!];
      const leftWhole = left === 0 || anyLeft || cutsAt(first).before(left);
      if (leftWhole && (right === list[last]!.length || cutsAt(last).after(right))) return true;
    }
    return false;
  });
}

/** Whether a header holds the word «tên», on its own or glued to whole pieces («Tênsale», «Xoátên»), never «Tenant». */
export function holdsNameWord(header: string): boolean {
  return hasBoundedPhrase(wordsOf(cleanHeader(header)), NAME);
}

const OWNER_WHOLE_GLUED = new Set([...OWNER_WHOLE].map(lettersOf));

// A merged heading that names the owner, matched whole: «Chủ đầu tư» (the developer) and «Ghi chú» also hold «chu».
const OWNER_HEADING =
  /^(?:(?:(?:thong ?tin|tt) ?(?:cua ?|ve ?)?)?chu(?: ?(?:ho|dat|cu|moi|dai ?dien))?|(?:chinh|cua|ben) ?chu)$/;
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
export function isOwnerHeader(header: string): boolean {
  if (isOwnerFolded(fold(header))) return true;
  const clean = cleanHeader(header);
  if (isOwnerFolded(fold(clean))) return true;
  const words = wordsOf(clean);
  return (
    OWNER_WHOLE_GLUED.has(lettersOf(words)) ||
    ANYWHERE.test(words) ||
    SPELLED.test(words) ||
    TEL.test(clean) ||
    hasBoundedPhrase(words) ||
    isUnderOwnerHeading(clean)
  );
}

/** Closed sets of standard values: the stored value and the concept whose label is its word. */
export const VALUE_CONCEPTS: Partial<Record<StandardTarget, Record<string, ConceptCode>>> = {
  "Unit.propertySubType": {
    Condominium: "SubTypeCondominium",
    Townhouse: "SubTypeTownhouse",
    "Single Family Residence": "SubTypeSingleFamily",
    "Unimproved Land": "SubTypeLand",
  },
  "Listing.standardStatus": {
    Incomplete: "StatusIncomplete",
    Active: "StatusActive",
    Pending: "StatusPending",
    Closed: "StatusClosed",
    Hold: "StatusHold",
    Withdrawn: "StatusWithdrawn",
  },
  "Listing.feeInclusion": { Included: "FeeIncluded", Excluded: "FeeExcluded" },
  "Listing.furnished": {
    Furnished: "FurnishedFull",
    Partially: "FurnishedPartial",
    Unfurnished: "FurnishedNone",
  },
  "Listing.occupantType": {
    Owner: "OccupantOwner",
    Tenant: "OccupantTenant",
    Vacant: "OccupantVacant",
  },
  "Listing.withdrawnReason": {
    sold_elsewhere: "WithdrawnSoldElsewhere",
    owner_changed_mind: "WithdrawnOwnerChangedMind",
    unreachable: "WithdrawnUnreachable",
  },
};

/** Short spellings of standard values sheets use, folded; the company's own spellings come from its dictionary. */
export const VALUE_DICTIONARY: Partial<Record<StandardTarget, Record<string, string>>> = {
  "Unit.propertySubType": {
    "chung cu": "Condominium",
    "can ho chung cu": "Condominium",
    shophouse: "Townhouse",
    "lien ke": "Townhouse",
  },
  "Listing.feeInclusion": {
    // Row NT-B: «N» is a net price, the fees not in it (the design's fee column N/BP).
    n: "Excluded",
    net: "Excluded",
    kbp: "Excluded",
    bp: "Included",
    "khong bao phi": "Excluded",
    "bao phi": "Included",
  },
};

/** The concepts whose standard words a new custom field may not take as its name (the company layer's rule). */
export const STANDARD_HEADER_CONCEPTS = [
  "Unit",
  "Building",
  "Subdivision",
  "StandardStatus",
  "ListPrice",
  "LivingArea",
  "BedroomsTotal",
  "LastConfirmedAt",
] as const;

/** The listing columns an import writes (each one a column of the listings module's NewListing; store.ts checks it). */
export type ListingColumn =
  | "listPrice"
  | "feeInclusion"
  | "standardStatus"
  | "withdrawnReason"
  | "furnished"
  | "occupantType"
  | "legalStatus"
  | "financing"
  | "lastConfirmedAt";

/** Where the value of a standard target goes when an import writes (ruling G-2811-65, after VP11's S4-r1). */
export type Destination =
  | { listing: ListingColumn }
  | { kept: "unit-attribute" | "close-field" }
  | { unit: "code" | "building" };

/**
 * Every standard target has exactly one place: a column of the listing, kept as written on the import with its reason,
 * or the unit itself (its code, and the tower text of a new pending unit). A target with no place would be read on the
 * preview and lost on write; the Record makes the type check fail first, tests/nhap-excel-noi-ghi.test.ts second. It lives here, beside the targets, so the preview and the write read
 * the same table (table.ts keptCellsOf, store.ts writeBatch).
 * A listing an import makes is never Closed (row 4: Incomplete does not move to Closed), so close price and close date
 * have no place on it, and unit attributes never change the unit or the catalog (G-2711-4).
 */
export const DESTINATION: Record<StandardTarget, Destination> = {
  unitCode: { unit: "code" },
  "Unit.buildingName": { unit: "building" }, // on a pending unit the row creates; otherwise kept as unit-attribute
  "Unit.livingArea": { kept: "unit-attribute" },
  "Unit.bedroomsTotal": { kept: "unit-attribute" },
  "Unit.directionFaces": { kept: "unit-attribute" },
  "Unit.floor": { kept: "unit-attribute" },
  "Unit.propertySubType": { kept: "unit-attribute" },
  "Listing.listPrice": { listing: "listPrice" },
  "Listing.feeInclusion": { listing: "feeInclusion" },
  "Listing.standardStatus": { listing: "standardStatus" },
  "Listing.withdrawnReason": { listing: "withdrawnReason" },
  "Listing.closePrice": { kept: "close-field" },
  "Listing.closeDate": { kept: "close-field" },
  "Listing.furnished": { listing: "furnished" },
  "Listing.occupantType": { listing: "occupantType" },
  "Listing.legalStatus": { listing: "legalStatus" },
  "Listing.financing": { listing: "financing" },
  "Listing.lastConfirmedAt": { listing: "lastConfirmedAt" },
};
