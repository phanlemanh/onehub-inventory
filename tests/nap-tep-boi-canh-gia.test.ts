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
  const lastImport = (priceUnit: PriceUnit) => ({
    project: { subdivisionKey: "mau-song" },
    subdivisionName: "Khu đô thị Sông Mẫu",
    lastUsedAt: "2026-12-01T00:00:00.000Z",
    priceUnit,
  });
  /** The prices of one column a person maps to the price by hand, with what the first step settled. */
  function mapped(
    header: string,
    cells: string[],
    contexts: ImportContext[] | undefined,
    past?: PriceUnit,
  ) {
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
        names: { projects: [], complexes: [], areas: past ? [lastImport(past)] : [] },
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

  // The price headers people write, and words that hold the word of a unit and name none: a contract, a real estate, a
  // company. Every word is known, so the numbers may say the unit.
  it.each([
    ...[
      "",
      "Giá",
      "GIÁ BÁN",
      "Giá chào",
      "Giá rao",
      "Giá thu về",
      "Giá net",
      "TTS",
      "Giá TTS",
      "Price",
      "Asking price",
    ],
    ...[
      "Giá gồm thuế phí",
      "Giá đã gồm VAT",
      "Giá chưa bao gồm thuế, phí",
      "Giá bán bao phí",
      "Giá KBP",
      "Giá BP",
    ],
    ...[
      "Giá (tỷ)",
      "Giá (tỉ)",
      "Giá bán (tỷ đồng)",
      "Giá (tỷ VNĐ)",
      "Price (bn)",
      "Giá (VNĐ)",
      "Giá bán (đồng)",
      "Giá (đ)",
    ],
    ...["Giá gốc", "Giá gốc (HĐMB)", "Giá mới", "Giá 2023", "Giá · Giá chào", "Column 3", "3.5"],
    ...["Giá hợp đồng", "gia hop dong", "Giá bất động sản", "Giá công ty", "Giá đồng sở hữu"],
    ...["Giá trị", "Giá tiền", "Thành tiền", "Tổng tiền", "Tổng giá trị", "Số tiền", "Mức giá"],
    ...[
      "Giá bán ra",
      "Giá mua",
      "Giá chuyển nhượng",
      "Giá CN",
      "Giá TL",
      "Giá bớt lộc",
      "Giá cắt lỗ",
    ],
    ...[
      "Giá chủ gửi",
      "Giá mong muốn",
      "Giá thực tế",
      "Giá ký HĐ",
      "Giá thị trường",
      "Giá tốt nhất",
    ],
    ...[
      "Giá có VAT",
      "Giá full thuế phí",
      "Giá gồm phí môi giới",
      "Giá bao sang tên",
      "Giá sau CK",
    ],
    ...["Giá lô", "Giá liền kề", "Giá nhà đất", "Giá khu đô thị (tỷ)", "Giá full nội thất"],
    ...[
      "Giá T12",
      "Giá ngày 20/12",
      "Giá 20/12/2026",
      "Giá bán ✅",
      "Giá bán →",
      "Giá = tỷ",
      "Giá (₫)",
    ],
    ...["GIA BAN (TỶ)", "gia thu ve", "Gia chu dau tu", "Giá (tỷ) · Giá bán"],
  ])("«%s» over prices of 1 to 100 is read in billions, as before this row", (header) => {
    expect(mapped(header, TY, undefined).values, `«${header}» was not read`).toEqual(IN_BILLIONS);
  });

  // One word nobody taught the machine, or none that says a price: the numbers may be anything, so the person is asked,
  // and what they say is read. The numbers are prices of 1 to 100 billion only if they are in billions.
  const STRANGE = [
    ...[
      "Giá (đô)",
      "Giá ($)",
      "Giá USD",
      "Giá bán (triệu đô)",
      "Giá (tỷ đô)",
      "Giá (€)",
      "Giá (%)",
    ],
    ...["Giá/th", "Giá/tháng", "Giá thuê", "Gia thue", "Rent", "Giá theo tháng (tỷ)"],
    ...[
      "Giá (mil)",
      "Giá (million VND)",
      "Giá (nghìn đồng)",
      "Giá (k)",
      "Giá (chục triệu)",
      "Giá (trăm triệu)",
    ],
    ...["Giá (100 triệu)", "Giá (x10 tỷ)", "Giá (triệu/tỷ)", "Giá theo tỷ giá", "Giá cộng đồng"],
    // The same letters once their marks are gone, a number that may be what the prices are counted in, and a tax, a rate
    // or a ticket that only stands beside the word of a price.
    ...[
      "Giá mướn",
      "Giá mượn",
      "Gia muon",
      "Giá (tệ)",
      "Giá/kỳ",
      "Gia ky",
      "Giá mỗi kỳ",
      "Giá/cân",
      "Gia lo",
    ],
    ...[
      "Giá (củ)",
      "Gia (cu)",
      "Giá (1000)",
      "Giá (1.000)",
      "Giá 2",
      "Giá (10⁶)",
      "Giá 💵",
      "Giá (t)",
    ],
    ...[
      "Tỷ giá",
      "Tỷ giá bán",
      "ty gia ban",
      "Giá phí",
      "Phí giá",
      "Giá thuế",
      "Giá VAT",
      "Price tax",
      "Giá vé",
    ],
    ...[
      "Giá giảm",
      "Giá chiết khấu",
      "Giá nội thất",
      "Giá sang tên",
      "Giá môi giới",
      "Giá đã thu",
      "Số tiền gửi",
    ],
    ...[
      "Giá cọc",
      "Giá chênh",
      "Chênh (tỷ)",
      "Thuế chuyển nhượng",
      "Thuế phí",
      "Thuế (tỷ)",
      "Tỷ lệ",
      "Diện tích",
    ],
  ];
  const HAND = [25, 45, 30, 28, 33].map(String);
  it.each(STRANGE)("«%s» over 25 is asked, by the header and by the numbers", (header) => {
    const { about, values } = mapped(header, HAND, undefined);
    expect(about.contexts, `«${header}» gave a unit nobody said`).toEqual([]);
    expect(values, `«${header}» was read in billions`).toEqual(HAND.map(() => null));
    // Nor is the unit of an earlier import read under it, settled already or not.
    for (const contexts of [undefined, settled("Billion", "work-area")])
      expect(mapped(header, HAND, contexts, "Billion").values).toEqual(HAND.map(() => null));
    expect(mapped(header, HAND, settled("Billion", "person")).values[0]).toBe(25_000_000_000);
  });
  it.each(["Giá bán (triệu đô)", "Giá (million VND)", "Giá (nghìn triệu)"])(
    "«%s» over 1500 is asked: the unit is not the one the known word names",
    (header) => {
      expect(mapped(header, ["1500", "1600"], undefined).values).toEqual([null, null]);
    },
  );

  // The asking and the closing price side by side: what the machine read of one says nothing of the other.
  const beside = (heads: [string, string], cells: [string, string][], unit?: ImportContext) => {
    const headers = [UNIT, ...heads];
    const rows = cells.map((c, i) => [`LK1-0${i + 1}`, ...c]);
    const choices = {
      ...NO_CHOICES,
      columns: {
        1: { target: { standard: "Listing.listPrice" as const } },
        2: { target: { standard: "Listing.closePrice" as const } },
      },
    };
    const about = aboutOf(
      { origin: { fileName: "a.xlsx", sheets: [] }, ...(unit ? { contexts: [unit] } : {}) },
      {
        columns: matchColumns(headers, LAYER, choices, rows),
        rows,
        units: new Map(),
        names: { projects: [], complexes: [], areas: [] },
      },
    );
    const marked = markTable({ headers, rows }, { ...BASE, about }, choices);
    return marked.cells.map((c) => [c[1]!.value, c[2]!.value]);
  };
  it("a unit guessed from the asking price is not read over the closing price", () => {
    expect(
      beside(
        ["Giá bán (tỷ)", "Giá chốt (triệu/m2)"],
        [
          ["4,65", "45"],
          ["5,2", "50"],
        ],
      ),
      "a price per square metre was read in billions",
    ).toEqual([
      [4_650_000_000, null],
      [5_200_000_000, null],
    ]);
    expect(
      beside(
        ["Giá bán (triệu)", "Giá chốt"],
        [
          ["4650", "4,65"],
          ["5200", "5,2"],
        ],
      ),
      "the closing price was read in the unit of the asking price",
    ).toEqual([
      [4_650_000_000, 4_650_000_000],
      [5_200_000_000, 5_200_000_000],
    ]);
  });
  it("the unit of an earlier import is read over the closing price only under a header that agrees", () => {
    const past: ImportContext = { scope: "file", priceUnit: "Million", source: "work-area" };
    const closed = (header: string) =>
      beside(
        ["Giá", header],
        [
          ["4650", "4600"],
          ["5200", "5100"],
        ],
        past,
      ).map((r) => r[1]);
    expect(closed("Giá chốt")).toEqual([4_600_000_000, 5_100_000_000]);
    expect(closed("Giá chốt (triệu)")).toEqual([4_600_000_000, 5_100_000_000]);
    for (const header of ["Giá chốt (đô)", "Giá chốt (tỷ)", "Giá chốt/m2"])
      expect(closed(header), `«${header}» was read in millions`).toEqual([null, null]);
  });
  it("a person's word stands for every price of the file", () => {
    const said: ImportContext = { scope: "file", priceUnit: "Million", source: "person" };
    expect(beside(["Giá (đô)", "Giá chốt (tỷ)"], [["4650", "4600"]], said)).toEqual([
      [4_650_000_000, 4_600_000_000],
    ]);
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

  // A unit nobody said reads a bare number only as a price of 1 to 100 billion, the span the column is read by without
  // this row. Past it the person is asked, whatever the number of prices: a short column has no middle price to be far from.
  const guessedAs = (header: string, cells: string[]) => mapped(header, cells, undefined);
  it.each([
    [3, "450", ["4,65", "5,2", "450"]],
    [3, "0,65", ["4,65", "5,2", "0,65"]],
    [4, "450", ["4,65", "5,2", "6,1", "450"]],
    [5, "450", ["4,65", "5,2", "6,1", "3,9", "450"]],
    [6, "450", [...TY, "450"]],
    [5, "150", ["45", "52", "61", "39", "41", "150"]],
  ] as const)("of %i prices nobody named the unit of, «%s» is asked", (_n, odd, cells) => {
    const { about, values } = guessedAs("Giá chốt", [...cells]);
    expect(about.contexts.map((c) => [c.priceUnit, c.source])).toEqual([["Billion", "values"]]);
    expect(values.at(-1), `«${odd}» was taken for a price nobody confirmed`).toBeNull();
    expect(values.slice(0, -1).every((v) => v !== null)).toBe(true);
    // The person's word reads it: the same column, the unit said.
    const said = mapped("Giá chốt", [...cells], settled("Billion", "person"));
    expect(said.about.contexts.map((c) => c.source)).toEqual(["person"]);
  });

  it.each([
    ["Giá (tỷ)", "450", null],
    ["Giá (tỷ)", "0,65", null],
    ["Giá (tỷ)", "4,65", 4_650_000_000],
    ["Giá (triệu)", "4650", 4_650_000_000],
    ["Giá (triệu)", "650", null],
    ["Giá (triệu)", "450000", null],
  ] as const)(
    "«%s» over «%s»: a unit the file names reads only a likely price",
    (header, cell, value) => {
      expect(mapped(header, [cell], undefined).values).toEqual([value]);
    },
  );

  it.each([
    ["Giá (tỷ)", "Million", "Billion", ["4,65", "4650"], [4_650_000_000, null]],
    ["Giá (triệu)", "Billion", "Million", ["4650", "4,65"], [4_650_000_000, null]],
  ] as const)(
    "«%s» wins over an earlier import in %s, guessed or already settled",
    (header, past, unit, cells, values) => {
      const why = "the unit of an earlier import was read over the header of this file";
      for (const contexts of [undefined, settled(past, "work-area")]) {
        const read = mapped(header, [...cells], contexts, past);
        expect(
          read.about.contexts.flatMap((c) => c.priceUnit ?? []),
          why,
        ).toEqual([unit]);
        expect(read.values, why).toEqual(values);
      }
    },
  );

  it("a unit an earlier import used reads only a likely price", () => {
    const past = settled("Million", "work-area");
    expect(mapped("Giá chốt", ["450", "4650"], past).values).toEqual([null, 4_650_000_000]);
    expect(mapped("Giá chốt", ["450", "4650"], settled("Million", "person")).values).toEqual([
      450_000_000, 4_650_000_000,
    ]);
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
