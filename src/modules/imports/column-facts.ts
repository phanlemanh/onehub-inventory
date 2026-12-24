// What a whole column says about its own cells (row NT-C): the unit its bare prices are counted in, its middle price, the
// day it is read on, the spelling one value of a free text takes (row NT-C2), how its cells split (row NT-C3). Worked out
// once, when the whole file is marked, and pinned on the column: a batch of an open import is a slice of the file and
// reads its cells by these facts, never by its own rows. A fact is pinned only when a cell needs it, so a file without
// such a cell is marked exactly as before.
import { fold, groupKey } from "@/modules/company-config";

import {
  bareInFull,
  isBareNumber,
  isPastThousands,
  isShortDate,
  readDate,
  readPriceUnder,
  saysBillions,
  type PriceDoubt,
  type PriceReading,
} from "./cell-readers";
import type { PriceUnit } from "./file-context";
import { deniesNext, isBrokenHeader, readYesNoPart } from "./guess";
import type { Choices, ColumnMatch, LayerView } from "./mark";
import {
  hasDeposit,
  oncePerText,
  personalLook,
  planSplit,
  splitCell,
  twinsOf,
  type SplitKind,
  type YesNoReader,
} from "./split-cell";
import { VALUE_CONCEPTS, type Target } from "./targets";

/** The reasons of row NT-C a person is asked for, in the order the preview sums them up. */
export const ASKED_REASONS = [
  "price-far",
  "excel-date",
  "number-two-ways",
  "duplicate-unit",
  "other-project",
  "price-per-sqm",
] as const;
export type AskedReason = (typeof ASKED_REASONS)[number];
export const isAskedReason = (why: string): why is AskedReason =>
  (ASKED_REASONS as readonly string[]).includes(why);

export interface ColumnFacts {
  /** Most cells of this price column are numbers from 1 to 100: a bare one is in billions. */
  priceUnit?: "billion";
  /** Row NT-D (AC-6): the unit said for the file's prices; it stands over the one the column shows. */
  priceAs?: PriceUnit;
  /** With priceAs: the machine guessed the unit and no person said it, so only a likely price is read by it. */
  priceGuessed?: true;
  /** What the bare numbers of this price column may not be; set only when a cell or an answer reads otherwise for it. */
  priceDoubt?: PriceDoubt;
  /** The middle price of the column, in đồng: a price more than FAR times away from it is asked. */
  priceMedian?: number;
  /** The day the import was opened (YYYY-MM-DD): a day written without its year takes the year of it. */
  readOn?: string;
  /**
   * On the unit code column: the rows (0-based, of the table the facts are read with) left out because another row of the
   * file was taken for the same unit.
   */
  leftRows?: number[];
  /** Row NT-D, on the unit code column: the rows (0-based) of words alone, which make no unit. */
  textRows?: number[];
  /**
   * Row NT-C2, on a free text column of a standard field: the group key of each spelling written more than one way, and
   * the spelling on most cells of the group, which every cell of it takes.
   */
  spellingOf?: Record<string, string>;
  /**
   * Row NT-C3: how the column splits a cell of several parts (splitKindOf); set only when a cell of it splits or counts a
   * deposit.
   */
  splitAs?: SplitKind;
  /**
   * Row NT-C3: the rows (0-based, of the table the facts are read with) whose cell never splits, because it or one of its
   * parts holds the words of a masked cell of the column, on any row of the file (d-20261220T084447Z-10, -094128Z-15).
   */
  wholeRows?: number[];
  /** Row NT-C3, on LegalStatus and Financing: the group keys of whole cells that a part of a split cell is spelled as. */
  partKeys?: string[];
}

/** The standard fields of free text whose spellings of one value are written one way (Hỏi-2). */
const ONE_SPELLING_FIELDS = new Set(["Listing.legalStatus", "Listing.financing"]);

/**
 * The kind of split a column takes: the allow-list of Task 3 «Luật đọc» (d-20261220T091320Z-14). A closed set (a value
 * set of the ontology or the directions), LegalStatus and Financing, and an own field other than a part of the unit code;
 * the unit code, the tower, a part of the code and every other column never split, so «Ocean Park 2 – The Empire» stays
 * one name.
 */
export function splitKindOf(column: ColumnMatch, layer: LayerView): SplitKind | null {
  const t = column.target;
  if (!t || column.mark === "block" || "skip" in t) return null;
  if ("standard" in t) {
    if (VALUE_CONCEPTS[t.standard] || t.standard === "Unit.directionFaces") return "closed";
    return ONE_SPELLING_FIELDS.has(t.standard) ? "free" : null;
  }
  if (column.why === "code-part") return null;
  return ownFieldOf(t, layer)?.kind === "boolean" ? "yes-no" : "field";
}

