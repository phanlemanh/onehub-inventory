// Row NT-D (nap-tep-boi-canh-va-bo-sung), E7: a bare number of the price column is read in the unit said for the whole
// file, a cell that writes its own unit is read by it, and a price per square metre is never turned into a price. The
// answers are written by hand. One describe, run by name from the record's chay.sh.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import {
  aboutOf,
  factsAt,
  matchColumns,
  markTable,
  NO_CHOICES,
  type ImportContext,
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

  const TY = ["4,65", "5,2", "6,1", "3,9", "4,1"];
  const IN_BILLIONS = [4_650_000_000, 5_200_000_000, 6_100_000_000, 3_900_000_000, 4_100_000_000];
  /** The prices of one column a person maps to the price by hand, with what the first step settled. */
  function mapped(header: string, cells: string[], contexts: ImportContext[] | undefined) {
    const headers = [UNIT, header];
    const rows = cells.map((c, i) => [`LK1-0${i + 1}`, c]);
    const choices = {
      ...NO_CHOICES,
      columns: { 1: { target: { standard: "Listing.listPrice" as const } } },
    };
    const about = aboutOf(
      { origin: { fileName: "a.xlsx", sheets: [] }, ...(contexts ? { contexts } : {}) },
      {
        columns: matchColumns(headers, LAYER, choices, rows),
        rows,
        units: new Map(),
        names: { projects: [], complexes: [], areas: [] },
      },
    );
    const marked = markTable({ headers, rows }, { ...BASE, about }, choices);
    return { about, values: marked.cells.map((r) => r[1]!.value) };
  }
  const settled = (priceUnit: PriceUnit, source: ImportContext["source"]): ImportContext[] => [
    { scope: "file", priceUnit, source },
  ];

  it("a unit nobody said gives way to the price column found after it was settled", () => {
    const why = "an old unit was read over what the price column says";
    const past = mapped("Giá chốt", TY, settled("Million", "work-area"));
    expect(past.values, why).toEqual(IN_BILLIONS);
    // What the company is remembered by next time is the unit that was read, not the one that gave way.
    expect(past.about.contexts.map((c) => [c.priceUnit, c.source])).toEqual([
      ["Billion", "values"],
    ]);
    expect(
      mapped("Giá (triệu)", ["4650", "5200"], settled("Billion", "work-area")).values,
      why,
    ).toEqual([4_650_000_000, 5_200_000_000]);
    // The unit read from another column's header or numbers says nothing of this one.
    for (const source of ["column", "values"] as const)
      expect(mapped("Giá chốt", TY, settled("Million", source)).values, why).toEqual(IN_BILLIONS);
    // The column says nothing of its own: the past stands, and so does a person's word over any column.
    expect(mapped("Giá chốt", ["4650", "5200"], settled("Million", "work-area")).values).toEqual([
      4_650_000_000, 5_200_000_000,
    ]);
    expect(mapped("Giá chốt", TY, settled("Million", "person")).values).toEqual(
      IN_BILLIONS.map((v) => v / 1000),
    );
  });

  // Words that hold the word of a unit and name none: a contract, a real estate, a company, a rate.
  it.each([
    "Giá hợp đồng",
    "gia hop dong",
    "Giá bất động sản",
    "Giá công ty",
    "Giá đồng sở hữu",
    "Giá theo tỷ giá",
    "Giá cộng đồng",
    "Giá (VNĐ)",
    "Giá bán (đồng)",
  ])("«%s» over prices of 1 to 100 is read in billions, as before this row", (header) => {
    expect(mapped(header, TY, undefined).values, `«${header}» was read as a unit`).toEqual(
      IN_BILLIONS,
    );
  });

  // Numbers that say no unit either: the header alone would decide, and it names none, so the person is asked.
  it.each([
    "Giá hợp đồng",
    "gia hop dong",
    "Giá bất động sản",
    "Giá công ty",
    "Giá đồng sở hữu",
    "Giá theo tỷ giá",
    "Giá cộng đồng",
  ])("«%s» over 4650 names no unit", (header) => {
    const { about, values } = mapped(header, ["4650", "5200"], undefined);
    expect(about.contexts, `«${header}» was taken for a unit's name`).toEqual([]);
    expect(values).toEqual([null, null]);
  });

  it.each([
    ["Giá hợp đồng (triệu đồng)", "4650", 4_650_000_000, "Million"],
    ["Giá công ty (tỷ)", "4,65", 4_650_000_000, "Billion"],
    ["Giá hợp đồng (đồng)", "4650000000", 4_650_000_000, "Dong"],
    ["Giá VNĐ", "4650000000", 4_650_000_000, "Dong"],
  ] as const)("«%s» still names its unit", (header, cell, value, unit) => {
    const { about, values } = mapped(header, [cell, cell], undefined);
    expect(values).toEqual([value, value]);
    expect(about.contexts.map((c) => c.priceUnit)).toEqual([unit]);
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
