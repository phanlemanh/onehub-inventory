// E12 of row NT-C (nap-tep-doc-dung-gia-tri, AC-5): a second phone grid, written from the words of AC-5 and from how
// agents type, by someone who read neither the finder nor the first grid (E2). Each run draws a new seed and prints it;
// LUOI_HAT=<seed> repeats a run. Phones are placeholders only: 0900 000 0xx and 024 0000 00xx.
import { describe, expect, it } from "vitest";

import {
  markTable,
  NO_CHOICES,
  PUT_IN_LISTING,
  valueKey,
  type CellMark,
  type LayerView,
  type Target,
  type ValueChoice,
} from "@/modules/imports";

const SEED = process.env.LUOI_HAT
  ? Number(process.env.LUOI_HAT)
  : (Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0;
const PHONES_IN_TEXT = 21_000;
const PHONES_IN_NUMBERS = 4_000;
const ORDINARY = 7_000;
const ROWS = 3_000;

// --- Random draws (mulberry32) ---
let state = SEED >>> 0;
const random = () => {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const int = (from: number, to: number) => from + Math.floor(random() * (to - from + 1));
const chance = (share: number) => random() < share;
const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)]!;
const two = (n: number) => String(n).padStart(2, "0");
const words = (list: string) => list.split("|");

// --- A phone number, as people write it ---
type Form = "zero" | "lost-zero" | "+84" | "0084" | "84" | "+84(0)";
// prettier-ignore
const FORMS: readonly Form[] = ["zero", "zero", "zero", "lost-zero", "lost-zero", "+84", "0084", "84", "84", "+84(0)"];
/** How people group digits; the second list is how a sum is grouped. */
const HABITS = (
  "433 334 344 434 4222 333 3222 234 244 46 442 55 22222 3232 443 47 37 36 27 345 " +
  "1333 2332 2333 2334 3333 13333"
)
  .split(" ")
  .map((sizes) => [...sizes].map(Number));
const USUAL = [" ", ".", "-"];
// prettier-ignore
const ODD = [
  ",", ",", "/", "_", "|", "*", "~", "'", ";", ":", "\\", "·", "•", "–", "—", "‑", " ", " ", "​",
  "­", "\t", "\n", "  ", "   ", " - ", " . ", ". ", "- ", " -", " / ", ", ", "..", "--", " – ", ")(", ") ", " (",
];

/** Cuts digits by a habit of the same length, at random, one by one, or not at all. */
function cut(digits: string): string[] {
  const way = random();
  if (way < 0.22) return [digits];
  if (way < 0.25) return [...digits];
  const habits = HABITS.filter((h) => h.reduce((a, b) => a + b, 0) === digits.length);
  let sizes = way < 0.7 && habits.length > 0 ? pick(habits) : [];
  if (sizes.length === 0) {
    for (let left = digits.length; left > 0; left -= sizes.at(-1)!)
      sizes = [...sizes, int(1, Math.min(6, left))];
  }
  let at = 0;
  return sizes.map((size) => digits.slice(at, (at += size)));
}
function join(groups: readonly string[]): string {
  const separator = () => (chance(0.65) ? pick(USUAL) : pick(ODD));
  const [one, last, way] = [separator(), separator(), random()];
  // One separator all through, another one before the last group only, or any at each gap.
  const at = (i: number) => (way < 0.55 || i < groups.length - 1 ? one : last);
  return groups.reduce((text, group, i) => text + (way > 0.75 ? separator() : at(i)) + group);
}

