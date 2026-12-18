// Row BH-2 (bang-hang-ma-can-tron): a unit shows its full stored code, and the code is found however it is written.
//   «ma tron» (E3, AC-4/5) — the Căn filter, ⌘K and the record opening read the full code; a bare number still finds.
//   «cach viet» (E10, AC-10) — dashes, spaces and leading zeros do not stop a code; a retired code no longer finds;
//     two low-rise units with one code in two projects are told apart by the project.
// The rows are the grid rows the inventory reader gives: the shown code in `Listing.unitNumber`, every active code of
// the unit and its bare number in `findBy`, which no column shows.
import { describe, expect, it } from "vitest";

import { searchRowsOf } from "../src/app/(app)/inventory-view";
import { typedColumn } from "../src/components/candidate/column-kind";
import type { GridRow } from "../src/components/candidate/data-region";
import { filterRows } from "../src/components/candidate/grid-view";
import type { Listing } from "../src/generated/ontology";
import { listingRecord, listingView } from "../src/modules/listings/ui/listing-record";
import { INVENTORY_FIELDS, type InventoryHeaders } from "../src/modules/listings/ui/inventory-rows";
import { pendingCodeOf, unitCodeOf } from "../src/modules/listings/inventory-data";
import {
  findByCode,
  inventoryRows,
  placeBesideCode,
  inventoryOpeningFor,
  searchHref,
  searchSuggestions,
  suggestionKey,
} from "../src/modules/listings/ui/inventory-rows";
import { readFilterAddress, writeFilterAddress } from "../src/modules/listings/ui/filter-address";
import { QUERY_WORD } from "../src/modules/listings/ui/query-words";
import { gridView, storedView } from "../src/modules/listings/ui/saved-view-api";

import sampleRows from "./bang-hang-ma-can-tron.dong-mau.json";

// The rows are not written here: the database case «ma tron, tep mau» builds them from the real read (inventoryRows over
// readInventory, on the sample catalog plus a second low-rise project) and keeps them in this file; it fails when the read
// no longer gives them. r1–r3 share the bare number 0501, r3 shows the company code «A-0501» over its original code
// «S1.03-0501» (a second company code «B-0501» was retired, so it is not among its codes), r4 and r5 share 01, r6 and r7
// are the two «LK01-04» of two low-rise projects, r8 is «S1.05-1201».
const rows: GridRow[] = sampleRows as GridRow[];
const LOW_RISE = "[MAU] Khu thấp tầng";
const SECOND_LOW_RISE = "[MAU] Khu thấp tầng hai";
if (rows.map((r) => r.id).join() !== "r1,r2,r3,r4,r5,r6,r7,r8")
  throw new Error("sample rows file is not the reader's eight rows");

const ids = (found: readonly GridRow[]) => found.map((r) => r.id);
const unitColumn = typedColumn({ field: "Listing.unitNumber", header: "Căn" });
const projectColumn = typedColumn({ field: "Listing.subdivisionName", header: "Dự án" });
const filtered = (typed: string) =>
  ids(filterRows(rows, [unitColumn], { "Listing.unitNumber": typed }));