/** The company's own field a target writes: one it has, or the one the file makes (code ""); undefined when retired. */
export function ownFieldOf(
  target: Target,
  layer: LayerView,
): LayerView["fields"][number] | undefined {
  if ("custom" in target) return layer.fields.find((f) => f.code === target.custom);
  if ("newField" in target) return { code: "", ...target.newField };
  return undefined;
}

/** How a yes-or-no column reads the first part of a cell, by its field's name (readYesNoPart). */
export const yesNoReaderOf =
  (fieldName: string): YesNoReader =>
  (part) => {
    const read = readYesNoPart(part, fieldName);
    return read && { read: read.read, rest: read.rest, denies: deniesNext(read) };
  };

/** Whether a closed column reads a part as one of its values, the way it reads a cell (mark.ts). */
export type ReadsPart = (target: Target, part: string) => boolean;

/**
 * How a column splits (row NT-C3), from every row of the file: its kind, the rows that stay whole as twins of a masked
 * cell, and, on a free column, the whole cells a part reads as; nothing when no cell splits or counts a deposit. `reads`
 * is the text each row's column reads after the split, the cell itself when it stays whole; the groups of spellings of
 * row NT-C2 are counted on it, so a split cell never joins the group of its whole text (Review Focus 1).
 */
function splitFacts(
  column: ColumnMatch,
  cells: readonly string[],
  layer: LayerView,
  readsPart: ReadsPart,
): { facts: ColumnFacts; reads: string[] } {
  const kind = splitKindOf(column, layer);
  const yesNo = yesNoReaderOf(column.target ? (ownFieldOf(column.target, layer)?.name ?? "") : "");
  // Every rule below reads a cell by its text alone, so each distinct text is read once: a column repeats its texts on
  // every row, and the redaction rule run per cell cost most of a file's reading (CI quick suite, NT-C3).
  const distinct = [...new Set(cells)];
  const partsOf = oncePerText((raw) => splitCell(raw).length);
  // A yes-or-no cell of one part still splits when words follow its yes or no word (nap-tep-co-khong-giu-chu).
  const restOf = oncePerText((raw) => (yesNo(raw)?.rest ?? "") !== "");
  const many = new Set(
    cells.flatMap((raw, r) => (partsOf(raw) >= 2 || (kind === "yes-no" && restOf(raw)) ? [r] : [])),
  );
  const none = { facts: {}, reads: [...cells] };
  // Every cell with a «đã cọc» part is counted, one part or not (d-20261220T094128Z-16), so it needs the kind too.
  const deposits = kind !== null && distinct.some(hasDeposit);
  if (!kind || (many.size === 0 && !deposits)) return none;
  const look = personalLook();
  const twin = twinsOf(cells, look);
  const wholeRows = [...many].filter((r) => !look.part(cells[r]!) && twin(cells[r]!));
  const whole = new Set(wholeRows);
  const field = "standard" in column.target! ? column.target.standard : "";
  const wholeKeys = new Set(
    distinct.flatMap((raw) =>
      raw.trim() !== "" && partsOf(raw) === 1 && !look.data(raw) ? [groupKey(raw)] : [],
    ),
  );
  const aliasKeys = new Set(
    layer.aliases.filter((a) => a.field === field).map((a) => groupKey(a.raw)),
  );
  const partKeys = new Set<string>();
  const reads = oncePerText((part: string): boolean => {
    if (kind === "closed") return readsPart(column.target!, part);
    const key = groupKey(part);
    if (wholeKeys.has(key)) partKeys.add(key);
    return wholeKeys.has(key) || aliasKeys.has(key);
  });
  // A cell's plan, like whether it splits, holds personal data or is a twin, depends on its text alone.
  const planOf = oncePerText((raw) => planSplit(raw, kind, reads, yesNo));
  let needed = deposits;
  const read = cells.map((raw, r) => {
    if (!many.has(r) || look.part(raw) || whole.has(r)) return raw;
    const plan = planOf(raw);
    needed ||= plan.split;
    return plan.split ? plan.read : raw;
  });
  if (!needed) return none;
  return {
    facts: {
      splitAs: kind,
      ...(wholeRows.length > 0 ? { wholeRows } : {}),
      ...(partKeys.size > 0 ? { partKeys: [...partKeys].toSorted() } : {}),
    },
    reads: read,
  };
}

