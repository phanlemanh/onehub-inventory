// Row BH-6 (_acceptance/bang-hang-loc-nguoi-giu): the keeper column of the inventory and its filter.
// E1 «o-nguoi-giu» and «dan-qua-cot-nguoi-giu» (AC-1, AC-9): the keeper cell holds a code, shows a name.
// E11 «luoi-khac-giu-nguyen» (AC-10): grids that declare no labels per value behave as they did when the row opened —
// the table in tests/support/luoi-khac-goc.json was recorded on that tree, before the grid learnt labels per value.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  CELL_PADDING_CH,
  FIT_SLACK_CH,
  fittedWidthCh,
  valueColumn,
  type TypedColumn,
} from "@/components/candidate/column-kind";
import { filterOptions } from "@/components/candidate/data-region";
import { filterWords } from "@/components/candidate/filter-words";
import {
  columnCellText,
  filterRows,
  sortRows,
  type ColumnFilter,
} from "@/components/candidate/grid-view";
import type { Listing } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { sampleInventory } from "@/app/(app)/inventory-sample-data";
import { sampleKeeperOf } from "@/modules/listings";
import {
  INVENTORY_FIELDS,
  KEEPER_FIELD,
  NOBODY_KEY,
  inventoryColumns,
  inventoryRows,
  keeperLabels,
  type InventoryHeaders,
} from "@/modules/listings/ui";
import { matchColumns, type LayerView } from "@/modules/imports/mark";
import { pasteTable, skippedColumns } from "@/modules/imports/ui/paste-add-plan";
import { KEEPER_READING_CH } from "@/modules/listings/ui/inventory-rows";
import { pasteColumnsOf } from "@/modules/listings/ui/add-row-paste";
import { readFilterAddress, writeFilterAddress } from "@/modules/listings/ui/filter-address";
import { KIND_SAMPLE_LENGTH, type DisplayKind } from "@/generated/display";

import { changedSince, observeGrids, valuesOf } from "./support/luoi-khac-quan-sat";

const BASE = JSON.parse(
  readFileSync(new URL("./support/luoi-khac-goc.json", import.meta.url), "utf8"),
) as Record<string, Record<string, unknown>>;

describe("luoi-khac-giu-nguyen (E11)", () => {
  it("every column of the four grids without labels per value shows, lists, sorts, groups, sizes and writes as before", () => {
    const now = observeGrids();
    expect(changedSince(BASE, now)).toEqual([]);
    expect(Object.keys(now).length, "cột được quan sát").toBe(36);
    // Each grid's columns come from the function its screen draws with; none is missing.
    const count = (grid: string) => Object.keys(now).filter((k) => k.startsWith(`${grid}|`)).length;
    expect([count("contacts"), count("sent"), count("companyField")]).toEqual([7, 6, 5]);
    // And every column the inventory has beside the keeper's: none of its builder's fields is missing.
    expect(Object.keys(now).filter((k) => k.startsWith("inventory|"))).toHaveLength(18);
  });

  it("break: a grid that reads labels on a column without them is named, for each of the thirty-six columns", () => {
    // Labels in the order of the values, then in the other: one of the two turns the sort of any column around.
    const labelled = (letters: string) => (column: TypedColumn) => ({
      ...column,
      valueLabels: Object.fromEntries(
        valuesOf(column).map((v, i) => [String(v), `nhãn ${letters[i]}`]),
      ),
    });
    const red = ["abcd", "dcba"].map((letters) =>
      changedSince(BASE, observeGrids(labelled(letters))),
    );
    for (const key of Object.keys(BASE)) {
      const line = (what: string) =>
        `luoi-khac-giu-nguyen: ${key.replaceAll("|", " › ")} đổi ${what}`;
      for (const what of ["cells", "groups"])
        for (const lines of red) expect(lines).toContain(line(what));
      expect(red.flat()).toContain(line("sorted"));
    }
    // A column gone from a grid is named too.
    const { "contacts|custom.phone": _phone, ...short } = BASE;
    expect(changedSince(BASE, short)).toEqual([
      "luoi-khac-giu-nguyen: contacts › custom.phone không còn được quan sát",
    ]);
  });

  it("a column with labels per value shows, lists, sorts and sizes by its labels", () => {
    const column = valueColumn({
      field: "Listing.listAgentKey",
      header: "h:keeper",
      kind: "select",
      valueLabels: { "u-1": "[Tên] B", "u-2": "[Tên] A dài hơn hẳn", nobody: "[Tên] C" },
    });
    const rows = [
      { id: "a", "Listing.listAgentKey": "u-2" },
      { id: "b", "Listing.listAgentKey": "nobody" },
      { id: "c", "Listing.listAgentKey": "u-1" },
      { id: "d", "Listing.listAgentKey": "u-2" },
    ];
    expect(rows.map((r) => columnCellText(column, r["Listing.listAgentKey"]))).toEqual([
      "[Tên] A dài hơn hẳn",
      "[Tên] C",
      "[Tên] B",
      "[Tên] A dài hơn hẳn",
    ]);
    expect(filterOptions(column, rows)).toEqual([
      { value: "u-2", label: "[Tên] A dài hơn hẳn" },
      { value: "nobody", label: "[Tên] C" },
      { value: "u-1", label: "[Tên] B" },
    ]);
    expect(filterWords(column, ["nobody"], {})).toContain("[Tên] C");
    expect(filterWords(column, ["nobody"], {})).not.toContain("nobody");
    expect(
      filterRows(rows, [column], { "Listing.listAgentKey": ["nobody"] }).map((r) => r.id),
    ).toEqual(["b"]);
    expect(
      sortRows(rows, [column], { field: "Listing.listAgentKey", direction: "asc" }).map(
        (r) => r.id,
      ),
    ).toEqual(["a", "d", "c", "b"]);
    // By code the order would be b, c, a, d; by label (A, B, C) it is the one above.
    // The width follows the longest label, as a person column does, not the code.
    expect(fittedWidthCh(column, ["u-1", "u-2", "nobody"])).toBeGreaterThan(
      fittedWidthCh(column, ["u-1"]),
    );
  });
});

