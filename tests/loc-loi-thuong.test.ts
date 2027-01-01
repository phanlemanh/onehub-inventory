// Row VP11-3 (_acceptance/chuan-hoa-he-design-3): plain-word filters. E2 «filterWords», E3 «money by transaction»,
// E4 «clearedFilters», E7 «filter address», E8 «never in the address». Each table is written out here and counted, so
// a row that stops running is red.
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
  STATUS_ORDER,
  clearedFilters,
  filterModeFor,
  filterRows,
  parseNumberRule,
  type ColumnFilter,
  type ColumnFilters,
  type ViewRow,
} from "@/components/candidate/grid-view";
import { KIND_SAMPLE_LENGTH, type DisplayKind } from "@/generated/display";
import {
  INVENTORY_FIELDS,
  NOBODY_KEY,
  QUERY_WORD,
  inventoryColumns,
  inventoryFiltersFrom,
  type InventoryCustomColumn,
  type InventoryField,
} from "@/modules/listings/ui";
import { geoFiltersFor, geoTree } from "@/modules/listings/ui/geo-tree";
import {
  SEARCH_WORDS,
  filtersDiffer,
  openingFilters,
  readFilterAddress,
  writeFilterAddress,
} from "@/modules/listings/ui/filter-address";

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
  // Row DT-8: a length is a number rule like an area; its words carry no unit.
  { kind: "length", filter: "4-6", want: "từ 4 đến 6", accepts: [4, 6], refuses: [3.99, 6.01] },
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

type MoneyFilter = (rows: readonly ViewRow[], rule: string) => readonly ViewRow[];

/** The repository's own rule: filterRows on the price column. */
const REPO_MONEY: MoneyFilter = (rows, rule) => filterRows(rows, [PRICE], { [PRICE.field]: rule });

