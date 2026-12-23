// Row DT-9 (ma-can-khong-co-day), the parts that need no database: a low-rise unit whose project has no rows. Filters of
// _acceptance/ma-can-khong-co-day/rang/chay.sh:
//   «tep dung», «tep sai» — E1: the catalog file's root list `units`, on files written beforehand;
//   «doc ma»         — E2: how a typed code is written before it is compared, and that no new code pattern is read;
//   «doan loai hinh» — E8: the subtype guess reads a project that has a unit without a row.
//   «doc danh muc»   — the catalog's readers give such a unit with no building at all, never an empty one.
// Sample codes and names only: [MAU].
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { readCatalogFile, type CatalogFileError } from "@/modules/catalog/catalog-file";
import { mintKey } from "@/modules/catalog/keys";
import { resolveUnitCode } from "@/modules/catalog/resolve";
import { readLowRiseCode, readUnitCode, tidyCode } from "@/modules/catalog/unit-code";
import { checkCatalogHierarchy, sampleCatalog, type SampleCatalog } from "@/modules/catalog/sample";
import { readCatalogUnits, readUnitsAround } from "@/modules/catalog/read-units";
import { guessAround, type UnitAroundRead } from "@/modules/listings/field-set";

describe("doan loai hinh (E8)", () => {
  // One unit stands in no row: its building is absent, as read-units.ts reads it.
  const AROUND: readonly UnitAroundRead[] = [
    { subdivisionKey: "mau-chung", propertySubType: "Townhouse" },
    { subdivisionKey: "mau-chung", buildingName: "LK01", propertySubType: "Townhouse" },
    { subdivisionKey: "mau-lan", propertySubType: "Single Family Residence" },
    { subdivisionKey: "mau-lan", buildingName: "LK01", propertySubType: "Townhouse" },
  ];

  /** The guess, or the pinned message when it cannot be made. */
  const guess = (project: string, building: string | null) => {
    try {
      return guessAround(AROUND, project, building);
    } catch {
      throw new Error("subtype guess fails on a unit without a building");
    }
  };

  it("doan loai hinh: a project with a unit without a row still gives the subtype its units share", () => {
    expect(guess("mau-chung", "LK99")).toEqual({ value: "Townhouse", from: "project" });
    expect(guess("mau-chung", null)).toEqual({ value: "Townhouse", from: "project" });
  });

  it("doan loai hinh: a waiting unit with a building never takes the unit without one for its row", () => {
    expect(guess("mau-lan", "LK01")).toEqual({ value: "Townhouse", from: "stack" });
    expect(guess("mau-lan", "LK99")).toBeNull();
    // A name that reads like «no building» is a name.
    expect(guess("mau-lan", "undefined")).toBeNull();
  });
});

describe("doc danh muc", () => {
  const answering = (row: Record<string, unknown>) => ({ query: async () => ({ rows: [row] }) });

  it("doc danh muc: a unit without a row is read with no building, not an empty one", async () => {
    const [unit] = await readCatalogUnits(
      answering({
        upi: "urn:onehub:upi:mau-1",
        unit_number: "101",
        building_name: null,
        floor: null,
        living_area: null,
        bedrooms_total: null,
        direction_faces: null,
        property_sub_type: "Townhouse",
        subdivision_name: "[MAU] Một",
        complex_name: null,
      }),
      ["urn:onehub:upi:mau-1"],
    );
    expect(unit).not.toHaveProperty("buildingName");
    const [around] = await readUnitsAround(
      answering({ subdivision_key: "mau-mot", building_name: null, property_sub_type: null }),
      ["mau-mot"],
    );
    expect(around).toEqual({ subdivisionKey: "mau-mot", propertySubType: null });
  });

  it("doc danh muc: the hierarchy check takes a low-rise unit without a row and names a wrong one", () => {
    const base = sampleCatalog();
    const project = base.subdivisions[0]!.slug;
    const with1 = (over: Partial<SampleCatalog["units"][number]>): SampleCatalog => ({
      ...base,
      units: [
        {
          unitKey: `unt_${"0".repeat(26)}`,
          upi: "mau-1",
          subdivisionKey: project,
          unitNumber: "101",
          propertyType: "Residential",
          propertySubType: "Townhouse",
          ...over,
        },
      ],
    });
    expect(checkCatalogHierarchy(with1({}))).toEqual([]);
    expect(checkCatalogHierarchy(with1({ propertySubType: "Condominium" }))).toEqual([
      "căn hộ không có toà: mau-1",
    ]);
    expect(checkCatalogHierarchy(with1({ subdivisionKey: "khong-co" }))).toEqual([
      "căn không thuộc dự án: mau-1",
    ]);
    expect(checkCatalogHierarchy(with1({ complexKey: "khong-co" }))).toEqual([
      "căn và phân khu khác dự án: mau-1",
    ]);
  });
});