const P = "00000000-0000-4000-8000-0000000000a1";
const VIEWER = "00000000-0000-4000-8000-0000000000a2";

function listing(id: string, keeper?: { key: string; name: string }): Listing {
  return {
    id,
    companyId: "c",
    buildingName: "[MAU] A",
    unitNumber: id.toUpperCase(),
    standardStatus: "Active",
    version: 1,
    ...(keeper ? { listAgentKey: keeper.key, listAgentFullName: keeper.name } : {}),
  };
}

const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, `h:${f}`])) as InventoryHeaders;

const FEES = { netToSeller: "h:net", feeInclusion: "h:fee" };

describe("o-nguoi-giu (E1)", () => {
  const listings = [
    listing("y", { key: P, name: "[Tên] P" }),
    listing("m", { key: VIEWER, name: "[Tên] Người xem" }),
    listing("x"),
  ];
  const rows = inventoryRows({ listings, listingUnits: [], units: [] });
  const labels = keeperLabels(listings, label("NoListAgent"));
  const columns = inventoryColumns(HEADERS, [], FEES, undefined, undefined, {
    header: label("ListAgent"),
    valueLabels: labels,
  });
  const keeper = columns.find((c) => c.field === KEEPER_FIELD);

  it("a cell holds the keeper's code, the viewer's code, or nobody, and shows the name or the empty word", () => {
    expect(rows.map((r) => r[KEEPER_FIELD])).toEqual([P, VIEWER, NOBODY_KEY]);
    expect(rows[2]?.[KEEPER_FIELD], "o-nguoi-giu: căn chưa ai giữ có ô trống").toBeTruthy();
    expect(keeper, "o-nguoi-giu: không có cột người giữ").toBeDefined();
    expect(rows.map((r) => columnCellText(keeper!, r[KEEPER_FIELD]))).toEqual([
      "[Tên] P",
      "[Tên] Người xem",
      label("NoListAgent"),
    ]);
  });

  it("the column is keyed by the RESO name, stands right after «Về tay» and takes the keeper's header", () => {
    expect(KEEPER_FIELD).toBe("Listing.listAgentKey");
    const fields = columns.map((c) => c.field);
    expect(fields.indexOf(KEEPER_FIELD)).toBe(fields.indexOf("custom.netToSeller") + 1);
    expect(keeper?.header).toBe(label("ListAgent"));
    expect(keeper?.kind).toBe("select");
    expect(INVENTORY_FIELDS).toHaveLength(8);
    expect(Object.keys(rows[0] ?? {}).filter((k) => k.startsWith("custom."))).toEqual([]);
    // Without the keeper's words the grid has no keeper column: every other screen of the listings stays as it was.
    expect(inventoryColumns(HEADERS).some((c) => c.field === KEEPER_FIELD)).toBe(false);
  });
});

