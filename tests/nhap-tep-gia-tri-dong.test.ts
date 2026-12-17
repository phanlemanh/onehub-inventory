// E2 of row NT-C (nap-tep-doc-dung-gia-tri, AC-5 and AC-6): personal data in a cell of another column, and one unit code
// on several rows of the file, read by the real markTable. Both matrices were written before the code.
import { describe, expect, it } from "vitest";

import * as imports from "@/modules/imports";
import {
  keptCellsOf,
  markTable,
  NO_CHOICES,
  valueKey,
  type Choices,
  type LayerView,
  type Target,
  type UnitFound,
} from "@/modules/imports";
import { keptText, personalIn } from "@/modules/imports/personal-cell";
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

const PHONES = [
  "0900 000 001",
  "0900.000.001",
  "+84 900 000 001",
  "Nhà đẹp, gọi 0900000001 giờ hành chính",
  "900000001",
  "84900000001",
  // Any sign between two groups, and the digits of another script (the review before grading).
  "0900–000–001",
  "Nhà đẹp, gọi 0900—000—001",
  "0900_000_001",
  "0900·000·001",
  "0900 * 000 * 001",
  "٠٩٠٠٠٠٠٠٠١",
  "❾00–000–001",
  // However the digits are grouped, with or without the country code, alone or among words (S4 round 1, t1 and t5).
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
  "0084 900 000 001",
  "+84 (0) 9 0000 0001",
  "liên hệ 900000001",
  "chủ nhà 900 000 001",
  "LH:90 00 00 001;",
  "0240 000 0001",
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
  "Căn 12 tầng 5: 0900 000 001, 0900 000 002",
  "Ngày 03.05.2026 gọi 0 900 000 001",
  "03.05.2026 0900 000 001",
];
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
    ...PHONES.map((text) => ({ header, target, text, why: "phone-in-cell" })),
    ...ADDRESSES.map((text) => ({ header, target, text, why: "address-in-cell" })),
  ]);

  it("the matrix holds every column and every way of writing", () => {
    expect(cases).toHaveLength(9 * 52);
  });

  it.each(cases)("$header · $text asks and holds no value", ({ header, target, text, why }) => {
    const { t, rows, cell } = cellOf(header, target, text);
    expect([cell.mark, cell.value, cell.why], "phone became a value").toEqual(["ask", null, why]);
    expect(keptCellsOf(t, rows).find((k) => k.col === 1)).toEqual({ row: 0, col: 1, why });
  });

  // Not a list of ways to write it: how the number starts × the sign between its groups × every way to cut its digits
  // into groups × the words around it.
  const STARTS = ["0900000001", "02400000001", "84900000001", "+84900000001", "0084900000001"];
  const SIGNS_BETWEEN = [" ", ".", "-", "–", " - ", "_"];
  const AROUND: ((phone: string) => string)[] = [
    (p) => p,
    (p) => `Zalo ${p}`,
    (p) => `${p} gọi sau 18h`,
    (p) => `Căn 12 LH:${p}; [Tên]`,
  ];
  function* writtenEveryWay(start: string, fits: (groups: string[]) => boolean = () => true) {
    const plus = start.startsWith("+") ? "+" : "";
    const digits = start.slice(plus.length);
    for (let cut = 0; cut < 2 ** (digits.length - 1); cut += 1) {
      const groups = [...digits]
        .map((d, i) => (i > 0 && (cut >> (i - 1)) & 1 ? `|${d}` : d))
        .join("")
        .split("|");
      if (fits(groups)) for (const sign of SIGNS_BETWEEN) yield plus + groups.join(sign);
    }
  }
  const slipsThrough = (text: string, lastSix: string) =>
    !personalIn(text, { header: "Ghi chú", amounts: false }).includes("phone-in-cell") ||
    keptText(text, ["phone-in-cell"]).replace(/\D/g, "").includes(lastSix);

  it.each(STARTS)(
    "%s is found however it is grouped, and none of it stays in the kept text",
    (n) => {
      const written = [...writtenEveryWay(n)];
      expect(written).toHaveLength(SIGNS_BETWEEN.length * 2 ** (n.replace("+", "").length - 1));
      const slipped = AROUND.flatMap((around) =>
        written.map(around).filter((text) => slipsThrough(text, n.slice(-6))),
      );
      expect(slipped.slice(0, 20), "phone became a value").toEqual([]);
    },
  );

  it("without its first zero a phone is found in up to three groups, the declared limit", () => {
    const fits = (g: string[]) => g.length <= 3 && g[0]!.length > 1;
    const written = [...writtenEveryWay("900000001", fits)];
    expect(written).toHaveLength(SIGNS_BETWEEN.length * (1 + 7 + 21));
    const slipped = AROUND.slice(0, 3).flatMap((around) =>
      written.map(around).filter((text) => slipsThrough(text, "000001")),
    );
    expect(slipped.slice(0, 20), "phone became a value").toEqual([]);
  });

  it("prices, areas, dates and unit codes are not taken for a phone", () => {
    const two = (n: number) => String(n).padStart(2, "0");
    const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
    const prices = upTo(999).flatMap((n) => [
      `${n}.000.000`,
      `${n}.500.000.000`,
      `${n} 500 000 000`,
      `${n},5 tỷ`,
    ]);
    const areas = upTo(300).flatMap((n) => [`${n},5 m2`, `${n}.5`, `${n} - ${n + 10} m2`]);
    const dates = upTo(12).flatMap((m) =>
      upTo(28).flatMap((d) =>
        ["/", ".", "-", "–"].flatMap((s) => [
          [two(d), two(m), "2026"].join(s),
          `${[two(d), two(m), "2026"].join(s)} ${two(8)}:30`,
          `${[two(d), two(m), "2026"].join(s)} 10h`,
        ]),
      ),
    );
    const codes = upTo(30).flatMap((floor) =>
      upTo(20).flatMap((room) => [
        `S1.0${(floor % 9) + 1}-${two(floor)}${two(room)}`,
        `A-${two(floor)}-${two(room)}`,
        `${two(floor)}.${two(room)}`,
        `Căn ${two(floor)}${two(room)}, tầng ${floor}`,
      ]),
    );
    const takenWhen = (texts: string[], amounts: boolean) =>
      texts.filter((text) => personalIn(text, { header: "Ghi chú", amounts }).length > 0);
    const others = [...areas, ...dates, ...codes];
    // Alone in a column of words, nine digits that end in zeros may be a phone without its first zero: that cell asks.
    const inWords = prices
      .filter((p) => p.includes("."))
      .map((p) => `Cọc ${p}, còn lại khi bàn giao`);
    const taken = [
      ...takenWhen([...prices, ...others], true),
      ...takenWhen([...inWords, ...others], false),
    ];
    expect(prices.length + areas.length + dates.length + codes.length).toBe(
      3996 + 900 + 4032 + 2400,
    );
    expect(taken.slice(0, 20), "a value taken for a phone").toEqual([]);
  });

  it.each([...PHONES, ...ADDRESSES])("an answer never brings «%s» back", (text) => {
    for (const value of ["Nhà đẹp", text]) {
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
    const why = PHONES.includes(text) ? "phone-in-cell" : "address-in-cell";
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
    ["Riêng chữ", { custom: "chu" }, "Bàn giao 03.2027 – 2028"],
    ["Riêng chữ", { custom: "chu" }, "Thuê 03.05.26 – 04.05.26"],
    ["Riêng chữ", { custom: "chu" }, "Tăng +15% 2025–2026"],
    ["Riêng chữ", { custom: "chu" }, "DAUVET 12–34.56 78,90/12 căn góc"],
    // Sums and lists in a note, found by the independent reading after round 1.
    ["Riêng chữ", { custom: "chu" }, "5 350 500 500"],
    ["Riêng chữ", { custom: "chu" }, "Giá 4 350 500 500 đ"],
    ["Riêng chữ", { custom: "chu" }, "17.12.2026 5 350 500 500"],
    ["Riêng chữ", { custom: "chu" }, "Giá 999 999 999 đồng"],
    ["Riêng chữ", { custom: "chu" }, "Cọc 350.500.500 VNĐ"],
    ["Riêng chữ", { custom: "chu" }, "Tăng +1.500.000.000"],
    ["Riêng chữ", { custom: "chu" }, "350,500,500 đ"],
    ["Riêng chữ", { custom: "chu" }, "75 85 95 105 m2"],
    ["Riêng chữ", { custom: "chu" }, "75-85-95-105 m²"],
    ["Riêng chữ", { custom: "chu" }, "Thuê 03.05.26 - 3.5.2026"],
    ["Riêng chữ", { custom: "chu" }, "03.05.26 → 1.1.2027"],
    ["Riêng chữ", { custom: "chu" }, "Căn 0812, 305, 306"],
    ["Riêng chữ", { custom: "chu" }, "Tầng 05, 07, 08, 09, 10"],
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