describe("ma tron (E3)", () => {
  it("finds a unit by its full code, and a bare number finds every unit with it", () => {
    const one = findByCode(rows, "LK01-01");
    expect(one.kind).toBe("mot");
    expect(ids(one.rows)).toEqual(["r4"]);
    const bare = findByCode(rows, "0501");
    if (bare.kind === "khong") throw new Error("bare number not found");
    expect(bare.kind).toBe("nhieu");
    expect(ids(bare.rows)).toEqual(["r1", "r2", "r3"]);
  });

  it("finds a unit shown by its company code through its catalog code", () => {
    const found = findByCode(rows, "S1.03-0501");
    if (found.kind !== "mot") throw new Error("catalog code not carried");
    expect(ids(found.rows)).toEqual(["r3"]);
  });

  it("filters the Căn column on the full code, by «contains»", () => {
    expect(filtered("S1.01-0501")).toEqual(["r1"]);
    expect(filtered("s1.01-0501 ")).toEqual(["r1"]);
    expect(filtered("0501")).toEqual(["r1", "r2", "r3"]);
    expect(filtered("ZZ")).toEqual([]);
    // Hỏi-3, the recommended answer the owner approved: an old view on «01» now keeps every code that contains it.
    const wide = filtered("01");
    if (wide.length !== rows.length)
      throw new Error(`old view widened unexpectedly: ${wide.join(",")}`);
  });

  it("suggests full codes in ⌘K", () => {
    expect(searchSuggestions(rows, "LK01-01")[0]).toMatchObject({ kind: "unit", value: "LK01-01" });
    const bare = searchSuggestions(rows, "0501").filter((s) => s.kind === "unit");
    expect(bare.map((s) => s.value)).toEqual(["S1.01-0501", "S1.02-0501", "A-0501"]);
    expect(bare.map((s) => s.buildings)).toEqual([["S1.01"], ["S1.02"], ["S1.03"]]);
    expect(searchSuggestions(rows, "S1.03").map((s) => s.value)).toContain("A-0501");
  });

  it("⌘K in the App Shell reads the rows it is handed with their codes and kind", () => {
    // The App Shell hands the search a slim copy of the rows (searchRowsOf); the copy must keep what finds a unit.
    const slim = searchRowsOf(rows);
    const byOriginal = searchSuggestions(slim, "S1.03-0501").map((s) => s.value);
    const byBare = searchSuggestions(slim, "0501").filter((s) => s.kind === "unit");
    // «01» also suggests «S1.05-1201» (its code holds «01»); the low-rise units are the ones that carry their project.
    const lowRise = searchSuggestions(slim, "01").filter(
      (s) => s.kind === "unit" && s.value.startsWith("LK"),
    );
    if (!byOriginal.includes("A-0501") || byBare.length !== 3 || lowRise.length === 0)
      throw new Error("search rows drop codes");
    expect(lowRise.map((s) => [s.value, s.project])).toEqual([
      ["LK01-01", LOW_RISE],
      ["LK02-01", SECOND_LOW_RISE],
    ]);
  });

  it("opens the record only when the code finds one unit", () => {
    expect(inventoryOpeningFor(rows, { code: "0501" }).recordId).toBeNull();
    expect(inventoryOpeningFor(rows, { code: "LK01-01" }).recordId).toBe("r4");
  });
});

// E3's matrix, written before it is measured: every way of typing a code × every place it is typed. The places are the
// Căn column filter, an old address `/inventory?unit=…` (inventoryOpeningFor: its filter and the record it opens), a
// saved view whose Căn filter holds the text (stored and opened again), the finder the record opening uses (findByCode)
// the unit suggestions of ⌘K, and (round 2, t5) the `filter=` address the grid writes. The column filter, the address and the saved view filter the same column by «contains»
// on the code the row shows (Hỏi-3); the finder and ⌘K also read every active code and the bare number.
// «S1.03-0501» is the original code of the unit shown as «A-0501»: the address opens that unit's record, while its column
// filter keeps no row — the column reads the code it shows (finding t7 of round 1, carried to the evidence gate).
const UNIT_FIELD = "Listing.unitNumber";
const MATRIX: {
  typed: string;
  filter: string[];
  find: "mot" | "nhieu" | "khong";
  found: string[];
  suggest: string[];
  opens: string | null;
}[] = [
  {
    typed: "S1.01-0501",
    filter: ["r1"],
    find: "mot",
    found: ["r1"],
    suggest: ["S1.01-0501"],
    opens: "r1",
  },
  {
    typed: "s1.01-0501 ",
    filter: ["r1"],
    find: "mot",
    found: ["r1"],
    suggest: ["S1.01-0501"],
    opens: "r1",
  },
  {
    typed: "S1.01 – 0501",
    filter: ["r1"],
    find: "mot",
    found: ["r1"],
    suggest: ["S1.01-0501"],
    opens: "r1",
  },
  {
    typed: "0501",
    filter: ["r1", "r2", "r3"],
    find: "nhieu",
    found: ["r1", "r2", "r3"],
    suggest: ["S1.01-0501", "S1.02-0501", "A-0501"],
    opens: null,
  },
  {
    typed: "501",
    filter: ["r1", "r2", "r3"],
    find: "nhieu",
    found: ["r1", "r2", "r3"],
    suggest: ["S1.01-0501", "S1.02-0501", "A-0501"],
    opens: null,
  },
  { typed: "S1.03-0501", filter: [], find: "mot", found: ["r3"], suggest: ["A-0501"], opens: "r3" },
  { typed: "A-0501", filter: ["r3"], find: "mot", found: ["r3"], suggest: ["A-0501"], opens: "r3" },
  {
    typed: "LK01-01",
    filter: ["r4"],
    find: "mot",
    found: ["r4"],
    suggest: ["LK01-01"],
    opens: "r4",
  },
  {
    typed: "01",
    filter: ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"],
    find: "nhieu",
    found: ["r4", "r5"],
    suggest: ["LK01-01", "LK02-01", "S1.05-1201"],
    opens: null,
  },
  { typed: "ZZ", filter: [], find: "khong", found: [], suggest: [], opens: null },
];