// AC-1 «tên dài không bị cắt»: a person column stops at 20 characters, which cuts a name of 31.
describe("ten-dai (E1, AC-1)", () => {
  const LONG = "[Tên] người giữ có tên thật dài"; // 31 characters
  const widthFor = (name: string) => {
    const listings = [
      listing("y", { key: P, name: "[Tên] P" }),
      listing("d", { key: VIEWER, name }),
    ];
    const column = inventoryColumns(HEADERS, [], FEES, undefined, undefined, {
      header: label("ListAgent"),
      valueLabels: keeperLabels(listings, label("NoListAgent")),
    }).find((c) => c.field === KEEPER_FIELD)!;
    return fittedWidthCh(column, [P, VIEWER]);
  };

  // Whether the letters then fit is measured on the drawn page: «ten-dai-khong-cat», tests/e2e-db/dan-cot-nguoi-giu.spec.ts.
  it("the column goes past a person column for a long name, keeps its width for a short one, and stops at its cap", () => {
    const around = CELL_PADDING_CH + FIT_SLACK_CH;
    expect(widthFor(LONG)).toBeGreaterThan(KIND_SAMPLE_LENGTH.person + around);
    expect(widthFor("[Tên] Q")).toBe(label("ListAgent").length + around);
    expect(widthFor("x".repeat(KIND_SAMPLE_LENGTH.person))).toBe(
      KIND_SAMPLE_LENGTH.person + around,
    );
    expect(widthFor("x".repeat(120))).toBe(KEEPER_READING_CH + around);
  });
});

describe("dan-qua-cot-nguoi-giu (E1, AC-9)", () => {
  const fields = [
    "Listing.unitNumber",
    "Listing.listPrice",
    "custom.netToSeller",
    KEEPER_FIELD,
    "Unit.livingArea",
  ] as const;
  const grid = pasteColumnsOf(fields, (f) => `h:${f}`, new Set());
  const NO_LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
  const plan = pasteTable(grid, [
    ["A-01", "5000", "4900", "[Tên] P", "75"],
    ["A-02", "5100", "5000", "[Tên] Q", "80"],
  ]);
  /** What the preview says it leaves out: the server's answer to what the browser sends. */
  const leftOut = (choices: typeof plan.choices, layer = NO_LAYER) =>
    skippedColumns(plan, matchColumns(plan.headers, layer, choices));

  it("a block pasted over the keeper column leaves the column out, and the preview says so by name", () => {
    expect(grid.find((c) => c.field === KEEPER_FIELD)).toEqual({
      field: KEEPER_FIELD,
      header: `h:${KEEPER_FIELD}`,
    });
    const dropped = leftOut(plan.choices);
    expect(dropped.map((c) => c.header)).toEqual([
      "h:custom.netToSeller",
      `h:${KEEPER_FIELD}`,
      "h:Unit.livingArea",
    ]);
    expect(dropped.find((c) => c.header === `h:${KEEPER_FIELD}`)).toEqual({
      index: 3,
      header: `h:${KEEPER_FIELD}`,
      samples: ["[Tên] P", "[Tên] Q"],
    });
  });

  it("break: a paste that writes the keeper column as a field of the company no longer names it", () => {
    const written = pasteTable(
      grid.map((c) => (c.field === KEEPER_FIELD ? { ...c, custom: "nguoiGiu" } : c)),
      plan.rows,
    );
    const layer: LayerView = {
      ...NO_LAYER,
      fields: [{ code: "nguoiGiu", name: "x", kind: "text", options: [] }],
    };
    expect(leftOut(written.choices, layer).map((c) => c.header)).not.toContain(`h:${KEEPER_FIELD}`);
  });
});

describe("bang-mau-co-ma (E1)", () => {
  it("every kept sample listing carries a fixed keeper code and name, one code per name; a unit nobody keeps has none", () => {
    const { listings } = sampleInventory();
    const again = sampleInventory().listings;
    const codeOf = new Map<string, string>();
    for (const l of listings) {
      const keeper = sampleKeeperOf(l.id);
      if (keeper === null) {
        expect(l.listAgentKey, `bang-mau: ${l.id} chưa ai giữ mà có mã`).toBeUndefined();
        continue;
      }
      expect(l.listAgentKey, `bang-mau: ${l.id} có người giữ mà không có mã`).toBeTruthy();
      expect(l.listAgentFullName).toBeTruthy();
      if (keeper.kind === "other") expect(l.listAgentFullName).toBe(keeper.name);
      const seen = codeOf.get(l.listAgentFullName!);
      if (seen !== undefined) expect(l.listAgentKey).toBe(seen);
      codeOf.set(l.listAgentFullName!, l.listAgentKey!);
    }
    expect(new Set(codeOf.values()).size).toBe(codeOf.size);
    expect(codeOf.size).toBeGreaterThan(2);
    expect(again.map((l) => l.listAgentKey)).toEqual(listings.map((l) => l.listAgentKey));
  });
});

