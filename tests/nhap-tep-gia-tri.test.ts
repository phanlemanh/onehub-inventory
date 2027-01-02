// E1 of row NT-C (nap-tep-doc-dung-gia-tri, AC-1..AC-4): prices, dates and numbers written the Vietnamese way, read by
// the real markTable. The matrix below was written before the code; each case pins the mark, the value and the reason.
// The last block reads the files of tests/fixtures/nhap-excel/gia-tri against their hand-written key.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  keptCellsOf,
  NO_CHOICES,
  readTable,
  valueKey,
  type Choices,
  type ColumnMatch,
  type LayerView,
  type Target,
  type UnitFound,
} from "@/modules/imports";

import { asBeforeTheWait, markKept as markTable } from "./cot-cho";

const LAYER: LayerView = {
  labels: [],
  fields: [
    { code: "mat_tien", name: "Mặt tiền", kind: "number", options: [] },
    { code: "ngay_vao", name: "Ngày vào bảng", kind: "date", options: [] },
  ],
  aliases: [],
  templates: [],
};
const TODAY = "2026-12-17";
const PRICE = "Giá chào";
const STANDARD: Record<string, string> = { [PRICE]: "Listing.listPrice" };

interface Options {
  today?: string;
  choices?: Partial<Choices>;
  columns?: readonly ColumnMatch[];
  target?: Target;
}

/** One column beside a unit code column, read by the real markTable. */
function read(header: string, cells: readonly string[], o: Options = {}) {
  const rows = cells.map((c, i) => [`T-${i + 1}`, c]);
  const target = o.target ?? (STANDARD[header] ? undefined : null);
  return markTable(
    { headers: ["Mã căn", header], rows },
    {
      layer: LAYER,
      today: o.today ?? TODAY,
      units: new Map(),
      listed: new Set(),
      ...(o.columns ? { columns: o.columns } : {}),
    },
    {
      ...NO_CHOICES,
      ...(target ? { columns: { 1: { target, learnLabel: false } } } : {}),
      ...o.choices,
    },
  );
}
/** What the last cell of the column is marked. */
const last = (header: string, cells: readonly string[], o: Options = {}) => {
  const cell = read(header, cells, o).cells.at(-1)![1]!;
  return [cell.mark, cell.value, cell.why];
};

const B = 1_000_000_000;
const PRICE_TARGET: Target = { standard: "Listing.listPrice" };
/** Two of the four cells are bare numbers: with a third one the column is mostly bare, and too short to ask «far». */
const bareThen = (cell: string) => ["4.650.000.000", "4", "5", cell];
/** Eight cells, three of them bare: one more bare cell of nine, or two of ten, are not most of the column. */
const half = ["4650000000", "4650000000", "4650000000", "4650000000", "4650000000", "4", "5", "4"];
const four = ["4 tỷ", "4 tỷ", "4 tỷ", "4 tỷ"];

type Case = {
  red: string;
  name: string;
  header: string;
  cells: string[];
  want: unknown[];
  o?: Options;
};
const unread = (why: string) => ["ask", null, why];

const UNIT_OF_PRICE: Case[] = [
  {
    name: "6 of 10 bare",
    cells: ["4", "5", "4", "5", "4", ...Array(4).fill("4650000000"), "12"],
    want: ["fixed", 12 * B, "price-billion"],
  },
  {
    name: "6 of 10, decimal comma",
    cells: ["4", "5", "4", "5", "4", ...Array(4).fill("4650000000"), "4,65"],
    want: ["fixed", 4.65 * B, "price-billion"],
  },
  { name: "1", cells: bareThen("1"), want: ["fixed", B, "price-billion"] },
  { name: "100", cells: bareThen("100"), want: ["fixed", 100 * B, "price-billion"] },
  {
    name: "a unit counts too",
    cells: ["4 tỷ", "5 tỷ", "4650000000", "6"],
    want: ["fixed", 6 * B, "price-billion"],
  },
  { name: "0,9", cells: ["4", ...bareThen("0,9")], want: unread("price-unread") },
  { name: "101", cells: ["4", ...bareThen("101")], want: unread("price-unread") },
  { name: "450", cells: ["4", ...bareThen("450")], want: unread("price-unread") },
  { name: "4650", cells: ["4", ...bareThen("4650")], want: unread("price-unread") },
  { name: "exactly 5 of 10", cells: [...half, "5", "4"], want: unread("price-unread") },
  {
    name: "a price in words",
    cells: bareThen("4,65 tỷ"),
    want: ["fixed", 4.65 * B, "price-read"],
  },
  {
    name: "a price in full",
    cells: bareThen("4.650.000.000"),
    want: ["fixed", 4.65 * B, "price-read"],
  },
  {
    name: "4.650 in billions",
    cells: ["4", ...bareThen("4.650")],
    want: ["fixed", 4.65 * B, "price-billion"],
  },
  { name: "4.650 elsewhere", cells: [...half, "4.650"], want: unread("price-unread") },
  ...[
    ...["Giá (triệu)", "Giá/m²", "Giá thuê", "Giá USD"],
    // The same units shortened or run together (S4 round 1, t2).
    ...[
      "Giá (trđ)",
      "Giá bán (TRĐ)",
      "Giá chào (tr.đ)",
      "Giá (tr đồng)",
      "Giá (trVNĐ)",
      "Giá trđ/m²",
    ],
    ...["Giá 1m2", "Giá mét vuông", "Giá (đô)", "Giá (đôla)", "Giá (million)", "Giá (dollars)"],
  ].map((header) => ({
    name: `header ${header}`,
    header,
    cells: bareThen("12"),
    want: unread("price-unread"),
    o: { target: PRICE_TARGET },
  })),
].map((c) => ({ red: "bare price left unread", header: PRICE, ...c }));