/** The rows a rule keeps, measured on the repository's filterRows; one message per row it keeps or drops wrongly. */
function moneyMisses(rule: string, keep: readonly string[], filter = REPO_MONEY): string[] {
  const kept = new Set(filter(MONEY_ROWS, rule).map((r) => r.id));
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

  it("red: a rent compared in đồng drops the 25 triệu rent", () => {
    // The break: a sale in tỷ, but a rent compared as its raw amount in đồng (25 000 000 is above 30).
    const inDong: MoneyFilter = (rows, rule) => {
      const test = parseNumberRule(rule)!;
      return rows.filter((row) => {
        const price = Number(row[PRICE.field]);
        return test(row.transaction === "lease" ? price : price / MONEY_FILTER_UNIT);
      });
    };
    expect(moneyMisses("<=30", ["sale-30", "sale-25", "lease-30", "lease-25"], inDong)).toContain(
      "the 25 triệu rent is filtered out by «<=30»",
    );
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

// ---------------------------------------------------------------------------------------------------------------------
// E7, E8: the filters in the address (design.md «Đường dẫn»), on the inventory's real columns.

const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<
  InventoryField,
  string
>;
const FEES = { netToSeller: "Về tay", feeInclusion: "Phí" };
const DETAILS = {
  furnished: "Nội thất",
  legalStatus: "Pháp lý",
  financing: "Vay",
  occupantType: "Hiện trạng",
  furnishedValues: { Furnished: "Đủ", Partially: "Một phần", Unfurnished: "Trống" },
  occupantValues: { Owner: "Chủ ở", Tenant: "Thuê", Vacant: "Bỏ trống" },
};
const VIP: InventoryCustomColumn = { code: "vip", header: "VIP", kind: "boolean" };
const MORE = { floor: "Tầng", directionFaces: "Hướng", propertySubType: "Loại" };

/** Every column the inventory can show: the eight, the two fee columns and the four details. */
// Row BH-6: the inventory screen also shows the keeper column after the net to seller, so the full columns carry it.
const KEEPER = { header: "Đầu chủ", valueLabels: { x: "[Tên] X", [NOBODY_KEY]: "Chưa ai giữ" } };
const FULL_COLUMNS = inventoryColumns(HEADERS, [], FEES, DETAILS, MORE, KEEPER);
const WITH_VIP = inventoryColumns(HEADERS, [VIP], FEES, DETAILS);
const WITHOUT_FLOOR = inventoryColumns(HEADERS, [], FEES, DETAILS);

/** What the grid's filters become after a trip through the address: filter= by the reader, status= by the page. */
function readBack(address: URLSearchParams, columns: readonly TypedColumn[]) {
  const parsed = new URLSearchParams(address.toString());
  const read = readFilterAddress(parsed.getAll(QUERY_WORD.filter), columns);
  return {
    filters: {
      ...read.filters,
      ...inventoryFiltersFrom(parsed.get(QUERY_WORD.status) ?? undefined),
    },
    dropped: read.dropped,
  };
}

interface RoundTrip {
  name: string;
  filters: ColumnFilters;
  want: ColumnFilters;
}

const ROUND_TRIPS: readonly RoundTrip[] = [
  {
    name: "text with marks and a colon",
    filters: { "Listing.buildingName": "Park: Đông & Tây" },
    want: { "Listing.buildingName": "Park: Đông & Tây" },
  },
  {
    name: "price up to",
    filters: { "Listing.listPrice": "<=5" },
    want: { "Listing.listPrice": "<=5" },
  },
  { name: "area range", filters: { "Unit.livingArea": "2-5" }, want: { "Unit.livingArea": "2-5" } },
  {
    name: "two statuses, in label order whatever the order chosen",
    filters: { "Listing.standardStatus": ["Pending", "Active"] },
    want: {
      "Listing.standardStatus": STATUS_ORDER.filter((s) => s === "Active" || s === "Pending"),
    },
  },
  {
    name: "two select values",
    filters: { "Listing.furnished": ["Furnished", "Partially"] },
    want: { "Listing.furnished": ["Furnished", "Partially"] },
  },
  { name: "yes/no", filters: { "custom.vip": ["true"] }, want: { "custom.vip": ["true"] } },
  {
    name: "a picked place is not written to filter=",
    filters: { "Listing.buildingName": ["Park 1", "Park 2"] },
    want: {},
  },
  {
    name: "empty filters write nothing",
    filters: { "Listing.listPrice": " ", "Listing.furnished": [] },
    want: {},
  },
  {
    name: "a rule not read yet, as typed",
    filters: { "Listing.listPrice": "5 tỷ" },
    want: { "Listing.listPrice": "5 tỷ" },
  },
  {
    name: "several at once",
    filters: {
      "Listing.unitNumber": "A1",
      "Listing.standardStatus": ["Active"],
      "Listing.listPrice": "<=5",
      "Listing.furnished": ["Unfurnished"],
    },
    want: {
      "Listing.unitNumber": "A1",
      "Listing.standardStatus": ["Active"],
      "Listing.listPrice": "<=5",
      "Listing.furnished": ["Unfurnished"],
    },
  },
];

type KeepOrLeave = "kept" | "gone" | "rewritten";

/** Every query word of the inventory, and what the first write does to it (design.md «Đường dẫn»). */
const KEEP_OR_LEAVE: Readonly<Record<keyof typeof QUERY_WORD, KeepOrLeave>> = {
  unit: "gone",
  building: "gone",
  subdivision: "gone",
  record: "kept",
  photo: "kept",
  compose: "kept",
  place: "kept",
  view: "kept",
  role: "kept",
  sample: "kept",
  permission: "kept",
  mark: "kept",
  filter: "rewritten",
  status: "rewritten",
};

/** Every field of the inventory's columns with fees and details on: written to the address or not. */
const FIELD_PIN: Readonly<Record<string, "ghi" | "không ghi">> = {
  "Listing.unitNumber": "ghi",
  "Listing.buildingName": "ghi",
  "Listing.subdivisionName": "ghi",
  "Listing.standardStatus": "ghi",
  "Listing.listAgentKey": "ghi",
  "Listing.listPrice": "ghi",
  "custom.netToSeller": "ghi",
  "Unit.livingArea": "ghi",
  "Unit.bedroomsTotal": "ghi",
  "Unit.propertySubType": "ghi",
  "Unit.floor": "ghi",
  "Unit.directionFaces": "ghi",
  "Listing.furnished": "ghi",
  "Listing.legalStatus": "ghi",
  "Listing.financing": "ghi",
  "Listing.occupantType": "ghi",
  "Listing.lastConfirmedAt": "ghi",
  "Listing.feeInclusion": "ghi",
};

/** A filter that filters something on a column of each kind. */
function sampleFilter(column: TypedColumn): ColumnFilter {
  if (column.field === "Listing.standardStatus") return ["Active"];
  const mode = filterModeFor(column.kind);
  if (mode === "values") return ["x"];
  return mode === "number" ? "<=5" : "x";
}

const written = (filters: ColumnFilters, columns: readonly TypedColumn[]): string =>
  writeFilterAddress(new URLSearchParams(), filters, columns).toString();

describe("filter address", () => {
  it("writes and reads back every filter of the written table", () => {
    const failures = ROUND_TRIPS.flatMap((trip) => {
      const address = writeFilterAddress(new URLSearchParams(), trip.filters, WITH_VIP);
      const got = readBack(address, WITH_VIP);
      const same =
        JSON.stringify(Object.entries(got.filters).sort()) ===
          JSON.stringify(Object.entries(trip.want).sort()) && got.dropped === 0;
      return same
        ? []
        : [
            `${trip.name}: wrote «${address.toString()}», read back ${JSON.stringify(got)}, wanted ${JSON.stringify(trip.want)}`,
          ];
    });
    expect(failures, failures.join("\n")).toEqual([]);
  });

  it("writes statuses to status= in label order and nothing for an empty grid", () => {
    expect(written({ "Listing.standardStatus": ["Pending", "Active"] }, FULL_COLUMNS)).toBe(
      `status=${STATUS_ORDER.filter((s) => s === "Active" || s === "Pending").join("%2C")}`,
    );
    expect(written({}, FULL_COLUMNS)).toBe("");
  });

  it("keeps or leaves every query word as the table says", () => {
    const words = Object.keys(QUERY_WORD) as (keyof typeof QUERY_WORD)[];
    const unlisted = words
      .filter((w) => !(w in KEEP_OR_LEAVE))
      .map((w) => `query word ${w} has no keep-or-leave row`);
    expect(unlisted, unlisted.join("\n")).toEqual([]);
    expect(Object.keys(KEEP_OR_LEAVE)).toHaveLength(words.length);
    const current = new URLSearchParams(
      words
        .filter((w) => w !== "view")
        .map((w): [string, string] =>
          w === "filter"
            ? [QUERY_WORD.filter, "Listing.unitNumber:old"]
            : w === "status"
              ? [QUERY_WORD.status, "Pending"]
              : [QUERY_WORD[w], "old"],
        ),
    );
    const filters: ColumnFilters = {
      "Listing.standardStatus": ["Active"],
      "Listing.listPrice": "<=5",
    };
    const out = writeFilterAddress(current, filters, FULL_COLUMNS);
    const rewritten: Readonly<Record<string, readonly string[]>> = {
      [QUERY_WORD.status]: ["Active"],
      [QUERY_WORD.filter]: ["Listing.listPrice:<=5"],
    };
    let checked = 0;
    const failures = words.flatMap((w) => {
      checked += 1;
      const word = QUERY_WORD[w];
      if (w === "view") return [];
      const got = out.getAll(word);
      const want =
        KEEP_OR_LEAVE[w] === "kept"
          ? current.getAll(word)
          : KEEP_OR_LEAVE[w] === "gone"
            ? []
            : (rewritten[word] ?? []);
      return JSON.stringify(got) === JSON.stringify(want)
        ? []
        : [
            `${word}: got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)} (${KEEP_OR_LEAVE[w]})`,
          ];
    });
    expect(failures, failures.join("\n")).toEqual([]);
    expect(checked).toBe(Object.keys(QUERY_WORD).length);
    expect(SEARCH_WORDS).toEqual([QUERY_WORD.unit, QUERY_WORD.building, QUERY_WORD.subdivision]);
  });

  it("no write until a filter changes: the filters the page opened with are not a change", () => {
    const opened: ColumnFilters = {
      "Listing.unitNumber": "A1",
      "Listing.standardStatus": ["Active"],
    };
    // The same filters in another order, or with an empty box beside them, are the ones the page opened with.
    expect(
      filtersDiffer(opened, {
        "Listing.standardStatus": ["Active"],
        "Listing.unitNumber": "A1",
        "Listing.listPrice": "",
      }),
    ).toBe(false);
    expect(filtersDiffer({}, { "Listing.listPrice": "  " })).toBe(false);
    // A box edited, a box emptied, a value added, a list in another order: each is a change.
    expect(filtersDiffer(opened, { ...opened, "Listing.unitNumber": "A2" })).toBe(true);
    expect(filtersDiffer(opened, { ...opened, "Listing.unitNumber": "" })).toBe(true);
    expect(
      filtersDiffer(opened, { ...opened, "Listing.standardStatus": ["Active", "Pending"] }),
    ).toBe(true);
    expect(
      filtersDiffer(
        { "Listing.buildingName": ["S1.01", "S1.02"] },
        { "Listing.buildingName": ["S1.02", "S1.01"] },
      ),
    ).toBe(true);
  });

  it("a typed box whose own place is the address's place opens as typed; a picked place stays", () => {
    const PROJECT = "Listing.subdivisionName";
    const BUILDING = "Listing.buildingName";
    const rows = [
      { id: "a", [PROJECT]: "[MAU] Dự án", [BUILDING]: "[MAU] B1" },
      { id: "b", [PROJECT]: "[MAU] Dự án", [BUILDING]: "[MAU] B2" },
    ];
    const tree = geoTree(rows, [
      { project: "[MAU] Dự án", building: "[MAU] B1" },
      { project: "[MAU] Dự án", building: "[MAU] B2" },
    ]);
    const columns = [
      typedColumn({ field: PROJECT, header: "Dự án" }),
      typedColumn({ field: BUILDING, header: "Toà" }),
    ];
    const project = geoFiltersFor(tree, [tree[0]!.key]);
    const opened = (typed: string) =>
      openingFilters(
        project,
        { filters: { [BUILDING]: typed }, dropped: 0 },
        { tree, rows, columns },
      );
    // «B» holds both buildings, the whole project: the project in the address is its echo.
    expect(opened("[MAU] B")).toEqual({ [BUILDING]: "[MAU] B" });
    // «B1» is one building: the project was picked, and it stays beside the typed box.
    expect(opened("[MAU] B1")).toEqual({ ...project, [BUILDING]: "[MAU] B1" });
    // No typed place box: the page's filters and the address's side by side.
    expect(
      openingFilters(
        project,
        { filters: { "Listing.listPrice": "<=5" }, dropped: 0 },
        { tree, rows, columns },
      ),
    ).toEqual({ ...project, "Listing.listPrice": "<=5" });
  });

  it("writes nothing while a saved view is open", () => {
    const current = new URLSearchParams([
      [QUERY_WORD.view, "v1"],
      [QUERY_WORD.unit, "A1"],
    ]);
    const out = writeFilterAddress(current, { "Listing.listPrice": "<=5" }, FULL_COLUMNS);
    expect(out.toString()).toBe(current.toString());
    expect(out).not.toBe(current);
  });

  it("pins every field of the inventory's columns as written or not", () => {
    const fields = FULL_COLUMNS.map((c) => c.field);
    const unpinned = fields
      .filter((f) => !(f in FIELD_PIN))
      .map((f) => `field ${f} is not pinned «ghi» or «không ghi»`);
    expect(unpinned, unpinned.join("\n")).toEqual([]);
    expect(Object.keys(FIELD_PIN)).toHaveLength(FULL_COLUMNS.length);
    const failures = FULL_COLUMNS.flatMap((column) => {
      const wrote = written({ [column.field]: sampleFilter(column) }, FULL_COLUMNS) !== "";
      const want = FIELD_PIN[column.field] === "ghi";
      return wrote === want
        ? []
        : [`${column.field}: wrote ${wrote}, pinned «${FIELD_PIN[column.field]}»`];
    });
    expect(failures, failures.join("\n")).toEqual([]);
  });

  it("a filter= value is split at its first colon and repeats on a values column", () => {
    const read = readFilterAddress(
      ["Listing.buildingName:a:b", "Listing.furnished:Furnished", "Listing.furnished:Partially"],
      FULL_COLUMNS,
    );
    expect(read).toEqual({
      filters: {
        "Listing.buildingName": "a:b",
        "Listing.furnished": ["Furnished", "Partially"],
      },
      dropped: 0,
    });
  });
});

/** Display kind → written to the address or not: only a person is never written (L1). */
const KIND_WRITES: Readonly<Record<DisplayKind, "ghi" | "không ghi">> = {
  money: "ghi",
  area: "ghi",
  length: "ghi",
  count: "ghi",
  date: "ghi",
  datetime: "ghi",
  person: "không ghi",
  phone: "ghi",
  status: "ghi",
  text: "ghi",
  boolean: "ghi",
  select: "ghi",
};

interface AddressClass {
  name: string;
  /** Does the writer put such a filter= into the address? */
  writes: () => boolean;
  /** What the reader does with it: applied to the grid, counted in the «không áp được» chip. */
  reads: () => { applies: boolean; counted: boolean };
  want: { writes: boolean; applies: boolean; counted: boolean };
}

const PRICE_FIELD = "Listing.listPrice";
const readOne = (value: string, columns: readonly TypedColumn[], field: string) => {
  const read = readFilterAddress([value], columns);
  return { applies: field in read.filters, counted: read.dropped > 0 };
};

/** design.md «Đường dẫn»: the six classes a filter= of the address falls in, exactly as the table says. */
const ADDRESS_CLASSES: readonly AddressClass[] = [
  {
    name: "unknown field",
    writes: () => written({ ["Listing.bogus" as never]: "5" }, FULL_COLUMNS) !== "",
    reads: () => readOne("Listing.bogus:5", FULL_COLUMNS, "Listing.bogus"),
    want: { writes: false, applies: false, counted: true },
  },
  {
    name: "a column of the sender's grid that the reader's grid does not have",
    writes: () => written({ "Unit.floor": "5" }, FULL_COLUMNS) !== "",
    reads: () => readOne("Unit.floor:5", WITHOUT_FLOOR, "Unit.floor"),
    want: { writes: true, applies: false, counted: true },
  },
  {
    name: "no colon",
    writes: () =>
      new URLSearchParams(written({ [PRICE_FIELD]: "<=5" }, FULL_COLUMNS))
        .getAll(QUERY_WORD.filter)
        .some((v) => !v.includes(":")),
    reads: () => readOne("Listing.listPrice<=5", FULL_COLUMNS, PRICE_FIELD),
    want: { writes: false, applies: false, counted: true },
  },
  {
    name: "empty value",
    writes: () => written({ [PRICE_FIELD]: "  " }, FULL_COLUMNS) !== "",
    reads: () => readOne("Listing.listPrice:", FULL_COLUMNS, PRICE_FIELD),
    want: { writes: false, applies: false, counted: false },
  },
  {
    name: "a number rule not read yet",
    writes: () =>
      new URLSearchParams(written({ [PRICE_FIELD]: "5 tỷ" }, FULL_COLUMNS))
        .getAll(QUERY_WORD.filter)
        .includes("Listing.listPrice:5 tỷ"),
    reads: () => readOne("Listing.listPrice:5 tỷ", FULL_COLUMNS, PRICE_FIELD),
    want: { writes: true, applies: true, counted: false },
  },
  {
    name: "an unknown status=",
    writes: () => written({ "Listing.standardStatus": ["Bogus"] }, FULL_COLUMNS) !== "",
    reads: () => ({
      applies: "Listing.standardStatus" in inventoryFiltersFrom("Bogus"),
      counted: false,
    }),
    want: { writes: false, applies: false, counted: false },
  },
];

describe("never in the address", () => {
  const person = customColumn({ code: "agent", header: "Người", kind: "person" });

  it("never writes a person filter, and keeps the others", () => {
    const columns = [...FULL_COLUMNS, person];
    const out = written({ [person.field]: "[Tên]", [PRICE_FIELD]: "<=5" }, columns);
    const leaks = [
      out.includes("[Tên]"),
      out.includes(encodeURIComponent("[Tên]")),
      out.includes("T%C3%AAn"),
    ];
    expect(leaks.some(Boolean), `a person filter reached the address: ${out}`).toBe(false);
    expect(new URLSearchParams(out).getAll(QUERY_WORD.filter)).toEqual(["Listing.listPrice:<=5"]);
  });

  it("writes every display kind but a person", () => {
    const missing = Object.keys(KIND_SAMPLE_LENGTH)
      .filter((kind) => !(kind in KIND_WRITES))
      .map((kind) => `no address case for kind ${kind}`);
    expect(missing, missing.join("\n")).toEqual([]);
    const failures = ALL_KINDS.flatMap((kind) => {
      const column = columnOf(kind);
      const out = written({ [column.field]: sampleFilter(column) }, [column]);
      const wrote = out !== "";
      const want = KIND_WRITES[kind] === "ghi";
      if (wrote === want) return [];
      return [
        kind === "person"
          ? `a person filter reached the address: ${out}`
          : `kind ${kind}: wrote ${wrote}, pinned «${KIND_WRITES[kind]}»`,
      ];
    });
    expect(failures, failures.join("\n")).toEqual([]);
  });

  it("reads a person filter as nothing", () => {
    expect(readFilterAddress([`${person.field}:[Tên]`], [person])).toEqual({
      filters: {},
      dropped: 0,
    });
  });

  it("sorts every filter= into one of the six classes, and never throws", () => {
    expect(ADDRESS_CLASSES).toHaveLength(6);
    const failures = ADDRESS_CLASSES.flatMap((row) => {
      let got: { writes: boolean; applies: boolean; counted: boolean };
      try {
        got = { writes: row.writes(), ...row.reads() };
      } catch (error) {
        return [`${row.name}: threw ${String(error)}`];
      }
      const misses: string[] = [];
      if (got.writes !== row.want.writes)
        misses.push(
          `${row.name}: the writer writes it: got ${got.writes}, wanted ${row.want.writes}`,
        );
      if (got.applies !== row.want.applies)
        misses.push(
          got.applies
            ? `a filter on a column this viewer does not have narrowed the grid (${row.name})`
            : `${row.name}: the reader applies it: got false, wanted true`,
        );
      if (got.counted !== row.want.counted)
        misses.push(
          row.want.counted
            ? `a dropped filter is not told (${row.name})`
            : `${row.name}: counted in the chip, wanted not counted`,
        );
      return misses;
    });
    expect(failures, failures.join("\n")).toEqual([]);
  });

  it("puts a rule not read yet back into its box as typed", () => {
    expect(readFilterAddress(["Listing.listPrice:5 tỷ"], FULL_COLUMNS).filters).toEqual({
      "Listing.listPrice": "5 tỷ",
    });
  });
});
