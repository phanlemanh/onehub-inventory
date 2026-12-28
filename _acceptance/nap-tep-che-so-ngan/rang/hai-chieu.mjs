// The red direction of each measure: one way of breaking the rule at a time, and the words the measure must then throw.
const RULE = "src/modules/imports/short-numbers.ts";
const SEND = "src/modules/imports/send-rule.ts";
const OLD = "tests/fixtures/che-so-ngan/luat-truoc.ts";

const ASK = "const held = heldCells(typedCells(index, rows));";
const KNOWN = "      (ONLY_MARK.test(text) || !held.has(raw)) &&\n      (isFieldCell(raw) ||";
const OUT = "out.add(known ? text.slice(0, EXAMPLE_LENGTH) : TEXT_MARK);";
const DIFFERENT = "new Set(long.map(digitsOf)).size";
const CELLS = "[...new Set(cells)].filter(";
const LONG = "digitsOf(c).length >= LONG_DIGITS && !hasNamedShape(c)";
const COUNT = "return [...read.matchAll(DIGIT_LIKE_RUN)]";
const ALONE = " || !(isLetter(read[index - 1]) || isLetter(read[index + run.length]))";
const MASK = "maskHeaderNumbers(named, EXAMPLE_LENGTH)";

/** name: the measure, the words it must throw, and the edits [file, from, to]; «*» puts another file in its place. */
export const BREAKS = {
  "luat-cu": { of: "E1", says: "so-dai: ô đi nguyên", edits: [[SEND, "*", OLD]] },
  "bo-tu-chi-truong": {
    of: "E1",
    says: "tu-chi-truong: ô đi nguyên",
    edits: [[SEND, KNOWN, "      (isFieldCell(raw) || held.has(raw) === false) &&\n      (isFieldCell(raw) ||"]],
  },
  "dem-ca-m2": {
    of: "E1",
    says: "dang-duoc-di: DT 100.000 m2 bị che",
    edits: [[RULE, '.replace(/m2(?![0-9])/gi, "m")', ""]],
  },
  "bo-xet-nam": {
    of: "E2",
    says: "ngay-gia: 28.12.3825 đi nguyên",
    edits: [[RULE, "/^(?:19|20)[0-9]{2}$/", "/^[0-9]{4}$/"]],
  },
  "bo-xet-ngay-thang": {
    of: "E2",
    says: "ngay-gia: 38.25.2012 đi nguyên",
    edits: [[RULE, "+day >= 1 && +day <= 31 && +month >= 1 && +month <= 12", "+day >= 0 && +month >= 0"]],
  },
  "che-moi-ngay": {
    of: "E2",
    says: "ngay-that: 09/10/2026 bị che",
    edits: [[RULE, "+day >= 1 && +day <= 31 && +month >= 1 && +month <= 12", "+day < 0 && +month < 0"]],
  },
  "moi-cap-bon-so": {
    of: "E2",
    says: "hai-nam: 3825-0012 đi nguyên",
    edits: [
      [RULE, "return pair !== null && isYear(pair[1]!) && isYear(pair[2]!) && +pair[2]! === +pair[1]! + 1;", "return pair !== null;"],
    ],
  },
  "khong-dem-o-i": {
    of: "E3",
    says: "chu-thay-so: 3825OO12 đi nguyên",
    edits: [[RULE, COUNT, 'return read.replace(/[^0-9]/g, "");\n  ' + COUNT]],
  },
  "chi-dem-o-i-canh-so": {
    of: "E3",
    says: "chu-thay-so: 38250OO đi nguyên",
    edits: [
      [
        RULE,
        COUNT,
        'return read.replace(/(?<=[0-9])[OoIi]|[OoIi](?=[0-9])/g, "0").replace(/[^0-9]/g, "");\n  ' + COUNT,
      ],
    ],
  },
  "nhom-chu-khong-la-so": {
    of: "E3",
    says: "nhom-toan-chu: OO-382512 đi nguyên",
    edits: [[RULE, ALONE, ""]],
  },
  "nhom-chu-khong-khoa-cot": {
    of: "E5",
    says: "nhom-toan-chu: cột còn đi",
    edits: [[RULE, ALONE, ""]],
  },
  "dt-la-toa-nha": {
    of: "E3",
    says: "nhan-so-may: ĐT38.25.0012 đi nguyên",
    edits: [[RULE, "(?!.*(?:${PHONE_WORDS})[-./]?[0-9])", ""]],
  },
  "chu-dau-dinh-nhom": {
    of: "E3",
    says: "nhan-so-may: cột có TEL38.25.0012 còn đi",
    edits: [[RULE, "(?:[-.]${GROUP}|[0-9]{1,2}[A-ZĐ]{0,2})", "[-.]?${GROUP}"]],
  },
  "bo-chu-l": {
    of: "E6",
    says: "chu-l: 3825l0012 còn nguyên",
    edits: [[RULE, '"IiＩｉlｌ"', '"IiＩｉ"']],
  },
  "nhom-chu-cat-ten-cot": {
    of: "E6",
    says: "nhom-toan-chu: 38 25 OO 12 còn nguyên",
    edits: [[RULE, "(?:${WITH_A_DIGIT}|${LETTERS_ONLY}))*`", "${WITH_A_DIGIT})*`"]],
  },
  "so-la-ma-la-so": {
    of: "E6",
    says: "so-la-ma: Quý I, II 2026 bị che",
    edits: [[RULE, "alone(`[${LETTERS_FOR_1}]*[${LETTERS_FOR_0}][${LETTERS}]*`)", "LETTERS_ONLY"]],
  },
  "bo-ma-can": {
    of: "E3",
    says: "ma-can: S1.01-0905 bị che",
    edits: [[RULE, " || isUnitCode(text)", " || (isUnitCode(text) && text === lower)"]],
  },
  "che-moi-so-dai": {
    of: "E4",
    says: "gia: ô bị che",
    edits: [[RULE, "isPriceColumn ? [] : long", "isPriceColumn && long.length === 0 ? [] : long"]],
  },
  "o-co-dang-tinh-vao-cot": {
    of: "E4",
    says: "gia-kem-don-vi: ô bị che",
    edits: [
      [RULE, "long.every(isRoundPrice)", "[...cells].every((c) => digitsOf(c).length < LONG_DIGITS || isRoundPrice(c))"],
    ],
  },
  "chi-xet-tam-gia-tri": {
    of: "E5",
    says: "dong-200: cột còn đi",
    edits: [[SEND, ASK, "const held = heldCells([...new Set(typedCells(index, rows))].slice(0, EXAMPLE_LIMIT));"]],
  },
  "bo-tien-viet-du": {
    of: "E4",
    says: "tien-viet-du: «28.000.000 VNĐ» giữ cột giá",
    edits: [[RULE, "|đồng|vnđ|", "|"]],
  },
  "bo-duoi-thang": {
    of: "E4",
    says: "tien-viet-du: «28.000.000 đ/tháng» giữ cột giá",
    edits: [[RULE, "(?:${MONEY})${A_MONTH})$`", "(?:${MONEY}))$`"]],
  },
  "thang-khong-can-tien": {
    of: "E5",
    says: "tien-lan-so: cột có «38250012/tháng» còn đi",
    edits: [[RULE, "(?:${MONEY})${A_MONTH})$`", "(?:(?:${MONEY})${A_MONTH}|/tháng))$`"]],
  },
  "dem-o": {
    of: "E5",
    says: "lap: cột còn đi",
    edits: [
      [RULE, CELLS, "[...cells].filter("],
      [RULE, DIFFERENT, "long.length"],
    ],
  },
  "dem-cach-viet": { of: "E5", says: "ba-cach-viet: cột còn đi", edits: [[RULE, DIFFERENT, "long.length"]] },
  "bo-qua-o-da-che": {
    of: "E5",
    says: "di-dong: cột còn đi",
    edits: [
      [SEND, ASK, "const held = heldCells(typedCells(index, rows).filter((c) => numbersOf(c) === c.normalize()));"],
    ],
  },
  "chi-xet-o-toan-so": {
    of: "E5",
    says: "kem-chu: cột còn đi",
    edits: [[RULE, LONG, `/^[0-9., ]+$/.test(c) && ${LONG}`]],
  },
  "khong-can-tron": { of: "E5", says: "khong-tron: cột còn đi", edits: [[RULE, ' && text.endsWith("000")', ""]] },
  "cho-dau-khong": {
    of: "E5",
    says: "dau-khong: cột còn đi",
    edits: [[RULE, "/^[1-9](?:[0-9]*|", "/^[0-9](?:[0-9]*|"]],
  },
  "moi-cach-chia-nhom": {
    of: "E5",
    says: "nhom-bon: cột còn đi",
    edits: [[RULE, "ROUND_PRICE.test(text)", "/^[1-9][0-9., -]*$/.test(text)"]],
  },
  "bo-ten-cot": {
    of: "E6",
    says: "ten-cot: số còn nguyên",
    edits: [[SEND, `return ${MASK}`, `return ${MASK} && named.slice(0, EXAMPLE_LENGTH)`]],
  },
  "tran-tam-so": {
    of: "E6",
    says: "ten-cot-dai: O9I2345678 còn nguyên",
    edits: [[RULE, " || isDateOrYears(found[0])) continue;", " || digitsOf(found[0]).length > 8 || isDateOrYears(found[0])) continue;"]],
  },
  "che-sau-khi-cat": {
    of: "E6",
    says: "cho-cat: còn đầu số",
    edits: [[SEND, MASK, "maskHeaderNumbers(named.slice(0, EXAMPLE_LENGTH), EXAMPLE_LENGTH)"]],
  },
  "che-truoc-luat-ten": {
    of: "E6",
    says: "ghi-chu: thành tên người",
    edits: [[SEND, "redactText(header, {", "redactText(maskHeaderNumbers(header, READ_LIMIT), {"]],
  },
  "noi-mot-o": {
    of: "E7",
    says: "noi-long: ô đang che thành gửi",
    edits: [[SEND, OUT, `raw === "090 000 0012" ? out.add(raw) : ${OUT}`]],
  },
  "noi-mot-cot": {
    of: "E7",
    says: "noi-long: cột đang che thành gửi",
    edits: [
      [SEND, OUT, `held.size === 0 && /^\\d(?:[.]\\d{3}){3}$/.test(raw) ? out.add(raw) : ${OUT}`],
    ],
  },
  "doi-bay-gia-tri": {
    of: "E8",
    says: "cai-gia: cột đổi ngoài danh sách",
    edits: [[RULE, "const ROUND_PRICES = 3;", "const ROUND_PRICES = 7;"]],
  },
  "doi-hai-gia-tri": {
    of: "E8",
    says: "cai-gia: danh sách thừa cột",
    edits: [[RULE, "const ROUND_PRICES = 3;", "const ROUND_PRICES = 2;"]],
  },
};