describe("ma tran go x cho (E3)", () => {
  for (const cell of MATRIX)
    it(`«${cell.typed}» in every place`, () => {
      const column = filtered(cell.typed);
      if (cell.typed === "01" && JSON.stringify(column) !== JSON.stringify(cell.filter))
        throw new Error(`old view widened unexpectedly: ${column.join(",")}`);
      expect(column).toEqual(cell.filter);
      const address = inventoryOpeningFor(rows, { code: cell.typed });
      expect(ids(filterRows(rows, [unitColumn], address.filters))).toEqual(cell.filter);
      expect(address.recordId).toBe(cell.opens);
      // Round 2, finding t5: the `filter=` address, written by the grid and read back as the page does.
      const written = writeFilterAddress(new URLSearchParams(), { [UNIT_FIELD]: cell.typed }, [
        unitColumn,
      ]);
      const back = readFilterAddress(written.getAll(QUERY_WORD.filter), [unitColumn]);
      if (back.dropped !== 0 || back.filters[UNIT_FIELD] === undefined)
        throw new Error(`filter address lost the code: «${cell.typed}»`);
      expect(ids(filterRows(rows, [unitColumn], back.filters))).toEqual(cell.filter);
      const view = gridView(
        storedView({ filters: { [UNIT_FIELD]: cell.typed }, sort: [], grouped: false, hidden: [] }),
      );
      expect(ids(filterRows(rows, [unitColumn], view.filters))).toEqual(cell.filter);
      const found = findByCode(rows, cell.typed);
      if (cell.typed === "0501" && found.kind === "khong") throw new Error("bare number not found");
      expect(found.kind).toBe(cell.find);
      expect(ids(found.rows)).toEqual(cell.found);
      expect(
        searchSuggestions(rows, cell.typed)
          .filter((s) => s.kind === "unit")
          .map((s) => s.value),
      ).toEqual(cell.suggest);
    });
});