interface Phone {
  text: string;
  form: Form;
}
function phone(): Phone {
  const form = pick(FORMS);
  const isMobile = chance(0.6);
  const national = `${isMobile ? "9000000" : "24000000"}${two(int(1, 99))}`;
  const body = form === "zero" ? `0${national}` : national;
  const area = isMobile ? 4 : 3;
  let text = join(cut(body));
  // The area code in brackets, (024) 0000 0012.
  if (form === "zero" && chance(0.06))
    text = `(${body.slice(0, area)}) ${join(cut(body.slice(area)))}`;
  if (form === "+84(0)") text = pick(["+84", "84", "+84 "]) + pick(["(0)", "(0) ", "0"]) + text;
  if (form === "84" || form === "+84" || form === "0084") {
    // The country code apart from the rest, or cut together with it.
    const code = form === "+84" ? pick(["+84", "+84", "+ 84", "(+84)", "(+84) "]) : form;
    const together = form !== "+84" && chance(0.4);
    text = together
      ? join(cut(form + national))
      : code + pick(["", "", " ", ".", "-", pick(ODD)]) + text;
  }
  if (chance(0.05)) text = pick([`(${text})`, `[${text}]`, `"${text}"`, `'${text}`, `‪${text}‬`]);
  return { text, form };
}

// --- What the grid leaves out, and the line of the contract it stands on ---
const digitsOf = (text: string) => text.replace(/\D/g, "");
const EXCLUDED: Record<string, (p: Phone) => boolean> = {
  // Out of scope, line 2: "có chữ cái chen giữa các chữ số, hay dưới 9 chữ số: máy không dò".
  "letters inside, or under 9 digits": (p) =>
    /\d[^\d]*\p{L}[^\d]*\d/u.test(p.text) || digitsOf(p.text).length < 9,
  // Out of scope, line 3: "mất số 0 đầu hay chỉ có 84 mà tận cùng 000 và viết như tiền («900.000.000»)".
  "ends in 000 and is written as money": (p) =>
    (p.form === "lost-zero" || p.form === "84") && /^\d{1,3}(?:[.,]\d{3})*[.,]000$/.test(p.text),
  // Out of scope, line 3: "số mà các chữ số đọc ra một ngày đủ năm có thật".
  "its digits are a real full date": (p) =>
    /^(?:0?[1-9]|[12]\d|3[01])(?:0?[1-9]|1[0-2])(?:19|20)\d\d$/.test(digitsOf(p.text)),
  // Two-ways by AC-5 (d), "tiền tận cùng 000 viết nhóm nghìn … không bị hỏi": all its digits are a round grouped sum
  // and a small number apart («24.000.000 12»). «84.900.000 012» stays in: nobody writes the number 12 as 012.
  "a round grouped sum and a small number": (p) =>
    /^[1-9]\d{0,2}(?:(?:\.\d{3})*\.000(?!\.\d)|(?:,\d{3})*,000(?!,\d))\D+(?:\d{1,2}|[1-9]\d{2})$/.test(
      p.text,
    ),
  // Two-ways by AC-5 (b), "không nhận chắc là ngày, giờ hay tiền": a piece is an hour («09:00 000 012»).
  "a piece of it is an hour": (p) => /(?<!\d)(?:[01]?\d|2[0-3]):[0-5]\d(?!\d)/.test(p.text),
};
const excluded: Record<string, number> = {};
let drawn = 0;
function keptPhone(): string {
  for (;;) {
    const p = phone();
    drawn += 1;
    const reason = Object.keys(EXCLUDED).find((name) => EXCLUDED[name]!(p));
    if (!reason) return p.text;
    excluded[reason] = (excluded[reason] ?? 0) + 1;
  }
}

// --- Ordinary pieces of a note ---
const group = (digits: string, mark: string) => digits.replace(/\B(?=(\d{3})+$)/g, mark);
const roundSum = () =>
  `${int(1, 999)}${pick(["", "0", "50", "5"])}${pick(["000000", "000000", "000", "00000000"])}`;
const groupedSum = () => group(roundSum(), pick([".", ".", ","]));
const dong = () => pick(["đ", " đ", " đồng", "đồng", " VNĐ", " vnd", "VND"]);
// prettier-ignore
const shortSum = () =>
  pick([
    `${int(1, 30)} tỷ`, `${int(1, 30)},${int(1, 99)} tỷ`, `${int(1, 30)}tỷ${int(1, 9)}`, `${int(1, 9)}ty${int(1, 9)}`,
    `${int(1, 30)} tỷ ${int(1, 9)}50 triệu`, `${int(5, 900)}tr`, `${int(5, 900)} triệu`,
  ]);