const answer = (raw: string, value: string) => ({
  choices: { values: { [valueKey(1, raw)]: { value, remember: false } } },
});

const FAR: Case[] = [
  {
    name: "five times exactly",
    cells: [...four, "20 tỷ"],
    want: ["fixed", 20 * B, "price-read"],
  },
  { name: "a fifth exactly", cells: [...four, "0,8 tỷ"], want: ["fixed", 0.8 * B, "price-read"] },
  { name: "past five times", cells: [...four, "20,1 tỷ"], want: unread("price-far") },
  { name: "under a fifth", cells: [...four, "0,79 tỷ"], want: unread("price-far") },
  {
    name: "a column of four",
    cells: [...four.slice(1), "30 tỷ"],
    want: ["fixed", 30 * B, "price-read"],
  },
  {
    name: "half 2, half 9",
    cells: ["2 tỷ", "2 tỷ", "2 tỷ", "9 tỷ", "9 tỷ", "9 tỷ"],
    want: ["fixed", 9 * B, "price-read"],
  },
  {
    name: "answered",
    cells: [...four, "30 tỷ"],
    want: ["fixed", 30 * B, "chosen"],
    o: answer("30 tỷ", "30000000000"),
  },
  {
    name: "answered in words",
    cells: [...four, "30 tỷ"],
    want: ["fixed", 4.6 * B, "chosen"],
    o: answer("30 tỷ", "4,6 tỷ"),
  },
  {
    name: "answered as the column is written",
    cells: ["4", "4", "4", "4", "45"],
    want: ["fixed", 4.6 * B, "chosen"],
    o: answer("45", "4,6"),
  },
  {
    name: "an answer that does not read",
    cells: [...four, "30 tỷ"],
    want: unread("price-far"),
    o: answer("30 tỷ", "không rõ"),
  },
].map((c) => ({ red: "far price accepted", header: PRICE, ...c }));

const AREA = "Diện tích";
const ROOMS = "Phòng ngủ";
const FIELD = "Mặt tiền";
const CONFIRMED = "Ngày check";
const OWN_DAY = "Ngày vào bảng";
const EXCEL_TEXTS = ["2026-05-08", "08/05/2026", "8-May"];
const EXCEL: Case[] = [
  ...[PRICE, AREA, ROOMS, FIELD].flatMap((header) =>
    EXCEL_TEXTS.map((text) => ({ name: text, header, cells: [text], want: unread("excel-date") })),
  ),
  { name: "May-08", header: FIELD, cells: ["May-08"], want: unread("excel-date") },
  ...[CONFIRMED, OWN_DAY].flatMap((header) =>
    EXCEL_TEXTS.map((text) => ({
      name: text,
      header,
      cells: [text],
      want: [
        text === "2026-05-08" ? "keep" : "fixed",
        "2026-05-08",
        header === CONFIRMED ? "date-read" : "custom",
      ],
    })),
  ),
  {
    name: "a number answered for it",
    header: AREA,
    cells: ["8-May"],
    want: ["fixed", 8.5, "chosen"],
    o: answer("8-May", "8,5"),
  },
].map((c) => ({ red: "excel date has no reason", ...c }));

