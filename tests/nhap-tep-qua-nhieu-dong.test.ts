// E1 of row 11b (nhap-tep-qua-nhieu-dong): the file reader on files made in the test, past the row limit and at it.
// A file of very many rows is counted before it is read through: a .csv is not split past the limit, a .xlsx is not
// handed to the full reader. Seventeen cases, written before the code; tests/nhap-excel-doc-tep.test.ts keeps the files
// under the limit read as before.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { unzipSync } from "fflate";
import { describe, expect, it, vi } from "vitest";

import { readCsv } from "@/modules/imports/csv";
import * as reader from "@/modules/imports/read-file";
import {
  FILE_LIMIT_BYTES,
  ROW_LIMIT,
  readTable,
  type ReadTable,
} from "@/modules/imports/read-file";
import { valuedRows } from "@/modules/imports/shape";

import { manyNumbers, manyRows, xlsxOf } from "./fixtures/nhap-excel/xlsx-sinh";

// The full .xlsx reader, wrapped to count its calls (cases 7 and 10); every call still reads the file for real.
const fullReads = vi.hoisted(() => ({ n: 0 }));
vi.mock("read-excel-file/universal", async (load) => {
  const real = await load<typeof import("read-excel-file/universal")>();
  const counted = (...args: Parameters<typeof real.default>) => {
    fullReads.n += 1;
    return real.default(...args);
  };
  return { ...real, default: counted };
});

// The CSV splitter, wrapped to keep how many raw rows it returned (case 11).
const csvRows = vi.hoisted(() => ({ last: -1 }));
vi.mock("@/modules/imports/csv", async (load) => {
  const real = await load<typeof import("@/modules/imports/csv")>();
  const kept = (...args: Parameters<typeof real.readCsv>) => {
    const rows = real.readCsv(...args);
    csvRows.last = rows.length;
    return rows;
  };
  return { ...real, readCsv: kept };
});

// The streaming decompressor, wrapped to add up the bytes it hands out (case 11b).
const inflated = vi.hoisted(() => ({ bytes: 0 }));
vi.mock("fflate", async (load) => {
  const real = await load<typeof import("fflate")>();
  class Counted extends real.Inflate {
    constructor(...args: ConstructorParameters<typeof real.Inflate>) {
      super(...args);
      let handler = this.ondata;
      Object.defineProperty(this, "ondata", {
        get: () =>
          handler &&
          ((...[data, final]: Parameters<typeof handler>) => {
            inflated.bytes += data.length;
            handler(data, final);
          }),
        set: (next: typeof handler) => {
          handler = next;
        },
      });
    }
  }
  return { ...real, Inflate: Counted };
});

/** readTable, with a thrown error turned into a failure that names it. */
async function read(bytes: Uint8Array | string, name: string): Promise<ReadTable> {
  try {
    return await readTable(new Blob([bytes as BlobPart]), name);
  } catch (e) {
    const kind = e instanceof Error ? e.constructor.name : typeof e;
    throw new Error(`readTable threw ${kind}: ${e instanceof Error ? e.message : String(e)}`, {
      cause: e,
    });
  }
}

const csvOf = (rows: readonly (readonly string[])[]) => rows.map((r) => r.join(",")).join("\n");
const TOO_MANY = { ok: false, problem: "too-many-rows" };
const SLOW = 120_000;

describe("qua-nhieu-dong: a file past the limit is refused, never thrown", () => {
  it("(1) .csv of 200,000 short rows", async () => {
    expect(await read(csvOf(manyRows(200_000)), "nhieu.csv")).toEqual(TOO_MANY);
  });

  it(
    "(2) .csv of 5,000,000 short rows under 10 MB",
    async () => {
      const text = "Mã căn\n" + "a\n".repeat(5_000_000);
      expect(new TextEncoder().encode(text).length).toBeLessThan(FILE_LIMIT_BYTES);
      expect(await read(text, "rat-nhieu.csv")).toEqual(TOO_MANY);
    },
    SLOW,
  );

  it(
    "(3) .xlsx of 200,000 rows",
    async () => {
      expect(
        await read(xlsxOf([{ name: "Bảng hàng", rows: manyRows(200_000) }]), "nhieu.xlsx"),
      ).toEqual({ ...TOO_MANY, long: [{ name: "Bảng hàng", rows: 50_000, exact: false }] });
    },
    SLOW,
  );

  it(
    "(4) .xlsx of 1,600,000 rows under 10 MB",
    async () => {
      const bytes = xlsxOf([{ name: "Bảng hàng", rows: manyNumbers(1_600_000) }]);
      expect(bytes.length).toBeLessThan(FILE_LIMIT_BYTES);
      expect(await read(bytes, "rat-nhieu.xlsx")).toEqual({
        ...TOO_MANY,
        long: [{ name: "Bảng hàng", rows: 50_000, exact: false }],
      });
    },
    SLOW,
  );
});

