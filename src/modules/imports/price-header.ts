// What the header of a price column says (rows NT-C, NT-D and gia-so-tran-dung-don-vi). The header is cut into words once,
// in `wordsOf`, and each word is looked up in the tables once; every rule below reads the kinds of the words, never the
// text, so no word is found inside another one.
import { fold } from "@/modules/company-config";

import type { PriceDoubt } from "./cell-readers";
import type { PriceUnit } from "./file-context";
import { isBrokenHeader } from "./guess";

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

type Kind =
  | "unit"
  /** Thousands of đồng, standing as the unit. */
  | "thousand"
  /** Perhaps thousands: «'000», «ngđ», «Giá K». Nothing is multiplied by it. */
  | "maybe-thousand"
  | "rent"
  | "tax"
  | "known"
  /** «ĐVT» right before a unit: it says nothing of its own. */
  | "silent"
  | "strange";

interface Word {
  text: string;
  kind: Kind;
  unit?: PriceUnit;
  /** What was typed between the word before and this one. */
  gap: string;
}

/** One of these makes the column a price: a tax, a rate or a debt of its own is not one. */
const PRICE_SAYS =
  /(?<!\p{L})(?:gi[áa]|prices?|asking|tts|tttđ|tttd|thu về|thu ve|(?:thành|tổng|số) tiền|(?:thanh|tong|so) tien)(?!\p{L})/u;
const PRICE_WORDS =
  "giá gia tiền bán chào rao chốt gốc vốn mới cũ ký tổng mức cuối cùng chủ nhà căn hộ của lô mua báo khách " +
  "tốt rẻ hot full net và bao gồm đã chưa có không trước sau kèm cả cập nhật update " +
  "hđ hđmb hđcn hd hdmb hdcn cđt cdt bđs bds cn tl kbp bp tts tttđ tttd shophouse " +
  "price prices asking list listing sale selling resale total final gross offer current all " +
  "in incl including included excl excluding excluded with and";
/** Words that say nothing of the unit together, though one of them alone might, or is not known. */
const PRICE_PHRASES =
  "hợp đồng|bất động sản|đồng sở hữu|công ty|chủ đầu tư|khu đô thị|nhà đất|nhà phố|biệt thự|liền kề|chung cư|" +
  "thu về|mong muốn|thực tế|dự kiến|hiện tại|niêm yết|đề xuất|đề nghị|thị trường|thương lượng|chuyển nhượng|" +
  "giá gửi|gửi bán|chủ gửi|ký gửi|khách gửi|giá trị|thành tiền|tổng tiền|số tiền|bán ra|bán lại|mua vào|trọn gói|" +
  "bao sổ|bao sang tên|bớt lộc|cắt lỗ|trước chiết khấu|sau chiết khấu|trước ck|sau ck|trước giảm giá|sau giảm giá|" +
  "trước giảm|sau giảm|thanh toán sớm|tốt nhất|mới nhất|rẻ nhất|thấp nhất|cao nhất|" +
  "full nội thất|gồm nội thất|kèm nội thất|đủ nội thất";
/** A tax or a fee is a price only when the header says it is in the price or out of it: «Giá thuế» is a tax. */
const TAX = "phí môi giới|kinh phí bảo trì|lệ phí|thuế|phí|vat|gtgt|kpbt|taxes|tax|fees|fee";
const TAX_IN_OR_OUT =
  "gồm bao đã chưa có không trước sau kèm cả full net incl including included excl excluding excluded with in";
/** Of those, the ones that deny a unit when no tax is there to be left out: «Giá không (nghìn đồng)». */
const DENIES = new Set(["không", "khong", "chưa", "chua", "có"]);
/**
 * Without marks these may be another word, one that changes the price: a period («kỳ»), a loss («lỗ»), a kilo («cân»), a
 * million in slang («củ»), a rent («thuê»).
 */
const TWO_MEANINGS = new Set(["ky", "lo", "can", "cu", "ca", "thue"]);
/** The words of a rent, in both ways to type them. Without marks «muon» is also «muốn», so it is not here. */
const RENT =
  "cho thuê|thuê|cho thue|thue|mướn|tháng|thang|theo tháng|theo thang|hàng tháng|hang thang|mỗi tháng|moi thang|" +
  "1 tháng|1 thang|rent|rental|monthly|per month|month|months";