// ---- E1: the catalog file -------------------------------------------------------------------------------------------

const FIXTURES = join(__dirname, "fixtures", "danh-muc");
const fixture = (name: string): unknown =>
  JSON.parse(readFileSync(join(FIXTURES, `${name}.json`), "utf8"));

/** Reads a parsed catalog file with keys minted in order, as the load command mints them. */
function read(json: unknown) {
  let n = 0;
  return readCatalogFile(json, "danh-muc/mau.json", {
    mint: (prefix) =>
      mintKey(prefix, 1_800_000_000_000, String(++n).padStart(16, "0").split("").map(Number)),
    firstSeen: "2026-12-22T00:00:00.000Z",
  });
}

const PROJECT = "mau-thoi-dai";
// The answer for khong-co-day.json, written from the file by hand: original code, UPI, number, complex, type, subtype.
const ROWLESS = [
  [
    "MauThoiDai-LK-9M-101",
    "mauthoidai-lk-9m-101",
    "101",
    "mau-thoi-dai-a",
    "Attached",
    "Townhouse",
  ],
  [
    "MauThoiDai-LK-9M-102",
    "mauthoidai-lk-9m-102",
    "102",
    "mau-thoi-dai-a",
    "Shophouse",
    "Townhouse",
  ],
  [
    "MauThoiDai-BT-12-05",
    "mauthoidai-bt-12-05",
    "12-05",
    "mau-thoi-dai-b",
    "Detached",
    "Single Family Residence",
  ],
  ["LK-101", "lk-101", "101", undefined, "Quad", "Single Family Residence"],
  ["LK9M-101", "lk9m-101", "101", undefined, "SemiDetached", "Single Family Residence"],
  ["S1.07", "s1.07", "07", undefined, "Attached", "Townhouse"],
  ["77a", "77a", "77A", undefined, "Attached", "Townhouse"],
] as const;

describe("tep dung (E1)", () => {
  it("tep dung: every unit of the root list is read with no row, its code kept letter for letter", () => {
    const got = read(fixture("khong-co-day"));
    if (!got.ok) throw new Error(`good file refused: ${JSON.stringify(got.errors)}`);
    const { catalog } = got;
    const codeOf = new Map(catalog.aliases.map((a) => [a.objectKey, a.value]));
    const rowless = catalog.units.filter((u) => u.buildingKey === undefined);
    expect(
      rowless.map((u) => [
        codeOf.get(u.unitKey),
        u.upi,
        u.unitNumber,
        u.complexKey,
        u.lowRiseType,
        u.propertySubType,
      ]),
    ).toEqual(
      ROWLESS.map(([code, upi, ...rest]) => [
        `${PROJECT}/${code}`,
        `urn:onehub:upi:${PROJECT}-${upi}`,
        ...rest,
      ]),
    );
    for (const u of rowless) {
      expect(u).not.toHaveProperty("buildingName");
      expect(u).not.toHaveProperty("floor");
      expect(u.subdivisionKey).toBe(PROJECT);
      expect(u.propertyType).toBe("Residential");
    }
    expect(rowless[0]).toMatchObject({
      stories: 4,
      finishLevel: "Shell",
      lotPosition: "Corner",
      livingArea: 90.5,
    });
    expect(rowless[1]).not.toHaveProperty("stories");
    // The one row of the file is read as before, and no other building is made.
    expect(catalog.buildings.map((b) => b.buildingName)).toEqual(["LK01"]);
    expect(got.units).toBe(8);
  });

  it("tep dung: a project with no complex and no row is a right file", () => {
    const got = read({
      project: { slug: PROJECT, name: "[MAU] Thời Đại" },
      complexes: [],
      rows: [],
      units: [{ code: "LK-9M-101", number: "101", type: "Attached" }],
    });
    expect(got).toMatchObject({ ok: true, units: 1 });
  });

  it("tep dung: a file without the root list reads as it did, unit for unit", () => {
    const old = fixture("dung-hai-phan-khu") as Record<string, unknown>;
    const got = read(old);
    expect(got).toMatchObject({ ok: true, units: 6 });
    expect(read({ ...old, units: [] })).toEqual(got);
  });
});

