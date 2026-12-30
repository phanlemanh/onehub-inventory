// Row gia-chua-ro-don-vi, E4: whole columns before this row and after it. The snapshot holds what the commit in rang/goc.txt
// read each column as; take it again there with GHI_ANH_CHUP=1. The columns are those of the two price rows before this one,
// typed again in the three spellings this row is about. What may change is written from the contract alone
// (askedByUnit in tests/support/doc-gia.ts). Every column is made up.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import { markTable, NO_CHOICES } from "@/modules/imports";
import { readPrice } from "@/modules/listings";

import {
  askedByUnit,
  BASE,
  columnsOfBothPrices,
  columnsToRead,
  HEADER_UNIT,
  markFile,
  mustAsk,
  shown,
  typedPrices,
  type AskedByUnit,
  type ColumnToRead,
} from "./support/doc-gia";

const SNAPSHOT = join(__dirname, "fixtures/nhap-excel/gia-chua-ro-don-vi/truoc.json");
/** The area and room columns of the same commit, in a file of their own: one file would pass the 500 KB a commit takes. */
const NUMBERS = join(__dirname, "fixtures/nhap-excel/gia-chua-ro-don-vi/truoc-so.json");

/** What the same commit read each of typedPrices() as; tests/gia-chua-ro-don-vi.test.ts holds the reader to it (E1b). */
const TYPED = join(__dirname, "fixtures/nhap-excel/gia-chua-ro-don-vi/truoc-chuoi.json");

/** «4650» and «650.000» as «4,650» and «650,000»: one group of three digits after a comma. */
const byComma = (c: string) =>
  /^\d{4,6}$/.test(c) || /^\d{1,3}\.\d{3}$/.test(c)
    ? c.replace(".", "").replace(/\B(?=\d{3}$)/, ",")
    : c;
/** «4.650.000» as «4.650,000» or «4,650.000». */
const byBoth = (c: string, i: number) =>
  /^\d{1,3}(?:\.\d{3}){2,}$/.test(c)
    ? i % 2 === 0
      ? c.replace(/\.(\d{3})$/, ",$1")
      : c.replace(".", ",")
    : c;
/** Every number of the column but the last one small and in commas, and the last one in full. */
const withLone = (c: string, i: number, all: readonly string[]) =>
  i === all.length - 1 ? ["4650000", "4.650.000", "4,650,000"][all.length % 3]! : byComma(c);

/** As drawn; the small numbers in commas; the full ones in both marks; one price in full left among small ones. */
const SPELT: readonly ((c: string, i: number, all: readonly string[]) => string)[] = [
  (c) => c,
  byComma,
  (c, i) => (i % 3 === 2 ? byComma(c) : byBoth(c, i)),
  withLone,
];
const columns = (): ColumnToRead[] =>
  [...columnsToRead(), ...columnsOfBothPrices()].map((c, k) => {
    const spelt = SPELT[k % SPELT.length]!;
    return {
      ...c,
      cells: c.cells.map(spelt),
      ...(c.beside ? { beside: { ...c.beside, cells: c.beside.cells.map(spelt) } } : {}),
    };
  });

/** The answers of each column, the column beside it after a bar. */
function answers({ header, run, cells, beside }: ColumnToRead): string[][] {
  const target = run.target ?? "Listing.listPrice";
  const other = target === "Listing.listPrice" ? "Listing.closePrice" : "Listing.listPrice";
  const t = markFile(
    [[header, target], ...(beside ? [[beside.header, other] as const] : [])],
    cells.map((c, i) => (beside ? [c, beside.cells[i]!] : [c])),
    run,
  );
  return [cells, ...(beside ? [beside.cells] : [])].map((all, at) =>
    all.map((_, i) => shown(t, i, at + 1).replaceAll(" ", "_")),
  );
}
const lineOf = (read: readonly (readonly string[])[]) => read.map((r) => r.join(" ")).join(" | ");

/** The same cells in a column of areas and in one of bedrooms: this row is about prices alone. */
const numbersNow = () =>
  columns()
    .filter((_, k) => k % 10 === 1)
    .flatMap(({ cells }) =>
      (["LivingArea", "BedroomsTotal"] as const).map((term) => {
        const rows = cells.map((c, i) => [`A1-${String(i + 1).padStart(2, "0")}`, c]);
        const t = markTable({ headers: [HEADER_UNIT, label(term)], rows }, BASE, NO_CHOICES);
        return t.cells.map((r) => `${r[1]!.mark}:${String(r[1]!.value)}:${r[1]!.why}`).join(" ");
      }),
    );
const snapshotNow = () => ({
  prices: columns().map((c) => lineOf(answers(c))),
  numbers: numbersNow(),
});

