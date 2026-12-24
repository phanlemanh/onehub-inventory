// Row 3i (_acceptance/bang-hang-du-cot): the pure rules of the three new inventory columns — property type, floor and
// direction. The case names are the ones rang/chay.sh counts; each case also runs its own broken twin.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { FieldKey, TypedColumn } from "@/components/candidate/column-kind";
import type { GridRow, RegionPaste } from "@/components/candidate/data-region";
import type { CatalogAttributes, OwnAttributes } from "@/modules/listings/unit-attributes";
import { cellEditLabels } from "@/modules/listings/ui";
import {
  GRID_ATTRIBUTES,
  attributeCellFields,
  attributeCells,
  readSubType,
} from "@/modules/listings/ui/attribute-cells";
import { cellKeyOf, lockedReasons } from "@/modules/listings/ui/listing-cell-edit";
import { planPaste } from "@/modules/listings/ui/listing-paste";
import { UNIT_ATTRIBUTE_COPY } from "@/modules/listings/ui/unit-attribute-copy";
import { label } from "@/modules/company-config";

import { ATTRIBUTE_WORDS as WORDS } from "../src/app/(app)/unit-attribute-words";

import { changedSince, gridsWithoutLabels, observeGrids } from "./support/luoi-khac-quan-sat";

/** Every grid as it stood when row BH-6 opened; its own test held it on main until this row (tests/support). */
const BEFORE = JSON.parse(
  readFileSync(new URL("./support/luoi-khac-goc.json", import.meta.url), "utf8"),
) as Record<string, Record<string, unknown>>;

/** The three columns this row gives a filter of their own: they are what changes. */
const NEW_COLUMNS = ["Unit.propertySubType", "Unit.floor", "Unit.directionFaces"].map(
  (field) => `inventory|${field}`,
);

/** What each observed property is called in a red line. */
const SAID: Readonly<Record<string, string>> = {
  cells: "chữ ô",
  options: "danh sách lọc",
  sorted: "thứ tự xếp",
  groups: "nhóm",
  widthCh: "bề rộng",
  fitted: "bề rộng",
  full: "bề rộng",
  chip: "chữ chip",
  address: "địa chỉ",
};

function changedOldColumns(now: Record<string, Record<string, unknown>>): string[] {
  const keys = Object.keys(BEFORE).filter((key) => !NEW_COLUMNS.includes(key));
  const lines = keys.flatMap((key) => {
    const at = `cot-cu-giu-nguyen: ${key.replaceAll("|", " › ")}`;
    const seen = now[key];
    if (!seen) return [`${at} không còn được quan sát`];
    return Object.keys(SAID)
      .filter((what) => JSON.stringify(BEFORE[key]?.[what]) !== JSON.stringify(seen[what]))
      .map((what) => `${at} đổi ${SAID[what]}`);
  });
  return [...new Set(lines)];
}

describe("the shared grid", () => {
  it("cot-cu-giu-nguyen: a column that declares nothing new shows, lists, sorts, sizes and writes as before", () => {
    expect(changedOldColumns(observeGrids())).toEqual([]);
    const old = Object.keys(BEFORE).filter((key) => !NEW_COLUMNS.includes(key));
    const count = (grid: string) => old.filter((key) => key.startsWith(`${grid}|`)).length;
    expect(["inventory", "contacts", "sent", "companyField"].map(count)).toEqual([15, 7, 6, 5]);

    // What the three columns' own filter changes, and nothing else: how a floor and a direction are listed and said.
    const real = new Map(gridsWithoutLabels()["inventory"]!.map((c) => [c.field, c]));
    const asBuilt = (column: TypedColumn) => real.get(column.field) ?? column;
    expect(changedSince(BEFORE, observeGrids(asBuilt)).toSorted()).toEqual([
      "luoi-khac-giu-nguyen: inventory › Unit.directionFaces đổi chip",
      "luoi-khac-giu-nguyen: inventory › Unit.directionFaces đổi options",
      "luoi-khac-giu-nguyen: inventory › Unit.floor đổi chip",
    ]);
    // Broken twins of taking the filter off: a fourth column that declares one, and one of the three that changes in
    // another way, are both still named by the older table.
    const fourth = (column: TypedColumn): TypedColumn =>
      column.field === "Listing.buildingName"
        ? { ...column, filterBy: { as: "choice", order: [] } }
        : column;
    expect(changedSince(BEFORE, observeGrids(fourth))).toContain(
      "luoi-khac-giu-nguyen: inventory › Listing.buildingName đổi options",
    );
    const wider = (column: TypedColumn): TypedColumn =>
      column.field === "Unit.floor" ? { ...column, markRoomCh: 3.5 } : column;
    expect(changedSince(BEFORE, observeGrids(wider))).toEqual([
      "luoi-khac-giu-nguyen: inventory › Unit.floor đổi fitted",
      "luoi-khac-giu-nguyen: inventory › Unit.floor đổi full",
    ]);

    // One of the three whose cells say other words is named by its cells.
    const otherWords = (column: TypedColumn): TypedColumn =>
      column.field === "Unit.directionFaces" ? { ...column, valueLabels: {} } : column;
    expect(changedSince(BEFORE, observeGrids(otherWords))).toContain(
      "luoi-khac-giu-nguyen: inventory › Unit.directionFaces đổi cells",
    );

    // Broken twin: room for a mark on every column. Each of the thirty-three is named.
    const roomy = (column: TypedColumn): TypedColumn => ({ ...column, markRoomCh: 3.5 });
    const red = changedOldColumns(observeGrids(roomy));
    for (const key of old)
      expect(red).toContain(`cot-cu-giu-nguyen: ${key.replaceAll("|", " › ")} đổi bề rộng`);
    // A column gone from a grid is named too.
    const { "contacts|custom.phone": _gone, ...short } = BEFORE;
    expect(changedOldColumns(short)).toEqual([
      "cot-cu-giu-nguyen: contacts › custom.phone không còn được quan sát",
    ]);
  });
});