const fullDate = () => {
  const [d, m] = [int(1, 28), int(1, 12)];
  const parts = chance(0.6) ? [two(d), two(m)] : [d, m];
  return [...parts, int(2023, 2029)].join(pick(["/", "/", "-", "."]));
};
const dayMonth = () => `${int(1, 28)}/${int(1, 12)}`;
const floor = () => int(2, 45);
const tower = () =>
  pick([`S${int(1, 12)}.${two(int(1, 12))}`, `T${int(1, 30)}`, `CT${int(1, 9)}A`, "Sky B"]);
const unitCode = () => {
  const [at, room] = [floor(), two(int(1, 20))];
  const [a, b, c] = [`${at}${room}`, `${two(at)}-${room}`, `CH${two(at)}${room}`];
  return pick([`${tower()}-${a}`, `${tower()}.${a}`, `${tower()}-${b}`, c]);
};
// prettier-ignore
const area = () =>
  pick([`${int(30, 250)}m2`, `${int(30, 250)},${int(1, 9)} m²`, `DT ${int(30, 250)}.${int(1, 9)}m2`, `${int(4, 9)}x${int(10, 25)}m`]);
const hour = () =>
  pick([`${int(7, 21)}h`, `${int(7, 21)}h30`, `${two(int(7, 21))}:${pick(["00", "15", "30"])}`]);
const PLAIN = words(
  "chính chủ cần bán gấp|view hồ, ban công Đông Nam|full nội thất, dọn vào ở ngay|sổ đỏ trao tay|bao phí sang tên|" +
    "khách đang thuê, xem nhà báo trước|giá còn thương lượng khi gặp|đường vào rộng, ô tô đỗ cửa|" +
    "nhà mới sơn lại, bếp từ|chủ nhà đi vắng, chìa khoá ở lễ tân|đã nhận cọc, chờ ký công chứng|không tiếp môi giới khoá",
);

// --- Cells that hold a phone ---
const CALL = words(
  "LH|lh|L/h|Liên hệ|gọi|Gọi ngay|ĐT|đt|SĐT|sdt|Sđt chủ|Tel|DĐ|hotline|Zalo|zalo/viber|ib zalo|alo|☎|Phone|Mobile|" +
    "https://zalo.me|zalo.me|wa.me|tel|#chinhchu|mk cửa 1234, gọi",
);
const WHO = words(
  "LH [Tên]|a. [Tên]|chị [Tên]|[Tên]|chủ nhà [Tên]|C [Tên] (vợ)|anh [Tên] chồng|bảo vệ [Tên]|đầu chủ: [Tên]",
);
const THEN = words(
  "[Tên]|(chị [Tên])|gặp [Tên]|- [Tên] chủ nhà|zalo|đã gọi, hẹn lại|không nghe máy|kể cả buổi tối|tối gọi|" +
    "tháng sau về|máy lẻ 2|chính chủ|để xem nhà|nhé|!!!|...|(zalo)|or zalo",
);
// prettier-ignore
const BEFORE: readonly (() => string)[] = [
  () => pick(CALL),
  () => pick(WHO),
  () => pick(PLAIN) + pick([",", ".", " -", ", LH", ". gọi", ""]),
  () => pick(["", "căn ", "Căn hộ ", "mã "]) + unitCode(),
  () => pick(["giá ", "chào ", "cọc ", "", "thu về "]) + pick([groupedSum(), shortSum(), groupedSum() + dong()]),
  () => pick(["xem nhà ", "cọc ngày ", "", "hẹn ", "từ "]) + pick([fullDate(), dayMonth()]),
  () => pick([area(), hour()]) + pick(["", ",", " thì gọi", " LH"]),
  () => int(1, 9) + pick([".", ")", "/", ".", " -", ""]),
  () => `${int(2, 4)}PN ${int(1, 3)}WC tầng ${floor()}`,
];
const AFTER: readonly (() => string)[] = [
  () => pick(THEN),
  () => pick(THEN),
  () => pick(PLAIN),
  () => pick(["giá ", "", "cọc ", "chào "]) + pick([groupedSum(), shortSum()]),
  () => pick([fullDate(), dayMonth(), area(), hour(), unitCode()]),
  () => `/${two(int(1, 99))}`,
  () => `${int(1, 9)} căn`,
];
// prettier-ignore
const GLUE = [" ", " ", " ", " ", "", "", ":", ": ", "-", " - ", ".", ". ", "/", ", ", "\n", " (", "_", "=", " – "];
/** Between two runs of digits: never nothing, and never a mark that would make one long sum of both. */
const DIGIT_GLUE = [" ", " ", " - ", ", ", "; ", "\n", "/", " / ", " | "];
const PHONE_GLUE = [...DIGIT_GLUE, "-", ";", ",", " hoặc ", " và ", " & ", "", "  "];