/**
 * The words that may stand beside a rent and leave it one. Any other word may name a price to sell, or a home sold with
 * its tenant («Giá có khách thuê»), so the person is asked. Looked up without marks, so «đồ» («đô») and «bản» («bán») are
 * not here.
 */
const BESIDE_RENT = new Set(
  fold(
    "giá tiền đơn mức số tổng chào price amount asking căn hộ nhà phòng văn mặt bằng đất shophouse biệt thự phố chung cư " +
      "của 1 một mỗi theo per for năm quý ngày year day đầy nội thất " +
      "vp bt kho xưởng trống dài ngắn hạn tối thiểu quản lý ql",
  ).split(" "),
);
/** Right before «thue» typed without its marks, these speak of a tax: «full thuế», «đủ thuế», «tổng thuế». */
const BEFORE_A_TAX = new Set(["full", "du", "theo", "tong", "so", "muc", "1"]);
/** «ngân hàng», «ngắn hạn»: no thousand in them. */
const NO_THOUSAND = "ngan hang|ngan han";

const UNITS: readonly (readonly [PriceUnit, RegExp])[] = [
  [
    "MillionPerSqm",
    /^(?:\d*(?:m|mét|met|meter|metre|ft)2\p{L}*|(?:m|mét|met)(?:vuông|vuong)|mv|sqm|sqmt|sqf|sqft|psm|psf)$/u,
  ],
  ["Million", /^(?:triệu|trieu|tr)(?:đồng|dong|vnđ|vnd|đ|d)?$/],
  ["Billion", /^(?:(?:tỷ|tỉ|ty|ti)(?:đồng|dong|vnđ|vnd|đ|d)?|bn|billions?)$/],
  ["Dong", /^(?:đồng|dong|vnđ|vnd|đ)$/],
];
/** The price of one square metre said in several words. «Unit price» is not here: a «unit» may be the whole home. */
const PER_SQM_PHRASES = new Set(
  (
    "đơn giá|đơn gía|don gia|sq m|sq f|sq ft|sq feet|sq foot|sq meter|sq meters|sq metre|sq metres|" +
    "square meter|square meters|square metre|square metres|square foot|square feet"
  ).split("|"),
);
const METRE = /^(?:m|mét|met|meters?|metres?|ft|foot|feet)$/;
/** The words before a metre that make it «one metre»; a slash does the same. */
const EACH = /^(?:mỗi|moi|theo|trên|tren|từng|tung|một|mot|per)$/;
const PRICE_NOUN = /^(?:giá|gia|tiền|tien|price)$/;

const DONG = "đồng|dong|vnđ|vnd|đ|d";
const THOUSAND = new RegExp(`^(?:nghìn|ngàn|nghin|ngan)(${DONG})?$`);
/** «k» and «1.000» are a count or the name of a place until they stand as the unit. */
const THOUSAND_SIGN = new RegExp(`^(?:k|1000)(${DONG})?$`);
const SHORT_THOUSAND = new RegExp(`^(?:000(?:${DONG})?|(?:ng|n)(?:${DONG})|thousands?|kvnd)$`);
/** The «K» after one of these is its name: «lô K», «khu K». */
const PLACES = new Set(
  "lo can toa khu block day tang so thap zone tower shophouse phong nha".split(" "),
);

/** A currency, bank notes, a percent: no price in đồng. Any other sign beside the words is ornament. */
const OTHER_MONEY = /[\p{Sc}%‰\u{1F4B2}\u{1F4B4}-\u{1F4B8}]/u;
/** «x 1.000 đồng», «(*1000)»: a sign of times before the thousand says no more than the thousand. In «5 x 1.000» it is a size. */
const TIMES = /(?<![\p{L}\p{N}]|\d\s)[x×*]\s?(?=1[.,]?000(?![\d.,]*\d)|nghìn|ngàn|nghin|ngan)/gu;