const confirmed = (cell: string, day: string): Omit<Case, "red"> => ({
  name: cell,
  header: CONFIRMED,
  cells: [cell],
  want: ["fixed", day, "date-read"],
});
const DAYS: Case[] = [
  confirmed("07/05", "2026-05-07"),
  confirmed("7-5", "2026-05-07"),
  confirmed("07.05", "2026-05-07"),
  confirmed("17/12", "2026-12-17"),
  confirmed("25/12", "2025-12-25"),
  confirmed("07/05/26", "2026-05-07"),
  { name: "13/25", header: CONFIRMED, cells: ["13/25"], want: unread("date-unread") },
  { name: "31/02", header: CONFIRMED, cells: ["31/02"], want: unread("date-unread") },
  { name: "29/02", header: CONFIRMED, cells: ["29/02"], want: unread("date-unread") },
  { name: "20/12/26", header: CONFIRMED, cells: ["20/12/26"], want: unread("date-after-today") },
  {
    name: "closing day",
    header: "Ngày chốt",
    cells: ["25/12"],
    want: ["fixed", "2025-12-25", "date-read"],
    o: { target: { standard: "Listing.closeDate" } as Target },
  },
  {
    name: "25/12 own field",
    header: OWN_DAY,
    cells: ["25/12"],
    want: ["fixed", "2026-12-25", "custom"],
  },
  { name: "13/25 own field", header: OWN_DAY, cells: ["13/25"], want: unread("wrong-kind") },
  {
    name: "a day answered",
    header: CONFIRMED,
    cells: ["13/25"],
    want: ["fixed", "2025-12-13", "chosen"],
    o: answer("13/25", "13/12/2025"),
  },
].map((c) => ({ red: "short date left unread", ...c }));

const number = (header: string, cell: string, value: number): Omit<Case, "red"> => ({
  name: `${header} ${cell}`,
  header,
  cells: [cell],
  want: [
    String(value) === cell ? "keep" : "fixed",
    value,
    header === FIELD ? "custom" : "number-read",
  ],
});
const NUMBERS: Case[] = [
  ...[AREA, FIELD].flatMap((header) => [
    number(header, "8,5", 8.5),
    number(header, "1.250,5", 1250.5),
    number(header, "1.250.000", 1250000),
    number(header, "0.125", 0.125),
    number(header, "1250.500", 1250.5),
    number(header, "1,250", 1.25),
    ...["1.250", "9.500", "10.500", "75.125", "-1.250", "-75.125"].map((cell) => ({
      name: `${header} ${cell}`,
      header,
      cells: [cell],
      want: unread("number-two-ways"),
    })),
  ]),
  { name: "1,250,000", header: AREA, cells: ["1,250,000"], want: unread("number-unread") },
  {
    name: "two ways, answered",
    header: AREA,
    cells: ["1.250"],
    want: ["fixed", 1250, "chosen"],
    o: answer("1.250", "1250"),
  },
  {
    name: "two ways, answered two ways",
    header: AREA,
    cells: ["1.250"],
    want: unread("number-two-ways"),
    o: answer("1.250", "1.250"),
  },
].map((c) => ({ red: "grouped number misread", ...c }));

describe("one cell at a time", () => {
  const all = [...UNIT_OF_PRICE, ...FAR, ...EXCEL, ...DAYS, ...NUMBERS];

  it("the matrix holds every case written before the code", () => {
    expect([UNIT_OF_PRICE, FAR, EXCEL, DAYS, NUMBERS].map((g) => g.length)).toEqual([
      30, 10, 20, 14, 27,
    ]);
    expect(all).toHaveLength(101);
  });

  it.each(all)("$header · $name", ({ red, header, cells, want, o }) => {
    expect(last(header, cells, o), red).toEqual(want);
  });
});

describe("a unit code Excel turned into a day", () => {
  const table = { headers: ["Mã căn", PRICE, "Ghi chú"], rows: [] as string[][] };
  it.each(EXCEL_TEXTS)("%s makes no listing and no pending unit, and the row is kept", (code) => {
    const rows = [
      ["T-1", "4 tỷ", "Căn góc"],
      [code, "5 tỷ", "Căn giữa"],
    ];
    const ctx = { layer: LAYER, today: TODAY, units: new Map(), listed: new Set<string>() };
    const t = markTable({ ...table, rows }, ctx, NO_CHOICES);
    const cell = t.cells[1]![0]!;
    expect([cell.mark, cell.value, cell.why], "excel date has no reason").toEqual(
      unread("excel-date"),
    );
    expect(t.rows[1]).toEqual({ fate: "blocked", unit: null });
    expect(t.counts.block).toBe(0);
    expect(t.canApply).toBe(true);
    expect(t.createCount).toBe(1);
    expect(keptCellsOf(t, rows).filter((k) => k.row === 1)).toEqual([
      { row: 1, col: 0, why: "excel-date" },
      { row: 1, col: 1, why: "row-not-created" },
      { row: 1, col: 2, why: "row-not-created" },
    ]);
  });

  it("a code the company or the catalog knows is never read as a day", () => {
    const units = new Map<string, UnitFound>([
      ["8-may", { kind: "catalog", via: "company", unitKeys: ["k-1"] }],
    ]);
    const t = markTable(
      { ...table, rows: [["8-May", "5 tỷ", ""]] },
      { layer: LAYER, today: TODAY, units, listed: new Set() },
      NO_CHOICES,
    );
    expect(t.cells[0]![0]!.value).toBe("k-1");
  });
});

