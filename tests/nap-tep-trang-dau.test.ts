// E1 of row NT-I (nap-tep-trang-dau-qua-dai): a .xlsx with a sheet far past 5,000 rows still opens on the sheet that
// fits. The matrix is written before the code, on files made here, through the real readTable. A long sheet stays in the
// book with its name and its count; past 50,000 rows it never reaches the full reader.
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { describe, expect, it, vi } from "vitest";

import { readTable, ROW_LIMIT, type ReadTable } from "@/modules/imports/read-file";
import { sameHeaderOf, sheetsInfo } from "@/modules/imports/shape";

import {
  manyNumbers,
  manyRows,
  xlsxOf,
  xlsxShared,
  type SheetSpec,
} from "./fixtures/nhap-excel/xlsx-sinh";

// What the full reader is handed, kept as given (cases 5, 7 and 9); every call still reads the file for real.
const handed = vi.hoisted(() => ({ books: [] as Uint8Array[] }));
vi.mock("read-excel-file/universal", async (load) => {
  const real = await load<typeof import("read-excel-file/universal")>();
  const kept = (...args: Parameters<typeof real.default>) => {
    handed.books.push(new Uint8Array(args[0] as ArrayBuffer).slice());
    return real.default(...args);
  };
  return { ...real, default: kept };
});

const SLOW = 120_000;
/** The early count stops here (design doc): past it a sheet is «hơn 50.000 dòng». */
const EARLY = 50_000;

const read = (bytes: Uint8Array, name = "tep.xlsx"): Promise<ReadTable> => {
  handed.books = [];
  return readTable(new Blob([bytes as BlobPart]), name);
};
type Read = Extract<ReadTable, { ok: true }>;
async function readOk(bytes: Uint8Array): Promise<Read> {
  const t = await read(bytes);
  if (!t.ok) throw new Error(`refused: ${t.problem}`);
  return t;
}
/** A refused file: the problem and the long sheets it names, each with the rows under its header. */
const refused = (...long: [name: string, rows: number, exact: boolean][]) => ({
  ok: false,
  problem: "too-many-rows",
  long: long.map(([name, rows, exact]) => ({ name, rows, exact })),
});
/** The long sheet's label facts: an exact count, or the early stop. */
const longInfo = (name: string, n: number) =>
  n >= EARLY
    ? { name, headerRow: -1, rowCount: EARLY, exact: false, overLimit: true }
    : { name, headerRow: 0, rowCount: n, exact: true, overLimit: true };
/** The rows of one sheet part, as the full reader was given it. */
const rowsHanded = (book: Uint8Array, sheetFile: number) =>
  strFromU8(unzipSync(book)[`xl/worksheets/sheet${sheetFile}.xml`]!).match(/<row\b/g)?.length ?? 0;

/** The same workbook with one sheet part rewritten by hand, for what the writer does not know. */
function edited(bytes: Uint8Array, sheetFile: number, change: (xml: string) => string) {
  const parts = unzipSync(bytes);
  const path = `xl/worksheets/sheet${sheetFile}.xml`;
  parts[path] = strToU8(change(strFromU8(parts[path]!)));
  return zipSync(parts, { level: 1 });
}

