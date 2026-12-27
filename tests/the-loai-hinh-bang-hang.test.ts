// Row BHH2 (the-loai-hinh-bang-hang) × AC-1, AC-2, AC-4, AC-5, AC-6: the pure rule behind the type tabs. What each tab
// holds and counts, which tab is lit, and whose choice hides a column. Each check returns its problems in words, and a
// broken copy of the rule shows the same check turning red.
import { describe, expect, it } from "vitest";

import type { FieldKey } from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";
import { filterRows, type ColumnFilters } from "@/components/candidate/grid-view";
import type { ListingPropertySubType } from "@/generated/ontology";
import { LOW_RISE_TYPES, lowRiseSubType, type LowRiseType } from "@/modules/catalog";
import { INVENTORY_FIELDS, inventoryColumns } from "@/modules/listings/ui";
import {
  TYPE_FIELD,
  TYPE_TABS,
  choicesAfter,
  countByType,
  filtersWithType,
  freshChoices,
  hiddenByTab,
  hiddenNow,
  litType,
  openingChoices,
  tabOf,
  type ColumnChoices,
} from "@/modules/listings/ui/type-scope";
import { fieldsFor } from "@/modules/listings/field-set";

const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<
  (typeof INVENTORY_FIELDS)[number],
  string
>;
const WORDS: Record<ListingPropertySubType, string> = {
  Condominium: "Căn hộ",
  Townhouse: "Nhà phố",
  "Single Family Residence": "Biệt thự",
  "Unimproved Land": "Đất",
};
const COLUMNS = inventoryColumns(HEADERS, [], undefined, undefined, {
  propertySubType: "Loại hình",
  floor: "Tầng",
  directionFaces: "Hướng",
  subTypes: WORDS,
});
const FLOOR: FieldKey = "Unit.floor";
const PRICE: FieldKey = "Listing.listPrice";
const STATUS: FieldKey = "Listing.standardStatus";
const PLACE: FieldKey = "Listing.subdivisionName";

type Tab = ListingPropertySubType | null;
const VILLA: Tab = "Single Family Residence";
const HOUSE: Tab = "Townhouse";
const FLAT: Tab = "Condominium";
const LAND = "Unimproved Land";

/** The units of the table below: A flat, N house, B villa, D land, C no type, and one of each low-rise kind. */
const row = (id: string, type: string | null, n: number): GridRow => ({
  id,
  "Listing.unitNumber": id,
  [TYPE_FIELD]: type,
  [PLACE]: n % 2 === 0 ? "[MAU] Khu Một" : "[MAU] Khu Hai",
  [STATUS]: n % 3 === 0 ? "Pending" : "Active",
  [PRICE]: (n + 1) * 1_000_000_000,
  [FLOOR]: type === FLAT ? String(10 + n) : null,
});
const typed = (kind: LowRiseType) => lowRiseSubType(kind);
const ROWS: GridRow[] = [
  row("A1", FLAT, 0),
  row("A2", FLAT, 1),
  row("A3", FLAT, 2),
  row("N1", HOUSE, 3),
  row("N2", HOUSE, 4),
  row("B1", VILLA, 5),
  row("D1", LAND, 6),
  row("C1", null, 7),
  ...LOW_RISE_TYPES.map((kind, i) => row(kind, typed(kind), 8 + i)),
];

/** Written ahead: tab → its units. */
const WANT = new Map<Tab, readonly string[]>([
  [null, ROWS.map((r) => r.id)],
  [FLAT, ["A1", "A2", "A3"]],
  [HOUSE, ["N1", "N2", "Attached", "Shophouse"]],
  [VILLA, ["B1", "SemiDetached", "Quad", "Detached"]],
]);
const NAME = new Map<Tab, string>([
  [null, "all"],
  [FLAT, "flat"],
  [HOUSE, "townhouse"],
  [VILLA, "villa"],
]);
const CALLED: Readonly<Record<string, string>> = {
  Shophouse: "a shophouse",
  D1: "a land plot",
  C1: "the unit without a type",
};

const idsOf = (rows: readonly GridRow[], tab: Tab, filters: ColumnFilters = {}) =>
  filterRows(rows, COLUMNS, filtersWithType(filters, tab)).map((r) => r.id);

/** AC-1: each tab holds exactly the units written ahead. */
function tabSetProblems(rowsOf: (tab: Tab) => readonly string[]): string[] {
  return TYPE_TABS.flatMap((tab) => {
    const got = new Set(rowsOf(tab));
    const want = new Set(WANT.get(tab));
    const name = NAME.get(tab);
    return [
      ...[...got]
        .filter((id) => !want.has(id))
        .map((id) => `tab sets: the ${name} tab holds ${CALLED[id] ?? id}`),
      ...[...want]
        .filter((id) => !got.has(id))
        .map((id) => `tab sets: the ${name} tab misses ${CALLED[id] ?? id}`),
    ];
  });
}