// ---- E7: pasting a block into the three columns ----------------------------------------------------------------------

const TYPE = "Unit.propertySubType";
const FLOOR = "Unit.floor";
const DIRECTION = "Unit.directionFaces";
const PASTE_HEADERS: Readonly<Record<string, string>> = {
  [TYPE]: "Loại hình",
  [FLOOR]: "Tầng",
  [DIRECTION]: "Hướng",
};
const PASTE_LABELS = cellEditLabels((concept, transaction) => label(concept, { transaction }));
const cellFields = new Map<string, ReturnType<typeof attributeCellFields>[number]>(
  attributeCellFields(GRID_ATTRIBUTES, WORDS).map((f) => [cellKeyOf(f), f]),
);
const LOCK_WORDS = { subTypes: WORDS.subTypes, typeHeader: "Loại hình", floorHeader: "Tầng" };

/** A row of the grid as the inventory draws it: the effective cells, and the locks of its status and its type. */
function rowOf(
  catalog: CatalogAttributes,
  { own = {}, status = "Active" }: { own?: OwnAttributes; status?: string } = {},
): GridRow {
  const row = {
    id: "id-A",
    "Listing.unitNumber": "A",
    "Listing.standardStatus": status,
    ...attributeCells(own, catalog),
  } as unknown as GridRow;
  return { ...row, locked: lockedReasons(row, [...cellFields.keys()], LOCK_WORDS) };
}
function pasted(row: GridRow, cells: readonly (readonly [string, string])[], words = WORDS) {
  const region = {
    cells: cells.map(([field, raw]) => ({
      row,
      field,
      raw,
      open: !row.locked?.[field as FieldKey],
    })),
    beyond: { rows: 0, columns: 0 },
  } as unknown as RegionPaste;
  return planPaste(
    region,
    PASTE_LABELS,
    (field) => PASTE_HEADERS[field] ?? field,
    [],
    new Map(),
    undefined,
    { fields: cellFields, words },
  );
}
/** What the preview says of one pasted cell: the value it takes, the reason it is left out, or that nothing changes. */
function said(plan: ReturnType<typeof planPaste>, field: string): string {
  const id = `id-A|${field}`;
  const line = plan.changes.find((c) => c.id === id);
  if (line) return `đổi ${line.from} → ${line.to}`;
  const out = plan.skipped.find((c) => c.id === id);
  if (out) return `bỏ: ${out.why}`;
  const bad = plan.wrong.find((c) => c.id === id);
  return bad ? `chưa hiểu: ${bad.why}` : "như cũ";
}