describe("the facts of the whole file", () => {
  const mostly = ["4", "5", "4", "5", "4", "6", "4650000000", "4650000000"];

  it("a batch reads by the facts pinned on the columns, not by its own rows", () => {
    const whole = read(PRICE, [...mostly, "45"]);
    const batch = read(PRICE, ["4650000000", "12", "45"], { columns: whole.columns });
    expect(batch.cells.map((r) => [r[1]!.value, r[1]!.why])).toEqual([
      [4.65 * B, "price-read"],
      [12 * B, "price-billion"],
      [null, "price-far"],
    ]);
  });

  it("a short day keeps the year of the day the import opened", () => {
    // A day that may not be after today steps back by itself; a plain day of the company shows what the pin does.
    for (const header of [CONFIRMED, OWN_DAY]) {
      const opened = read(header, ["07/05"], { today: "2026-12-31" });
      const after = read(header, ["07/05"], { today: "2027-01-01", columns: opened.columns });
      expect(after.cells[0]![1]!.value, header).toBe("2026-05-07");
    }
    expect(read(OWN_DAY, ["07/05"], { today: "2027-01-01" }).cells[0]![1]!.value).toBe(
      "2027-05-07",
    );
  });

  it("leaving a row out changes no other cell", () => {
    const cells = [...mostly, "45", "5", "5"];
    const before = read(PRICE, cells);
    const after = read(PRICE, cells, { choices: { skipRows: [0, 1, 2, 3] } });
    expect(after.cells.slice(4)).toEqual(before.cells.slice(4));
  });

  it("a column that needs no fact carries none", () => {
    for (const t of [read(PRICE, four), read(CONFIRMED, ["15/11/2026"]), read(AREA, ["75,2"])])
      expect(t.columns.some((c) => "facts" in c)).toBe(false);
  });
});

describe("the files of the row against their hand-written key", () => {
  const DIR = join(process.cwd(), "tests/fixtures/nhap-excel/gia-tri");
  type Read = [string, unknown, string];
  const key = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as {
    readOn: string;
    files: Record<string, { rows: number; columns: Record<string, Record<string, Read>> }>;
  };
  const open = async (file: string) => {
    const t = await readTable(new Blob([readFileSync(join(DIR, file))]), file);
    if (!t.ok) throw new Error(`${file}: ${t.problem}`);
    return t;
  };
  const mark = (t: { headers: string[]; rows: string[][] }) =>
    markTable(
      { headers: t.headers, rows: t.rows },
      {
        layer: { ...LAYER, fields: [] },
        today: key.readOn,
        units: new Map(),
        listed: new Set(),
      },
      NO_CHOICES,
    );

  it.each(Object.keys(key.files))("%s", async (file) => {
    const t = await open(file);
    const m = mark(t);
    const want = key.files[file]!;
    expect(t.rows).toHaveLength(want.rows);
    const wrong: string[] = [];
    let compared = 0;
    for (const [header, byText] of Object.entries(want.columns)) {
      const j = t.headers.indexOf(header);
      t.rows.forEach((r, i) => {
        if (r[j]!.trim() === "") return;
        compared += 1;
        const c = m.cells[i]![j]!;
        const got = JSON.stringify([c.mark, c.value, c.why]);
        if (got !== JSON.stringify(byText[r[j]!]))
          wrong.push(`row ${i + 1} ${header} «${r[j]}»: ${got}`);
      });
    }
    expect(wrong, "answer key mismatch").toEqual([]);
    expect(compared).toBeGreaterThan(30);
  });

  it("the clean file reads byte for byte as before the change", async () => {
    const before = JSON.parse(readFileSync(join(DIR, "sach-truoc.json"), "utf8")) as unknown;
    expect(JSON.stringify(asBeforeTheWait(mark(await open("sach.csv"))))).toBe(
      JSON.stringify(before),
    );
  });
});