describe("cach viet (E10)", () => {
  it("reads a code whatever dash, spacing or case it is written with", () => {
    for (const typed of ["S1.01 – 0501", "S1.01—0501", "s1.01-0501", " S1.01 - 0501 "]) {
      const found = findByCode(rows, typed);
      if (found.kind !== "mot") throw new Error(`unit code not read: «${typed}»`);
      expect(ids(found.rows)).toEqual(["r1"]);
    }
    expect(filtered("S1.01 – 0501")).toEqual(["r1"]);
  });

  // Round 2, finding t6 (shape 5): the sweep is over every active code of every row the reader gave, each in every
  // spelling, through both the finder and ⌘K — not a few points.
  const spellings = (code: string) => [
    code,
    code.toLowerCase(),
    ` ${code} `,
    code.replace("-", " – "),
    code.replace("-", "—"),
    code.replace("-", " - "),
  ];
  const active = rows.flatMap((r) =>
    (r.findBy?.codes ?? []).map((code) => ({ id: r.id, code, shown: String(r[UNIT_FIELD]) })),
  );

  it("every active code, in every spelling, reaches its unit through the finder and ⌘K", () => {
    // Positive control: the sweep covers a company code and the original code behind it.
    if (!active.some((a) => a.code === "A-0501") || !active.some((a) => a.code === "S1.03-0501"))
      throw new Error("sweep lost the company code or its original code");
    for (const { id, code, shown } of active)
      for (const typed of spellings(code)) {
        const found = ids(findByCode(rows, typed).rows);
        if (!found.includes(id)) throw new Error(`unit code not read: «${typed}» for ${code}`);
        const twins = rows.filter((r) => r.findBy?.codes?.includes(code)).map((r) => r.id);
        expect(found).toEqual(twins);
        const suggested = searchSuggestions(rows, typed).filter((s) => s.kind === "unit");
        if (!suggested.some((s) => s.value === shown))
          throw new Error(`⌘K does not suggest «${shown}» for «${typed}»`);
      }
  });

  it("every bare number, with or without its leading zeros, reaches its units through the finder and ⌘K", () => {
    for (const r of rows) {
      const bare = r.findBy?.bare ?? "";
      if (bare === "") throw new Error(`row ${r.id} has no bare number`);
      for (const typed of [bare, bare.replace(/^0+/, "")]) {
        if (!ids(findByCode(rows, typed).rows).includes(r.id))
          throw new Error(`bare number not found: «${typed}» for ${r.id}`);
        const suggested = searchSuggestions(rows, typed).filter((s) => s.kind === "unit");
        if (!suggested.some((s) => s.value === r[UNIT_FIELD]))
          throw new Error(`⌘K does not suggest «${String(r[UNIT_FIELD])}» for «${typed}»`);
      }
    }
  });

  it("reads a bare number without its leading zero", () => {
    expect(ids(findByCode(rows, "501").rows)).toEqual(["r1", "r2", "r3"]);
  });

  it("finds by every active code and not by a retired one", () => {
    expect(ids(findByCode(rows, "A-0501").rows)).toEqual(["r3"]);
    // Positive control: the same row with the retired code still active finds it.
    const before = rows.map((r) =>
      r.id === "r3"
        ? { ...r, findBy: { codes: ["A-0501", "B-0501", "S1.03-0501"], bare: "0501" } }
        : r,
    );
    expect(ids(findByCode(before, "B-0501").rows)).toEqual(["r3"]);
    if (findByCode(rows, "B-0501").kind !== "khong") throw new Error("retired code still found");
    // Positive control for ⌘K too: while «B-0501» is active it suggests the unit.
    expect(
      searchSuggestions(before, "B-05")
        .filter((s) => s.kind === "unit")
        .map((s) => s.value),
    ).toEqual(["A-0501"]);
    expect(searchSuggestions(rows, "B-05")).toEqual([]);
  });

  it("tells two low-rise units with one code apart by their project", () => {
    const twins = searchSuggestions(rows, "LK01-04").filter((s) => s.kind === "unit");
    if (twins.length !== 2 || twins[0]!.project === twins[1]!.project)
      throw new Error("low-rise twins indistinguishable");
    expect(twins.map((s) => s.project)).toEqual([LOW_RISE, SECOND_LOW_RISE]);
    expect(twins.map((s) => s.buildings)).toEqual([[], []]);
  });

  // Round 1, finding t6: the palette keyed and valued its items by kind and code, so the two «LK01-04» were one item to
  // React and to the palette, and picking either filtered both projects and opened no record.
  it("gives low-rise twins two items, each going to its own unit", () => {
    const twins = searchSuggestions(rows, "LK01-04").filter((s) => s.kind === "unit");
    const keys = twins.map(suggestionKey);
    if (new Set(keys).size !== twins.length) throw new Error("low-rise twins indistinguishable");
    const hrefs = twins.map((s) => searchHref(s.kind, s.value, s.project));
    expect(new Set(hrefs).size).toBe(2);
    for (const [i, href] of hrefs.entries()) {
      const query = new URLSearchParams(href.split("?")[1]);
      const opening = inventoryOpeningFor(rows, {
        code: query.get("unit") ?? undefined,
        subdivision: query.get("subdivision") ?? undefined,
      });
      expect(opening.recordId).toBe(["r6", "r7"][i]);
      expect(ids(filterRows(rows, [unitColumn, projectColumn], opening.filters))).toEqual([
        ["r6", "r7"][i],
      ]);
    }
    // An apartment code keeps its address as before: the code only.
    expect(searchHref("unit", "S1.01-0501")).toBe("/inventory?unit=S1.01-0501");
  });
});

