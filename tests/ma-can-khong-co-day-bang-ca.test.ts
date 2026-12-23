// Row DT-9 (ma-can-khong-co-day), the table «kind of unit × screen»: an apartment, a low-rise unit in a row, one in no row
// (in a complex, and in a project alone), and units waiting for the catalog, each read on every screen that names a unit.
// Filter of _acceptance/ma-can-khong-co-day/rang/chay.sh: «bang ca» — E8. Every cell is written by hand; besides, no cell
// may hold an empty part: a loose separator, a stray space, «null» or «undefined». Sample names and codes only: [MAU].
import { describe, expect, it } from "vitest";

import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { placesOf, recordsOf, rowsOf, searchRowsOf } from "@/app/(app)/inventory-view";
import { groupRows } from "@/components/candidate/grid-view";
import type { Listing } from "@/generated/ontology";
import type { InventoryData, InventoryUnitRead } from "@/modules/listings";
import { askListAgentMessage } from "@/modules/listings/messages";
import { ENTRY_COPY } from "@/modules/listings/ui/entry-copy";
import { geoTree, type GeoNode } from "@/modules/listings/ui/geo-tree";
import {
  COMPLEX_FIELD,
  findByCode,
  INVENTORY_FIELDS,
  INVENTORY_GROUP_BY,
  inventoryColumns,
  placeGroupOf,
  searchSuggestions,
  type InventoryHeaders,
} from "@/modules/listings/ui/inventory-rows";
import { suggestionText } from "@/modules/listings/ui/record-parts/draft-suggest";
import { listingView } from "@/modules/listings/ui/listing-record";
import { unitNameOf } from "@/modules/workspace/ui/today-screen";

const HEADERS = {
  ...Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])),
  [COMPLEX_FIELD]: COMPLEX_FIELD,
} as unknown as InventoryHeaders;

const P = "[MAU] Dự án P";
const A = "[MAU] Khu A";

/** Each kind: its unit as the inventory read gives it, and by hand what each screen says of it. */
const KINDS: Record<
  string,
  {
    unit: Omit<InventoryUnitRead, "upi">;
    waiting?: true;
    /** The place on the phone card and in the record's title. */
    card: string;
    group: string;
    search: string;
    today: string;
    ask: string;
    /** The sender's own line in «Gửi cho khách». */
    sender: string;
    /** The place line of the customer's text; null: no place line. */
    customer: string | null;
    /** The draft's suggestion when the code is typed again. */
    draft: string;
  }