/** The groups written more than one way, each with the spelling on most cells (a tie keeps the first met). */
function spellingsOf(cells: readonly string[]): Record<string, string> {
  const groups = new Map<string, Map<string, { raw: string; cells: number }>>();
  for (const c of cells) {
    const spellings = groups.get(groupKey(c)) ?? new Map<string, { raw: string; cells: number }>();
    const one = spellings.get(c.trim()) ?? { raw: c.trim(), cells: 0 };
    one.cells += 1;
    spellings.set(c.trim(), one);
    groups.set(groupKey(c), spellings);
  }
  const out: Record<string, string> = {};
  for (const [key, spellings] of groups)
    if (spellings.size > 1)
      out[key] = [...spellings.values()].reduce((lead, s) => (s.cells > lead.cells ? s : lead)).raw;
  return out;
}

/** How many times the middle price a price may be, or how small a part of it, before a person is asked. */
const FAR = 5;
/** A column with fewer prices than this has no middle price to speak of. */
const ENOUGH_PRICES = 5;
/**
 * What a price header says of the numbers under it. `sure`: every word of it is one this rule knows, so nothing in it can
 * change what the numbers are; only then does the machine take a unit by itself. A rent, a dollar, a thousand, a deposit
 * or any word met for the first time is not here, and the person is asked. A word missing here costs a question, never a
 * wrong price.
 */
export interface PriceHeader {
  sure: boolean;
  unit: PriceUnit | null;
}

/** One of these makes the column a price: a tax, a rate or a debt of its own is not one. */
const PRICE_SAYS =
  /(?<!\p{L})(?:gi[áa]|prices?|asking|tts|tttđ|tttd|thu về|thu ve|(?:thành|tổng|số) tiền|(?:thanh|tong|so) tien)(?!\p{L})/u;
/** «Tỷ giá» is a rate of exchange, not a price in billions; «Giá (tỷ) · Giá» is one. */
const RATE = /(?<!\p{L})(?:tỷ|tỉ|ty|ti)\s+gi[áa](?!\p{L})/u;
const PRICE_WORDS =
  "giá gia tiền bán chào rao chốt gốc vốn mới cũ ký tổng mức cuối cùng chủ nhà căn hộ của lô mua báo khách " +
  "tốt rẻ hot full net và bao gồm đã chưa có không trước sau kèm cả cập nhật update " +
  "hđ hđmb hđcn hd hdmb hdcn cđt cdt bđs bds cn tl kbp bp tts tttđ tttd shophouse " +
  "price prices asking list listing sale selling resale total final gross offer current all " +
  "in incl including included excl excluding excluded with and";
/** Words that say nothing of the unit together, though one of them alone might, or is not known. */
const PRICE_PHRASES = [
  "hợp đồng|bất động sản|đồng sở hữu|công ty|chủ đầu tư|khu đô thị|nhà đất|nhà phố|biệt thự|liền kề|chung cư",
  "thu về|mong muốn|thực tế|dự kiến|hiện tại|niêm yết|đề xuất|đề nghị|thị trường|thương lượng|chuyển nhượng",
  "giá gửi|gửi bán|(?:chủ|ký|khách) gửi|giá trị|thành tiền|tổng tiền|số tiền|bán ra|bán lại|mua vào|trọn gói|bao sổ|bao sang tên|bớt lộc|cắt lỗ",
  "(?:trước|sau) (?:chiết khấu|ck|giảm giá|giảm)|thanh toán sớm|(?:tốt|mới|rẻ|thấp|cao) nhất",
  "(?:full|gồm|kèm|đủ) nội thất",
].join("|");
/** A tax or a fee is a price only when the header says it is in the price or out of it: «Giá thuế» is a tax. */
const TAX = "phí môi giới|kinh phí bảo trì|lệ phí|thuế|phí|vat|gtgt|kpbt|taxes|tax|fees|fee";
const TAX_IN_OR_OUT =
  "gồm bao đã chưa có không trước sau kèm cả full net incl including included excl excluding excluded with in";
/**
 * Without marks these may be another word, one that changes the price: a period («kỳ»), a loss («lỗ»), a kilo («cân»), a
 * million in slang («củ»), a rent («thuê»).
 */
const TWO_MEANINGS = new Set(["ky", "lo", "can", "cu", "ca", "thue"]);
const PRICE_UNITS: readonly (readonly [PriceUnit, RegExp])[] = [
  ["MillionPerSqm", /^\d*m2$|^sqm$/],
  ["Million", /^(?:triệu|trieu|tr)(?:đồng|dong|vnđ|vnd|đ|d)?$/],
  ["Billion", /^(?:(?:tỷ|tỉ|ty|ti)(?:đồng|dong|vnđ|vnd|đ|d)?|bn|billions?)$/],
  ["Dong", /^(?:đồng|dong|vnđ|vnd|đ)$/],
];
/** A currency, bank notes, a percent: no price in đồng. Any other sign beside the words is ornament. */
const OTHER_MONEY = /[\p{Sc}%‰\u{1F4B2}\u{1F4B4}-\u{1F4B8}]/u;
/** When the price was given: a year, a month, a day. Any other number may be what the prices are counted in. */
const DAY = /(?<!\p{L})ngày \d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?(?!\d)|\d{1,2}\/\d{1,2}\/\d{2,4}/gu;
const YEAR_OR_MONTH = /^(?:(?:19|20)\d\d|t(?:0?[1-9]|1[0-2]))$/;