/** When the price was given: a year, a month, a day. Any other number may be what the prices are counted in. */
const DAY = /(?<!\p{L})ngày \d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?(?!\d)|\d{1,2}\/\d{1,2}\/\d{2,4}/gu;
const YEAR_OR_MONTH = /^(?:(?:19|20)\d\d|t(?:0?[1-9]|1[0-2]))$/;

/** The longest phrase of a table. */
const LONGEST = 4;
interface Table {
  isMarked: boolean;
  kinds: ReadonlyMap<string, Kind>;
  inOrOut: ReadonlySet<string>;
}
function tableOf(isMarked: boolean): Table {
  const form = (list: string) => (isMarked ? list : fold(list));
  const single = (list: string) =>
    form(list)
      .split(" ")
      .filter((w) => isMarked || !TWO_MEANINGS.has(w));
  const entries: [string, Kind][] = [
    ...single(PRICE_WORDS).map((w): [string, Kind] => [w, "known"]),
    ...form(PRICE_PHRASES)
      .split("|")
      .map((p): [string, Kind] => [p, "known"]),
    ...form(TAX)
      .split("|")
      .map((t): [string, Kind] => [t, "tax"]),
    ...RENT.split("|").map((r): [string, Kind] => [r, "rent"]),
    ...NO_THOUSAND.split("|").map((w): [string, Kind] => [w, "strange"]),
  ];
  return { isMarked, kinds: new Map(entries), inOrOut: new Set(single(TAX_IN_OR_OUT)) };
}
/** The words with their marks, and the same words for a header written with none. */
const MARKED = tableOf(true);
const UNMARKED = tableOf(false);

const unitOf = (w: string) => UNITS.find(([, says]) => says.test(w))?.[0];
const isTight = (gap: string) => gap.trim() === "";

/** The words as typed, each with what stands before it; «1.000» is one word, and so is «₫» for «đồng». */
function cut(header: string): { text: string; gap: string }[] {
  const text = header
    .normalize("NFKC")
    .toLowerCase()
    .replaceAll("₫", " đồng ")
    .replace(TIMES, "")
    .replace(DAY, " ");
  const out: { text: string; gap: string }[] = [];
  let end = 0;
  for (const m of text.matchAll(/\d{1,3}(?:[.,]\d{3})+(?![\d.,]*\d)\p{L}*|[\p{L}\p{N}]+/gu)) {
    out.push({ text: m[0].replace(/[.,]/g, ""), gap: text.slice(end, m.index) });
    end = m.index + m[0].length;
  }
  return [...out, { text: "", gap: text.slice(end) }];
}

/** The number of words, from this one, that name the price of one square metre or one square foot; 0 for none. */
function perSqmAt(words: readonly { text: string; gap: string }[], i: number): number {
  const at = (k: number) => words[k]?.text ?? "";
  if (unitOf(at(i)) === "MillionPerSqm") return 1;
  if (PER_SQM_PHRASES.has(`${at(i)} ${at(i + 1)}`)) return 2;
  // «ĐG» and «Đ.giá» are «đơn giá» at the head of a column; «mặt đg» is a street.
  if (at(i) === "đg" && i === 0) return 1;
  if (at(i) === "đ" && /^gi[áa]$/.test(at(i + 1)) && words[i + 1]!.gap.trim() === ".") return 2;
  if (!METRE.test(at(i))) return 0;
  if (at(i + 1) === "2" || /^(?:vuông|vuong)/.test(at(i + 1))) return 2;
  // A lone metre is one only when the header says «each»; after any other number it is a size: «đường 12 mét».
  const isOne = at(i - 1) === "1" && isTight(words[i]!.gap);
  if (isOne || /[/\\]/.test(words[i]!.gap) || EACH.test(at(i - 1))) return 1;
  const isPriceOf = PRICE_NOUN.test(at(i - 1)) || unitOf(at(i - 1)) !== undefined;
  return at(i) !== "m" && isPriceOf ? 1 : 0;
}