> = {
  apartment: {
    unit: {
      unitNumber: "S1.02-0803",
      bareNumber: "0803",
      unitCodes: ["S1.02-0803"],
      buildingName: "S1.02",
      subdivisionName: P,
      complexName: A,
      propertySubType: "Condominium",
    },
    card: P,
    group: "S1.02",
    search: "S1.02-0803 · S1.02",
    today: "S1.02 · S1.02-0803",
    ask: "Hỏi về căn S1.02-0803 · S1.02",
    sender: "S1.02-0803 · S1.02",
    customer: `Toà S1.02 · Dự án ${P}`,
    draft: `S1.02-0803 · S1.02 · ${A}`,
  },
  "in a row": {
    unit: {
      unitNumber: "LK01-05",
      bareNumber: "05",
      unitCodes: ["LK01-05"],
      buildingName: "LK01",
      subdivisionName: P,
      complexName: A,
      propertySubType: "Townhouse",
    },
    card: P,
    group: "LK01",
    search: `LK01-05 · ${P}`,
    today: "LK01 · LK01-05",
    ask: "Hỏi về căn LK01-05 · LK01",
    sender: "LK01-05 · LK01",
    customer: `Toà LK01 · Dự án ${P}`,
    draft: `LK01-05 · LK01 · ${A}`,
  },
  "in no row": {
    unit: {
      unitNumber: "MauDuAn-LK-9M-101",
      bareNumber: "101",
      unitCodes: ["MauDuAn-LK-9M-101"],
      subdivisionName: P,
      complexName: A,
      propertySubType: "Townhouse",
    },
    card: `${A} · ${P}`,
    group: A,
    search: `MauDuAn-LK-9M-101 · ${P}`,
    today: "MauDuAn-LK-9M-101",
    ask: "Hỏi về căn MauDuAn-LK-9M-101",
    sender: "MauDuAn-LK-9M-101",
    customer: `Dự án ${P}`,
    draft: `MauDuAn-LK-9M-101 · ${A}`,
  },
  "in no row, no complex": {
    unit: {
      unitNumber: "S9.07",
      bareNumber: "07",
      unitCodes: ["S9.07"],
      subdivisionName: P,
      propertySubType: "Townhouse",
    },
    card: P,
    group: P,
    search: `S9.07 · ${P}`,
    today: "S9.07",
    ask: "Hỏi về căn S9.07",
    sender: "S9.07",
    customer: `Dự án ${P}`,
    draft: `S9.07 · ${P}`,
  },
  "waiting, with a project": {
    unit: { unitNumber: "MT-CHUA-CO-01", buildingName: "", subdivisionName: P },
    waiting: true,
    card: P,
    group: P,
    search: "MT-CHUA-CO-01",
    today: "MT-CHUA-CO-01",
    ask: "Hỏi về căn MT-CHUA-CO-01",
    sender: "MT-CHUA-CO-01",
    customer: `Dự án ${P}`,
    draft: `MT-CHUA-CO-01 · Căn chờ khớp · ${P}`,
  },
  "waiting, no project": {
    unit: { unitNumber: "MT-CHUA-RO-01", buildingName: "" },
    waiting: true,
    card: "",
    group: "",
    search: "MT-CHUA-RO-01",
    today: "MT-CHUA-RO-01",
    ask: "Hỏi về căn MT-CHUA-RO-01",
    sender: "MT-CHUA-RO-01",
    customer: null,
    draft: "MT-CHUA-RO-01 · Căn chờ khớp",
  },
};

const NAMES = Object.keys(KINDS);
const DATA: InventoryData = {
  current: NAMES.map((id) => {
    const u = KINDS[id]!.unit;
    // As inventory-read.ts writes the unit's names on its listing.
    return {
      id,
      companyId: "company",
      version: 1,
      standardStatus: "Active",
      legalStatus: "SPA",
      occupantType: "Vacant",
      listPrice: 4_000_000_000,
      unitNumber: u.unitNumber,
      buildingName: u.buildingName ?? "",
      ...(u.subdivisionName ? { subdivisionName: u.subdivisionName } : {}),
      ...(u.complexName ? { complexName: u.complexName } : {}),
    } as unknown as Listing;
  }),
  earlier: [],
  listingUnits: NAMES.map((id) => ({ listingId: id, upi: `upi ${id}` })),
  units: NAMES.map((id) => ({ ...KINDS[id]!.unit, upi: `upi ${id}` })),
  waiting: Object.fromEntries(
    NAMES.filter((id) => KINDS[id]!.waiting).map((id) => [`upi ${id}`, {}]),
  ),
  keepers: {},
};
const ROWS = rowsOf(DATA);
const rowOf = (id: string) => ROWS.find((r) => r.id === id)!;
const listingOf = (id: string) => DATA.current.find((l) => l.id === id)!;

/** An empty part left in what a person reads. */
const EMPTY_PART = /^\s|\s$|^·|·$|·\s*·|\bnull\b|\bundefined\b/;

