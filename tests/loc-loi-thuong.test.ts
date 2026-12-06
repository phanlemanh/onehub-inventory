// Row VP11-3 (_acceptance/chuan-hoa-he-design-3): plain-word filters. E2 «filterWords», E3 «money by transaction»,
// E4 «clearedFilters». Each table is written out here and counted, so a row that stops running is red.
import { describe, expect, it } from "vitest";

import { customColumn, typedColumn, type TypedColumn } from "@/components/candidate/column-kind";
import type { FilterOption } from "@/components/candidate/column-filter-cell";
import {
  chipText,
  filterWords,
  moneyDealsOf,
  type MoneyDeals,
} from "@/components/candidate/filter-words";
import {
  RENT_FILTER_UNIT,
  MONEY_FILTER_UNIT,
  clearedFilters,
  filterRows,
  parseNumberRule,
  type ColumnFilter,
  type ColumnFilters,
  type ViewRow,
} from "@/components/candidate/grid-view";
import { KIND_SAMPLE_LENGTH, type DisplayKind } from "@/generated/display";

/** Every display kind the column rules know, read from the generated table. */
const ALL_KINDS = Object.keys(KIND_SAMPLE_LENGTH) as DisplayKind[];

const columnOf = (kind: DisplayKind): TypedColumn =>
  customColumn({ code: kind, header: kind, kind });

const STATUS_OPTIONS: readonly FilterOption[] = [
  { value: "Active", label: "Đang bán" },
  { value: "Pending", label: "Đang cọc" },
];
const SELECT_OPTIONS: readonly FilterOption[] = [
  { value: "Apartment", label: "Căn hộ" },
  { value: "Townhouse", label: "Nhà phố" },
];

interface WordsCase {
  kind: DisplayKind;
  filter: ColumnFilter;
  want: string;
  deals?: MoneyDeals;
  options?: readonly FilterOption[];
  /** For a number rule: values the repository's own rule must take and must refuse (in the unit the rule reads). */
  accepts?: readonly number[];
  refuses?: readonly number[];
}

/** design.md, «Lời của một bộ lọc»: one row per way a filter is typed or chosen. */
const WORDS_TABLE: readonly WordsCase[] = [
  { kind: "text", filter: "park", want: "chứa “park”" },
  { kind: "person", filter: "[Tên]", want: "chứa “[Tên]”" },
  { kind: "phone", filter: "0900 000 001", want: "chứa “0900 000 001”" },
  { kind: "status", filter: ["Active"], options: STATUS_OPTIONS, want: "Đang bán" },
  {
    kind: "status",
    filter: ["Active", "Pending"],
    options: STATUS_OPTIONS,
    want: "Đang bán hoặc Đang cọc",
  },
  { kind: "select", filter: ["Townhouse"], options: SELECT_OPTIONS, want: "Nhà phố" },
  {
    kind: "select",
    filter: ["Apartment", "Townhouse"],
    options: SELECT_OPTIONS,
    want: "Căn hộ hoặc Nhà phố",
  },
  { kind: "boolean", filter: ["true"], want: "Có" },
  { kind: "boolean", filter: ["false"], want: "Không" },
  { kind: "money", filter: "2-5", want: "từ 2 đến 5 tỷ", accepts: [2, 5], refuses: [1.99, 5.01] },
  { kind: "money", filter: "2..5", want: "từ 2 đến 5 tỷ", accepts: [2, 5], refuses: [1.99, 5.01] },
  {
    kind: "money",
    filter: "2 đến 5",
    want: "từ 2 đến 5 tỷ",
    accepts: [2, 5],
    refuses: [1.99, 5.01],
  },
  { kind: "money", filter: "<=5", want: "đến 5 tỷ", accepts: [4.99, 5], refuses: [5.01] },
  { kind: "money", filter: "<5", want: "dưới 5 tỷ", accepts: [4.99], refuses: [5] },
  { kind: "money", filter: ">=5", want: "từ 5 tỷ", accepts: [5, 5.01], refuses: [4.99] },
  { kind: "money", filter: ">5", want: "trên 5 tỷ", accepts: [5.01], refuses: [5] },
  { kind: "money", filter: "5", want: "bằng 5 tỷ", accepts: [5], refuses: [4.99, 5.01] },
  { kind: "money", filter: "=5", want: "bằng 5 tỷ", accepts: [5], refuses: [4.99, 5.01] },
  { kind: "money", filter: "!=5", want: "khác 5 tỷ", accepts: [4.99, 5.01], refuses: [5] },
  { kind: "money", filter: "2,5", want: "bằng 2,5 tỷ", accepts: [2.5], refuses: [2.49, 2.51] },
  {
    kind: "money",
    filter: ">1 và <3",
    want: "trên 1 tỷ và dưới 3 tỷ",
    accepts: [2],
    refuses: [1, 3],
  },
  {
    kind: "money",
    filter: "1 hoặc 3",
    want: "bằng 1 tỷ hoặc bằng 3 tỷ",
    accepts: [1, 3],
    refuses: [2],
  },
  { kind: "area", filter: ">70", want: "trên 70 m²", accepts: [70.5], refuses: [70] },
  {
    kind: "area",
    filter: "1200,5",
    want: "bằng 1.200,5 m²",
    accepts: [1200.5],
    refuses: [1200],
  },
  { kind: "count", filter: "3", want: "bằng 3", accepts: [3], refuses: [2, 4] },
  { kind: "date", filter: ">14", want: "hơn 14 ngày trước", accepts: [15], refuses: [14] },
  { kind: "date", filter: "<=7", want: "trong 7 ngày qua", accepts: [0, 7], refuses: [8] },
  {
    kind: "datetime",
    filter: "2-5",
    want: "từ 2 đến 5 ngày trước",
    accepts: [2, 5],
    refuses: [1, 6],
  },
  { kind: "text", filter: ["Park 1", "Park 2"], want: "Park 1 hoặc Park 2" },
  { kind: "money", filter: "5 tỷ", want: "chưa đọc được “5 tỷ”" },
  { kind: "date", filter: "5 ngày", want: "chưa đọc được “5 ngày”" },
  {
    kind: "money",
    filter: "<=30",
    deals: "lease",
    want: "đến 30 triệu",
    accepts: [30],
    refuses: [31],
  },
  {
    kind: "money",
    filter: "<=30",
    deals: "both",
    want: "đến 30 tỷ (tin thuê: triệu)",
    accepts: [30],
    refuses: [31],
  },
];

