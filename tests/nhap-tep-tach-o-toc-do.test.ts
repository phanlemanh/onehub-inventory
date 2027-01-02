// NT-C3: a file whose cells split costs the same per row as one whose cells stay whole. The quick suite's 1200-world case
// went from 7 s to 22 s because every rule of a split (the redaction rule, the parts, the sale and deposit words, what a
// part reads as, the doubts of row NT-C) ran once per cell, up to three times per cell on one reading, where a file
// repeats its texts on every row. The same shape as row NT-C2's (tests/nhap-tep-gia-tri-nhom-toc-do.test.ts), whose
// guard varies only the company's spellings: this one varies the split path, so the cost shows as a red case and not as
// a slow CI. It counts calls, measured against the same file read at a quarter of its rows or with its cells whole, in
// the same run: a count does not flake on a loaded machine the way a time does.
import { describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ redact: 0, group: 0 }));
vi.mock("@/modules/imports/redact", async (original) => {
  const m = await original<typeof import("@/modules/imports/redact")>();
  return { ...m, redactCell: (raw: string) => ((calls.redact += 1), m.redactCell(raw)) };
});
vi.mock("@/modules/company-config", async (original) => {
  const m = await original<typeof import("@/modules/company-config")>();
  return { ...m, groupKey: (text: string) => ((calls.group += 1), m.groupKey(text)) };
});

import { fold } from "@/modules/company-config";
import {
  depositCount,
  markTable,
  matchColumns,
  NO_CHOICES,
  type Choices,
  type ColumnMatch,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";

import { keepHeld } from "./cot-cho";

/** A closed set, a free text of one spelling, a new own field, and a column nobody named that the guess reads. */
const HEADERS = ["Mã căn", "Loại căn", "Pháp lý", "Tình trạng căn", "Tình trạng khác"];
const CHOICES: Choices = {
  ...NO_CHOICES,
  columns: { 3: { target: { newField: { name: "Tình trạng căn", kind: "text", options: [] } } } },
};
/** The company has its note field, so a split cell's note has a home and the cell splits (Task 5). */
const LAYER: LayerView = {
  labels: [],
  fields: [{ code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] }],
  aliases: [{ field: "Listing.legalStatus", raw: "sổ đỏ riêng", value: "Sổ đỏ riêng" }],
  templates: [],
};
const TODAY = "2026-12-21";

/**
 * How many distinct texts each column cycles through: every kind of part comes back with its own words, so the file
 * holds this many different texts per column however many rows it has.
 */
const DISTINCT = 60;

/** The k-th text of each column: a value and a note, a sale word, a deposit, and parts that hold personal data. */
const SPLIT_CELLS: readonly ((k: number) => string)[] = [
  (k) => `Căn hộ, view hồ ${k}`,
  (k) => `Căn hộ - đã bán T${1 + (k % 12)}`,
  (k) => `view sông ${k}, đã bán`,
  (k) => `Căn hộ; đã cọc; view ${k}`,
  (k) => `Căn hộ, anh Nguyễn Văn Mẫu ${k}`,
  (k) => `Căn hộ, gọi 0900 000 0${10 + (k % 90)}`,
];
const LEGAL_CELLS: readonly ((k: number) => string)[] = [
  (k) => `Sổ hồng, chủ k nghe máy ${k}`,
  (k) => `sổ đỏ riêng / bán rồi ${k}`,
  (k) => `Sổ hồng - đã bán tháng ${1 + (k % 12)}`,
  () => "Sổ hồng",
  () => "HĐMB",
  (k) => `HĐMB, chị Trần Thị Thử ${k}`,
];
const FIELD_CELLS: readonly ((k: number) => string)[] = [
  (k) => `Hoàn thiện, nội thất ${k}`,
  (k) => `Thô và đã bán ${k}`,
  () => "Thô, đã bán",
  (k) => `Hoàn thiện ${k}, cọc rồi`,
  (k) => `Hoàn thiện, ông Phạm Văn Mẫu ${k}`,
];
/** The same columns with their cells whole: what each column reads, and nothing to split. */
const WHOLE_CELLS: readonly ((k: number) => string)[][] = [
  [() => "Căn hộ", () => "Nhà phố"],
  [() => "Sổ hồng", () => "HĐMB"],
  [(k) => `Hoàn thiện ${k}`, () => "Thô"],
  [(k) => `Thô ${k}`, () => "Hoàn thiện"],
];

/** `distinct` is how many texts a column cycles through; Infinity gives every row texts of its own (the red control). */
const cellOf = (pool: readonly ((k: number) => string)[], i: number, distinct = DISTINCT) =>
  pool[i % pool.length]!(i % distinct);

function rowsOf(n: number, split: boolean, distinct = DISTINCT): string[][] {
  return Array.from({ length: n }, (_, i) => {
    const pools = split ? [SPLIT_CELLS, LEGAL_CELLS, FIELD_CELLS, FIELD_CELLS] : WHOLE_CELLS;
    return [`A-${i}`, ...pools.map((pool) => cellOf(pool, i, distinct))];
  });
}

