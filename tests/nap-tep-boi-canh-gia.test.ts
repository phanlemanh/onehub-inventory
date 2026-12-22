// Row NT-D (nap-tep-boi-canh-va-bo-sung), E7: a bare number of the price column is read in the unit said for the whole
// file, a cell that writes its own unit is read by it, and a price per square metre is never turned into a price. The
// answers are written by hand. One describe, run by name from the record's chay.sh.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import {
  factsAt,
  markTable,
  NO_CHOICES,
  type LayerView,
  type MarkedTable,
  type PriceUnit,
} from "@/modules/imports";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const UNIT = label("Unit");
const PRICE = label("ListPrice");
const AREA = label("LivingArea");
const BASE = { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set<string>() };

function mark(headers: string[], rows: string[][], unit: PriceUnit | null): MarkedTable {
  const contexts = unit
    ? [{ scope: "file" as const, priceUnit: unit, source: "person" as const }]
    : [];
  return markTable({ headers, rows }, { ...BASE, about: { contexts } }, NO_CHOICES);
}
/** One price alone in its column, so no other price of the file weighs on it. */
function one(text: string, unit: PriceUnit) {
  const [, cell] = mark([UNIT, PRICE], [["LK1-01", text]], unit).cells[0]!;
  return [cell!.value, cell!.mark];
}
const ASK = [null, "ask"];

const CELLS = ["12,5", "12500", "12500000000", "12,5 tỷ", "980tr", "liên hệ"] as const;
type Answer = readonly (readonly [number | null, string] | typeof ASK)[];
const ANSWERS: Record<PriceUnit, Answer> = {
  // 12,500 billion is past the ceiling of a price: nobody means it.
  Billion: [
    [12_500_000_000, "fixed"],
    ASK,
    [12_500_000_000, "keep"],
    [12_500_000_000, "fixed"],
    [980_000_000, "fixed"],
    ASK,
  ],
  Million: [
    [12_500_000, "fixed"],
    [12_500_000_000, "fixed"],
    [12_500_000_000, "keep"],
    [12_500_000_000, "fixed"],
    [980_000_000, "fixed"],
    ASK,
  ],
  Dong: [
    ASK,
    ASK,
    [12_500_000_000, "keep"],
    [12_500_000_000, "fixed"],
    [980_000_000, "fixed"],
    ASK,
  ],
  MillionPerSqm: [ASK, ASK, ASK, [12_500_000_000, "fixed"], [980_000_000, "fixed"], ASK],
};
const readAs: Record<PriceUnit, string> = {
  Billion: "billions",
  Million: "millions",
  Dong: "đồng",
  MillionPerSqm: "a price per square metre",
};

describe("price unit of the file", () => {
  for (const unit of Object.keys(ANSWERS) as PriceUnit[])
    it(`every cell of the matrix, the file in ${readAs[unit]}`, () => {
      CELLS.forEach((text, i) =>
        expect
          .soft(one(text, unit), `cell «${text}» read as ${readAs[unit]}`)
          .toEqual(ANSWERS[unit][i]),
      );
    });

  it("left empty, the column reads as it does today", () => {
    const rows = CELLS.map((c, i) => [`LK1-0${i + 1}`, c]);
    const now = mark([UNIT, PRICE], rows, null);
    const before = markTable({ headers: [UNIT, PRICE], rows }, BASE, NO_CHOICES);
    expect(now.cells).toEqual(before.cells);
    expect(now.cells.map((r) => [r[1]!.value, r[1]!.mark])).toEqual([
      ASK,
      ASK,
      [12_500_000_000, "keep"],
      [12_500_000_000, "fixed"],
      [980_000_000, "fixed"],
      ASK,
    ]);
  });

  it("a price per square metre is never multiplied by the area", () => {
    const rows = [
      ["LK1-01", "75", "100"],
      ["LK1-02", "75000000", "100"],
      ["LK1-03", "7,5 tỷ", "100"],
    ];
    const cells = mark([UNIT, PRICE, AREA], rows, "MillionPerSqm").cells.map((r) => r[1]!);
    expect(
      cells.map((c) => c.value),
      "price computed from the area",
    ).toEqual([null, null, 7_500_000_000]);
    expect(cells.slice(0, 2).map((c) => c.why)).toEqual(["price-per-sqm", "price-per-sqm"]);
  });

  it("«4.650» is one price in billions and in millions", () => {
    expect(one("4.650", "Billion")).toEqual([4_650_000_000, "fixed"]);
    expect(one("4.650", "Million")).toEqual([4_650_000_000, "fixed"]);
  });

  it("a later batch reads its rows in the unit of the whole file", () => {
    const rows = Array.from({ length: 6 }, (_, i) => [`LK1-0${i + 1}`, String(12_500 + i)]);
    const whole = mark([UNIT, PRICE], rows, "Million");
    const batch = markTable(
      { headers: [UNIT, PRICE], rows: rows.slice(5) },
      { ...BASE, columns: factsAt(whole.columns, 5, 1) },
      NO_CHOICES,
    );
    expect(batch.cells[0]![1]).toEqual(whole.cells[5]![1]);
    expect(batch.cells[0]![1]!.value).toBe(12_505_000_000);
  });

  it("a price far from the others is still asked about", () => {
    const rows = ["5200", "5300", "5400", "5500", "5600", "52"].map((p, i) => [`LK1-0${i + 1}`, p]);
    const marked = mark([UNIT, PRICE], rows, "Million");
    expect(marked.cells.map((r) => r[1]!.why)).toEqual([
      ...Array<string>(5).fill("price-million"),
      "price-far",
    ]);
  });
});