describe("E1 (1), (2), (4): which sheet is opened, and the long one stays listed", () => {
  const PLACES = [
    ["first", 0],
    ["in the middle", 1],
    ["last", 2],
  ] as const;
  const cases = [5_001, 50_000, 50_001, 200_000].flatMap((n) =>
    PLACES.map(([where, at]) => [n, where, at] as const),
  );
  it.each(cases)(
    "%i rows %s: the sheet of 3,000 rows is opened",
    async (n, _where, at) => {
      const sheets: SheetSpec[] = [
        { name: "Ghi chú", rows: manyRows(40) },
        { name: "Đang bán", rows: manyRows(3_000) },
      ];
      sheets.splice(at, 0, { name: "Lưu trữ", rows: manyRows(n) });
      const t = await readOk(xlsxOf(sheets));
      expect([t.sheet, t.rows.length]).toEqual(["Đang bán", 3_000]);
      expect([t.rows[0], t.rows[2_999]]).toEqual([["X-0"], ["X-2999"]]);
      expect(t.book!.map((s) => s.name)).toEqual(sheets.map((s) => s.name));
      expect(sheetsInfo(t.book!, ROW_LIMIT)[at]).toEqual(longInfo("Lưu trữ", n));
    },
    SLOW,
  );

  it("(2) exactly 5,000 rows is not too long: it is opened", async () => {
    const t = await readOk(
      xlsxOf([
        { name: "Đủ", rows: manyRows(ROW_LIMIT) },
        { name: "Ghi chú", rows: manyRows(40) },
      ]),
    );
    expect([t.sheet, t.rows.length]).toEqual(["Đủ", ROW_LIMIT]);
    expect(sheetsInfo(t.book!, ROW_LIMIT)[0]).toMatchObject({ rowCount: 5_000, overLimit: false });
  });

  it("(4) two long sheets: 6,000 counted to the end, 200,000 stopped, both under their own names", async () => {
    const t = await readOk(
      xlsxOf([
        { name: "Lưu trữ", rows: manyRows(200_000) },
        { name: "Đang bán", rows: manyRows(320) },
        { name: "Đã bán", rows: manyRows(6_000) },
      ]),
    );
    expect(t.sheet).toBe("Đang bán");
    const info = sheetsInfo(t.book!, ROW_LIMIT);
    expect(info[0]).toEqual(longInfo("Lưu trữ", 200_000));
    expect(info[2]).toEqual(longInfo("Đã bán", 6_000));
  });
});

describe("E1 (3): the sheets that fit read as if the long one were not there", () => {
  const HEAD = ["Mã căn", "Giá", "Ngày"];
  const unit = (i: number) => [`X-${i}`, 4_650_000_000 + i, { date: "2026-12-08" }];
  const small: SheetSpec[] = [
    { name: "Đang bán", rows: [["Bảng hàng", null, null], HEAD, ...[1, 2, 3, 4].map(unit)] },
    { name: "Ghi chú", rows: [HEAD, unit(9)] },
  ];
  /** B4 of the units sheet is a failed formula, A1:C1 is merged. */
  const spoil = (xml: string) =>
    xml
      .replace(/<c r="B4"><v>[^<]*<\/v><\/c>/, '<c r="B4" t="e"><v>#REF!</v></c>')
      .replace(
        "</sheetData>",
        '</sheetData><mergeCells count="1"><mergeCell ref="A1:C1"/></mergeCells>',
      );

  it.each([5_001, 200_000])(
    "%i rows in front: rows, merges, headers, dates and errors are the same",
    async (n) => {
      const alone = await readOk(edited(xlsxOf(small), 1, spoil));
      expect(alone.rows[1]![1], "the fixture has its error cell").toBe("#REF!");
      expect(alone.book![0]!.merges, "the fixture has its merged cell").toHaveLength(1);
      const beside = await readOk(
        edited(xlsxOf([{ name: "Lưu trữ", rows: manyRows(n) }, ...small]), 2, spoil),
      );
      expect(beside.book!.slice(1)).toEqual(alone.book);
      expect([beside.sheet, beside.headers, beside.rows]).toEqual([
        alone.sheet,
        alone.headers,
        alone.rows,
      ]);
    },
    SLOW,
  );
});