/** Whether «nghìn», «k» or «1.000» stands as the unit of the numbers: before «đồng», or with nothing after it. */
function thousandAt(words: readonly { text: string; gap: string }[], i: number, table: Table) {
  const { text, gap } = words[i]!;
  const next = words[i + 1]!;
  const isWord = THOUSAND.test(text);
  const signed = THOUSAND_SIGN.exec(text);
  if (!isWord && !signed) {
    const isAbbreviated =
      /^ng?$/.test(text) && unitOf(next.text) === "Dong" && /^[\s.]*$/.test(next.gap);
    return SHORT_THOUSAND.test(text) || isAbbreviated ? "maybe-thousand" : null;
  }
  if ([words[i - 1], next].some((w) => w && THOUSAND.test(w.text))) return "strange";
  const isName = !isWord && PLACES.has(fold(words[i - 1]?.text ?? "")) && isTight(gap);
  if (isName) return "strange";
  const isBeforeDong = unitOf(next.text) === "Dong" && isTight(next.gap);
  if (THOUSAND.exec(text)?.[1] || signed?.[1] || isBeforeDong) return "thousand";
  const isLast = next.text === "";
  if (isWord) {
    const isTaxNext = table.inOrOut.has(next.text) || table.kinds.get(next.text) === "tax";
    return isLast || !isTight(next.gap) || isTaxNext ? "thousand" : "maybe-thousand";
  }
  const isBracketed = /[([{]\s*$/.test(gap) && /^\s*[)\]}]/.test(next.gap);
  const isStated = /^(?:đvt|dvt|vị|vi|tính|tinh)$/.test(words[i - 1]?.text ?? "");
  if ((isBracketed && isLast) || (isStated && (isLast || !isTight(next.gap)))) return "thousand";
  return isBracketed || isLast ? "maybe-thousand" : "strange";
}