const shown = (filter: ColumnFilter): string =>
  typeof filter === "string" ? filter : filter.join(", ");

describe("filterWords", () => {
  it("reads every written filter in plain words, the same words the repository's rule filters by", () => {
    expect(WORDS_TABLE.length).toBeGreaterThanOrEqual(24);
    const failures: string[] = [];
    let ran = 0;
    for (const row of WORDS_TABLE) {
      const got = filterWords(columnOf(row.kind), row.filter, {
        options: row.options,
        deals: row.deals,
      });
      ran += 1;
      if (got !== row.want)
        failures.push(`${row.kind} «${shown(row.filter)}»: got «${got}», wanted «${row.want}»`);
      if (row.accepts === undefined && row.refuses === undefined) continue;
      const test = typeof row.filter === "string" ? parseNumberRule(row.filter) : null;
      if (test === null) {
        failures.push(`${row.kind} «${shown(row.filter)}»: the repository's rule cannot read it`);
        continue;
      }
      for (const n of row.accepts ?? [])
        if (!test(n))
          failures.push(
            `${row.kind} «${shown(row.filter)}»: words say ${n} passes, the rule refuses it`,
          );
      for (const n of row.refuses ?? [])
        if (test(n))
          failures.push(
            `${row.kind} «${shown(row.filter)}»: words say ${n} is out, the rule takes it`,
          );
    }
    expect(failures, failures.join("\n")).toEqual([]);
    expect(ran).toBe(WORDS_TABLE.length);
  });

  it("has a words case for every display kind", () => {
    const missing = ALL_KINDS.filter((kind) => !WORDS_TABLE.some((row) => row.kind === kind)).map(
      (kind) => `no words case for kind ${kind}`,
    );
    expect(missing, missing.join("\n")).toEqual([]);
  });

  it("a chip reads «<column>: <words>»", () => {
    const price = typedColumn({ field: "Listing.listPrice", header: "Giá chào" });
    expect(chipText(price, filterWords(price, "<=5", {}))).toBe("Giá chào: đến 5 tỷ");
  });
});

const PRICE = typedColumn({ field: "Listing.listPrice", header: "Giá chào" });

const priced = (id: string, transaction: "sale" | "lease", price: number): ViewRow => ({
  id,
  transaction,
  "Listing.listPrice": price,
});