describe("ranh-gioi: 5,000 data rows read, 5,001 refused; blank and formatted-only rows are not counted", () => {
  const withBlanks = (n: number): string[][] => {
    const rows: string[][] = [["Mã căn", "Toà"]];
    for (let i = 0; i < n; i += 1) {
      if (i % 100 === 0) rows.push(["", ""]);
      rows.push([`X-${i}`, "Sapphire 1"]);
    }
    return rows;
  };

  it("(5) .csv: header + exactly 5,000 data rows with 50 blank rows between", async () => {
    const t = await read(csvOf(withBlanks(ROW_LIMIT)), "du.csv");
    expect(t.ok && t.rows.length).toBe(ROW_LIMIT);
  });

  it("(6) .csv: one row more is refused", async () => {
    expect(await read(csvOf(withBlanks(ROW_LIMIT + 1)), "thua.csv")).toEqual(TOO_MANY);
  });

  it("(7) .xlsx: exactly 5,000 data rows with blank rows between", async () => {
    const t = await read(xlsxOf([{ name: "Bảng hàng", rows: withBlanks(ROW_LIMIT) }]), "du.xlsx");
    expect(t.ok && t.rows.length).toBe(ROW_LIMIT);
  });

  it("(8) .xlsx: one row more is refused", async () => {
    expect(
      await read(xlsxOf([{ name: "Bảng hàng", rows: withBlanks(ROW_LIMIT + 1) }]), "thua.xlsx"),
    ).toEqual({ ...TOO_MANY, long: [{ name: "Bảng hàng", rows: 5_001, exact: true }] });
  });

  it("(9) .xlsx: 3,000 data rows then 10,000 rows that carry only a style read 3,000 rows", async () => {
    const t = await read(
      xlsxOf([{ name: "Bảng hàng", rows: manyRows(3_000), formatted: 10_000 }]),
      "dinh-dang.xlsx",
    );
    expect(t.ok && t.rows.length).toBe(3_000);
  });

  it("(9b) .xlsx: 3,000 data rows then 10,000 rows of styled cells with no value read 3,000 rows", async () => {
    const t = await read(
      xlsxOf([{ name: "Bảng hàng", rows: manyRows(3_000), styledCells: 10_000 }]),
      "o-dinh-dang.xlsx",
    );
    expect(t.ok && t.rows.length).toBe(3_000);
  });

  it("(9c) .xlsx: 4,000 data rows and 2,000 rows of spaces only read 4,000 rows", async () => {
    const rows = [...manyRows(4_000), ...Array.from({ length: 2_000 }, () => ["   "])];
    const t = await read(xlsxOf([{ name: "Bảng hàng", rows }]), "dau-cach.xlsx");
    expect(t.ok && t.rows.length).toBe(4_000);
  });

  it(
    "(9d) .xlsx: a data sheet of 3,000 rows then a side sheet of 200,000 rows reads 3,000 rows",
    async () => {
      const t = await read(
        xlsxOf([
          { name: "Bảng hàng", rows: manyRows(3_000) },
          { name: "Nháp", rows: manyRows(200_000) },
        ]),
        "trang-phu.xlsx",
      );
      expect(t.ok && t.rows.length).toBe(3_000);
      expect(t.ok && t.otherSheets).toEqual(["Nháp"]);
    },
    SLOW,
  );
});