describe("BHH2 AC-1 · what each tab holds", () => {
  it("holds the units written ahead, land and units without a type under «Tất cả» only", () => {
    expect(tabSetProblems((tab) => idsOf(ROWS, tab))).toEqual([]);
  });

  it("turns red when a kind is put under another tab", () => {
    const moved = (id: string, type: string | null) =>
      ROWS.map((r) => (r.id === id ? { ...r, [TYPE_FIELD]: type } : r));
    expect(tabSetProblems((tab) => idsOf(moved("Shophouse", VILLA), tab))).toContain(
      "tab sets: the villa tab holds a shophouse",
    );
    expect(tabSetProblems((tab) => idsOf(moved("D1", HOUSE), tab))).toContain(
      "tab sets: the townhouse tab holds a land plot",
    );
    expect(
      tabSetProblems((tab) =>
        tab === null ? idsOf(ROWS, null).filter((id) => id !== "C1") : idsOf(ROWS, tab),
      ),
    ).toContain("tab sets: the all tab misses the unit without a type");
  });
});

/** Eight arrangements: a place or none × a status or none × a text or number filter. */
const ARRANGEMENTS: ColumnFilters[] = [undefined, ["[MAU] Khu Một"]].flatMap((place) =>
  [undefined, ["Active"]].flatMap((status) =>
    (
      [
        [PRICE, "<=6"],
        ["Listing.unitNumber", "1"],
      ] as const
    ).map(
      ([field, value]) =>
        ({
          ...(place ? { [PLACE]: place } : {}),
          ...(status ? { [STATUS]: status } : {}),
          [field]: value,
        }) as ColumnFilters,
    ),
  ),
);

function countProblems(count: typeof countByType): string[] {
  return ARRANGEMENTS.flatMap((filters) => {
    const counts = count(ROWS, COLUMNS, filters);
    return TYPE_TABS.filter((tab) => counts.get(tab) !== idsOf(ROWS, tab, filters).length).map(
      (tab) => `tab count differs from its rows: ${NAME.get(tab)}`,
    );
  });
}

describe("BHH2 AC-1 · the count of each tab", () => {
  it("equals the rows after the press, under eight arrangements of the other filters", () => {
    expect(ARRANGEMENTS).toHaveLength(8);
    expect(countProblems(countByType)).toEqual([]);
    // The tab lit now does not change what the others promise.
    const lit = countByType(ROWS, COLUMNS, filtersWithType(ARRANGEMENTS[0]!, HOUSE));
    expect(lit).toEqual(countByType(ROWS, COLUMNS, ARRANGEMENTS[0]!));
    // Some arrangement leaves a tab empty: 0 is a count like any other.
    expect(countByType([row("A9", FLAT, 1)], COLUMNS, {}).get(VILLA)).toBe(0);
  });

  it("turns red when the other filters are not counted under", () => {
    expect(countProblems((rows, columns) => countByType(rows, columns, {}))).toContain(
      "tab count differs from its rows: all",
    );
  });
});

describe("BHH2 AC-2 · the lit tab is read from the column's filter", () => {
  it.each([
    ["no filter", {}, null, null],
    ["an empty choice", { [TYPE_FIELD]: [] }, null, null],
    ["flats", { [TYPE_FIELD]: [FLAT] }, FLAT, FLAT],
    ["townhouses", { [TYPE_FIELD]: [HOUSE] }, HOUSE, HOUSE],
    ["villas", { [TYPE_FIELD]: [VILLA] }, VILLA, VILLA],
    ["land alone", { [TYPE_FIELD]: [LAND] }, LAND, null],
    ["two types", { [TYPE_FIELD]: [HOUSE, VILLA] }, "several", null],
    ["a code nobody knows", { [TYPE_FIELD]: ["Castle"] }, "several", null],
  ] as [string, ColumnFilters, string | null, Tab][])("%s", (_name, filters, lit, tab) => {
    expect(litType(filters)).toBe(lit);
    expect(tabOf(filters)).toBe(tab);
  });

  it("a press changes that one filter and no other, and never its argument", () => {
    const before: ColumnFilters = { [STATUS]: ["Active"], [TYPE_FIELD]: [FLAT, LAND] };
    const kept = structuredClone(before);
    expect(filtersWithType(before, HOUSE)).toEqual({ [STATUS]: ["Active"], [TYPE_FIELD]: [HOUSE] });
    expect(filtersWithType(before, null)).toEqual({ [STATUS]: ["Active"] });
    expect(before).toEqual(kept);
  });
});

const sorted = (fields: readonly FieldKey[]) => [...fields].sort();

