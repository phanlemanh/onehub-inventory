// Where a column of an imported file can go (row 11, nhap-excel): the standard fields an import writes, the words a
// header is matched against, and the closed sets of values with the concept that names each value. Words come from
// ontology/labels.yaml through label(); the header dictionary holds the short spellings sheets use, folded.
import { LABELABLE_CONCEPTS, fold, type FieldKind } from "@/modules/company-config";
import type { ConceptCode } from "@/generated/labels";
import type { UnitAttributeField } from "@/modules/listings";

import { isStandardColumnName } from "./standard-columns";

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

export const isUnitCode = (t: Target): boolean => "standard" in t && t.standard === "unitCode";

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

/**
 * A header as a person reads it: compatible forms and Excel's codes read, what nobody sees dropped, «Ð» read as «Đ», and
 * any run of blanks or line breaks one space, for the phrases below are written with one.
 */
export function cleanHeader(header: string): string {
  return header
    .normalize("NFKC")
    .replace(EXCEL_CODE, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(UNSEEN, "")
    .replace(/[Ðð]/g, "đ")
    .replace(/\s+/gu, " ");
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
// Only so much of a cell is read around a word, so a cell of thousands of letters costs no more than a header.
const NEAR = 60;
// «HSĐT», «TSĐT» and «CSĐT» are files and bodies of the state; after another letter or a word it is the phone («KHSĐT»).
const MARKED_PHONE =
  /(?<!(?<!\p{L}|(?<!\p{L})\p{L}[./_-])[htc])(sđt)|(?<=(?<!\p{L})\p{L}[./_-]\p{L})(sdt)/giu;
// «Chủ» and «khách» that name nobody: the developer, sovereignty, a period, a hotel, a place. Without marks «chu dong y»
// is the owner who agrees. Other words may be joined to the phrase, but it is not the start of a longer syllable
// («chudautuan») nor, typed with its space, of a longer word («chu videophone»).
const JOINS_ON = "(?!\\p{L})|(?=[bdđghklqrsvx]|[tcp]h|tr)|(?<=[gnh])(?=[cmnpt])";
const BARE_NOBODY =
  "dau ?tu|quyen|tri|truong|dong(?! ?y)|de(?! ?(?:nghi|xuat|lai))|yeu(?! ?cau)|the(?! ?chap)|k[yỳ]|vi";
const NOT_A_PERSON = new RegExp(
  `^(?:${[
    `chủ ?(?:đầu ?tư|quyền|trì|trương|động|đề|yếu|thể)(?:${JOINS_ON})`,
    `chu(?:${BARE_NOBODY})(?:${JOINS_ON})|chu (?:${BARE_NOBODY})(?!\\p{L})`,
    `chu ?trình|chu ?(?:lai|v[aă]n ?an|m[aạ]nh ?trinh|huy ?m[aâ]n)(?!\\p{L})`,
    `khách ?sạn(?:${JOINS_ON})|khach ?san(?![gh])(?:${JOINS_ON})`,
    "bà ?(?:nà|rịa|triệu|huyện|điểm|chiểu)(?!\\p{L})",
    `ông ?(?:ích|đốc|lãnh)(?:${JOINS_ON})`,
  ].join("|")})`,
  "iu",
);
/** Whether the text starts with one of them, and not with a name of the same letters: «chủ Quyền», «chủ Trương». */
const namesNobody = (text: string) =>
  NOT_A_PERSON.test(text) && !/^(?:chủ|chu) (?!Đầu|Dau)\p{Lu}\p{Ll}/u.test(text);
// «HSĐT chủ đầu tư» is a file; «HSĐT chủ» with nothing of that kind after it is «H» and the owner's phone.
const PHONE_OF = /(?<=(?<!\p{L})[htc])s[đd]t(?= ?(?:chủ(?!ng)|chu(?!\p{L})))/giu;
/**
 * The breaks a dropped space leaves to be seen: a capital after a small letter («EmailSĐT»), the end of «chủ», which no
 * Vietnamese syllable goes on from but «chủng» («Tên chủông», «Chủnghỉ»), and the phrases above with their marks and without.
 */
const breakWords = (clean: string) =>
  clean
    .replace(PHONE_OF, (phone, at: number) =>
      namesNobody(clean.slice(at + phone.length, at + phone.length + NEAR).trimStart())
        ? phone
        : ` ${phone} `,
    )
    .replace(/(\p{Ll})(?=\p{Lu})/gu, "$1 ")
    .replace(/(chủ)(?=\p{L})(?!ng(?:đ|(?!h[iyeêìíỉĩịềếểễệẻẽẹéè])[^aeiouyà-ỹ]|$))/giu, "$1 ")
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
/**
 * Ordinary words with the letters of a phone inside, whole: «Phones», «Smartphone», «Vinaphone» and «Zalopay» may head
 * numbers and are not among them. «USDT» is a currency, with exactly these marks: «USĐT» is a phone.
 */
export const ORDINARY_PHONE: ReadonlySet<string> = new Set([
  ..."interphone videophone microphone headphone earphone megaphone saxophone gramophone xylophone vibraphone"
    .concat(" dictaphone francophone homophone phonetic")
    .split(" ")
    .flatMap((word) => [word, `${word}s`]),
  "persephone",
  "usdt",
]);
const ORDINARY_WORD = new RegExp(
  `(?<!\\p{L})(?:${[...ORDINARY_PHONE].join("|")})(?!\\p{L})`,
  "giu",
);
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
/**
 * Ordinary words with «tel» in them, each whole and in full: kinds of property, names a project or a maker goes by, words
 * of English sheets. A closed list: any other letters around «tel» may be a word cut short,
 * and «Tell» is how «Tel» is often mistyped.
 */
export const ORDINARY_TEL: ReadonlySet<string> = new Set(
  [
    "hotel hotels hôtel hotelier hoteliers hotelroom hotelrooms motel motels hostel hostels condotel condotels officetel",
    "officetels aparthotel aparthotels apartotel apartotels apartel apartels floatel floatels resortel resortels",
    "residentel residentels dormitel",
    "dormitels minihotel minihotels swissotel swissôtel eurotel vinhotel skyhotel ecohotel beachhotel boutiquehotel",
    "seahotel cityhotel grandhotel parkhotel novotel sofitel",
    "stella stellas stellar interstellar estella castella castellana castellar castell castello castellated castel castels",
    "intela artelia costello martell martel martello pastello vitello kartell kartel cartella nutella patella tarantella",
    "tagliatelle bagatelle immortelle constellation constellations satellite satellites satelite atelier ateliers",
    "chatelet chatelaine clientele intel mattel mantel mantels mantelpiece mantelpieces cartel cartels pastel pastels",
    "antelope antelopes telling teller tellers foretell retell storyteller storytellers storytelling",
    "fortuneteller intelligent intelligently intelligence intelligible unintelligible intellect intellectual",
    "intellectually intellectuals telescope telescopes telescopic telemetry telepathy telepathic teleconference telethon",
    "telephoto telegraph telugu platelet platelets philatelist philately tutelage whitelist whitelists whitelisted",
    "whitelisting wasteland wastelands dateline stateless statelessness tasteless dateless",
    "absolutely accurately acutely adequately affectionately alternately appropriately approximately astutely collegiately",
    "completely concretely considerately cutely definitely deliberately delicately desperately discretely",
    "disproportionately elaborately exquisitely finitely fortunately illegitimately immaculately immediately impolitely",
    "inaccurately inadequately inappropriately indefinitely infinitely innately intimately intricately irately lately",
    "legitimately minutely moderately ornately passionately politely privately proportionately remotely resolutely",
    "sedately separately stately ultimately unfortunately",
  ]
    .join(" ")
    .split(" "),
);
/** «HOMETEL» and «hometel» are «home» and its «tel» typed together; only «Hometel» is the kind of property. */
const TWO_WAYS = /^(?:Home|Shop|Villa|Studio|Boa)tels?$/;
const isOrdinaryTel = (word: string) => ORDINARY_TEL.has(word.toLowerCase()) || TWO_WAYS.test(word);
// Beside a word for a person «Hotel» is «họ» and «tel» again; «Ghi chu Hotel» is a note. A heading typed without its
// spaces goes the way it goes with them («Vợchủ», «chugửi», «Kháchbáo»), so these words are looked for inside a longer
// one too, and a letter after them must start a word of its own: `STARTS` says which can.
const VOWEL = "(?:(?![bcdđfghjklmnpqrstvwxz])\\p{L})";
const STARTS = `(?:ng(?!i)|ngh|nh?|gh?|kh?|ph|qu?|t[hr]?|ch?|[bdđhlmrsvx])${VOWEL}`;
/** After any word: no consonant that makes it a longer one («nguoi nha» and «p», «nguoi ban» and «g»). */
const WORD_ENDS = `(?!(?!${STARTS})[cghmnpt])`;
/**
 * After a bare «chu»: no letter, or the start of a word of its own («chugui», «chumua», «chuo dau»). It is one syllable
 * with what follows in «chung», «chui», «chuoi», «chuot», «chuyen», and before any marked vowel («chuẩn», «chuông»).
 */
const CHU_ENDS = `(?!\\p{L})|(?=[bdđghklqrsvxue]|i\\p{L}|o(?!i|[cmnt](?!${VOWEL}))|y[ue]u|${STARTS})`;
const OWNER = `chủ(?!\\p{L})|chu(?:${CHU_ENDS})|owner|landlord|lessor|(?<!best)seller|vendor`;
const TITLES = "mrs?|ms|anh|chị|ông|bà|vợ";
const PEOPLE = [
  "lh|(?<!(?:phòng|phong|nhà|nha) ?)(?:khách|khach)(?: ?(?:hàng|hang|mua|thuê|thue|cọc|coc))?",
  "(?:buyer|client(?!ele)|customer|guest(?!house|room)|tenant|contact(?!less))s?|đại ?diện|dai ?dien",
  `(?:người|nguoi|bên|ben) ?(?:bán|ban|mua|nhà|nha(?![iou]|y(?!eu))|(?:cho ?)?thu[eê]|sở ?hữu|so ?huu|đại ?diện|dai ?dien|đứng ?tên|dung ?ten)${WORD_ENDS}`,
  `(?:bên|ben) ?[ab](?:(?!\\p{L})|(?=${STARTS}))`,
].join("|");
const PERSON_BEFORE = new RegExp(`(?<!ghi ?)(?:${PEOPLE}|(?<!\\p{L})(?:${TITLES}))\\P{L}*$`, "iu");
// The short ones are letters of many words, so joined to the word before they count after whole syllables only, and
// «doanh», «quanh» and «vuông» are one word. «Rooms» and «Forms» end in «ms»: «Mr» and «Ms» ask for a space there.
const JOINED_TITLE = /(?<!\p{L})(\p{L}{1,40})(?:(anh)|chị|(ông)|bà|vợ)\P{L}*$/iu;
function endsInTitle(text: string): boolean {
  const [, before, isAnh, isOng] = JOINED_TITLE.exec(text) ?? [];
  if (before === undefined) return false;
  // One syllable with the letter before it: «doanh», «quanh», «nhanh», «vuông».
  if (isAnh && new RegExp(`(?:(?<!${VOWEL})o|gio|quo|qu|gi|nh|ngh)$`, "iu").test(before))
    return false;
  if (isOng && new RegExp(`(?:(?<!${VOWEL})u|giu|quu|gi|ngh)$`, "iu").test(before)) return false;
  const letters = fold(before);
  return (
    /^(?![cgkpt]h$|n[gh]$|tr$)[^aeiouy]{2,}$/.test(letters) ||
    cutsOf(letters).before(letters.length)
  );
}
const PERSON_AFTER = new RegExp(
  `^\\P{L}*(?=${PEOPLE}|(?:${TITLES})(?:(?!\\p{L})|(?=${STARTS}))|(?:mrs?|ms|anh|ông)${VOWEL}|(?:chị|bà|vợ)(?:y[eê]|(?![iouy])${VOWEL}))`,
  "iu",
);
const OWNER_WORD = new RegExp(`(?<!ghi ?)(?:${OWNER})`, "giu");
/**
 * «Giachuathue»: a phrase of ORDINARY_CHU joined to the word before it is that phrase. Where the word starts with it
 * («chuathue Hotel») it stays the owner's, as it was: the two cannot be told apart, and a stored name is not seen.
 */
const GLUED_CHU = new RegExp(
  `(?<=\\p{L})chu(?:a ?(?:bao ?gom|thue ?phi)|(?:${ORDINARY_CHU.replaceAll(" ", " ?")})(?!\\p{L}))`,
  "giu",
);
const ENGLISH_CHU = /(?<!\p{L})(?:brochure|parachute)s?(?!\p{L})/giu;
/** Whether an owner is named anywhere in the header, as it is typed. */
function namesOwner(clean: string): boolean {
  const asked = clean.replace(ENGLISH_CHU, " ").replace(GLUED_CHU, " ");
  return [asked, breakWords(asked)].some((text) =>
    [...text.matchAll(OWNER_WORD)].some(({ index }) => !namesNobody(text.slice(index))),
  );
}
/**
 * An ordinary word opens nothing where the header names an owner, however far off («Chính chủ Hometel»): the callers ask
 * that once, of the whole header. Nor does it beside another person, however wide the gap of dashes between them.
 * A name over a column about guests changes nothing: «Stella · Khách» goes the way of «Khách».
 * A word that ends in «tel» is no such name, for beside a person it reads as a phone.
 */
function isBesidePerson(text: string, word: string, start: number): boolean {
  const isLetter = (at: number) => /\p{L}/u.test(text[at]!);
  const end = start + word.length;
  let [left, right] = [start, end];
  while (left > 0 && !isLetter(left - 1)) left -= 1;
  while (right < text.length && !isLetter(right)) right += 1;
  const after = text.slice(end, right + NEAR);
  const before = text.slice(Math.max(0, left - NEAR), start);
  if (PERSON_BEFORE.test(before) || endsInTitle(before)) return true;
  const between = PERSON_AFTER.exec(after)?.[0];
  if (between === undefined) return false;
  if (namesNobody(after.slice(between.length))) return false;
  return !between.includes("·") || /tels?$/i.test(word);
}
/** The text with each of those words taken out; undefined when one stands beside a word for a person. */
function withoutOrdinary(text: string, hasOwner: () => boolean): string | undefined {
  const found = [...text.matchAll(ORDINARY_WORD)];
  const isOwners =
    found.length > 0 &&
    (hasOwner() || found.some(({ 0: word, index }) => isBesidePerson(text, word, index)));
  return isOwners ? undefined : text.replace(ORDINARY_WORD, "x");
}
function holdsTel(clean: string, hasOwner: () => boolean): boolean {
  const tels = [...clean.matchAll(TEL)];
  return tels.some(({ index }) => {
    const [before] = /\p{L}*$/u.exec(clean.slice(Math.max(0, index - NEAR), index))!;
    const rest = clean.slice(index + "tel".length, index + NEAR);
    const [after] = /^\p{L}*/u.exec(rest)!;
    if (TELE.test(rest)) return false;
    const word = `${before}${clean.slice(index, index + "tel".length)}${after}`;
    return !isOrdinaryTel(word) || hasOwner() || isBesidePerson(clean, word, index - before.length);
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

/** «Stella · Tên 1» goes the way of «Tên 1»: the column under one of the ordinary names is read on its own too. */
function isOwnerUnderName(clean: string): boolean {
  const at = clean.lastIndexOf(" · ");
  if (at < 0) return false;
  const over = clean.slice(0, at);
  const isNamed =
    over.search(ORDINARY_WORD) >= 0 || (over.match(/\p{L}+/gu) ?? []).some(isOrdinaryTel);
  return isNamed && isOwnerHeader(clean.slice(at + " · ".length));
}

// «Thuc te», «Kinh te», «Quoc te», «Tien te», «Y te» before a word with an L, and «Site» before «Link», «Update» before «Lại».
const isTeAndL = (left: string, after: string) =>
  /(?:thuc|kinh|quoc|tien|(?<!\p{L})y)te$/iu.test(left) ||
  (/\p{L}te$/u.test(left) && /^L(?![bcdđfghjklmnpqrstvwxz])\p{L}/iu.test(after));
// «Hotel», «HOTEL», and an abbreviation before a word: «DTchua», not «TElchủ».
const ONE_CASE = /^(?:[BCDĐGHKLMNPQRSTVX]*\p{Ll}*|\p{Lu}\p{Ll}*|\p{Lu}+)$/u;
const STARTS_A_WORD = /^[bcdđfghjklmnpqrstvwxz]\p{L}/iu;
const isOrdinaryWord = (word: string) =>
  isOrdinaryTel(word) || ORDINARY_PHONE.has(word.toLowerCase());
const isWholePieces = (word: string) => cutsOf(fold(word)).before(word.length);
/** Whether a capital after a small letter parts two words («ThucTeLo», «ViewHotel») or stands inside one («kHách»). */
function partsTwoWords(left: string, before: string, after: string): boolean {
  if (isOrdinaryWord(before) || isOrdinaryWord(after)) return true;
  if (/te$/iu.test(left) && /^(?:l|nant)/iu.test(after)) return isTeAndL(left, after);
  return (
    [before, after].every((part) => ONE_CASE.test(part) && isWholePieces(part)) &&
    STARTS_A_WORD.test(after)
  );
}
/**
 * The header with its oddly capitalised words in small letters: «TeL1», «cHủ», «kHách», «TElchủ». Everywhere above a
 * capital after a small letter is read as a dropped space, which would cut such a word in two.
 */
const evenCase = (clean: string) =>
  clean.replace(/\p{L}+/gu, (word) => {
    const parts = word.split(/(?<=\p{Ll})(?=\p{Lu})/u);
    let isOdd = !parts.every((part) => ONE_CASE.test(part));
    let at = 0;
    const even = parts.map((part, i) => {
      const left = word.slice(Math.max(0, at - LONGEST_WORD), at);
      at += part.length;
      // «Hometel» is a kind of property only as it is typed here (see TWO_WAYS).
      const small = TWO_WAYS.test(part) ? part : part.toLowerCase();
      if (i === 0) return small;
      if (partsTwoWords(left, parts[i - 1]!, part)) return ` ${small}`;
      isOdd = true;
      return small;
    });
    return isOdd ? even.join("") : word;
  });

/**
 * Whether a header, as typed, names the owner or a way to reach them (AC-7 of nap-tep-ghep-cot-theo-chuan): the rule
 * above on the header as it is, then on the header as a person reads it, however its words are glued, spelled or
 * capitalised.
 */
export function isOwnerHeader(header: string): boolean {
  if (isOwnerFolded(fold(header))) return true;
  const clean = cleanHeader(header);
  // A price or a code holds nobody's name, whatever stands in the merged heading over it: a project «Montela», a title.
  const at = clean.lastIndexOf(" · ");
  if (at >= 0 && isStandardColumnName(clean.slice(at + " · ".length))) return false;
  return [...new Set([clean, evenCase(clean)])].some(readsAsOwner);
}
function readsAsOwner(clean: string): boolean {
  if (isOwnerUnderName(clean)) return true;
  if (MASTER.test(clean)) return true;
  const parted = breakWords(clean);
  let known: boolean | undefined; // asked once, of the header as typed, and only where an ordinary word stands
  const hasOwner = () => (known ??= namesOwner(clean));
  if (holdsTel(parted, hasOwner)) return true;
  return [clean, parted].some((typed) => {
    const text = withoutOrdinary(typed, hasOwner);
    if (text === undefined || isOwnerFolded(fold(text))) return true;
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
export const STANDARD_HEADER_CONCEPTS = LABELABLE_CONCEPTS;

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