const Q = "00000000-0000-4000-8000-0000000000a3";
const NAMES = { [P]: "[Tên] P", [Q]: "[Tên] Q", [NOBODY_KEY]: "Không ai" } as const;

describe("dia-chi-quay-vong (E3)", () => {
  const columns = inventoryColumns(HEADERS, [], undefined, undefined, undefined, {
    header: "h:keeper",
    valueLabels: NAMES,
  });
  const filterValues = (filters: Parameters<typeof writeFilterAddress>[1]) =>
    writeFilterAddress(new URLSearchParams(), filters, columns).getAll("filter");

  it.each([[[P]], [[P, Q]], [[NOBODY_KEY]]])(
    "the keeper filter %j comes back from the address as it was",
    (chosen) => {
      const written = filterValues({ [KEEPER_FIELD]: chosen });
      expect(written).toEqual(chosen.map((code) => `${KEEPER_FIELD}:${code}`));
      expect(readFilterAddress(written, columns)).toEqual({
        filters: { [KEEPER_FIELD]: chosen },
        dropped: 0,
      });
    },
  );

  // What the strip then says, drawn: «doc-loi-roi-doc-lai» of the grid's own cases (.test.tsx).
  it("a code no keeper of the grid has is dropped and counted", () => {
    const gone = "00000000-0000-4000-8000-0000000000ff";
    const read = readFilterAddress([`${KEEPER_FIELD}:${gone}`, `${KEEPER_FIELD}:${P}`], columns);
    expect(read).toEqual({ filters: { [KEEPER_FIELD]: [P] }, dropped: 1 });
  });
});

/** The names an address holds, one line each. */
const namesIn = (address: URLSearchParams): string[] =>
  [...address.values()].flatMap((value) =>
    [NAMES[P], NAMES[Q]]
      .filter((name) => value.includes(name))
      .map((name) => `dia-chi-khong-mang-ten: địa chỉ có tên ${name}`),
  );

describe("dia-chi-khong-mang-ten (E3, L1)", () => {
  const kinds = Object.keys(KIND_SAMPLE_LENGTH) as DisplayKind[];
  const of = (kind: DisplayKind) =>
    valueColumn({ field: KEEPER_FIELD, header: "h", kind, valueLabels: NAMES });
  const write = (column: TypedColumn, filter: ColumnFilter) =>
    writeFilterAddress(new URLSearchParams(), { [KEEPER_FIELD]: filter }, [column]);

  it.each(kinds)(
    "a column of kind %s that shows names by label writes codes, never a name",
    (kind) => {
      const codes = write(of(kind), [P, Q, NOBODY_KEY]);
      expect(namesIn(codes)).toEqual([]);
      // A person column writes nothing at all; every other kind writes the codes picked.
      expect(codes.getAll("filter")).toEqual(
        kind === "person" ? [] : [P, Q, NOBODY_KEY].map((code) => `${KEEPER_FIELD}:${code}`),
      );
      // A name that reached the filter, picked or typed, stays out of the address.
      for (const filter of [[NAMES[P], Q], NAMES[P], "[Tên]"])
        expect(namesIn(write(of(kind), filter)), `${kind}: ${filter}`).toEqual([]);
      expect(write(of(kind), NAMES[P]).getAll("filter")).toEqual([]);
    },
  );

  it("the sweep covers all twelve kinds", () => {
    expect(kinds).toHaveLength(12);
  });

  it.each(kinds.filter((kind) => kind !== "person"))(
    "break: a column of kind %s whose values are the names themselves is named",
    (kind) => {
      const { valueLabels: _labels, ...bare } = of(kind);
      expect(namesIn(write(bare, NAMES[P]))).toEqual([
        `dia-chi-khong-mang-ten: địa chỉ có tên ${NAMES[P]}`,
      ]);
    },
  );
});