describe("pasting into the three columns (E7)", () => {
  const APARTMENT = { propertySubType: "Condominium", floor: "9", directionFaces: "Bắc" };
  const apartment = () => rowOf(APARTMENT);
  const notListed = UNIT_ATTRIBUTE_COPY.problem("directionFaces", "not-an-option", "x");
  const badFloor = (raw: string) =>
    `chưa hiểu: ${UNIT_ATTRIBUTE_COPY.problem("floor", "not-a-floor", raw)}`;

  it("doc-o-dan: each pasted word is the value of its column or is left out with why, as written before the code", () => {
    const TABLE: readonly (readonly [
      raw: string,
      type: string,
      floor: string,
      direction: string,
    ])[] = [
      ["Nhà phố", "đổi Căn hộ → Nhà phố", badFloor("Nhà phố"), `chưa hiểu: ${notListed}`],
      ["NHÀ PHỐ", "đổi Căn hộ → Nhà phố", badFloor("NHÀ PHỐ"), `chưa hiểu: ${notListed}`],
      ["nha pho", "đổi Căn hộ → Nhà phố", badFloor("nha pho"), `chưa hiểu: ${notListed}`],
      ["15a", `chưa hiểu: ${notListed}`, "đổi 9 → 15A", `chưa hiểu: ${notListed}`],
      ["07", `chưa hiểu: ${notListed}`, badFloor("07"), `chưa hiểu: ${notListed}`],
      ["dong nam", `chưa hiểu: ${notListed}`, badFloor("dong nam"), "đổi Bắc → Đông Nam"],
      ["Đông Đông", `chưa hiểu: ${notListed}`, badFloor("Đông Đông"), `chưa hiểu: ${notListed}`],
      ["  ", "như cũ", "như cũ", "như cũ"],
    ];
    for (const [raw, type, floor, direction] of TABLE) {
      const one = (field: string) => said(pasted(apartment(), [[field, raw]]), field);
      expect([raw, one(TYPE), one(FLOOR), one(DIRECTION)]).toEqual([raw, type, floor, direction]);
    }
    // What is written is the code of the type, the floor and the direction as the catalog writes them.
    const plan = pasted(apartment(), [
      [DIRECTION, "dong nam"],
      [FLOOR, "15a"],
    ]);
    expect([...plan.writes.values()].map((w) => w.change)).toEqual([
      { field: "unitAttributes", directionFaces: "Đông Nam" },
      { field: "unitAttributes", floor: "15A" },
    ]);
    expect([...pasted(apartment(), [[TYPE, "đất"]]).writes.values()].map((w) => w.change)).toEqual([
      { field: "unitAttributes", propertySubType: "Unimproved Land" },
    ]);
    // A sold unit keeps all three, with the words of its lock.
    const sold = rowOf(APARTMENT, { status: "Closed" });
    for (const [field, raw] of [
      [TYPE, "Nhà phố"],
      [FLOOR, "12"],
      [DIRECTION, "Nam"],
    ] as const)
      expect(said(pasted(sold, [[field, raw]]), field)).toBe(
        `bỏ: ${sold.locked![field as FieldKey]}`,
      );
    // Two types shown with one word: neither is guessed.
    const twins = {
      ...WORDS,
      subTypes: { ...WORDS.subTypes, Townhouse: "Nhà", "Single Family Residence": "nhà" },
    };
    expect(readSubType("nhà", twins)).toEqual({ ok: false, problem: "not-an-option" });
    expect(said(pasted(apartment(), [[TYPE, "Nhà"]], twins), TYPE)).toBe(`chưa hiểu: ${notListed}`);
  });

  it("dan-loai-va-tang: a floor is judged by the type the row has once the paste is in, whatever the order of the columns", () => {
    const noFloor = "bỏ: Nhà phố không có Tầng.";
    const pickType = "bỏ: Chọn Loại hình trước.";
    const townhouse = { propertySubType: "Townhouse" };
    const CASES: readonly (readonly [string, CatalogAttributes, string | null, string])[] = [
      ["căn hộ, dán Nhà phố", APARTMENT, "Nhà phố", noFloor],
      ["nhà phố, dán Căn hộ", townhouse, "Căn hộ", "đổi — → 12"],
      ["nhà phố, chỉ dán tầng", townhouse, null, noFloor],
      ["chưa rõ, chỉ dán tầng", {}, null, pickType],
      ["chưa rõ, loại lạ", {}, "xyz", pickType],
      ["căn hộ, loại lạ", APARTMENT, "xyz", "đổi 9 → 12"],
      ["căn hộ, dán lại Căn hộ", APARTMENT, "Căn hộ", "đổi 9 → 12"],
    ] as never;
    for (const [name, catalog, type, floor] of CASES) {
      const cells: [string, string][] = [
        ...(type === null ? [] : [[TYPE, type] as [string, string]]),
        [FLOOR, "12"],
      ];
      for (const order of [cells, cells.toReversed()])
        expect([name, said(pasted(rowOf(catalog), order), FLOOR)]).toEqual([name, floor]);
    }
    // The floor that waits for the type says so, and the type is written first whatever the order.
    const both = pasted(rowOf(townhouse), [
      [FLOOR, "12"],
      [TYPE, "Căn hộ"],
    ]);
    expect([...both.writes.keys()]).toEqual([`id-A|${TYPE}`, `id-A|${FLOOR}`]);
    expect(both.writes.get(`id-A|${FLOOR}`)?.needs).toBe(`id-A|${TYPE}`);
    // A floor that stands on its own waits for nothing.
    expect(
      pasted(rowOf(APARTMENT), [
        [TYPE, "xyz"],
        [FLOOR, "12"],
      ]).writes.get(`id-A|${FLOOR}`)?.needs,
    ).toBeUndefined();
    // The same floor on a unit that becomes a townhouse is left out too, not counted as unchanged.
    expect(
      said(
        pasted(rowOf(APARTMENT), [
          [TYPE, "Nhà phố"],
          [FLOOR, "9"],
        ]),
        FLOOR,
      ),
    ).toBe(noFloor);
    // A sold townhouse says it is sold, for both.
    const sold = rowOf(townhouse, { status: "Closed" });
    const closed = pasted(sold, [
      [TYPE, "Căn hộ"],
      [FLOOR, "12"],
    ]);
    expect([said(closed, TYPE), said(closed, FLOOR)]).toEqual([
      `bỏ: ${sold.locked![TYPE as FieldKey]}`,
      `bỏ: ${sold.locked![FLOOR as FieldKey]}`,
    ]);
    expect(said(closed, FLOOR)).toContain("giữ nguyên như lúc bán");
  });
});