describe("dem-truoc: the count stops at the limit, before the file is read through", () => {
  it(
    "(10) a .xlsx past the limit never reaches the full reader; one at the limit reaches it once",
    async () => {
      fullReads.n = 0;
      await read(xlsxOf([{ name: "Bảng hàng", rows: manyRows(200_000) }]), "nhieu.xlsx");
      expect(fullReads.n, "full reader called for a file past the limit").toBe(0);
      fullReads.n = 0;
      await read(xlsxOf([{ name: "Bảng hàng", rows: manyRows(ROW_LIMIT) }]), "du.xlsx");
      expect(fullReads.n, "full reader not called for a file at the limit").toBe(1);
    },
    SLOW,
  );

  it(
    "(11) a .csv of 5,000,000 rows is split no further than 5,002 rows; readCsv with no cap reads all",
    async () => {
      csvRows.last = -1;
      await read("Mã căn\n" + "a\n".repeat(5_000_000), "rat-nhieu.csv").catch(() => null);
      expect(csvRows.last, "readCsv did not stop at the cap").toBeGreaterThan(0);
      expect(csvRows.last, "readCsv did not stop at the cap").toBeLessThanOrEqual(ROW_LIMIT + 2);
      expect(readCsv(csvOf(manyRows(200_000)))).toHaveLength(200_001);
    },
    SLOW,
  );

  it(
    "(11b) the count of a .xlsx of 1,600,000 rows stops decompressing early; one of 5,000 rows is decompressed whole",
    async () => {
      const big = xlsxOf([{ name: "Bảng hàng", rows: manyNumbers(1_600_000) }]);
      const bigSheet = unzipSync(big)["xl/worksheets/sheet1.xml"]?.length ?? 0;
      inflated.bytes = 0;
      await read(big, "rat-nhieu.xlsx").catch(() => null);
      expect(inflated.bytes, "the count decompressed the whole sheet").toBeLessThan(bigSheet / 10);

      const small = xlsxOf([{ name: "Bảng hàng", rows: manyRows(ROW_LIMIT) }]);
      const smallSheet = unzipSync(small)["xl/worksheets/sheet1.xml"]?.length ?? 0;
      inflated.bytes = 0;
      await read(small, "du.xlsx");
      expect(inflated.bytes, "the count did not read the sheet").toBeGreaterThanOrEqual(smallSheet);
    },
    SLOW,
  );

  it(
    "(12) the data sheet is the first with a value: an empty first sheet, then 200,000 rows, is refused",
    async () => {
      fullReads.n = 0;
      const bytes = xlsxOf([
        { name: "Bìa", rows: [] },
        { name: "Bảng hàng", rows: manyRows(200_000) },
      ]);
      expect(await read(bytes, "hai-trang.xlsx")).toEqual({
        ...TOO_MANY,
        long: [{ name: "Bảng hàng", rows: 50_000, exact: false }],
      });
      expect(fullReads.n, "full reader called for a file past the limit").toBe(0);
    },
    SLOW,
  );

  it(
    "(13) the data sheet follows workbook order, not the order of the sheet files in the package",
    async () => {
      fullReads.n = 0;
      const bigFirst = xlsxOf(
        [
          { name: "Bảng hàng", rows: manyRows(200_000) },
          { name: "Nhỏ", rows: manyRows(3_000) },
        ],
        { filesReversed: true },
      );
      const small = await read(bigFirst, "thu-tu.xlsx");
      expect(small.ok && [small.sheet, small.rows.length]).toEqual(["Nhỏ", 3_000]);
      expect(
        [fullReads.n, small.ok && small.book?.[0]?.rows.length],
        "full reader called once, with no row of the long sheet",
      ).toEqual([1, 0]);
      const smallFirst = xlsxOf(
        [
          { name: "Bảng hàng", rows: manyRows(3_000) },
          { name: "Lớn", rows: manyRows(200_000) },
        ],
        { filesReversed: true },
      );
      const t = await read(smallFirst, "thu-tu-2.xlsx");
      expect(t.ok && [t.sheet, t.rows.length]).toEqual(["Bảng hàng", 3_000]);
    },
    SLOW,
  );

  it(
    "(14) a .xlsx written with prefixed tags (x:row, x:c, x:v) of 200,000 rows is refused",
    async () => {
      fullReads.n = 0;
      const bytes = xlsxOf([{ name: "Bảng hàng", rows: manyRows(200_000) }], { prefix: "x" });
      expect(await read(bytes, "tien-to.xlsx")).toEqual({
        ...TOO_MANY,
        long: [{ name: "Bảng hàng", rows: 50_000, exact: false }],
      });
      expect(fullReads.n, "full reader called for a file past the limit").toBe(0);
    },
    SLOW,
  );

  // Reworded at the scope gate of row NT-A (nap-tep-doc-dung-hinh-dang, Hỏi-3, signed 10/12): the header is no longer
  // always the first row with a value, so the early count is held to the rows with a value the full reader sees on the
  // same sheet; the old comparison stays on every file whose header is its first row with a value.
  it("(15) on every .xlsx fixture that reads, the early count is the rows with a value the full reader sees on that sheet", async () => {
    const dir = join(__dirname, "fixtures/nhap-excel");
    const files = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) =>
      f.endsWith(".xlsx"),
    );
    let compared = 0;
    let headerFirst = 0;
    for (const f of files) {
      const bytes = new Uint8Array(readFileSync(join(dir, f)));
      const t = await read(bytes, f);
      if (!t.ok) continue;
      const count = reader.countValueRows(bytes, Number.POSITIVE_INFINITY);
      const sheet = t.book?.find((s) => s.name === count?.sheet);
      expect(sheet, `${f}: the early count names a sheet the full reader has`).toBeDefined();
      expect(count, f).toEqual({
        sheet: count?.sheet,
        rows: valuedRows(sheet!.rows).length,
        over: false,
      });
      compared += 1;
      if (
        t.shape &&
        t.book![t.shape.sheet]!.name === count?.sheet &&
        t.shape.headerRow === valuedRows(sheet!.rows)[0]
      ) {
        expect(count, `${f}: header first`).toEqual({
          sheet: t.sheet,
          rows: 1 + t.rows.length,
          over: false,
        });
        headerFirst += 1;
      }
    }
    expect(compared, "no fixture was compared").toBeGreaterThanOrEqual(3);
    expect(headerFirst, "the old comparison ran on fewer than two files").toBeGreaterThanOrEqual(2);
  });
});
