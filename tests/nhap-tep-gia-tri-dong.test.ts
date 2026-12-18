// E2 of row NT-C (nap-tep-doc-dung-gia-tri, AC-5 and AC-6): personal data in a cell of another column, and one unit code
// on several rows of the file, read by the real markTable. Both matrices were written before the code.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import * as imports from "@/modules/imports";
import {
  keptCellsOf,
  markTable,
  NO_CHOICES,
  readTable,
  valueKey,
  type Choices,
  type LayerView,
  type Target,
  type UnitFound,
} from "@/modules/imports";
import { holds } from "@/modules/imports/column-facts";
import type { CellMark } from "@/modules/imports/mark";
import { keptText, personalIn } from "@/modules/imports/personal-cell";
import { isRowMade, keptCell } from "@/modules/imports/table";
import { pasteVerdicts } from "@/modules/imports/ui/paste-add-plan";

const LAYER: LayerView = {
  labels: [],
  fields: [
    { code: "chu", name: "Riêng chữ", kind: "text", options: [] },
    { code: "so", name: "Riêng số", kind: "number", options: [] },
    { code: "ngay", name: "Riêng ngày", kind: "date", options: [] },
    { code: "co", name: "Riêng có không", kind: "boolean", options: [] },
    { code: "chon", name: "Riêng chọn một", kind: "single_select", options: ["A", "B"] },
  ],
  aliases: [],
  templates: [],
};
const ctx = (over: { units?: Map<string, UnitFound>; listed?: Set<string> } = {}) => ({
  layer: LAYER,
  today: "2026-12-17",
  units: over.units ?? new Map<string, UnitFound>(),
  listed: over.listed ?? new Set<string>(),
});
const S = (standard: string) => ({ standard }) as Target;

/** One cell under a header, its column pinned on a target (or left to the machine), beside a unit code column. */
function cellOf(
  header: string,
  target: Target | null,
  cell: string,
  choices: Partial<Choices> = {},
) {
  const rows = [["T-1", cell]];
  const t = markTable({ headers: ["Mã căn", header], rows }, ctx(), {
    ...NO_CHOICES,
    ...(target ? { columns: { 1: { target, learnLabel: false } } } : {}),
    ...choices,
  });
  return { t, rows, cell: t.cells[0]![1]! };
}

/** All its digits there, in one piece or grouped the usual way by one space, dot or dash (AC-5 a). */
const SURE = [
  "0900 000 001",
  "0900.000.001",
  "+84 900 000 001",
  "Nhà đẹp, gọi 0900000001 giờ hành chính",
  "0900–000–001",
  "Nhà đẹp, gọi 0900—000—001",
  "٠٩٠٠٠٠٠٠٠١",
  "0084 900 000 001",
  "0240 000 0001",
  "Căn 12 tầng 5: 0900 000 001, 0900 000 002",
  "03.05.2026 0900 000 001",
];
/** Any other way to write one: a person is asked (AC-5 b). */
const MAYBE = [
  "900000001",
  "84900000001",
  "0900_000_001",
  "0900·000·001",
  "0900 * 000 * 001",
  "❾00–000–001",
  "0 900 000 001",
  "(0)900 000 001",
  "0.900.000.001",
  "Gọi (0) 900 000 001",
  "0-9-0-0-0-0-0-0-0-1",
  "09 00.00 00-01",
  "090 00 00 00 1",
  "84 900 000 001",
  "84-900-000-001",
  "(84) 900 000 001",
  "84.900000001",
  "Zalo 84900000001",
  "Zalo 84 (0) 900 000 001",
  "+84 (0) 9 0000 0001",
  "liên hệ 900000001",
  "chủ nhà 900 000 001",
  "LH:90 00 00 001;",
  "84 24 0000 0001",
  "+82 10 0000 0001",
  "0900/000/001",
  "0900,000,001",
  "+84/900/000/001",
  "84,900,000,001",
  "Zalo 84/900/000/001",
  "0084/900/000/001",
  "+86 100 0000 0000",
  "001 415 000 0001",
  "00 1 415 000 0001",
  "Căn 12 900 000 001",
  "Ngày 03.05.2026 gọi 0 900 000 001",
  // Two phones in one run, a list number before one, and groups that look like an hour (the reading of 17/12).
  "900.000.001.900.000.002",
  "900000001/900000002",
  "Đầu chủ 1.900.000.001",
  "09:00:00:00:01",
  "0900:00:00:01",
  "09:00 000 001",
  "09-2000 0001, 5 phòng",
  // A round sum beside what is left of a phone.
  "+84 900.000.000",
  "Zalo 0 900.000.000",
  "9.000.000 01",
];
const PHONES = [...SURE, ...MAYBE];
const whyOf = (text: string) =>
  SURE.includes(text) ? "phone-in-cell" : MAYBE.includes(text) ? "phone-maybe" : "address-in-cell";