/** «ĐVT», «đơn vị (tính)»: how many words it takes, and whether a unit follows it as what the column is counted in. */
function statedAt(words: readonly { text: string; gap: string }[], i: number) {
  const at = (k: number) => words[i + k]?.text ?? "";
  const isUnitWord = /^(?:đơn vị|don vi)$/.test(`${at(0)} ${at(1)}`);
  const isCounted = isUnitWord && /^(?:tính|tinh)$/.test(at(2));
  const size = /^(?:đvt|dvt)$/.test(at(0)) ? 1 : isCounted ? 3 : isUnitWord ? 2 : 0;
  if (size === 0) return null;
  const next = words[i + size]!;
  // «Giá/đơn vị» and «Giá đơn vị (tỷ)» name the price of one unit.
  const isOfOne = size === 2 && (/\/\s*$/.test(words[i]!.gap) || /^\s*[([{/|]/.test(next.gap));
  const isUnit =
    unitOf(next.text) !== undefined || THOUSAND.test(next.text) || THOUSAND_SIGN.test(next.text);
  return { size, kind: isUnit && !isOfOne ? ("silent" as const) : ("strange" as const) };
}

interface HeaderWords {
  words: readonly Word[];
  table: Table;
  units: ReadonlySet<PriceUnit>;
  /** Another currency or a rate of exchange. */
  isOtherMoney: boolean;
}

/** Every word of the header with its one kind: the first table that knows it, the longest phrase first. */
function wordsOf(header: string): HeaderWords {
  const typed = cut(header);
  // Marks in the unit alone («GIA BAN (TỶ)») do not make the rest a header with marks.
  const isOfUnit = (w: string) =>
    unitOf(w) !== undefined ||
    THOUSAND.test(w) ||
    SHORT_THOUSAND.test(w) ||
    THOUSAND_SIGN.test(w) ||
    /^(?:đvt|mét|vuông)$/.test(w);
  const table = typed.some(({ text }) => !isOfUnit(text) && fold(text) !== text)
    ? MARKED
    : UNMARKED;
  const words: Word[] = [];
  const last = typed.length - 1;
  for (let i = 0; i < last;) {
    const { text, gap } = typed[i]!;
    const add = (kind: Kind, size = 1, unit?: PriceUnit) => {
      const taken = typed.slice(i, i + size).map((w) => w.text);
      words.push({ text: taken.join(" "), kind, gap, ...(unit ? { unit } : {}) });
      i += size;
    };
    const perSqm = perSqmAt(typed, i);
    const stated = statedAt(typed, i);
    const thousand = thousandAt(typed, i, table);
    const phrase = Array.from({ length: LONGEST }, (_, k) => LONGEST - k)
      .filter((size) => i + size <= last)
      .find((size) =>
        table.kinds.has(
          typed
            .slice(i, i + size)
            .map((w) => w.text)
            .join(" "),
        ),
      );
    const kind =
      phrase &&
      table.kinds.get(
        typed
          .slice(i, i + phrase)
          .map((w) => w.text)
          .join(" "),
      );
    if (perSqm > 0) add("unit", perSqm, "MillionPerSqm");
    else if (stated) add(stated.kind, stated.size);
    else if (kind && phrase! > 1) add(kind, phrase);
    else if (thousand) add(thousand);
    else if (unitOf(text)) add("unit", 1, unitOf(text));
    // «thue phi» typed without marks names two taxes.
    else if (text === "thue" && typed[i + 1]!.text === "phi") add("strange");
    else if (kind) add(kind);
    else add(YEAR_OR_MONTH.test(text) ? "known" : "strange");
  }
  const isRate = words.some(
    (w, i) =>
      w.unit === "Billion" &&
      /^gi[áa]$/.test(words[i + 1]?.text ?? "") &&
      isTight(words[i + 1]!.gap),
  );
  return {
    words,
    table,
    units: new Set(words.flatMap((w) => w.unit ?? [])),
    isOtherMoney: isRate || OTHER_MONEY.test(header.normalize("NFKC").replaceAll("₫", "")),
  };
}

const saysInOrOut = ({ words, table }: HeaderWords) =>
  words.some((w) => w.text.split(" ").length === 1 && table.inOrOut.has(w.text));

/** «Thuế», «phí» and what they begin; an abbreviation («VAT») after «giá» may be a price, so it needs «tiền» or the head. */
const TAX_NAME = /(?:^| )(?:thuế|phí|phi)(?: |$)/;
/** «Khách chịu thuế», «After tax»: how the tax stands to the amount, so the amount is another one. */
const STANDS_TO_TAX = /^(?:chịu|chiu|trả|tra|before|after)$/;
/** A word that names a price: with none of them before it, a tax or a fee is what the whole header names. */
const SAYS_PRICE = /(?:^| )(?:giá|gia|tiền|tien|bán|ban|chào|chao|chốt|chot|price|amount)(?: |$)/;
/**
 * A tax or a fee named as the amount itself: «Giá thuế», «Tiền VAT», «Phí công chứng», «Giá tính thuế». «Giá phí chưa gồm
 * thuế» is a fee, with another tax out of it. «Giá thuế đã gồm (triệu)» is a price: the words of in or out close the header.
 * In «trước bạ», «sau bán hàng» and «cả năm» something follows, and they are the name of the fee.
 */
function isTaxAmount({ words, table }: HeaderWords): boolean {
  const head = words.findIndex((w, i) => {
    if (w.kind !== "tax") return false;
    // «Mức phí quản lý», «Transfer tax»: no price in the header. Typed without its marks, «phi» alone is left as it was.
    const isAlone =
      !/(?:^| )phi(?: |$)/.test(w.text) &&
      words
        .slice(0, i)
        .every(
          ({ text, kind }, k) =>
            isTight(words[k + 1]!.gap) &&
            kind !== "rent" &&
            !SAYS_PRICE.test(text) &&
            !table.inOrOut.has(text) &&
            !STANDS_TO_TAX.test(text),
        ) &&
      !words
        .slice(i + 1)
        .some(({ text }) => /^(?:giá|gia|price)(?: |$)/.test(text) || RENT_WORD.test(text));
    if (isAlone) return true;
    if (i === 0) return false;
    // «Giá + thuế», «Giá, phí sang tên»: a price, and the tax beside it.
    if (!isTight(w.gap)) return false;
    const before = words[i - 1]!.text;
    if (/(?:^| )(?:tiền|tien)$/.test(before)) return true;
    if (!TAX_NAME.test(w.text)) return false;
    // «Giá tính thuế» is what the tax is counted on; «Giá bán, bên mua chịu thuế» is a price.
    const isTaxable = /^(?:tính|chịu)$/.test(before) && /^giá$/.test(words[i - 2]?.text ?? "");
    return isTaxable || /(?:^| )(?:giá|gia)$/.test(before);
  });
  if (head < 0) return false;
  const after = words.slice(head + 1);
  const isClosing = (w: Word) =>
    table.inOrOut.has(w.text) ||
    w.kind === "unit" ||
    w.kind === "thousand" ||
    w.kind === "maybe-thousand";
  const inOrOut = after.findIndex((w) => table.inOrOut.has(w.text));
  return inOrOut < 0 || !after.slice(inOrOut).every(isClosing);
}

/** Whether something in the words may change what the numbers are: a word met for the first time, a tax, two units. */
function hasStrangeWord(said: HeaderWords): boolean {
  if (said.units.has("Million") && said.units.has("Billion")) return true;
  if (said.words.some((w) => w.kind === "tax") && !saysInOrOut(said)) return true;
  return said.words.some((w) => w.kind === "strange" || w.kind === "maybe-thousand");
}

const PARTS = /[/,;|&+–—-]/;
const JOINS = /^(?:và|va|and|hoặc|hoac|hay|or)$/;
const RENT_WORD = /(?:^| )(?:thuê|thue|mướn|rent|rental)$/;

/** «Price/Rent»: one part names a price, another a rent. «Giá/tháng» names one amount. */
function namesPriceAndRent(words: readonly Word[]): boolean {
  const parts: Word[][] = [[]];
  for (const w of words) {
    if (PARTS.test(w.gap) || JOINS.test(w.text)) parts.push([]);
    parts.at(-1)!.push(w);
  }
  const hasRent = (part: readonly Word[]) => part.some((w) => RENT_WORD.test(w.text));
  const hasPrice = (part: readonly Word[]) =>
    part.some((w) => w.text.split(" ").some((one) => PRICE_NOUN.test(one)));
  return parts.some(hasRent) && parts.some((p) => hasPrice(p) && !hasRent(p));
}

/** Whether the header names a rent and nothing that may be another amount. */
function isOnlyRent(said: HeaderWords): boolean {
  const { words, table, units } = said;
  if (!words.some((w) => w.kind === "rent") || said.isOtherMoney) return false;
  if (units.has("MillionPerSqm") || (units.has("Million") && units.has("Billion"))) return false;
  if (namesPriceAndRent(words)) return false;
  // Typed without marks, «gom phi, thue» names two taxes: only a header with its marks may say one beside its rent.
  const isTaxed = words.some((w) => w.kind === "tax");
  if (isTaxed && !(table.isMarked && saysInOrOut(said))) return false;
  const isNamed = words.some((w) => RENT_WORD.test(w.text));
  return words.every((w, i) => {
    if (w.kind === "rent")
      return (
        w.text !== "thue" ||
        !BEFORE_A_TAX.has(
          fold(words[i - 1]?.text ?? "")
            .split(" ")
            .at(-1)!,
        )
      );
    if (w.kind === "unit" || w.kind === "silent" || w.kind === "tax") return true;
    if (YEAR_OR_MONTH.test(w.text)) return true;
    if (isTaxed && table.inOrOut.has(w.text)) return true;
    // «Giá thuê 12 tháng», «Giá thuê tháng 12»; «Giá tháng 12» is a price of December.
    const isMonth = [words[i - 1], words[i + 1]].some((n) =>
      /(?:tháng|thang|months?)$/.test(n?.text ?? ""),
    );
    if (isNamed && /^\d{1,2}$/.test(w.text) && isMonth) return true;
    if (/ (?:nội thất|noi that)$/.test(w.text)) return true;
    return w.text.split(" ").every((one) => BESIDE_RENT.has(fold(one)));
  });
}

const OTHER_MONEY_NAME =
  /(?<![\p{L}\p{N}])(?:usd|eur|euros?|dollars?|đô(?! thị))(?![\p{L}\p{N}])/iu;
/** Whether the header names money that is not đồng: no count of đồng is an answer to a price under it. */
export function namesOtherMoney(header: string): boolean {
  const text = header.normalize("NFKC").replaceAll("₫", "");
  return OTHER_MONEY.test(text) || OTHER_MONEY_NAME.test(text);
}

/** Whether the header names the price of one square metre, whatever unit a person picks for the file. */
export const namesPerSqm = (header: string): boolean => wordsOf(header).units.has("MillionPerSqm");

export function readPriceHeader(header: string): PriceHeader {
  const said = wordsOf(header);
  const asked = { sure: false, unit: null };
  if (said.isOtherMoney) return asked;
  const text = header.normalize("NFKC").toLowerCase();
  if (isBrokenHeader(text)) return { sure: true, unit: null };
  const isCounted = said.words.some((w) => w.kind === "rent" || w.kind === "thousand");
  if (!PRICE_SAYS.test(text) || isCounted || hasStrangeWord(said)) return asked;
  // «triệu đồng» and «triệu/m²» are one unit each; «(triệu/tỷ)» are two.
  return { sure: true, unit: UNITS.find(([u]) => said.units.has(u))?.[0] ?? null };
}

/**
 * What the bare numbers of a price column may not be (laws 0 to 5 of the design of row gia-so-tran-dung-don-vi), the first
 * law that holds. A person's unit for the file stands over the header, but never makes the price of one square metre the
 * price of the home. `hasFullPrice`: a bare number of the column is written in full, so the others are not in thousands.
 * `readsOtherUnit`: the column is read in billions or millions now, whoever said so. `isUnsettled`: the only price column of
 * its file, whose unit nothing settled, neither a person nor the machine; a small number is then asked with the reason it
 * always was.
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
  const said = wordsOf(header);
  const perSqm = said.units.has("MillionPerSqm") ? { perSqm: true as const } : null;
  if (person === "Dong") return perSqm;
  if (perSqm && !person) {
    const isPlain = column.isUnsettled && readPriceHeader(header).sure;
    return { bare: isPlain ? "in-full" : "all", ...perSqm };
  }
  if (isTaxAmount(said) && !person) return { bare: "all" };

  const has = (kind: Kind) => said.words.some((w) => w.kind === kind);
  const isRent = isOnlyRent(said);
  // «thue» typed without marks in a header that is no rent may be a tax.
  const isTaxPerhaps = !isRent && said.words.some((w) => w.text === "thue");
  const isStrange =
    said.isOtherMoney || isTaxPerhaps || (!isBrokenHeader(header) && hasStrangeWord(said));
  const hasOtherUnit = said.units.has("Million") || said.units.has("Billion");
  if (has("thousand") && !person) {
    const isDenied = !has("tax") && said.words.some((w) => DENIES.has(w.text));
    const isRead = !has("rent") && !isStrange && !isDenied && !hasOtherUnit && !column.hasFullPrice;
    return { bare: "under-1b", ...(isRead ? { thousand: true as const } : {}) };
  }
  if (has("maybe-thousand") && !person) return { bare: "under-1b" };
  // A rent in full has one meaning whatever its unit; beside another price it has two.
  if (isRent) return null;
  return column.readsOtherUnit || hasOtherUnit || isStrange ? { bare: "to-100m", ...perSqm } : null;
}

/**
 * Whether what an earlier import left says nothing of the unit of a small number: nothing was left, or «đồng», and no
 * home costs a few thousand đồng (row gia-chua-ro-don-vi).
 */
export const leavesSmallOpen = (remembered: PriceUnit | undefined): boolean =>
  remembered === undefined || remembered === "Dong";

/**
 * Whether a header leaves the unit of its prices open: it names a price, says no unit, and does not ask about every number
 * (row gia-chua-ro-don-vi).
 */
export function leavesUnitOpen(header: string): boolean {
  const { sure, unit } = readPriceHeader(header);
  if (!sure || unit !== null) return false;
  const doubt = priceDoubtOf(header, {
    hasFullPrice: false,
    readsOtherUnit: false,
    isUnsettled: false,
    person: undefined,
  });
  return doubt?.bare !== "all";
}