const phrases = (list: string) => new RegExp(`(?<= )(?:${list})(?= )`, "gu");
const wordSet = (list: string) => new Set(list.split(" "));
/** The words with their marks, and the same words for a header written with none. */
const MARKED = {
  phrases: phrases(PRICE_PHRASES),
  tax: phrases(TAX),
  inOrOut: wordSet(TAX_IN_OR_OUT),
  words: wordSet(PRICE_WORDS),
};
const safe = (words: ReadonlySet<string>) =>
  new Set([...words].map(fold).filter((w) => !TWO_MEANINGS.has(w)));
const UNMARKED = {
  phrases: phrases(fold(PRICE_PHRASES)),
  tax: phrases(fold(TAX).replace("|thue|", "|")),
  inOrOut: safe(MARKED.inOrOut),
  words: safe(MARKED.words),
};

const DONG = "đồng|dong|vnđ|vnd|đ|d";
/** A column counted in thousands of đồng, said once in the word or in a sign that stands beside «đồng». */
const THOUSAND = new RegExp(
  `(?<= )(?:(?<! (?:nghìn|ngàn|nghin|ngan) )(?:nghìn|ngàn|nghin|ngan)(?! (?:nghìn|ngàn|nghin|ngan) )(?: ?(?:${DONG}))?|(?:1000|k) ?(?:${DONG}))(?= )`,
  "gu",
);
/** «(k)» and «(1000)» closing the header, or after «ĐVT», are the word: anywhere else the sign may be a name or a count. */
const THOUSAND_SIGN =
  /[([{]\s*(?:k|1[.,]?000)\s*[)\]}](?=\s*$)|(?<=(?:đvt|dvt|đơn vị tính|don vi tinh|đơn vị|don vi)[\s:]*)(?:k|1[.,]?000)(?![\p{L}\p{N}.,])/gu;
/**
 * Thousands perhaps: «'000», «ngđ», «Giá K». Nothing is multiplied by them, for each may be another word; a number under a
 * billion is asked. «Lô K» and «(1.000 căn)» name a place and a count: they are words like any other.
 */
const MAYBE_THOUSAND = new RegExp(
  `(?<= )(?:(?<! 000 )000(?! 000)(?: ?(?:${DONG}))?|(?:ng|n) ?(?:${DONG})|thousands?|kvnd|(?:k|1000)(?= $))(?= )`,
  "u",
);
/** «Lô K», read without marks: the sign is the name of a place. */
const NAMED = / (?:lo|can|toa|khu|block|day|tang|so|thap) (?:k|1000)$/;
const K_IN_BRACKETS = /[([{]\s*k\s*[)\]}]/u;
/** «Giá không (nghìn đồng)»: with no tax or fee to put out of the price, the word may deny the unit. */
const DENIED = / (?:không|khong|chưa|chua|có)(?= )/u;
/**
 * The price of one square metre or one square foot, however it is typed and whatever word is glued to it: «mét²», «m2TT»,
 * «m vuông», «PSM», «ĐG». A lone «m» is one only after «/», «mỗi», «theo»: «(M)» alone is a million in some files.
 */
const PER_SQM = new RegExp(
  "(?<= )(?:\\d*(?:m|mét|met|meter|metre) ?2\\p{L}*|(?:m|mét|met) ?(?:vuông|vuong)\\p{L}*|mv|" +
    "mét|met|meters?|metres?|psm|psf|sq ?(?:m|f|ft|feet|foot|meters?|metres?)|sqmt?|(?:ft|foot|feet) ?2|square \\p{L}+|đg)(?= )",
  "gu",
);
const PER_METRE =
  /(?:\/\s*|(?<!\p{L})(?:mỗi|moi|theo|trên|tren|từng|tung|một|mot|per|1)\s+)(?:1\s*)?m(?![\p{L}\p{N}²])/gu;
/** «ĐVT» says nothing of its own right before a unit; «Giá/đơn vị» is the price of one unit. */
const STATED =
  /(?<= )(?:đvt|dvt|đơn vị tính|don vi tinh|đơn vị|don vi) (?=(?:tỷ|tỉ|ty|ti|triệu|trieu|tr|nghìn|ngàn|nghin|ngan|k|1000|đồng|dong|vnđ|vnd|đ)(?:đồng|dong|vnđ|vnd|đ|d)? )/gu;