const ADDRESSES = [
  "Số 12 ngõ 34 phố [Tên]",
  "12 đường [Tên], phường [Tên]",
  "P. [Tên], Q. [Tên]",
  // Typed without capitals.
  "12 đường tên mẫu, phường tên mẫu, quận 1",
  "đường tên mẫu, phường tên mẫu, quận tên mẫu",
];
const COLUMNS: [string, Target][] = [
  ["Pháp lý", S("Listing.legalStatus")],
  ["Giá chào", S("Listing.listPrice")],
  ["Diện tích", S("Unit.livingArea")],
  ["Riêng chữ", { custom: "chu" }],
  ["Riêng số", { custom: "so" }],
  ["Riêng ngày", { custom: "ngay" }],
  ["Riêng có không", { custom: "co" }],
  ["Riêng chọn một", { custom: "chon" }],
  ["Ghi chú", { newField: { name: "Ghi chú", kind: "text", options: [] } }],
];

describe("personal data in a cell of another column", () => {
  const cases = COLUMNS.flatMap(([header, target]) => [
    ...PHONES.map((text) => ({ header, target, text, why: whyOf(text) })),
    ...ADDRESSES.map((text) => ({ header, target, text, why: "address-in-cell" })),
  ]);

  it("the matrix holds every column and every way of writing", () => {
    expect(cases).toHaveLength(9 * (11 + 46 + 5));
  });

  it.each(cases)("$header · $text asks and holds no value", ({ header, target, text, why }) => {
    const { t, rows, cell } = cellOf(header, target, text);
    expect([cell.mark, cell.value, cell.why], "phone became a value").toEqual(["ask", null, why]);
    expect(keptCellsOf(t, rows).find((k) => k.col === 1)).toEqual({ row: 0, col: 1, why });
  });

  // By class, not a list of ways to write it: how the number starts × the sign between its groups × every way to cut its
  // digits into groups × the words around it × one number or two. None ends in 000: those are declared to read as money.
  const STARTS = ["0900000001", "900000001", "84900000001", "+84900000001", "0084900000001"];
  const LANDLINES = [
    "02400000001",
    "2400000001",
    "842400000001",
    "+842400000001",
    "00842400000001",
  ];
  const SIGNS_BETWEEN = [" ", ".", "-", "–", " - ", "_", "/", ",", " . "];
  const AROUND: ((phone: string) => string)[] = [
    (p) => p,
    (p) => `Zalo ${p}`,
    (p) => `${p} gọi sau 18h`,
    (p) => `${p} đồng ý cọc`,
    (p) => `${p} Đ. [Tên]`,
    (p) => `${p} đồng chủ nhà`,
    (p) => `${p} Dong`,
    (p) => `Căn 12-05 ${p}`,
  ];
  /** The same number again, its last digit another one. */
  const TWICE: ((phone: string) => string)[] = [
    (p) => p,
    (p) => `${p}/${p.slice(0, -1)}2`,
    (p) => `${p} ${p.slice(0, -1)}2`,
    (p) => `${p}.${p.slice(0, -1)}2`,
  ];
  /** Every way to cut the digits into groups, for one start and one sign. */
  function* cutBy(start: string, sign: string) {
    const plus = start.startsWith("+") ? "+" : "";
    const digits = start.slice(plus.length);
    for (let cut = 0; cut < 2 ** (digits.length - 1); cut += 1)
      yield plus +
        [...digits].map((d, i) => (i > 0 && (cut >> (i - 1)) & 1 ? sign + d : d)).join("");
  }
  const cutsOf = (start: string) => 2 ** (start.replace("+", "").length - 1);
  const WORDS = { header: "Ghi chú", amounts: false };

  // Every combination takes minutes, so the measure of the record asks for it (chay.sh E2); the whole suite tries every cut
  // with every sign and takes the words and the second number in turn.
  const FULL = process.env["LUOI_DAY_DU"] === "1";
  const PAIRS = TWICE.flatMap((twice) => AROUND.map((around) => (p: string) => around(twice(p))));

  it.each([...STARTS, ...LANDLINES])(
    "%s is never a value however it is written, and none of it stays in the kept text",
    (start) => {
      const tail = start.slice(-6);
      const out: string[] = [];
      let tried = 0;
      for (const sign of SIGNS_BETWEEN)
        for (const phone of cutBy(start, sign))
          for (const write of FULL ? PAIRS : [PAIRS[tried % PAIRS.length]!]) {
            const text = write(phone);
            tried += 1;
            const kinds = personalIn(text, WORDS);
            const kept = kinds.length > 0 ? keptText(text, kinds).replace(/\D/g, "") : tail;
            if (kept.includes(tail) && out.length < 20) out.push(text);
          }
      console.info(`${start}: ${tried} ways to write it`);
      expect(out, "phone became a value").toEqual([]);
      expect(tried).toBe(SIGNS_BETWEEN.length * cutsOf(start) * (FULL ? PAIRS.length : 1));
    },
    240_000,
  );

  it("alone in a column of prices, numbers or areas it is no value either", () => {
    const out = [...STARTS, ...LANDLINES].flatMap((start) =>
      SIGNS_BETWEEN.flatMap((sign) =>
        [...cutBy(start, sign)].flatMap((phone) =>
          TWICE.slice(0, 2)
            .map((twice) => twice(phone))
            .filter((text) => personalIn(text, { header: "Giá chào", amounts: true }).length === 0),
        ),
      ),
    );
    // In thousands a landline without its first zero is ten digits a price may have: «2.400.000.001» is asked all the same.
    expect(out.slice(0, 20), "phone became a value").toEqual([]);
    for (const header of ["Giá chào", "Diện tích", "Riêng số"])
      for (const text of ["900000001", "900.000.001", "84900000001", "2400000001", "900000001 đ"]) {
        const target = COLUMNS.find(([h]) => h === header)![1];
        const { cell } = cellOf(header, target, text);
        expect([cell.value, cell.why], `phone became a value: ${text}`).toEqual([
          null,
          "phone-maybe",
        ]);
      }
  });
  it.each([...PHONES, ...ADDRESSES])("an answer never brings «%s» back", (text) => {
    for (const value of ["Nhà đẹp", text, imports.PUT_IN_LISTING]) {
      const { cell } = cellOf("Riêng chọn một", { custom: "chon" }, text, {
        values: { [valueKey(1, text)]: { value, remember: true } },
      });
      expect([cell.mark, cell.value], "phone became a value").toEqual(["ask", null]);
    }
  });

  it.each([...PHONES, ...ADDRESSES])("an answer that is «%s» is not taken", (value) => {
    const { cell } = cellOf("Riêng chọn một", { custom: "chon" }, "C", {
      values: { [valueKey(1, "C")]: { value, remember: true } },
    });
    expect([cell.mark, cell.value], "phone became a value").toEqual(["ask", null]);
  });

  it.each([...PHONES, ...ADDRESSES])("a unit code cell holding «%s» makes no unit", (text) => {
    const rows = [
      ["T-1", "Căn góc"],
      [text, "Căn giữa"],
    ];
    const t = markTable({ headers: ["Mã căn", "Ghi chú"], rows }, ctx(), {
      ...NO_CHOICES,
      units: { [text.toLowerCase()]: { pending: true } },
    });
    const why = whyOf(text);
    expect([t.cells[1]![0]!.mark, t.cells[1]![0]!.why], "phone became a value").toEqual([
      "ask",
      why,
    ]);
    expect(t.rows[1]).toEqual({ fate: "blocked", unit: null });
    expect(t.counts.block).toBe(0);
    expect(keptCellsOf(t, rows).filter((k) => k.row === 1)).toEqual([
      { row: 1, col: 0, why },
      { row: 1, col: 1, why: "row-not-created" },
    ]);
  });

  it("a code made of three columns is read for personal data cell by cell", () => {
    // The form of the code is tried on the first ten rows with values: the phone stands after them.
    const rows = [
      ...Array.from({ length: 10 }, (_, i) => ["A01", "05", String(i + 1).padStart(2, "0")]),
      ["0900 000 001", "05", "11"],
    ];
    const t = markTable({ headers: ["Toà", "Tầng", "Căn"], rows }, ctx(), NO_CHOICES);
    expect(t.columns[2]!.why).toBe("composed");
    expect(t.rows[0]!.fate).toBe("create");
    expect(t.rows[10], "phone became a value").toEqual({ fate: "blocked", unit: null });
  });

  it("personal data keeps its reason on a row whose unit already has a listing", () => {
    const units = new Map<string, UnitFound>([
      ["t-1", { kind: "catalog", via: "catalog", unitKeys: ["k-1"] }],
    ]);
    const t = markTable(
      { headers: ["Mã căn", "Ghi chú"], rows: [["T-1", PHONES[0]!]] },
      ctx({ units, listed: new Set(["k-1"]) }),
      NO_CHOICES,
    );
    expect(t.cells[0]!.map((c) => c.why)).toEqual(["already-listed", "phone-in-cell"]);
  });

  const CONTROLS: [string, Target | null, string][] = [
    ["Giá chào", S("Listing.listPrice"), "900.000.000"],
    ["Giá chào", S("Listing.listPrice"), "900000000"],
    ["Giá chào", S("Listing.listPrice"), "4.650.000.000"],
    ["Riêng số", { custom: "so" }, "84900000000"],
    ["Riêng số", { custom: "so" }, "350.000.000"],
    ["Ngày check", S("Listing.lastConfirmedAt"), "08/05/2026"],
    ["Diện tích", S("Unit.livingArea"), "75,2"],
    ["Riêng chữ", { custom: "chu" }, "view đường nội khu"],
    ["Riêng chữ", { custom: "chu" }, "căn góc 2 mặt đường"],
    ["Riêng chữ", { custom: "chu" }, "Đường 12m, hẻm 5m"],
    ["Riêng chữ", { custom: "chu" }, "Nhà ở xã hội"],
    ["Riêng chữ", { custom: "chu" }, "Tầng 5, 12, 18"],
    ["Riêng chữ", { custom: "chu" }, "Ngày 03.05.2026 10h"],
    ["Riêng chữ", { custom: "chu" }, "2 phòng, 1 ban công"],
    ["Riêng chữ", { custom: "chu" }, "Tầng 12–15, bàn giao 2025–2026"],
    ["Riêng chữ", { custom: "chu" }, "Ngày 03–05–2026 10h"],
    ["Riêng chữ", { custom: "chu" }, "Xem nhà 9:30–10:30, 14:00"],
    // What reads like a phone once its signs are gone, and is not one.
    ["Giá chào", S("Listing.listPrice"), "4.350.500.500"],
    ["Giá chào", S("Listing.listPrice"), "84.900.000.000"],
    ["Riêng chữ", { custom: "chu" }, "Cọc 500.000.000, còn lại 3.500.000.000"],
    ["Riêng chữ", { custom: "chu" }, "Giá 84.900.000.000"],
    ["Riêng chữ", { custom: "chu" }, "03.05.2026 14:30"],
    ["Riêng chữ", { custom: "chu" }, "Thuê 03.05.26 – 04.05.26"],
    // Sums and lists in a note, found by the independent reading after round 1.
    ["Riêng chữ", { custom: "chu" }, "Tăng +1.500.000.000"],
    ["Riêng chữ", { custom: "chu" }, "Thuê 03.05.26 - 3.5.2026"],
    ["Riêng chữ", { custom: "chu" }, "Gần 2 đường ô tô, phố đi bộ"],
    ["Riêng chữ", { custom: "chu" }, "Nhà ở xã hội tỉnh mới, không xa trung tâm"],
    ["Địa chỉ", { newField: { name: "Địa chỉ", kind: "text", options: [] } }, ADDRESSES[0]!],
  ];
  it.each(CONTROLS.map(([header, target, text]) => ({ header, target, text })))(
    "$header · «$text» is not taken for personal data",
    ({ header, target, text }) => {
      const { cell } = cellOf(header, target, text);
      expect(cell.mark).not.toBe("ask");
      expect(cell.value).not.toBeNull();
    },
  );

  const putIn = (text: string) => ({
    values: { [valueKey(1, text)]: { value: imports.PUT_IN_LISTING, remember: false } },
  });
  // Ordinary words with nine digits or more that nothing explains: asked, and one press brings the file's text back.
  const DOUBTS = [
    "Cọc 750.500.500",
    "Bàn giao 03.2027 – 2028",
    "Tăng +15% 2025–2026",
    "DAUVET 12–34.56 78,90/12 căn góc",
    "5 350 500 500",
    "Giá 4 350 500 500 đ",
    "17.12.2026 5 350 500 500",
    "Giá 999 999 999 đồng",
    "Cọc 350.500.500 VNĐ",
    "350,500,500 đ",
    "75 85 95 105 m2",
    "75-85-95-105 m²",
    "03.05.26 → 1.1.2027",
    "Căn 0812, 305, 306",
    "Tầng 05, 07, 08, 09, 10",
  ];
  it.each(DOUBTS)("«%s» is asked, and «Đưa vào tin» gives the file's own text", (text) => {
    const target = { custom: "chu" };
    expect(cellOf("Riêng chữ", target, text).cell).toEqual({
      mark: "ask",
      value: null,
      why: "phone-maybe",
    });
    const { cell, t, rows } = cellOf("Riêng chữ", target, text, putIn(text));
    expect([cell.value, cell.putIn], "an ordinary note is lost").toEqual([text, true]);
    expect(keptCellsOf(t, rows)).toEqual([]);
    // The question stays, its button pressed, so the person can take it back.
    expect(t.questions.filter((q) => q.kind === "value")).toEqual([
      {
        kind: "value",
        key: valueKey(1, text),
        column: 1,
        raw: text,
        cells: 1,
        why: "phone-maybe",
        putIn: true,
      },
    ]);
  });

  it("by class: sums, days and codes are never asked, the rest may only be asked and comes back whole", () => {
    const two = (n: number) => String(n).padStart(2, "0");
    const n = (count: number, of: (i: number) => string[]) =>
      Array.from({ length: count }, (_, i) => of(i + 1)).flat();
    const NEVER: Record<string, string[]> = {
      "round sums": n(999, (i) => [
        `Cọc ${i}.500.000`,
        `Cọc ${i},500,000`,
        `Giá ${i}.500.000.000, còn thương lượng`,
        `Cọc ${i}500000 đ`,
        `Cọc ${i} 500 000 đồng`,
      ]),
      "one day, with an hour or not": n(28, (d) =>
        n(12, (m) => [
          `Vào ở ${two(d)}/${two(m)}/2026`,
          `Vào ở ${d}.${m}.2026`,
          `Xem ${two(d)}-${two(m)}-2026 10:30`,
          `Xem 08:30 ${two(d)}/${two(m)}/2026`,
          `2026-${two(m)}-${two(d)}`,
        ]),
      ),
      "two whole days": n(28, (d) =>
        n(12, (m) => [
          `Thuê ${two(d)}/${two(m)}/2026 - ${two(d)}/${two(m)}/2027`,
          `Thuê ${two(d)}.${two(m)}.2026–${two(d)}.${two(m)}.2027`,
          `Thuê ${two(d)}-${two(m)}-2026, ${two(d)}-${two(m)}-2027`,
          `2026-${two(m)}-${two(d)} - 2027-${two(m)}-${two(d)}`,
        ]),
      ),
      "unit codes and floors": n(30, (f) =>
        n(20, (c) => [
          `Căn ${two(f)}${two(c)}, tầng ${f}`,
          `S1.0${(f % 9) + 1}-${two(f)}${two(c)}`,
          `Cạnh A-${two(f)}-${two(c)} tầng ${f}`,
        ]),
      ),
    };
    const MAY: Record<string, string[]> = {
      "odd sums": n(999, (i) => [
        `Cọc ${i}.500.500`,
        `Cọc ${i}.500.500 đ`,
        `Thuê ${i}.500.500 đ/tháng`,
      ]),
      "days without a year": n(28, (d) =>
        n(12, (m) => [`Thuê ${two(d)}/${two(m)}-${two(d)}/${two(m)}/26`]),
      ),
      "hours of a day": n(11, (h) => [
        `Xem ${two(h)}.30-${two(h + 1)}.30 14.00-17.30`,
        `Xem ${two(h)}:30-${two(h + 1)}:30, 14:00-17:30`,
      ]),
      "lists of areas": n(90, (a) => [`Có ${a}.5 - ${a + 5}.5 - ${a + 9}.5 m2`]),
    };
    const whyIn = (text: string) => personalIn(text, WORDS);
    for (const [name, texts] of Object.entries(NEVER))
      expect(
        texts.filter((x) => whyIn(x).length > 0).slice(0, 10),
        `an ordinary note is lost: ${name}`,
      ).toEqual([]);
    for (const [name, texts] of Object.entries(MAY)) {
      const asked = texts.filter((x) => whyIn(x).length > 0);
      console.info(`${name}: ${asked.length} of ${texts.length} asked`);
      const rows = texts.map((x, i) => [`T-${i}`, x]);
      const t = markTable({ headers: ["Mã căn", "Riêng chữ"], rows }, ctx(), {
        ...NO_CHOICES,
        values: Object.fromEntries(texts.flatMap((x) => Object.entries(putIn(x).values))),
      });
      const lost = texts.filter((x, i) => t.cells[i]![1]!.value !== x);
      expect(lost.slice(0, 10), `an ordinary note is lost: ${name}`).toEqual([]);
    }
  });

  describe("«Đưa vào tin»", () => {
    const CLOSED: [string, Target][] = [
      ["Riêng chọn một", { custom: "chon" }],
      ["Hướng", S("Unit.directionFaces")],
      ["Trạng thái", S("Listing.standardStatus")],
    ];
    it.each([...SURE, ...ADDRESSES])("brings no sure «%s» in, in any column", (text) => {
      for (const [header, target] of COLUMNS) {
        const { cell } = cellOf(header, target, text, putIn(text));
        expect([cell.mark, cell.value, cell.why], "phone became a value").toEqual([
          "ask",
          null,
          whyOf(text),
        ]);
      }
    });
    it.each(CLOSED)("means nothing in a closed set: %s", (header, target) => {
      const text = "LH 900000001";
      const { cell, t } = cellOf(header, target, text, putIn(text));
      expect([cell.mark, cell.value, cell.why]).toEqual(["ask", null, "phone-maybe"]);
      expect(t.questions.filter((q) => q.kind !== "unit-missing")).toEqual([
        { kind: "personal", column: 1, why: "phone-maybe", cells: 1 },
      ]);
    });
    it("means nothing in the unit code column, and the row makes no unit", () => {
      const key = valueKey(0, "900000001");
      const t = markTable({ headers: ["Mã căn"], rows: [["A-1"], ["900000001"]] }, ctx(), {
        ...NO_CHOICES,
        values: { [key]: { value: imports.PUT_IN_LISTING, remember: false } },
      });
      expect([t.cells[1]![0]!.why, t.rows[1]]).toEqual([
        "phone-maybe",
        { fate: "blocked", unit: null },
      ]);
    });
    it("reads a price or a number the way its column does", () => {
      const price = cellOf("Giá chào", S("Listing.listPrice"), "900.000.001", putIn("900.000.001"));
      expect([price.cell.mark, price.cell.value]).toEqual(["fixed", 900_000_001]);
      const own = cellOf("Riêng số", { custom: "so" }, "900000001", putIn("900000001"));
      expect(own.cell.value).toBe(900_000_001);
    });
    it("leaves the column's own question, which an answer then settles", () => {
      const rows = [...Array(5).fill("4 tỷ"), "900.000.001"].map((v, i) => [`T-${i}`, v as string]);
      const last = (value: string | null) => {
        const t = markTable({ headers: ["Mã căn", "Giá chào"], rows }, ctx(), {
          ...NO_CHOICES,
          values:
            value === null ? {} : { [valueKey(1, "900.000.001")]: { value, remember: false } },
        });
        return [t.cells[5]![1]!.value, t.cells[5]![1]!.why];
      };
      expect(last(null)).toEqual([null, "phone-maybe"]);
      expect(last(imports.PUT_IN_LISTING)).toEqual([900_000_001, "price-read"]);
      const wrong = cellOf(
        "Giá chào",
        S("Listing.listPrice"),
        "LH 900000001",
        putIn("LH 900000001"),
      );
      expect([wrong.cell.why, wrong.cell.putIn]).toEqual(["price-unread", true]);
      const typed = cellOf("Giá chào", S("Listing.listPrice"), "LH 900000001", {
        values: { [valueKey(1, "LH 900000001")]: { value: "4,6 tỷ", remember: false } },
      });
      expect([typed.cell.value, typed.cell.why]).toEqual([4_600_000_000, "chosen"]);
    });
    it("is not an empty answer box, whatever the column becomes after it", () => {
      const text = "900000001";
      const left = { values: { [valueKey(1, text)]: { value: null, remember: false } } };
      for (const [header, target] of COLUMNS)
        expect(cellOf(header, target, text, left).cell, "phone became a value").toEqual({
          mark: "ask",
          value: null,
          why: "phone-maybe",
        });
    });
    it("is no value of a cell that holds no doubt", () => {
      for (const [header, target] of [...COLUMNS, ...CLOSED]) {
        const { cell } = cellOf(header, target, "chưa rõ", putIn("chưa rõ"));
        expect(cell.value, header).not.toBe(imports.PUT_IN_LISTING);
        expect(cell.putIn, header).toBeUndefined();
      }
    });
    it("a value typed in its place does not unmask the digits in the record", () => {
      const typed: CellMark = { mark: "fixed", value: 2_500_000_000, why: "chosen" };
      const kept = keptCell(1, "Giá chào", "900000012", "row-not-created", typed);
      expect(kept.raw.replace(/\D/g, ""), "phone became a value").not.toContain("000012");
      const pressed = keptCell(1, "Ghi chú", "Cọc 750.500.500", "row-not-created", {
        mark: "keep",
        value: "Cọc 750.500.500",
        why: "custom",
        putIn: true,
      });
      expect(pressed.raw, "an ordinary note is lost").toBe("Cọc 750.500.500");
    });

    it("on a row that makes no listing the record masks it all the same", () => {
      // Row 2 repeats the unit of row 1 and is left out; its doubt was put in.
      const text = "Cọc 750.500.500";
      const rows = [
        ["T-1", "căn góc"],
        ["T-1", text],
      ];
      const t = markTable({ headers: ["Mã căn", "Riêng chữ"], rows }, ctx(), {
        ...NO_CHOICES,
        values: putIn(text).values,
      });
      expect([isRowMade(t, 0), isRowMade(t, 1)]).toEqual([true, false]);
      const kept = keptCellsOf(t, rows)
        .filter((k) => k.row === 1 && k.col === 1)
        .map((k) => keptCell(2, "Riêng chữ", text, k.why, t.cells[1]![1]!, isRowMade(t, 1)));
      expect(kept).toHaveLength(1);
      expect(kept[0]!.raw.replace(/\D/g, ""), "phone became a value").not.toContain("500500");
      expect(kept[0]!.value).toBeUndefined();
    });
    it("is not there in a paste: the row stays out with its reason", () => {
      const rows = [
        ["T-1", "Cọc 750.500.500"],
        ["T-2", "Căn góc"],
      ];
      const t = markTable({ headers: ["Mã căn", "Riêng chữ"], rows }, ctx(), NO_CHOICES);
      expect(pasteVerdicts(t)).toEqual([
        { kind: "blocked", why: "phone-maybe" },
        { kind: "pending" },
      ]);
    });
  });

  it("in the sheets of this repository at most 2 of 1,000 cells of words are asked or stopped for a phone", async () => {
    const files = execFileSync("git", ["ls-files", "-z", "*.xlsx", "*.csv"], { encoding: "utf8" })
      .split("\0")
      // The row's own test files are written to hold phones.
      .filter((f) => f !== "" && !f.startsWith("tests/fixtures/nhap-excel/gia-tri/"));
    let words = 0;
    const asked: string[] = [];
    for (const file of files) {
      const t = await readTable(new Blob([readFileSync(file)]), file).catch(() => null);
      if (!t?.ok) continue;
      const layer = { ...LAYER, fields: [] };
      const m = markTable({ headers: t.headers, rows: t.rows }, { ...ctx(), layer }, NO_CHOICES);
      for (const c of m.columns) {
        // Words, or a column the machine left to the person; a dropped column and one of numbers or days have none.
        const skipped = c.target !== null && "skip" in c.target;
        if (skipped || ![null, "choice"].includes(holds(c.target, layer))) continue;
        if (c.target && "standard" in c.target && c.target.standard === "unitCode") continue;
        for (const r of t.rows) {
          const text = r[c.index] ?? "";
          if (text.trim() === "") continue;
          words += 1;
          if (
            personalIn(text, { header: c.header, amounts: false }).some(
              (k) => k !== "address-in-cell",
            )
          )
            asked.push(`${c.header} | ${text}`);
        }
      }
    }
    console.info(
      `${files.length} files, ${words} cells of words, ${asked.length} asked or stopped`,
    );
    expect(words).toBeGreaterThan(10_000);
    expect(asked.length * 1000, asked.slice(0, 20).join("\n")).toBeLessThanOrEqual(2 * words);
  });

  it("a unit code the catalog knows, or its forms read, is never examined", () => {
    const code = "01.05-0812.06";
    const near = "0305-0812.06";
    const units = new Map<string, UnitFound>([
      [code, { kind: "catalog", via: "catalog", unitKeys: ["k-1"] }],
      [near, { kind: "catalog", via: "company", unitKeys: ["k-2"] }],
    ]);
    const t = markTable(
      {
        headers: ["Mã căn", "Ghi chú"],
        rows: [
          [code, ""],
          [near, ""],
          ["S1.010501", ""],
        ],
      },
      ctx({ units }),
      NO_CHOICES,
    );
    expect(t.rows.map((r) => r.unit)).toEqual([
      { unitKey: "k-1" },
      { unitKey: "k-2" },
      { newPending: "S1.010501" },
    ]);
  });

  it("a dropped column has no mark to ask about and keeps nothing", () => {
    const { t, rows, cell } = cellOf("Ghi chú", { skip: true }, PHONES[0]!);
    expect(cell).toEqual({ mark: "keep", value: null, why: "column-skipped" });
    expect(keptCellsOf(t, rows)).toEqual([]);
  });

  const choiceRows = [
    ...Array.from({ length: 12 }, (_, i) => [`T-${i}`, i % 2 ? "Căn góc" : "Căn giữa"]),
    ["T-20", "Nhà đẹp, gọi 0900 000 001"],
    ["T-21", "Số 12 ngõ 34 phố [Tên]"],
  ];
  const optionsOf = (choices: Choices = NO_CHOICES) => {
    const t = markTable({ headers: ["Mã căn", "Kiểu căn"], rows: choiceRows }, ctx(), choices);
    const target = t.columns[1]!.target;
    return { t, field: target && "newField" in target ? target.newField : null };
  };
  it("the options of a field the machine makes hold no personal data", () => {
    const { t, field } = optionsOf();
    expect(field, "phone became a value").toEqual({
      name: "Kiểu căn",
      kind: "single_select",
      options: ["Căn giữa", "Căn góc"],
    });
    expect(t.cells[12]![1]!.why).toBe("phone-in-cell");
  });
  it("the options a request sends are cleaned the same way", () => {
    const sent = ["Căn giữa", "Căn góc", "Nhà đẹp, gọi 0900 000 001"];
    const newField = { name: "Kiểu căn", kind: "single_select" as const, options: sent };
    const { field } = optionsOf({ ...NO_CHOICES, columns: { 1: { target: { newField } } } });
    expect(field?.options, "phone became a value").toEqual(["Căn giữa", "Căn góc"]);
  });
  it("a column of nothing but phones is a question, never an empty column dropped in silence", () => {
    const rows = Array.from({ length: 6 }, (_, i) => [`T-${i}`, `0900 000 00${i}`]);
    const t = markTable({ headers: ["Mã căn", "LH"], rows }, ctx(), NO_CHOICES);
    expect([t.columns[1]!.mark, t.columns[1]!.why]).toEqual(["ask", "unknown"]);
    expect(t.cells.map((r) => r[1]!.why)).toEqual(Array(6).fill("phone-in-cell"));
  });

  it("one line a column says how many cells, with none of their text", () => {
    const rows = [
      ["T-1", "gọi 0900 000 001"],
      ["T-2", "gọi 0900 000 002"],
      ["T-3", "Số 12 ngõ 34 phố [Tên]"],
      ["T-4", "Căn góc"],
    ];
    const t = markTable({ headers: ["Mã căn", "Riêng chữ"], rows }, ctx(), NO_CHOICES);
    expect(t.questions.filter((q) => q.kind !== "unit-missing")).toEqual([
      { kind: "personal", column: 1, why: "phone-in-cell", cells: 2 },
      { kind: "personal", column: 1, why: "address-in-cell", cells: 1 },
    ]);
    expect(JSON.stringify(t.questions)).not.toContain("0900");
  });
});