const ctxOf = (rows: readonly string[][], columns?: readonly ColumnMatch[]) => ({
  layer: LAYER,
  today: TODAY,
  listed: new Set<string>(),
  units: new Map(
    rows.map((row) => [
      fold(row[0]!),
      { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${row[0]}`] },
    ]),
  ),
  ...(columns ? { columns } : {}),
});

/** The calls one reading of the file makes: as the preview reads it, and as a batch reads it by the pinned columns. */
function callsOf(n: number, split = true, distinct = DISTINCT) {
  const rows = rowsOf(n, split, distinct);
  // The column nobody named waits for «Giữ» (row nap-tep-cot-la-cho-bam-giu): pressed before the calls are counted.
  const choices = keepHeld(matchColumns(HEADERS, LAYER, CHOICES, rows), CHOICES);
  calls.redact = 0;
  calls.group = 0;
  const table = markTable({ headers: HEADERS, rows }, ctxOf(rows), choices);
  const preview = { ...calls };
  // A batch of an open import reads its columns as stored: new objects, as they come back from the database.
  const pinned = structuredClone(table.columns);
  calls.redact = 0;
  calls.group = 0;
  const batch = markTable({ headers: HEADERS, rows }, ctxOf(rows, pinned), choices);
  return { preview, batch: { ...calls }, table, batchTable: batch };
}

/** How many cells of a column split, and how many stay whole. */
const splitIn = (table: MarkedTable, column: number) => {
  const cells = table.cells.map((row) => row[column]!);
  return {
    split: cells.filter((c) => c.split).length,
    whole: cells.filter((c) => !c.split).length,
  };
};

/** The calls one more row costs, from a reading of `n` rows and one of four times as many. */
function perRow(n: number, split: boolean, distinct = DISTINCT) {
  const small = callsOf(n, split, distinct);
  const large = callsOf(4 * n, split, distinct);
  const slope = (pick: (c: ReturnType<typeof callsOf>) => number) =>
    (pick(large) - pick(small)) / (3 * n);
  return {
    redact: slope((c) => c.preview.redact + c.batch.redact),
    group: slope((c) => c.preview.group + c.batch.group),
  };
}

describe("a file whose cells split costs the same per row as one whose cells stay whole (NT-C3)", () => {
  it("the file goes down the split path: values with notes, sale words, deposits and personal data kept whole", () => {
    const { table, batchTable } = callsOf(2 * DISTINCT);
    expect(table.columns.slice(1, 4).map((c) => c.facts?.splitAs)).toEqual([
      "closed",
      "free",
      "field",
    ]);
    for (const column of [1, 2, 3]) {
      const { split, whole } = splitIn(table, column);
      expect(split, `cells that split in column ${column}`).toBeGreaterThan(DISTINCT / 3);
      expect(whole, `cells kept whole in column ${column}`).toBeGreaterThan(DISTINCT / 6);
    }
    expect(table.rows.filter((r) => r.proposal === "sold").length).toBeGreaterThan(DISTINCT / 2);
    expect(table.rows.filter((r) => r.note).length).toBeGreaterThan(DISTINCT / 2);
    expect(depositCount(table)).toBeGreaterThan(DISTINCT / 6);
    // A part that holds personal data keeps its cell whole, and the batch reads every cell as the preview did.
    const personal = table.cells.filter((row) => row[1]!.value === null && !row[1]!.split);
    expect(personal.length).toBeGreaterThan(0);
    expect(batchTable.cells).toEqual(table.cells);
    expect(batchTable.rows).toEqual(table.rows);
  });

  it("the redaction rule runs once per distinct text and part, not once per cell", () => {
    const small = callsOf(DISTINCT * 2);
    const large = callsOf(DISTINCT * 8);
    expect(small.preview.redact, "the rule looks at the file at all").toBeGreaterThan(0);
    expect(large.preview.redact, "redaction runs on every cell of the preview").toBe(
      small.preview.redact,
    );
    expect(large.batch.redact, "redaction runs on every cell of a batch").toBe(small.batch.redact);
  });

  it("a row of split cells costs no more group keys than a row of whole cells", () => {
    const split = perRow(DISTINCT * 2, true);
    const whole = perRow(DISTINCT * 2, false);
    expect(split.redact).toBe(0);
    // A whole cell is read once per reading; a split cell's parts, sale words, deposit and doubts, worked out again for
    // each cell, cost about thirty more keys a row across the three columns that split.
    expect(split.group, "split rules worked out again for each cell").toBeLessThanOrEqual(
      whole.group + 2,
    );
  });

  // Shape 4 (S4 round 4): the slope of 0 above is only worth its green if the slope can be more than 0. A file whose every
  // row writes texts of its own gives the redaction rule new texts on every row, so the same measure climbs with the rows.
  it("red control: the slope climbs when every row brings new texts", () => {
    const fresh = perRow(DISTINCT * 2, true, Infinity);
    expect(fresh.redact, "the slope measure cannot see a per-row cost").toBeGreaterThan(1);
  });
});