describe("bang ca (E8)", () => {
  const send = inventorySendInput(DATA.current, ROWS);
  const groups = groupRows(
    ROWS,
    inventoryColumns(HEADERS).find((c) => c.field === INVENTORY_GROUP_BY)!,
    placeGroupOf(ROWS),
  );
  const suggested = (id: string) => {
    const code = KINDS[id]!.unit.unitNumber;
    const [first] = searchSuggestions(searchRowsOf(ROWS) as never, code);
    return ENTRY_COPY.inBuildings(
      first!.value,
      first!.project ? [first!.project] : first!.buildings,
    );
  };
  const draftOf = (id: string) => {
    const { unit, waiting } = KINDS[id]!;
    return suggestionText({
      kind: "unit",
      key: id,
      unit: waiting
        ? {
            kind: "pending",
            pendingId: id,
            rawCode: unit.unitNumber,
            ...(unit.subdivisionName
              ? { project: { name: unit.subdivisionName, source: "catalog" } }
              : {}),
          }
        : { ...unit, kind: "unit", unitKey: id, upi: id, subdivisionName: unit.subdivisionName! },
    } as never);
  };
  const customerPlace = (id: string) => {
    const lines = send.units[id]!.copyText!.split("\n");
    expect(lines.join("\n"), `customer text of «${id}»`).not.toMatch(
      /·\s*·|(^|\n)\s*·|·\s*(\n|$)|\n\n/,
    );
    return lines.find((x) => /Dự án|Toà/.test(x)) ?? null;
  };

  const SCREENS: Record<
    string,
    [read: (id: string) => string | null, want: (id: string) => string | null]
  > = {
    card: [(id) => listingView(rowOf(id), HEADERS).place, (id) => KINDS[id]!.card],
    group: [
      (id) => groups.find((g) => g.rows.some((r) => r.id === id))!.label,
      (id) => KINDS[id]!.group,
    ],
    search: [suggested, (id) => KINDS[id]!.search],
    today: [(id) => unitNameOf(listingOf(id)), (id) => KINDS[id]!.today],
    ask: [
      (id) =>
        askListAgentMessage(
          {
            id,
            unitNumber: KINDS[id]!.unit.unitNumber,
            buildingName: recordsOf(DATA, new Date("2026-12-22T00:00:00Z"))[id]!.unit.buildingName,
          },
          "Căn",
          "https://example.test",
        ).text,
      (id) => KINDS[id]!.ask,
    ],
    sender: [
      (id) => [send.units[id]!.code, send.units[id]!.building].filter(Boolean).join(" · "),
      (id) => KINDS[id]!.sender,
    ],
    customer: [customerPlace, (id) => KINDS[id]!.customer],
    draft: [draftOf, (id) => KINDS[id]!.draft],
  };

  it.each(Object.keys(SCREENS))("bang ca: %s names every kind of unit", (screen) => {
    const [read, want] = SCREENS[screen]!;
    const said = Object.fromEntries(NAMES.map((id) => [id, read(id)]));
    expect(said).toEqual(Object.fromEntries(NAMES.map((id) => [id, want(id)])));
    for (const [id, text] of Object.entries(said))
      expect(text ?? "", `empty part on ${screen} of «${id}»`).not.toMatch(EMPTY_PART);
  });

  it("bang ca: the tree counts every kind once at each place above it", () => {
    const tree = geoTree(ROWS, placesOf(DATA));
    const all: GeoNode[] = [];
    const walk = (nodes: readonly GeoNode[]) =>
      nodes.forEach((n) => {
        all.push(n);
        walk(n.children);
      });
    walk(tree);
    const count = Object.fromEntries(all.map((n) => [n.name, n.count]));
    // P: every kind but the waiting unit of no project; A: the apartment, the unit in a row and the one in none.
    expect(count).toEqual({ [P]: 5, [A]: 3, "S1.02": 1, LK01: 1 });
  });

  it("bang ca: every kind is found by its whole code, and by its bare number when it has one", () => {
    for (const id of NAMES) {
      const { unit } = KINDS[id]!;
      expect(findByCode(ROWS, unit.unitNumber), `code of «${id}»`).toMatchObject({
        kind: "mot",
        rows: [{ id }],
      });
      if (unit.bareNumber)
        expect(findByCode(ROWS, unit.bareNumber), `number of «${id}»`).toMatchObject({
          kind: "mot",
          rows: [{ id }],
        });
    }
  });

  it("bang ca: the check on empty parts sees each of them", () => {
    for (const bad of ["LK · ", " · LK", "LK ·  · P", "LK null", "undefined", " LK"])
      expect(bad).toMatch(EMPTY_PART);
    for (const good of ["LK01-05 · LK01", "", P]) expect(good).not.toMatch(EMPTY_PART);
  });
});