function phoneNote(): string {
  let text = keptPhone();
  if (chance(0.15)) text += pick(PHONE_GLUE) + keptPhone();
  if (chance(0.08)) return text;
  if (chance(0.75)) {
    const before = pick(BEFORE)();
    const glue = pick(GLUE);
    text = before + (glue === "" && /\d$/.test(before) ? " " : glue) + text;
  }
  if (chance(0.5)) {
    const after = pick(AFTER)();
    text += (/^\d/.test(after) ? pick(DIGIT_GLUE) : pick(GLUE)) + after;
  }
  return text;
}

// --- Cells without a phone: [class, how AC-5 (d) speaks of it, a drawn text] ---
type Plain = readonly [name: string, rule: "never asked" | "may be asked", make: () => string];
const LEAD = words("|cọc |giá |chào giá |thu về |đã đặt cọc |thuê |chủ cần ");
const TRAIL = words("|| bao phí| có lộc|, còn thương lượng| (bao sang tên)| khi ký");
// prettier-ignore
const ORDINARY_CLASSES: readonly Plain[] = [
  ["round sum, grouped", "never asked", () => pick(LEAD) + groupedSum() + pick([...TRAIL, "/tháng"])],
  ["round sum, with a unit", "never asked", () =>
    pick(LEAD) + pick([roundSum() + dong(), groupedSum() + dong(), shortSum()]) + pick(TRAIL)],
  ["two round sums", "never asked", () =>
    `${pick(["giá", "chào"])} ${groupedSum()}${pick([" cọc ", ", cọc ", " giảm còn "])}${groupedSum()}`],
  ["one full date", "never asked", () =>
    pick(["", "bàn giao ", "trống từ ", "hết hạn thuê ", "ngày "]) + fullDate() + pick(["", " nhận nhà", ", xem tự do"])],
  ["two full dates", "never asked", () =>
    pick(["", "thuê ", "thuê từ ", "HĐ từ "]) + fullDate() + pick([" - ", "-", " đến ", " – ", " tới ", " "]) + fullDate()],
  ["unit code and floor", "never asked", () =>
    pick([`căn ${unitCode()} tầng ${floor()}`, `tầng ${floor()} căn ${unitCode()}`, `${unitCode()}, lầu ${floor()}`])],
  ["dates with a part missing", "may be asked", () =>
    pick([`${dayMonth()}-${fullDate()}`, `xem ${dayMonth()}, ${dayMonth()} và ${dayMonth()}`, `tháng ${int(1, 12)}/2027`])],
  ["date and hour", "may be asked", () =>
    pick([`hẹn ${fullDate()} ${hour()}`, `${hour()} ngày ${fullDate()}`, `${fullDate()} ${two(int(7, 20))}:${two(int(0, 59))}:00`])],
  ["hours", "may be asked", () =>
    `xem nhà ${hour()}${pick([" - ", "-", " đến "])}${hour()}${pick(["", ` và ${hour()}-${hour()}`, " thứ 2 - thứ 7"])}`],
  ["areas and sizes", "may be asked", () =>
    pick([`${area()}, thông thuỷ ${area()}`, `${area()} mặt tiền ${int(4, 12)}m đường ${int(6, 30)}m`,
      `tim tường ${int(50, 99)},${int(10, 99)} thông thuỷ ${int(40, 90)},${int(10, 99)}`])],
  ["floors and rooms", "may be asked", () =>
    `tầng ${floor()}/${int(46, 60)}, ${int(1, 4)}PN ${int(1, 3)}WC ${pick(["", "+1", "có ban công"])}`],
  ["lists of units", "may be asked", () => {
    const at = two(floor());
    const units = ["01", "03", "05", "07"].slice(0, int(2, 4)).map((room) => at + room);
    return pick(["căn ", "ghép ", ""]) + units.join(pick([", ", "-", " ", "/", " + "]));
  }],
  ["contract numbers", "may be asked", () =>
    pick([`HĐ số ${int(1, 999)}/${int(2023, 2027)}/HĐMB`, `HĐMB ${int(2023, 2027)}-${two(int(1, 12))}-${int(1000, 9999)}`,
      `PL${two(int(1, 20))}/HĐ-${int(100000, 999999)}`])],
  // No 0 in it, so no piece of it can be a whole phone.
  ["account numbers", "may be asked", () => {
    const digits = `1${Array.from({ length: int(11, 13) }, () => int(1, 9)).join("")}`;
    return pick(["STK ", "số TK ", "tk cọc "]) + pick([digits, digits.replace(/(\d{4})(?=\d)/g, "$1 ")]);
  }],
  ["sums with no mark or unit", "may be asked", () => pick(LEAD) + pick([roundSum(), group(roundSum(), " ")])],
  ["sums that are not round", "may be asked", () =>
    pick(LEAD) + group(`${int(1, 99)}${int(100, 999)}${int(100, 999)}${int(101, 999)}`, ".") + pick(["", dong()])],
  ["a sum and a small number", "may be asked", () =>
    `thuê ${groupedSum()}${pick([" ", " - ", "/"])}${int(2, 36)} ${pick(["tháng", "căn", "người ở"])}`],
  ["plain sentences", "may be asked", () =>
    pick([`${pick(PLAIN)}, ${pick(PLAIN)}`, `${pick(PLAIN)}. Phí QL ${int(8, 25)}.${int(1, 9)}00đ/m2`,
      `HH ${int(1, 3)}% + ${int(5, 50)}tr, ${pick(PLAIN)}`, `vay ${int(50, 80)}% trong ${int(10, 35)} năm, ${pick(PLAIN)}`])],
];
// Out of scope, line 4: an unbroken 10-digit code shaped like a mobile number counts as a phone.
const MOBILE_SHAPED = /(?<!\d)0[35789]\d{8}(?!\d)/;