describe("khong lap toa (E4)", () => {
  const P = "[MAU] Dự án B";
  // Seven rows written ahead: the shown code, the building, what the card and the record title show beside the code.
  const TABLE: [string, string, string, string][] = [
    ["catalog low-rise", "LK01-01", "LK01", P],
    ["pending matched to it", "LK01-01", "LK01", P],
    ["pending, its own building text", "LK09-03", "lk09", P],
    ["pending, building is a name", "S1.01-0501", "Sapphire 1", `Sapphire 1 · ${P}`],
    ["no building", "LK05-02", "", P],
    ["company code not built on the building", "A-0501", "S1.01", `S1.01 · ${P}`],
    ["bare number", "1009", "A1.01", `A1.01 · ${P}`],
  ];

  it.each(TABLE)("%s", (_case, code, building, want) => {
    const got = placeBesideCode(code, building, P);
    if (got !== want && got === P) throw new Error("building dropped from code without building");
    if (got !== want && got.includes(building)) throw new Error("building repeats code");
    expect(got).toBe(want);
  });

  it("the phone card and the record title use the rule", () => {
    const headers = Object.fromEntries(
      INVENTORY_FIELDS.map((f) => [f, `H ${f}`]),
    ) as unknown as InventoryHeaders;
    const lk: GridRow = {
      id: "lk",
      "Listing.unitNumber": "LK01-01",
      "Listing.buildingName": "LK01",
      "Listing.subdivisionName": P,
      "Listing.standardStatus": "Active",
    };
    const title = listingRecord(headers).render(lk).title;
    if (title === "LK01-01 · LK01" || listingView(lk, headers).place.includes("LK01"))
      throw new Error("building repeats code");
    expect(title).toBe("LK01-01");
    expect(listingView(lk, headers).place).toBe(P);
    const kept = {
      ...lk,
      id: "a",
      "Listing.unitNumber": "A-0501",
      "Listing.buildingName": "S1.01",
    };
    expect(listingRecord(headers).render(kept).title).toBe("A-0501 · S1.01");
    expect(listingView(kept, headers).place).toBe(`S1.01 · ${P}`);
  });

  it("drops a building only at a whole part of the code", () => {
    expect(placeBesideCode("LK01-01", "LK0", P)).toBe(`LK0 · ${P}`);
    expect(placeBesideCode("1-05", "Toà 1", P)).toBe(P);
    expect(placeBesideCode("S1.01-0501", "S1.01", "")).toBe("");
  });
});

describe("ma hien (E1, E10)", () => {
  it("shows the newest company code, else the earliest original code, else the stored number", () => {
    expect(
      unitCodeOf("0501", { companyCodes: ["A-0501", "B-0501"], catalogCodes: ["S1.03-0501"] }),
    ).toEqual({
      shown: "A-0501",
      codes: ["A-0501", "B-0501", "S1.03-0501"],
      bare: "0501",
    });
    expect(unitCodeOf("01", { catalogCodes: ["LK01-01"] }).shown).toBe("LK01-01");
    // The catalog does not yet give codes (#351): the stored number, as before; never a code composed from the building.
    expect(unitCodeOf("0501", {})).toEqual({ shown: "0501", codes: [], bare: "0501" });
  });

  it("gives the same code on every read", () => {
    const read = () =>
      unitCodeOf("0501", { companyCodes: ["A-0501", "B-0501"], catalogCodes: ["S1.03-0501"] })
        .shown;
    if (read() !== read()) throw new Error("unit code not stable");
  });

  it("reads the bare number of a pending unit from its own code", () => {
    expect(pendingCodeOf("S1.0105.01")).toEqual({ shown: "S1.0105.01", codes: [], bare: "501" });
    // Not one of the eight apartment forms: no bare number, the code itself still finds it.
    expect(pendingCodeOf("S1.01-0501")).toEqual({ shown: "S1.01-0501", codes: [], bare: "" });
    expect(pendingCodeOf("LK09-03")).toEqual({ shown: "LK09-03", codes: [], bare: "03" });
    expect(pendingCodeOf("căn góc 7")).toEqual({ shown: "căn góc 7", codes: [], bare: "" });
  });

  it("puts the active codes and the bare number on the grid row, never as a column", () => {
    const [r] = inventoryRows({
      listings: [{ id: "l1", unitNumber: "A-0501" } as Listing],
      listingUnits: [{ listingId: "l1", upi: "u1" }],
      units: [{ upi: "u1", unitCodes: ["A-0501", "S1.03-0501"], bareNumber: "0501" }],
    });
    expect(r!.findBy).toEqual({ codes: ["A-0501", "S1.03-0501"], bare: "0501" });
    expect(r!["Listing.unitNumber"]).toBe("A-0501");
  });
});