describe("E1 (5): no sheet fits", () => {
  it(
    "one long sheet; two; five: each is named with its rows",
    async () => {
      const of = (name: string, n: number) => ({ name, rows: manyRows(n) });
      expect(await read(xlsxOf([of("Lưu trữ", 200_000)]))).toEqual(
        refused(["Lưu trữ", EARLY, false]),
      );
      expect(await read(xlsxOf([of("Lưu trữ", 60_000), of("Đã bán", 6_000)]))).toEqual(
        refused(["Lưu trữ", EARLY, false], ["Đã bán", 6_000, true]),
      );
      const five = ["A", "B", "C", "D", "E"].map((name, i) => of(name, 6_000 + i * 1_000));
      expect(await read(xlsxOf(five))).toEqual(
        refused(
          ["A", 6_000, true],
          ["B", 7_000, true],
          ["C", 8_000, true],
          ["D", 9_000, true],
          ["E", 10_000, true],
        ),
      );
    },
    SLOW,
  );

  it.each([6_000, 200_000])(
    "%i rows beside an empty sheet, and beside one with only a header",
    async (n) => {
      const long = { name: "Lưu trữ", rows: manyRows(n) };
      const want = refused(["Lưu trữ", Math.min(n, EARLY), n < EARLY]);
      expect(await read(xlsxOf([{ name: "Trống", rows: [] }, long]))).toEqual(want);
      expect(await read(xlsxOf([long, { name: "Mẫu", rows: [["Mã căn", "Giá"]] }]))).toEqual(want);
    },
    SLOW,
  );

  it("control: a file with only a header, and a long .csv, are told as before", async () => {
    expect(await read(xlsxOf([{ name: "Mẫu", rows: [["Mã căn", "Giá"]] }]))).toEqual({
      ok: false,
      problem: "header-only",
    });
    const csv = strToU8(manyRows(5_001).join("\n"));
    expect(await read(csv, "dai.csv")).toEqual({ ok: false, problem: "too-many-rows" });
  });
});

describe("E1 (6): the merge offer", () => {
  it.each([6_000, 60_000])(
    "a sheet of %i rows with the same header is not offered; the one that fits still is",
    async (n) => {
      const t = await readOk(
        xlsxOf([
          { name: "Lưu trữ", rows: manyRows(n) },
          { name: "Đang bán", rows: manyRows(320) },
          { name: "Đã bán T11", rows: manyRows(40) },
        ]),
      );
      expect(t.shape!.sheet).toBe(1);
      expect(sameHeaderOf(t.book!, t.shape!, ROW_LIMIT)).toEqual([2]);
    },
    SLOW,
  );
});

describe("E1 (7), (9): what the full reader is handed, by the kind of cell in the long sheet", () => {
  const text = (n: number) => manyRows(n);
  const KINDS = {
    numbers: (sheets: { name: string; n: number }[]) =>
      xlsxOf(
        sheets.map((s) => ({ name: s.name, rows: s.n > EARLY ? manyNumbers(s.n) : text(s.n) })),
      ),
    "inline text": (sheets: { name: string; n: number }[]) =>
      xlsxOf(sheets.map((s) => ({ name: s.name, rows: text(s.n) }))),
    "shared text": (sheets: { name: string; n: number }[]) =>
      xlsxShared(sheets.map((s) => ({ name: s.name, rows: text(s.n) }))),
  };
  const cases = Object.keys(KINDS).flatMap((kind) =>
    [50_001, 200_000].map((n) => [kind as keyof typeof KINDS, n] as const),
  );

  it.each(cases)(
    "%s, %i rows, a sheet fits: the long part arrives empty, the other whole",
    async (kind, n) => {
      const t = await readOk(
        KINDS[kind]([
          { name: "Lưu trữ", n },
          { name: "Đang bán", n: 320 },
        ]),
      );
      expect(t.sheet).toBe("Đang bán");
      expect(t.rows).toEqual(manyRows(320).slice(1));
      expect(sheetsInfo(t.book!, ROW_LIMIT)[0]).toEqual(longInfo("Lưu trữ", n));
      expect(handed.books).toHaveLength(1);
      expect([rowsHanded(handed.books[0]!, 1), rowsHanded(handed.books[0]!, 2)]).toEqual([0, 321]);
    },
    SLOW,
  );

  it.each(cases)(
    "%s, %i rows, no sheet fits: refused, the full reader not called",
    async (kind, n) => {
      expect(await read(KINDS[kind]([{ name: "Lưu trữ", n }]))).toEqual(
        refused(["Lưu trữ", EARLY, false]),
      );
      expect(handed.books).toHaveLength(0);
    },
    SLOW,
  );
});