describe("BHH2 AC-4 · the columns a tab hides are read from the field sets", () => {
  it("hides the type, and the unit columns the kind has no field for", () => {
    expect(hiddenByTab(null, COLUMNS)).toEqual([]);
    expect(hiddenByTab(FLAT, COLUMNS)).toEqual([TYPE_FIELD]);
    expect(sorted(hiddenByTab(HOUSE, COLUMNS))).toEqual(sorted([TYPE_FIELD, FLOOR]));
    expect(sorted(hiddenByTab(VILLA, COLUMNS))).toEqual(sorted([TYPE_FIELD, FLOOR]));
  });

  it("shows the floor again once the low-rise set has one: no list of its own", () => {
    const withFloor: typeof fieldsFor = (kind) =>
      kind === "LowRise" ? [...fieldsFor(kind), "floor"] : fieldsFor(kind);
    const problem = (hidden: typeof hiddenByTab) =>
      hidden(HOUSE, COLUMNS, withFloor).includes(FLOOR)
        ? "the tab columns are not read from the field sets"
        : null;
    expect(problem(hiddenByTab)).toBeNull();
    expect(problem((tab) => (tab === HOUSE ? [TYPE_FIELD, FLOOR] : []))).toBe(
      "the tab columns are not read from the field sets",
    );
  });

  it("never names a column the grid does not have, a column of the company, or the first column", () => {
    const bare = inventoryColumns(HEADERS, [{ code: "x", header: "Của sàn", kind: "text" }]);
    expect(hiddenByTab(HOUSE, bare)).toEqual([]);
  });
});

/** The person's walk: each step is what the region would report, or a press. */
const press = (choices: ColumnChoices, tab: Tab): ColumnChoices => ({ ...choices, applied: tab });
const turn = (choices: ColumnChoices, field: FieldKey, on: boolean): ColumnChoices => {
  const now = hiddenNow(choices, COLUMNS);
  return choicesAfter(
    choices,
    on ? now.filter((f) => f !== field) : [...now.filter((f) => f !== field), field],
    COLUMNS,
  );
};

describe("BHH2 AC-5 · whose choice hides a column", () => {
  it("a column the person hides is hidden at every tab; one they reopen shows at that tab alone", () => {
    const start = freshChoices([PRICE], HOUSE);
    expect(sorted(hiddenNow(start, COLUMNS))).toEqual(sorted([PRICE, TYPE_FIELD, FLOOR]));
    const walked = turn(turn(start, PLACE, false), FLOOR, true);
    const at = (tab: Tab) => sorted(hiddenNow(press(walked, tab), COLUMNS));
    expect(at(HOUSE)).toEqual(sorted([PRICE, PLACE, TYPE_FIELD]));
    expect(at(FLAT)).toEqual(sorted([PRICE, PLACE, TYPE_FIELD]));
    expect(at(VILLA)).toEqual(sorted([PRICE, PLACE, TYPE_FIELD, FLOOR]));
    expect(at(null)).toEqual(sorted([PRICE, PLACE]));
  });

  it("a column the person hid at one tab and a tab hides too stays the person's", () => {
    const hid = turn(freshChoices([], FLAT), FLOOR, false);
    const back = press(press(hid, HOUSE), null);
    expect(hiddenNow(back, COLUMNS)).toEqual([FLOOR]);
    // Reopened at the townhouse tab, it is still off at the flats, where the person turned it off.
    const reopened = turn(press(hid, HOUSE), FLOOR, true);
    expect(hiddenNow(reopened, COLUMNS)).toEqual([TYPE_FIELD]);
    expect(sorted(hiddenNow(press(reopened, FLAT), COLUMNS))).toEqual(sorted([TYPE_FIELD, FLOOR]));
  });

  it("is the same object when the region reports what was expected", () => {
    const start = freshChoices([PRICE], HOUSE);
    expect(choicesAfter(start, [...hiddenNow(start, COLUMNS)].reverse(), COLUMNS)).toBe(start);
  });

  it("one set for both, and the all tab loses the floor column", () => {
    const allTab = (walk: (tab: Tab) => readonly FieldKey[]) =>
      walk(null).includes(FLOOR) ? "the all tab lost the floor column" : null;
    const start = freshChoices([], HOUSE);
    expect(allTab((tab) => hiddenNow(press(start, tab), COLUMNS))).toBeNull();
    const mixed = hiddenNow(start, COLUMNS);
    expect(allTab(() => mixed)).toBe("the all tab lost the floor column");
  });
});

describe("BHH2 AC-6 · a saved view wins over the tab", () => {
  it("opens with exactly the columns it was saved with, at every tab", () => {
    for (const tab of TYPE_TABS)
      for (const hidden of [
        [],
        [FLOOR],
        [TYPE_FIELD, FLOOR],
        [PRICE],
        [PRICE, TYPE_FIELD],
      ] as FieldKey[][]) {
        const opened = openingChoices(hidden, tab, COLUMNS);
        expect(sorted(hiddenNow(opened, COLUMNS))).toEqual(sorted(hidden));
        // Away and back: the same columns, so the view does not read as changed.
        expect(sorted(hiddenNow(press(press(opened, FLAT), tab), COLUMNS))).toEqual(sorted(hidden));
      }
  });

  it("keeps the floor column of an old view of townhouses", () => {
    const problem = (hidden: readonly FieldKey[]) =>
      hidden.includes(FLOOR) ? "an old view opens without its floor column" : null;
    expect(problem(hiddenNow(openingChoices([], HOUSE, COLUMNS), COLUMNS))).toBeNull();
    expect(problem(hiddenNow(freshChoices([], HOUSE), COLUMNS))).toBe(
      "an old view opens without its floor column",
    );
  });
});