/** «Giá/đơn vị» and «Giá đơn vị (tỷ)» name the price of one unit: no «đơn vị: tỷ», so the person is asked. */
const OF_ONE_UNIT = /(?<=\/\s*)(?:đơn vị|don vi)(?! t[ií]nh)|(?:đơn vị|don vi)(?=\s*[([{/|])/gu;
/**
 * The words of a rent. Without marks «muon» is also «muốn», so it is not here and the person is asked; «thue» is also
 * «thuế»: beside «chua gom» it is left to the words a rent may stand beside.
 */
const RENT = phrases(
  "cho thuê|thuê|cho thue|thue(?! phi)|mướn|(?:theo|hàng|mỗi|1|hang|moi) (?:tháng|thang)|tháng|thang|rental|rent|monthly|per month",
);
/**
 * The words that may stand beside a rent and leave it one. Any other word may name a price to sell, or a home sold with
 * its tenant («Giá có khách thuê»), so the person is asked: a word missing here costs a question, never a wrong price.
 */
const BESIDE_RENT = wordSet(
  fold(
    "giá tiền đơn mức số tổng chào price amount asking căn hộ nhà phòng mặt bằng văn đất của 1 một mỗi theo per for " +
      "năm quý ngày year day full đủ nội thất",
  ),
);
const RENT_WORD = /(?<!\p{L})(?:thuê|thue|mướn|rent|rental|lease)(?!\p{L})/u;
const PRICE_NOUN = /(?<!\p{L})(?:giá|gia|tiền|tien|price)(?!\p{L})/u;
const PARTS = /[/,;|&+–—-]|(?<!\p{L})(?:và|va|and|hoặc|hoac|hay|or)(?!\p{L})/gu;

/** «Price/Rent»: one part names a price, another a rent. «Giá/tháng» names one amount. */
function namesPriceAndRent(text: string): boolean {
  const parts = text.split(PARTS);
  return (
    parts.some((p) => RENT_WORD.test(p)) &&
    parts.some((p) => PRICE_NOUN.test(p) && !RENT_WORD.test(p))
  );
}

/** Whether the header names a rent and nothing that may be another amount. */
function isOnlyRent({ text, words, known }: HeaderWords): boolean {
  if (namesPriceAndRent(text)) return false;
  const left = words.replace(RENT, "");
  if (left === words) return false;
  const untaxed = left.replace(known.tax, "");
  // Typed without marks, «gom phi, thue» names two taxes: only a header with its marks may say one beside its rent.
  const isTaxed = untaxed !== left && known === MARKED;
  return untaxed
    .split(" ")
    .every(
      (w) =>
        w === "" ||
        unitOf(w) !== undefined ||
        BESIDE_RENT.has(fold(w)) ||
        YEAR_OR_MONTH.test(w) ||
        (isTaxed && known.inOrOut.has(w)),
    );
}

/** A tax or a fee named as the amount itself: «Giá thuế», «Tiền phí». Without marks «thue» is a rent. */
const TAX_AS_AMOUNT = / (?:giá|gia|tiền|tien) (?:thuế|phí|phi)(?= )/u;

/** What the words of a price header say, the part both readings of it share. */
interface HeaderWords {
  text: string;
  words: string;
  known: typeof MARKED;
  units: ReadonlySet<PriceUnit>;
  /** Another currency or a rate of exchange. */
  isOtherMoney: boolean;
  isMaybeThousand: boolean;
  isTaxAmount: boolean;
}

const unitOf = (w: string) => PRICE_UNITS.find(([, says]) => says.test(w))?.[0];

function headerWords(header: string): HeaderWords {
  // One form for every way to type a letter, and «m²», «㎡» and «₫» as words.
  const text = header
    .normalize("NFKC")
    .toLowerCase()
    .replaceAll("₫", " đồng ")
    .replace(/(?<!\p{L})đ\s*\.\s*gi[áa](?!\p{L})/gu, " đơn giá ");
  const words = ` ${text
    .replace(DAY, " ")
    .replace(OF_ONE_UNIT, " 1đv ")
    .replace(PER_METRE, " m2 ")
    .replace(THOUSAND_SIGN, " nghìn ")
    .replace(/(?<![\p{N}.,])1[.,]?000(?![.,]?\p{N})/gu, " 1000 ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()} `
    .replace(PER_SQM, (typed) => (/^\d+m2$/.test(typed) ? typed : "m2"))
    .replace(/ (?:đơn giá|đơn gía|don gia)(?= )/g, " giá m2")
    .replace(STATED, "");
  // Marks in the unit alone («GIA BAN (TỶ)») do not make the rest a header with marks.
  const rest = words
    .replace(THOUSAND, "")
    .split(" ")
    .filter((w) => !unitOf(w));
  const known = rest.some((w) => fold(w) !== w) ? MARKED : UNMARKED;
  return {
    text,
    words,
    known,
    // «hợp đồng» and «công ty» are phrases before «đồng» and «ty» are units.
    units: new Set(
      words
        .replace(known.phrases, "")
        .split(" ")
        .flatMap((w) => unitOf(w) ?? []),
    ),
    isOtherMoney: OTHER_MONEY.test(text) || RATE.test(text),
    isMaybeThousand:
      (MAYBE_THOUSAND.test(words) && !NAMED.test(fold(words))) || K_IN_BRACKETS.test(text),
    isTaxAmount: saysTaxAmount(words, known),
  };
}

/** «Giá phí chưa gồm thuế» is a fee, with another tax out of it; «Giá thuế phí đã gồm» is a price with both in it. */
function saysTaxAmount(words: string, known: typeof MARKED): boolean {
  const head = TAX_AS_AMOUNT.exec(words);
  if (!head) return false;
  const after = words.slice(head.index + head[0].length);
  const inOrOut = after.split(" ").find((w) => known.inOrOut.has(w));
  if (!inOrOut) return true;
  const beyond = after.slice(after.indexOf(` ${inOrOut} `) + inOrOut.length + 1);
  return beyond.replace(known.tax, "") !== beyond;
}

/** Whether something in the words may change what the numbers are: a word met for the first time, a tax, two units. */
function hasStrangeWord({ words, known, units }: HeaderWords): boolean {
  if (units.has("Million") && units.has("Billion")) return true;
  const said = words.replace(known.phrases, "");
  const taxed = said.replace(known.tax, "");
  // «bao» of «phí bảo trì», typed without its marks, puts no tax in the price.
  const besideTax = words.replace(known.tax, "").split(" ");
  if (taxed !== said && !besideTax.some((w) => known.inOrOut.has(w))) return true;
  return taxed
    .split(" ")
    .some((w) => w !== "" && !unitOf(w) && !known.words.has(w) && !YEAR_OR_MONTH.test(w));
}

export function readPriceHeader(header: string): PriceHeader {
  const said = headerWords(header);
  const asked = { sure: false, unit: null };
  if (said.isOtherMoney) return asked;
  const text = header.normalize("NFKC").toLowerCase();
  if (isBrokenHeader(text)) return { sure: true, unit: null };
  if (!PRICE_SAYS.test(text) || said.isTaxAmount || hasStrangeWord(said)) return asked;
  // «triệu đồng» and «triệu/m²» are one unit each; «(triệu/tỷ)» are two.
  return { sure: true, unit: PRICE_UNITS.find(([u]) => said.units.has(u))?.[0] ?? null };
}

/**
 * What the bare numbers of a price column may not be (laws 0 to 5 of the design of row gia-so-tran-dung-don-vi), the first
 * law that holds. A person's unit for the file stands over the header, but never makes the price of one square metre the
 * price of the home. `hasFullPrice`: a bare number of the column is written in full, so the others are not in thousands.
 * `readsOtherUnit`: the column is read in billions or millions now, whoever said so. `isUnsettled`: nothing of the file's
 * unit was settled, by a person or by the machine; a small number is then asked with the reason it always was.
 */
export function priceDoubtOf(
  header: string,
  column: {
    hasFullPrice: boolean;
    readsOtherUnit: boolean;
    isUnsettled: boolean;
    person?: PriceUnit | undefined;
  },
): PriceDoubt | null {
  const { person } = column;
  if (person === "MillionPerSqm") return { bare: "all", perSqm: true };
  const said = headerWords(header);
  const perSqm = said.units.has("MillionPerSqm") ? { perSqm: true as const } : null;
  if (person === "Dong") return perSqm;
  if (perSqm && !person) {
    const isPlain = column.isUnsettled && readPriceHeader(header).sure;
    return { bare: isPlain ? "in-full" : "all", ...perSqm };
  }
  if (said.isTaxAmount && !person) return { bare: "all" };

  const inThousands = said.words.replace(THOUSAND, "");
  const isThousand = inThousands !== said.words;
  const phrased = inThousands.replace(said.known.phrases, "");
  const plain = phrased.replace(RENT, "");
  const isStrange =
    said.isOtherMoney || (!isBrokenHeader(header) && hasStrangeWord({ ...said, words: plain }));
  const isRent = plain !== phrased;
  const hasOtherUnit = said.units.has("Million") || said.units.has("Billion");
  if (isThousand && !person) {
    const isDenied = DENIED.test(plain) && plain.replace(said.known.tax, "") === plain;
    const isRead = !isRent && !isStrange && !isDenied && !hasOtherUnit && !column.hasFullPrice;
    return { bare: "under-1b", ...(isRead ? { thousand: true as const } : {}) };
  }
  if (said.isMaybeThousand && !person) return { bare: "under-1b" };
  // A rent in full has one meaning whatever its unit; beside another price it has two.
  if (isRent && isOnlyRent(said) && !isStrange && !isThousand && !perSqm) return null;
  return column.readsOtherUnit || hasOtherUnit || isStrange ? { bare: "to-100m", ...perSqm } : null;
}

export const isFarPrice = (value: number, median: number): boolean =>
  value > FAR * median || value * FAR < median;

/** The middle value; between the two middle ones when there is an even number of them. */
function medianOf(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/**
 * The price unit of the file. `guessed`: no person said it, so it reads only a likely price, and only where it holds:
 * from the asking price column, that column alone; from an earlier import, a column whose header is sure and names no
 * other unit.
 */
export interface FilePriceUnit {
  unit: PriceUnit;
  guessed: false | "from-column" | "from-past";
}

function unitFor(column: ColumnMatch, file: FilePriceUnit | undefined): FilePriceUnit | undefined {
  if (!file?.guessed) return file;
  const asking =
    column.target !== null &&
    "standard" in column.target &&
    column.target.standard === "Listing.listPrice";
  if (file.guessed === "from-column") return asking ? file : undefined;
  const { sure, unit } = readPriceHeader(column.header);
  return sure && (unit === null || unit === file.unit) ? file : undefined;
}

function priceFacts(
  column: ColumnMatch,
  cells: readonly string[],
  answers: readonly string[],
  file?: FilePriceUnit,
): ColumnFacts {
  const said = unitFor(column, file);
  const { sure, unit } = readPriceHeader(column.header);
  // «đồng» in the header stands above prices in billions in many files, and no home costs 1 to 100 đồng.
  const inBillions =
    sure &&
    (unit === null || unit === "Billion" || unit === "Dong") &&
    cells.filter(saysBillions).length * 2 > cells.length;
  const doubt = priceDoubtOf(column.header, {
    hasFullPrice: cells.some((c) => isPastThousands(bareInFull(c) ?? 0)),
    readsOtherUnit: inBillions || said?.unit === "Billion" || said?.unit === "Million",
    isUnsettled: file === undefined,
    person: said?.guessed === false ? said.unit : undefined,
  });
  const undoubted: PriceReading = {
    inBillions,
    said: said?.unit,
    guessed: said?.guessed !== false,
  };
  const reading: PriceReading = { ...undoubted, ...(doubt ? { doubt } : {}) };
  const readsOtherwise = (raw: string) => {
    const [now, before] = [readPriceUnder(raw, reading), readPriceUnder(raw, undoubted)];
    return now.value !== before.value || now.why !== before.why;
  };
  // An answer with its own unit is read with no doubt (cell-value.ts), so only a bare one needs the fact.
  const isNeeded =
    doubt !== null && [...cells, ...answers.filter(isBareNumber)].some(readsOtherwise);
  const prices = cells.flatMap((c) => {
    const read = readPriceUnder(c, reading);
    return read.value === null ? [] : [read];
  });
  const median = prices.length >= ENOUGH_PRICES ? medianOf(prices.map((p) => p.value)) : undefined;
  return {
    ...(said
      ? { priceAs: said.unit, ...(said.guessed ? { priceGuessed: true as const } : {}) }
      : prices.some((p) => p.why === "price-billion")
        ? { priceUnit: "billion" as const }
        : {}),
    ...(isNeeded ? { priceDoubt: doubt } : {}),
    ...(median !== undefined && prices.some((p) => isFarPrice(p.value, median))
      ? { priceMedian: median }
      : {}),
  };
}

/**
 * The price a bare number was read as, for the preview to say beside it; null for a cell that is asked, writes its own
 * unit or is no price. `isMultiplied`: the machine counted it in thousands.
 */
export function priceShown(
  target: Target | null,
  raw: string,
  cell: { mark: string; value: unknown; why: string },
): { value: number; isMultiplied: boolean } | null {
  const isPrice =
    target !== null &&
    "standard" in target &&
    (target.standard === "Listing.listPrice" || target.standard === "Listing.closePrice");
  if (!isPrice || cell.mark === "ask" || typeof cell.value !== "number") return null;
  if (!isBareNumber(raw)) return null;
  return { value: cell.value, isMultiplied: cell.why === "price-thousand" };
}

/**
 * What a target holds that has its own way of reading: «past-day» never lies after the day the column is read on. Null is
 * anything else.
 */
export function holds(
  target: Target | null,
  layer: LayerView,
): "price" | "number" | "past-day" | "day" | null {
  if (!target || "skip" in target) return null;
  if ("standard" in target)
    switch (target.standard) {
      case "Listing.listPrice":
      case "Listing.closePrice":
        return "price";
      case "Unit.livingArea":
      case "Unit.bedroomsTotal":
        return "number";
      case "Listing.closeDate":
      case "Listing.lastConfirmedAt":
        return "past-day";
      default:
        return null;
    }
  const kind =
    "newField" in target
      ? target.newField.kind
      : layer.fields.find((f) => f.code === target.custom)?.kind;
  return kind === "number" ? "number" : kind === "date" ? "day" : null;
}

/**
 * The columns with the facts their cells need. Every row of the file counts, the ones a person left out too, and no
 * answer does: leaving a row out or answering one cell never changes what another cell means.
 */
export function withFacts(
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
  ctx: {
    layer: LayerView;
    today: string;
    values: Choices["values"];
    readsPart: ReadsPart;
    /** Row NT-D: the price unit said for the file. */
    priceAs?: FilePriceUnit | undefined;
  },
  isError: (raw: string) => boolean,
): ColumnMatch[] {
  return columns.map((c) => {
    if (!c.target || c.mark === "block") return c;
    const all = rows.map((r) => {
      const raw = r[c.index] ?? "";
      return isError(raw) ? "" : raw;
    });
    const cells = all.filter((raw) => raw.trim() !== "");
    const kind = holds(c.target, ctx.layer);
    const split = splitFacts(c, all, ctx.layer, ctx.readsPart);
    let facts: ColumnFacts = {};
    const answers = Object.entries(ctx.values)
      .filter(([key]) => key.startsWith(`${c.index}|`))
      .map(([, v]) => v.value ?? "");
    if (kind === "price") facts = priceFacts(c, cells, answers, ctx.priceAs);
    else if ("standard" in c.target && ONE_SPELLING_FIELDS.has(c.target.standard)) {
      const spellingOf = spellingsOf(split.reads.filter((raw) => raw.trim() !== ""));
      if (Object.keys(spellingOf).length > 0) facts = { spellingOf };
    } else if (kind === "day" || kind === "past-day") {
      const ahead = (raw: string) => kind === "past-day" && (readDate(raw) ?? "") > ctx.today;
      if ([...cells, ...answers].some((raw) => isShortDate(raw) || ahead(raw)))
        facts = { readOn: ctx.today };
    }
    facts = { ...facts, ...split.facts };
    return Object.keys(facts).length > 0 ? { ...c, facts } : c;
  });
}

/** The columns a batch reads its rows by: the rows left out, counted from the first row of the batch. */
export const factsAt = (
  columns: readonly ColumnMatch[],
  rowOffset: number,
  count: number,
): ColumnMatch[] => {
  const shift = (rows: readonly number[]) =>
    rows.map((r) => r - rowOffset).filter((r) => r >= 0 && r < count);
  return columns.map((c) =>
    c.facts?.leftRows || c.facts?.wholeRows || c.facts?.textRows
      ? {
          ...c,
          facts: {
            ...c.facts,
            ...(c.facts.leftRows ? { leftRows: shift(c.facts.leftRows) } : {}),
            ...(c.facts.textRows ? { textRows: shift(c.facts.textRows) } : {}),
            ...(c.facts.wholeRows ? { wholeRows: shift(c.facts.wholeRows) } : {}),
          },
        }
      : c,
  );
};

/** The rows of one unit the file names more than once, and the row taken for it. */
export interface RepeatedUnit {
  /** The key of the answer that picks another row (valueKey of the unit code column and the first row's code). */
  key: string;
  code: string;
  rows: number[];
  picked: number;
}

/**
 * The units named on several rows, each with the row taken: the first one, unless the person picked another row of the
 * same group. The answer is that row's number, counted from 1 right under the header.
 */
export function repeatedUnits(
  named: readonly { row: number; id: string; code: string }[],
  values: Choices["values"],
  keyOf: (code: string) => string,
): RepeatedUnit[] {
  const groups = new Map<string, RepeatedUnit>();
  for (const { row, id, code } of named) {
    const g = groups.get(id);
    if (g) g.rows.push(row);
    else groups.set(id, { key: keyOf(code), code: code.trim(), rows: [row], picked: row });
  }
  return [...groups.values()]
    .filter((g) => g.rows.length > 1)
    .map((g) => {
      const answer = Number(values[g.key]?.value ?? NaN) - 1;
      return g.rows.includes(answer) ? { ...g, picked: answer } : g;
    });
}