// --- Reading through the real markTable ---
const LAYER: LayerView = {
  labels: [],
  fields: [
    { code: "mat_tien", name: "Mặt tiền", kind: "number", options: [] },
    { code: "ngay_vao", name: "Ngày vào bảng", kind: "date", options: [] },
    { code: "dien_giai", name: "Diễn giải", kind: "text", options: [] },
  ],
  aliases: [],
  templates: [],
};
type Column = readonly [header: string, target: Target];
const NOTE: Column = ["Ghi chú", { newField: { name: "Ghi chú", kind: "text", options: [] } }];
const TEXT_COLUMNS: readonly Column[] = [NOTE, ["Diễn giải", { custom: "dien_giai" }]];
const NUMBER_COLUMNS: readonly Column[] = [
  ["Giá chào", { standard: "Listing.listPrice" }],
  ["Diện tích", { standard: "Unit.livingArea" }],
  ["Mặt tiền", { custom: "mat_tien" }],
  ["Ngày vào bảng", { custom: "ngay_vao" }],
];
interface Read {
  text: string;
  cell: CellMark;
  header: string;
}
function read(
  [header, target]: Column,
  texts: readonly string[],
  values: Record<string, ValueChoice> = {},
): Read[] {
  const marked = markTable(
    { headers: ["Mã căn", header], rows: texts.map((t, i) => [`T-${i + 1}`, t]) },
    { layer: LAYER, today: "2026-12-17", units: new Map(), listed: new Set() },
    { ...NO_CHOICES, columns: { 1: { target, learnLabel: false } }, values },
  );
  // A cell the table does not give back is not counted as read.
  return texts.flatMap((text, i) => {
    const cell = marked.cells[i]?.[1];
    return cell ? [{ text, cell, header }] : [];
  });
}
/** Draws `count` cells into tables of `size` rows, the columns in turn. */
const readMany = (count: number, columns: readonly Column[], size: number, make: () => string) =>
  Array.from({ length: count / size }, (_, n) =>
    read(columns[n % columns.length]!, Array.from({ length: size }, make)),
  ).flat();

