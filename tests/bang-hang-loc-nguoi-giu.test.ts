// Row BH-6 (_acceptance/bang-hang-loc-nguoi-giu): the keeper column of the inventory and its filter.
// E1 «o-nguoi-giu» and «dan-qua-cot-nguoi-giu» (AC-1, AC-9): the keeper cell holds a code, shows a name.
// E11 «luoi-khac-giu-nguyen» (AC-10): grids that declare no labels per value behave as they did when the row opened —
// the table in tests/support/luoi-khac-goc.json was recorded on that tree, before the grid learnt labels per value.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { fittedWidthCh, valueColumn } from "@/components/candidate/column-kind";
import { filterOptions } from "@/components/candidate/data-region";
import { filterWords } from "@/components/candidate/filter-words";
import { columnCellText, filterRows, sortRows } from "@/components/candidate/grid-view";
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
import { pasteColumnsOf } from "@/modules/listings/ui/add-row-paste";
import { readFilterAddress, writeFilterAddress } from "@/modules/listings/ui/filter-address";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { KIND_SAMPLE_LENGTH, type DisplayKind } from "@/generated/display";

import { observeGrids } from "./support/luoi-khac-quan-sat";

const BASE = JSON.parse(
  readFileSync(new URL("./support/luoi-khac-goc.json", import.meta.url), "utf8"),
) as Record<string, unknown>;

describe("luoi-khac-giu-nguyen (E11)", () => {
  it("every column of the three grids without labels per value shows, lists, sizes and writes as before", () => {
    const now = observeGrids();
    expect(Object.keys(now).length, "cột được quan sát").toBe(15);
    expect(Object.keys(now).sort()).toEqual(Object.keys(BASE).sort());
    for (const key of Object.keys(BASE)) expect(now[key], key).toEqual(BASE[key]);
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

describe("dan-qua-cot-nguoi-giu (E1, AC-9)", () => {
  it("the keeper column in a paste is a column the preview leaves out by name", () => {
    const fields = [
      "Listing.unitNumber",
      "Listing.listPrice",
      "custom.netToSeller",
      KEEPER_FIELD,
      "Unit.livingArea",
    ] as const;
    const read = pasteColumnsOf(fields, (f) => `h:${f}`, new Set());
    const keeperColumn = read.find((c) => c.field === KEEPER_FIELD);
    expect(keeperColumn).toEqual({ field: KEEPER_FIELD, header: `h:${KEEPER_FIELD}` });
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

  it("a code no keeper of the grid has is dropped and counted, and the note never shows it", () => {
    const gone = "00000000-0000-4000-8000-0000000000ff";
    const read = readFilterAddress([`${KEEPER_FIELD}:${gone}`, `${KEEPER_FIELD}:${P}`], columns);
    expect(read).toEqual({ filters: { [KEEPER_FIELD]: [P] }, dropped: 1 });
    expect(GRID_COPY.strip.unapplied(read.dropped)).not.toContain(gone);
  });
});

describe("dia-chi-khong-mang-ten (E3, L1)", () => {
  it("whatever the kind of a column showing names by label, no filter= value the writer gives holds a name", () => {
    const kinds = Object.keys(KIND_SAMPLE_LENGTH) as DisplayKind[];
    const rows = [P, Q, NOBODY_KEY].map((code, i) => ({ id: `r${i}`, [KEEPER_FIELD]: code }));
    let swept = 0;
    for (const kind of kinds) {
      const column = valueColumn({ field: KEEPER_FIELD, header: "h", kind, valueLabels: NAMES });
      const picked = filterOptions(column, rows).map((o) => o.value);
      const written = writeFilterAddress(new URLSearchParams(), { [KEEPER_FIELD]: picked }, [
        column,
      ]);
      for (const value of written.getAll("filter"))
        for (const name of Object.values(NAMES).filter((n) => n.startsWith("[Tên]")))
          expect(value.includes(name), `dia-chi-khong-mang-ten: địa chỉ có tên ${name}`).toBe(
            false,
          );
      swept += 1;
    }
    expect(swept).toBe(kinds.length);
    // Control: the inventory's own keeper filter on P and Q writes their codes, so the sweep above sees real values.
    const keeperColumn = valueColumn({
      field: KEEPER_FIELD,
      header: "h",
      kind: "select",
      valueLabels: NAMES,
    });
    expect(
      writeFilterAddress(new URLSearchParams(), { [KEEPER_FIELD]: [P, Q] }, [keeperColumn]).getAll(
        "filter",
      ),
    ).toEqual([`${KEEPER_FIELD}:${P}`, `${KEEPER_FIELD}:${Q}`]);
  });
});