/** The groups the contract keeps (AC-9), each to be swept at least once. */
const KEPT: Readonly<Record<string, (c: ColumnToRead, cell: string) => boolean>> = {
  "one or two decimals": (_, cell) => /^\d+,\d{1,2}$/.test(cell),
  "a column in full": ({ cells }) => cells.every((c) => /^\d{1,3}(?:\.\d{3}){2}$/.test(c)),
  "the price of a whole home": (_, cell) => /^\d{1,2}(?:\.\d{3}){3}$/.test(cell),
  "a header that says its unit": ({ header }) => /tỷ|triệu|đồng|USD/.test(header),
  "a rent header": ({ header }) => header === "Giá thuê",
  "a cell with its own unit": (_, cell) => /(?:tỷ|triệu)$/.test(cell),
};

const isWritten = (answer: string) => /^×?[\d.e+-]+(?:ty|tr)$/.test(answer);

describe("whole columns before this row and after it (E4)", () => {
  it.runIf(process.env["GHI_ANH_CHUP"] === "1")("take the snapshot on the base commit", () => {
    mkdirSync(dirname(SNAPSHOT), { recursive: true });
    const { prices, numbers } = snapshotNow();
    writeFileSync(SNAPSHOT, `${JSON.stringify({ prices }, null, 2)}\n`);
    writeFileSync(NUMBERS, `${JSON.stringify({ numbers }, null, 2)}\n`);
    const typed = typedPrices().map((text) => {
      const read = readPrice(text);
      return read.ok ? read.value : null;
    });
    writeFileSync(TYPED, `${JSON.stringify(typed)}\n`);
  });

  it("only the four kinds of cells change, and only from written to asked", () => {
    expect(existsSync(SNAPSHOT), "no snapshot of the base commit").toBe(true);
    const before = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as { prices: string[] };
    const all = columns();
    expect(before.prices.length).toBe(all.length);
    const changed: Partial<Record<AskedByUnit, number>> = {};
    const reasons: Partial<Record<AskedByUnit, number>> = {};
    const kept = new Map<string, number>();
    const owed = new Map<string, number>();
    all.forEach((column, k) => {
      const was = before.prices[k]!.split(" | ").map((l) => l.split(" "));
      const now = answers(column);
      const sides = [column, ...(column.beside ? [{ ...column.beside, run: column.run }] : [])];
      sides.forEach((side, at) =>
        side.cells.forEach((cell, i) => {
          const [old, is] = [was[at]![i]!, now[at]![i]!];
          for (const [name, holds] of Object.entries(KEPT))
            if (holds(side, cell)) kept.set(name, (kept.get(name) ?? 0) + 1);
          const duty = mustAsk(side, i, now[at]!);
          if (duty) {
            owed.set(duty, (owed.get(duty) ?? 0) + 1);
            expect
              .soft(isWritten(is), `${duty} owes a question: ${cell} in ${JSON.stringify(column)}`)
              .toBe(false);
          }
          if (is === old) return;
          const where = `${cell} (${old} → ${is}) in ${JSON.stringify(column)}`;
          const kind = askedByUnit(side, i, now[at]!);
          if (kind === null)
            expect.soft(is, `a cell outside the four groups changed: ${where}`).toBe(old);
          else if (isWritten(is))
            expect.soft(is, `a cell of the four groups is written: ${where}`).toBe(old);
          // One asked for being far, by a reading nobody meant, now asks for its unit.
          else if (isWritten(old)) changed[kind] = (changed[kind] ?? 0) + 1;
          else reasons[kind] = (reasons[kind] ?? 0) + 1;
        }),
      );
    });
    process.stdout.write(`changed cells by group: ${JSON.stringify(changed)}\n`);
    process.stdout.write(`asked for another reason: ${JSON.stringify(reasons)}\n`);
    process.stdout.write(`cells kept by group: ${JSON.stringify(Object.fromEntries(kept))}\n`);
    process.stdout.write(`cells owed a question: ${JSON.stringify(Object.fromEntries(owed))}\n`);
    for (const duty of ["AC-4", "AC-5", "AC-6", "AC-7"])
      expect.soft(owed.get(duty) ?? 0, `no cell was owed a question by ${duty}`).toBeGreaterThan(0);
    for (const name of Object.keys(KEPT))
      expect.soft(kept.get(name) ?? 0, `a kept group was not swept: ${name}`).toBeGreaterThan(0);
    expect(changed, "how many cells of each group change").toEqual({
      // 1590 on top of row cot-gia-hieu-phay-nghin, which asked 116 of them already for the unit of an earlier import.
      "two marks": 1706,
      "comma group": 121,
      "million by comma": 113,
      "lone price in full": 5,
    });
    expect(reasons, "how many asked cells now ask for their unit").toEqual({
      "million by comma": 75,
      "comma group": 8,
    });
  });

  it("no area and no number of bedrooms changes", () => {
    const before = JSON.parse(readFileSync(NUMBERS, "utf8")) as { numbers: string[] };
    const now = numbersNow();
    expect(now.length).toBe(1200);
    now.forEach((line, k) =>
      expect.soft(line, `a cell that is no price changed: ${k}`).toBe(before.numbers[k]),
    );
  });
});