/** The message of a failure: the count, the seed, and up to 20 examples spread over the whole list. */
const report = (what: string, bad: readonly Read[], of: number) =>
  `${what}: ${bad.length} of ${of} cells, seed ${SEED} (LUOI_HAT=${SEED} repeats it)${bad
    .filter((_, i) => i % Math.ceil(bad.length / 20) === 0)
    .map(({ text, cell, header }) => `\n  ${JSON.stringify({ text, header, ...cell })}`)
    .join("")}\n`;

describe("AC-5, the independent grid: phones and ordinary notes drawn at random", () => {
  const phones = [
    ...readMany(PHONES_IN_TEXT, TEXT_COLUMNS, ROWS, phoneNote),
    ...readMany(PHONES_IN_NUMBERS, NUMBER_COLUMNS, PHONES_IN_NUMBERS / 4, keptPhone),
  ];
  const left = Object.values(excluded).reduce((a, b) => a + b, 0);

  const plain = Array.from({ length: ORDINARY }, (_, i) => {
    const [name, rule, make] = ORDINARY_CLASSES[i % ORDINARY_CLASSES.length]!;
    let text = make();
    while (MOBILE_SHAPED.test(text)) text = make();
    return { name, rule, text };
  });
  const texts = plain.map((p) => p.text);
  const ordinary = read(NOTE, texts).map((r, i) => ({ ...r, ...plain[i]! }));
  const asked = ordinary.filter((r) => r.cell.mark === "ask");
  const put = asked.map((r) => [valueKey(1, r.text), { value: PUT_IN_LISTING, remember: false }]);
  const answered = read(NOTE, texts, Object.fromEntries(put));

  const byClass = ORDINARY_CLASSES.map(([name, rule]) => {
    const count = (list: typeof ordinary) => list.filter((r) => r.name === name).length;
    return `\n  ${name} (${rule}): ${count(asked)} of ${count(ordinary)}`;
  }).join("");
  console.info(
    `E12 grid seed: ${SEED}\nphones: ${phones.length} cells, ${drawn} drawn, ${left} left out ` +
      `${JSON.stringify(excluded)}\nordinary: ${ordinary.length} cells, ${asked.length} asked${byClass}`,
  );

  it("reads enough cells and leaves few numbers out", () => {
    expect(phones.length, `seed ${SEED}`).toBeGreaterThanOrEqual(20_000);
    expect(ordinary.length, `seed ${SEED}`).toBeGreaterThanOrEqual(5_000);
    expect(left / drawn, `numbers left out, seed ${SEED}`).toBeLessThan(0.05);
  });

  it("gives no value to a cell with a phone while nobody has answered", () => {
    const bad = phones.filter((r) => r.cell.value !== null);
    expect(bad.length, report("phone became a value", bad, phones.length)).toBe(0);
  });

  it("marks every cell with a phone as needing a person", () => {
    const bad = phones.filter((r) => r.cell.mark !== "ask");
    expect(bad.length, report("phone is not asked", bad, phones.length)).toBe(0);
  });

  it("never blocks an ordinary note: it has its text, or gets it back once put in the listing", () => {
    const bad = ordinary.filter(({ text, cell }, i) =>
      cell.mark === "ask"
        ? cell.why !== "phone-maybe" || answered[i]!.cell.value !== text.trim()
        : cell.value !== text.trim(),
    );
    expect(bad.length, report("an ordinary note is lost", bad, ordinary.length)).toBe(0);
  });

  it("does not ask the classes AC-5 (d) names", () => {
    const bad = asked.filter((r) => r.rule === "never asked");
    const message = report("an ordinary note is asked against (d)", bad, ordinary.length);
    expect(bad.length, message).toBe(0);
  });
});