describe("E1 (8): a package the count cannot read", () => {
  it("goes the way it goes today: the full reader decides", async () => {
    const plain = xlsxOf([
      { name: "Lưu trữ", rows: manyRows(6_000) },
      { name: "Đang bán", rows: manyRows(320) },
    ]);
    const parts = unzipSync(plain);
    // Attributes in single quotes: valid XML the count does not read.
    parts["xl/workbook.xml"] = strToU8(
      strFromU8(parts["xl/workbook.xml"]!).replace(/<sheet [^>]*>/g, (tag) =>
        tag.replaceAll('"', "'"),
      ),
    );
    const t = await readOk(zipSync(parts, { level: 1 }));
    expect([t.sheet, t.rows.length]).toEqual(["Đang bán", 320]);
    expect(handed.books).toHaveLength(1);
  });
});

describe("E1 (10): the count at the early stop", () => {
  const beside = async (rows: string[][]) =>
    sheetsInfo(
      (
        await readOk(
          xlsxOf([
            { name: "Lưu trữ", rows },
            { name: "Đang bán", rows: manyRows(40) },
          ]),
        )
      ).book!,
      ROW_LIMIT,
    )[0];

  it(
    "49,999 rows under one header are counted; 50,000 and 50,001 are «hơn 50.000»",
    async () => {
      expect(await beside(manyRows(49_999))).toEqual({
        name: "Lưu trữ",
        headerRow: 0,
        rowCount: 49_999,
        exact: true,
        overLimit: true,
      });
      expect(await beside(manyRows(50_000))).toEqual(longInfo("Lưu trữ", 50_000));
      expect(await beside(manyRows(50_001))).toEqual(longInfo("Lưu trữ", 50_001));
    },
    SLOW,
  );

  it("a title row above the header counts too: 49,999 rows are then «hơn 50.000»", async () => {
    expect(await beside([["Kho lưu trữ năm cũ"], ...manyRows(49_999)])).toEqual(
      longInfo("Lưu trữ", 50_000),
    );
  });
});

describe("review focus of the plan", () => {
  const long = { name: "Lưu trữ", rows: manyRows(60_000) };

  it("a sheet that fits but whose part is damaged, beside a long one: «broken», not «too many rows»", async () => {
    const bytes = xlsxOf([long, { name: "Đang bán", rows: manyRows(320) }]);
    const name = strToU8("xl/worksheets/sheet2.xml");
    const at = bytes.findIndex((_, i) => name.every((b, k) => bytes[i + k] === b));
    // The first bytes of the part's own data, right after its name.
    bytes.fill(0xff, at + name.length, at + name.length + 24);
    expect(await read(bytes)).toEqual({ ok: false, problem: "broken" });
  });

  it("a package stored without compression reads as the compressed one", async () => {
    const bytes = xlsxOf([long, { name: "Đang bán", rows: manyRows(320) }]);
    const stored = zipSync(unzipSync(bytes), { level: 0 });
    expect(await readOk(stored)).toEqual(await readOk(bytes));
  });

  it("60,000 rows with a border and no value under 320 units: not too long, and it is the sheet opened", async () => {
    const sale = { name: "Đang bán", rows: manyRows(320), styledCells: 60_000 };
    const t = await readOk(xlsxOf([sale, { name: "Ghi chú", rows: manyRows(12) }]));
    expect([t.sheet, t.rows.length]).toEqual(["Đang bán", 320]);
    expect(sheetsInfo(t.book!, ROW_LIMIT).map((i) => i.overLimit)).toEqual([false, false]);
  });

  it("a broken header whose twin is past 50,000 rows: no name is borrowed from it", async () => {
    const units = {
      name: "Đang bán",
      rows: [
        ["Mã căn", "Giá", ""],
        ["X-1", "100", "A"],
        ["X-2", "200", "B"],
      ],
    };
    const twin = {
      name: "Lưu trữ",
      rows: [
        ["Mã căn", "Giá", "Hướng"],
        ...Array.from({ length: 60_000 }, (_, i) => [`Y-${i}`, "1", "B"]),
      ],
    };
    const [beside, alone] = [await readOk(xlsxOf([twin, units])), await readOk(xlsxOf([units]))];
    expect([beside.headers, beside.borrowed]).toEqual([alone.headers, undefined]);
  });
});