/** Sale prices in tỷ, rents in triệu a month: the same typed number means each deal's own unit. */
const MONEY_ROWS: readonly ViewRow[] = [
  priced("sale-30", "sale", 30 * MONEY_FILTER_UNIT),
  priced("sale-25", "sale", 25 * MONEY_FILTER_UNIT),
  priced("sale-30.1", "sale", 30.1 * MONEY_FILTER_UNIT),
  priced("lease-30", "lease", 30 * RENT_FILTER_UNIT),
  priced("lease-25", "lease", 25 * RENT_FILTER_UNIT),
  priced("lease-31", "lease", 31 * RENT_FILTER_UNIT),
];

const AMOUNT: Readonly<Record<string, string>> = {
  "sale-30": "30 tỷ sale",
  "sale-25": "25 tỷ sale",
  "sale-30.1": "30,1 tỷ sale",
  "lease-30": "30 triệu rent",
  "lease-25": "25 triệu rent",
  "lease-31": "31 triệu rent",
};

/** The rows a rule keeps, measured on the repository's filterRows; one message per row it keeps or drops wrongly. */
function moneyMisses(rule: string, keep: readonly string[]): string[] {
  const kept = new Set(filterRows(MONEY_ROWS, [PRICE], { [PRICE.field]: rule }).map((r) => r.id));
  return MONEY_ROWS.flatMap((row) => {
    const wanted = keep.includes(row.id);
    if (wanted === kept.has(row.id)) return [];
    return [
      wanted
        ? `the ${AMOUNT[row.id]} is filtered out by «${rule}»`
        : `the ${AMOUNT[row.id]} is kept by «${rule}»`,
    ];
  });
}

describe("money by transaction", () => {
  it("compares a sale in tỷ and a rent in triệu, both ends included", () => {
    const misses = [
      ...moneyMisses("<=30", ["sale-30", "sale-25", "lease-30", "lease-25"]),
      ...moneyMisses("25-30", ["sale-30", "sale-25", "lease-30", "lease-25"]),
    ];
    expect(misses, misses.join("\n")).toEqual([]);
  });

  it("reads the deals a region holds", () => {
    const sales = MONEY_ROWS.filter((r) => r.transaction === "sale");
    const rents = MONEY_ROWS.filter((r) => r.transaction === "lease");
    expect(moneyDealsOf(sales)).toBe("sale");
    expect(moneyDealsOf(rents)).toBe("lease");
    expect(moneyDealsOf(MONEY_ROWS)).toBe("both");
    expect(moneyDealsOf([{ id: "no-deal" }])).toBe("sale");
    expect(moneyDealsOf([])).toBe("sale");
  });

  it("says the unit of the deals the region holds", () => {
    const words = (rows: readonly ViewRow[]) =>
      filterWords(PRICE, "<=30", { deals: moneyDealsOf(rows) });
    expect(words(MONEY_ROWS.filter((r) => r.transaction === "sale"))).toBe("đến 30 tỷ");
    expect(words(MONEY_ROWS.filter((r) => r.transaction === "lease"))).toBe("đến 30 triệu");
    expect(words(MONEY_ROWS)).toBe("đến 30 tỷ (tin thuê: triệu)");
  });
});

describe("clearedFilters", () => {
  const columns: readonly TypedColumn[] = [
    typedColumn({ field: "Listing.unitNumber", header: "Căn" }),
    typedColumn({ field: "Listing.buildingName", header: "Toà" }),
    typedColumn({ field: "Listing.standardStatus", header: "Trạng thái" }),
    PRICE,
    typedColumn({ field: "Listing.furnished", header: "Nội thất" }),
  ];

  it("clears typed, number, value and status filters and keeps the picked place", () => {
    const filters: ColumnFilters = Object.freeze({
      "Listing.unitNumber": "A1",
      "Listing.buildingName": Object.freeze(["Park 1", "Park 2"]),
      "Listing.standardStatus": Object.freeze(["Active"]),
      "Listing.listPrice": "<=5",
      "Listing.furnished": Object.freeze(["Fully"]),
    });
    const cleared = clearedFilters(filters, columns);
    expect(cleared["Listing.buildingName"], "the picked place was cleared").toEqual([
      "Park 1",
      "Park 2",
    ]);
    expect(cleared).toEqual({ "Listing.buildingName": ["Park 1", "Park 2"] });
    expect(cleared).not.toBe(filters);
    expect(filters["Listing.unitNumber"]).toBe("A1");
  });

  it("clears a typed text on the place column too: only a picked list is kept", () => {
    expect(clearedFilters({ "Listing.buildingName": "park" }, columns)).toEqual({});
  });
});