describe("one unit code on several rows", () => {
  type Group = {
    name: string;
    codes: string[];
    units?: [string, UnitFound][];
    listed?: string[];
    skipRows?: number[];
    /** The row picked, counted from 1, sent as the answer of the group. */
    answer?: [string, string];
    /** The fate of each row, and the row the question says is picked (0-based); null when there is no question. */
    fates: string[];
    picked: number | null;
  };
  const catalog = (key: string): UnitFound => ({
    kind: "catalog",
    via: "catalog",
    unitKeys: [key],
  });
  const GROUPS: Group[] = [
    { name: "the same text", codes: ["A-1", "A-1"], fates: ["create", "blocked"], picked: 0 },
    {
      name: "two ways to write one catalog unit",
      codes: ["A-1", "A.1"],
      units: [
        ["a-1", catalog("k-1")],
        ["a.1", catalog("k-1")],
      ],
      fates: ["create", "blocked"],
      picked: 0,
    },
    { name: "new codes by case", codes: ["a-1", " A-1 "], fates: ["create", "blocked"], picked: 0 },
    {
      name: "a pending unit",
      codes: ["A-1", "A-1"],
      units: [["a-1", { kind: "pending", pendingUnitId: "p-1" }]],
      fates: ["create", "blocked"],
      picked: 0,
    },
    {
      name: "three rows",
      codes: ["A-1", "A-1", "B-1", "A-1"],
      fates: ["create", "blocked", "create", "blocked"],
      picked: 0,
    },
    {
      name: "the first row left out",
      codes: ["A-1", "A-1", "A-1"],
      skipRows: [0],
      fates: ["skipped", "create", "blocked"],
      picked: 1,
    },
    {
      name: "a unit with an open listing",
      codes: ["A-1", "A-1", "B-1"],
      units: [["a-1", catalog("k-1")]],
      listed: ["k-1"],
      fates: ["listed", "listed", "create"],
      picked: null,
    },
    {
      name: "the second row picked",
      codes: ["A-1", "A-1"],
      answer: ["A-1", "2"],
      fates: ["blocked", "create"],
      picked: 1,
    },
    {
      name: "an answer outside the group",
      codes: ["A-1", "A-1", "B-1"],
      answer: ["A-1", "3"],
      fates: ["create", "blocked", "create"],
      picked: 0,
    },
    {
      name: "an answer that is no row",
      codes: ["A-1", "A-1"],
      answer: ["A-1", "hai"],
      fates: ["create", "blocked"],
      picked: 0,
    },
  ];
  const run = (g: Group) => {
    const rows = g.codes.map((code, i) => [code, `${4 + i} tỷ`]);
    const choices: Choices = {
      ...NO_CHOICES,
      ...(g.skipRows ? { skipRows: g.skipRows } : {}),
      ...(g.answer
        ? { values: { [valueKey(0, g.answer[0])]: { value: g.answer[1], remember: false } } }
        : {}),
    };
    const t = markTable(
      { headers: ["Mã căn", "Giá chào"], rows },
      ctx({ units: new Map(g.units ?? []), listed: new Set(g.listed ?? []) }),
      choices,
    );
    return { t, rows };
  };

  it("the matrix holds every group written before the code", () => {
    expect(GROUPS).toHaveLength(10);
  });

  it.each(GROUPS)("$name", (g) => {
    const { t, rows } = run(g);
    expect(t.counts.block, "repeated code blocks the file").toBe(0);
    expect(t.rows.map((r) => r.fate)).toEqual(g.fates);
    expect(t.canApply).toBe(true);
    expect(t.createCount).toBe(g.fates.filter((f) => f === "create").length);
    // A row left out for its repeated code is not one «whose code names several units».
    expect(t.notCreatedCount).toBe(0);
    const left = g.fates.flatMap((f, i) => (f === "blocked" ? [i] : []));
    for (const i of left) {
      expect([t.cells[i]![0]!.mark, t.cells[i]![0]!.why]).toEqual(["ask", "duplicate-unit"]);
      expect(keptCellsOf(t, rows).filter((k) => k.row === i)).toEqual([
        { row: i, col: 0, why: "duplicate-unit" },
        { row: i, col: 1, why: "row-not-created" },
      ]);
    }
    const asked = t.questions.filter((q) => (q.kind as string) === "unit-repeated");
    if (g.picked === null) return expect(asked).toEqual([]);
    const group = [g.picked, ...left].toSorted((a, b) => a - b);
    const code = g.codes[group[0]!]!.trim();
    expect(asked).toEqual([
      { kind: "unit-repeated", key: valueKey(0, code), code, rows: group, picked: g.picked },
    ]);
  });

  it("a paste into the grid still leaves the later row out for the same reason", () => {
    const { t } = run(GROUPS[0]!);
    expect(pasteVerdicts(t)).toEqual([
      { kind: "pending" },
      { kind: "blocked", why: "duplicate-unit" },
    ]);
  });

  it("a word in the code column on 200 rows is one question and one listing", () => {
    const rows = Array.from({ length: 200 }, () => ["đã bán", "4 tỷ"]);
    const t = markTable({ headers: ["Mã căn", "Giá chào"], rows }, ctx(), NO_CHOICES);
    expect(t.counts.block, "repeated code blocks the file").toBe(0);
    expect(t.createCount).toBe(1);
    expect(t.questions.filter((q) => (q.kind as string) === "unit-repeated")).toHaveLength(1);
  });

  it("a row left out asks nothing of its own cells", () => {
    const rows = [
      ["A-1", "4 tỷ"],
      ["A-1", "không rõ"],
    ];
    const t = markTable({ headers: ["Mã căn", "Giá chào"], rows }, ctx(), NO_CHOICES);
    expect(t.questions.filter((q) => q.kind === "value")).toEqual([]);
  });

  it("a batch leaves out the rows the whole file left out, not its own", () => {
    const rows = [
      ["A-1", "4 tỷ"],
      ["B-1", "5 tỷ"],
      ["A-1", "6 tỷ"],
    ];
    const headers = ["Mã căn", "Giá chào"];
    const choices = { ...NO_CHOICES, values: { "0|a-1": { value: "3", remember: false } } };
    const whole = markTable({ headers, rows }, ctx(), choices);
    const batch = (from: number, to: number) =>
      markTable(
        { headers, rows: rows.slice(from, to) },
        { ...ctx(), columns: imports.factsAt(whole.columns, from, to - from) },
        choices,
      );
    expect([...batch(0, 2).rows, ...batch(2, 3).rows].map((r) => r.fate)).toEqual(
      whole.rows.map((r) => r.fate),
    );
  });
});

describe("the reasons a person is asked for, summed up", () => {
  it("counts the new reasons only, with at most five row numbers each", () => {
    const rows = [
      ...Array.from({ length: 7 }, (_, i) => [`T-${i}`, "4 tỷ", "gọi 0900 000 001"]),
      ["T-0", "4 tỷ", ""],
      ["T-9", "không rõ", ""],
      ["T-10", "40 tỷ", ""],
    ];
    const t = markTable({ headers: ["Mã căn", "Giá chào", "Riêng chữ"], rows }, ctx(), NO_CHOICES);
    expect(imports.askedReasonsOf(t)).toEqual([
      { why: "price-far", cells: 1, rows: [9] },
      { why: "phone-in-cell", cells: 7, rows: [0, 1, 2, 3, 4] },
      { why: "duplicate-unit", cells: 1, rows: [7] },
    ]);
  });
});