describe("tep sai (E1)", () => {
  /** The refusals of a bad file; the pinned message when the reader takes it. */
  const refusals = (name: string, accepted: string): readonly CatalogFileError[] => {
    const got = read(fixture(`khong-co-day-${name}`));
    if (got.ok) throw new Error(accepted);
    return got.errors;
  };

  it.each([
    [
      "so-lech",
      "units[1].number",
      "number is not the end of the code",
      "number is not the end of the code accepted",
    ],
    ["hoa-thuong", "units[1]", "duplicate unit", "same code in two cases accepted"],
    ["trung-day", "units[0]", "duplicate unit", "code of a unit in a row accepted"],
    ["trung-ten-day", "units[0]", "duplicate unit", "code of a row accepted"],
    ["phan-khu-la", "units[0].complex", "value not allowed", "unknown complex accepted"],
    ["gach-cheo", "units[0].code", "bad unit code", "code with a slash accepted"],
    ["cot-la", "units[0].note", "column not allowed", "unknown column accepted"],
    ["co-tang", "units[0]", "low-rise unit has a floor", "floor accepted"],
    ["khong-du-an", "project", "value not allowed", "unit without a project accepted"],
  ])("tep sai: %s is refused at %s: %s", (name, at, reason, accepted) => {
    expect(refusals(name, accepted)).toEqual([{ at, reason }]);
  });
});

// ---- E2: codes ------------------------------------------------------------------------------------------------------

describe("doc ma (E2)", () => {
  // How each code reads today, as an apartment (tower/floor/stack), as a row and number, or not at all.
  const READS: readonly (readonly [code: string, reads: string | null])[] = [
    ["B12-07-08", "B12/7/08"],
    ["Q12A-17-05A", "Q12A/17/05A"],
    ["S1.05.06", "S1/5/06"],
    ["LK05-12", "LK05+12"],
    ["LK-101", "LK+101"],
    ["LK9M-101", "LK9M+101"],
    ["LK-9M-101", null],
    ["MauThoiDai-LK-9M-101", null],
    ["BT-12-05", null],
    ["S1.07", null],
    ["77a", null],
  ];
  const readingOf = (code: string): string | null => {
    const flat = readUnitCode(code);
    if ("building" in flat) return `${flat.building}/${flat.floor}/${flat.stack}`;
    const house = readLowRiseCode(code);
    return house ? `${house.row}+${house.number}` : null;
  };

  it("doc ma: every code reads as it did; a whole code of a unit in no row reads as no pattern", () => {
    for (const [code, reads] of READS)
      expect(readingOf(code), `old code reads differently: ${code}`).toBe(reads);
  });

  it("doc ma: case, spaces around a dash and long dashes are one way of writing", () => {
    for (const typed of [
      "MauThoiDai-LK-9M-101",
      "mauthoidai-lk-9m-101",
      " MauThoiDai - LK -9M- 101 ",
      "MauThoiDai\u2013LK\u20149M\u2212101",
      "MauThoiDai \u2010 LK\u20119M\u2012101",
    ])
      expect(tidyCode(typed), typed).toBe("MAUTHOIDAI-LK-9M-101");
    // Only spaces around a dash go: a space inside a code is part of it.
    expect(tidyCode("can so 5")).toBe("CAN SO 5");
  });

  it("doc ma: an original code of a unit in no row stops the lookup without a project, before the reader", async () => {
    const asked: string[] = [];
    const found = await resolveUnitCode(
      {
        query: async (text) => {
          asked.push(text);
          return {
            rows: text.includes("company_catalog_aliases")
              ? []
              : [
                  { unit_key: "unt_flat", in_no_row: false },
                  { unit_key: "unt_house", in_no_row: true },
                ],
          };
        },
      },
      "B12-07-08",
    );
    expect(found).toEqual({ source: null, unitKeys: [], reason: "needs project" });
    expect(asked).toHaveLength(2);
  });

  it("doc ma: inside a project a low-rise code is asked as typed too, for the code a company or a file stored", async () => {
    const asked: (readonly unknown[])[] = [];
    await resolveUnitCode(
      {
        query: async (_text, values) => {
          asked.push(values ?? []);
          return { rows: [] };
        },
      },
      "lk05–12",
      { project: "mau-du-an" },
    );
    const own = "stored code with a long dash is not asked for";
    const words = asked.map((values) => values[0]);
    expect(words.slice(0, 2).sort(), own).toEqual(["LK05-12", "LK05–12"]);
    expect(words.slice(2, 4).sort(), own).toEqual(["MAU-DU-AN/LK05-12", "MAU-DU-AN/LK05–12"]);
  });
});
