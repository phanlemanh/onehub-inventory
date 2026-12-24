// Row DT-6 (them-can-theo-vi-tri), the parts that need no server: the rules of a place, the list of suggestions, the
// place line, and the words of the three add places. Groups are the describe names of rang/chay.sh (E4, E8). Every red
// side has its pinned message.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import {
  codeAtPlace,
  inBuilding,
  placeKey,
  placeOfPending,
  rowlessInBuilding,
  samePlace,
  savedCode,
  standsAt,
} from "@/modules/listings/unit-place";
import type { FoundUnit, PlaceSearch, UnitSearch } from "@/modules/listings/unit-search-types";
import { PlaceLine } from "@/modules/listings/ui/record-parts/draft-place-line";
import {
  EMPTY_DRAFT,
  openPlace,
  setPlaceBuilding,
  setPlaceUnit,
  type DraftState,
} from "@/modules/listings/ui/record-parts/draft-rules";
import {
  soleUnit,
  suggestionGroups,
  suggestionText,
  suggestionDetail,
} from "@/modules/listings/ui/record-parts/draft-suggest";

const PROJECT = "[MAU] Khu S1";
const MADE = "[MAU] Khu Sàn";

const catalogUnit = (
  unitNumber: string,
  buildingName: string | undefined,
  more: Partial<Extract<FoundUnit, { kind: "unit" }>> = {},
): FoundUnit => ({
  kind: "unit",
  unitKey: `k-${buildingName ?? ""}-${unitNumber}`,
  upi: `u-${buildingName ?? ""}-${unitNumber}`,
  unitNumber,
  subdivisionName: PROJECT,
  ...(buildingName === undefined ? {} : { buildingName }),
  propertySubType: "Condominium",
  ...more,
});

const pendingUnit = (
  rawCode: string,
  more: Partial<Extract<FoundUnit, { kind: "pending" }>> = {},
): FoundUnit => ({ kind: "pending", pendingId: `p-${rawCode}`, rawCode, ...more });

describe("AC-5 · one place, many spellings", () => {
  it("a tower and a unit number are compared without case, marks, spaces, the leading word and leading zeros", () => {
    expect(["S1.05", "s1.05", "Toà S1.05", "tòa  S1.05"].map(placeKey)).toEqual(
      Array(4).fill("s1.05"),
    );
    expect(["Dãy LK01", "LK 01", "0501", "501", "000"].map(placeKey)).toEqual([
      "lk01",
      "lk01",
      "501",
      "501",
      "0",
    ]);
    // A name that is only the word, or starts with its letters, keeps them.
    expect(["Toà", "Day1", " ", null, undefined].map(placeKey)).toEqual([
      "toa",
      "day1",
      null,
      null,
      null,
    ]);
  });

  it("no tower is the same place as no tower, and only as that", () => {
    expect(samePlace({ building: null, unit: "7" }, { unit: "07" })).toBe(true);
    expect(samePlace({ building: "", unit: "7" }, { building: "  ", unit: "7" })).toBe(true);
    expect(samePlace({ building: "A", unit: "7" }, { unit: "7" })).toBe(false);
    expect(samePlace({ building: "A", unit: "7" }, { building: "B", unit: "7" })).toBe(false);
  });

  it("the saved code is the typed one when it names this place, else tower and number", () => {
    const at = { building: "S1.05", unit: "1260" };
    expect(savedCode("S1.05-1260", at)).toBe("S1.05-1260");
    expect(savedCode("s1.051260 ", at)).toBe("s1.051260");
    expect(savedCode("S1.05-1261", at)).toBe("S1.05-1260");
    expect(savedCode("smart city", at)).toBe("S1.05-1260");
    expect(savedCode("lk01-05", { building: "LK01", unit: "05" })).toBe("lk01-05");
    expect(savedCode("lk01-05", { building: "LK01", unit: "5" })).toBe("lk01-05");
    expect(savedCode("smart city", { unit: "1260" })).toBe("1260");
    expect(savedCode("", { building: " ", unit: " 7 " })).toBe("7");
  });

  it("a waiting unit stands where it was typed, else where its code says, else its code is its number", () => {
    expect(placeOfPending({ rawCode: "LK01-05" })).toEqual({ building: "LK01", unit: "05" });
    expect(placeOfPending({ rawCode: "x", buildingText: "A", unitText: "7" })).toEqual({
      building: "A",
      unit: "7",
    });
    expect(placeOfPending({ rawCode: "Lô góc" })).toEqual({ building: null, unit: "Lô góc" });
    expect(
      samePlace(placeOfPending({ rawCode: "S1.05-0701" }), { building: "S1.05", unit: "701" }),
    ).toBe(true);
  });

  it("a number that is a whole code says its tower itself, unless another tower is named", () => {
    const at = { building: "BT", unit: "07" };
    for (const same of [{ unit: "BT-07" }, { unit: "bt-7" }, { building: "BT", unit: "BT-07" }])
      expect(samePlace(same, at), JSON.stringify(same)).toBe(true);
    expect(samePlace({ building: "LK09", unit: "BT-07" }, at)).toBe(false);
    expect(samePlace({ unit: "07" }, at)).toBe(false);
    // Typed as the number of a new unit, it stands where it says the second time too.
    expect(
      samePlace(placeOfPending({ rawCode: "BT-07", unitText: "BT-07" }), { unit: "BT-07" }),
    ).toBe(true);
    expect(inBuilding({ unit: "BT-07" }, "bt")).toBe(true);
    expect(inBuilding({ unit: "07" }, "bt")).toBe(false);
  });

  it("a catalog unit in no row stands where its number, or a code of it, says", () => {
    const deep = { buildingName: null, unitNumber: "07", codes: ["LK09-07"] };
    const cut = { buildingName: null, unitNumber: "05", codes: ["BT-12-05"] };
    const plain = { buildingName: null, unitNumber: "11", codes: [] };
    const table: readonly [unit: typeof deep, tower: string | null, number: string, boolean][] = [
      [deep, null, "7", true],
      [deep, "LK09", "07", true],
      [deep, null, "LK09-07", true],
      [deep, "LK08", "07", false],
      [deep, "LK09", "08", false],
      [cut, "BT-12", "05", true],
      [cut, "BT", "12-05", true],
      [cut, null, "BT-12-05", true],
      [plain, null, "11", true],
      [plain, "LK09", "11", false],
    ];
    for (const [unit, building, number, want] of table)
      expect(
        standsAt(unit, { building, unit: number }),
        `${unit.codes[0] ?? "no code"} at ${building ?? "—"} ${number}`,
      ).toBe(want);
    // In a tower, the same number in another tower is another unit.
    const flat = { buildingName: "S1.05", unitNumber: "0701", codes: [] };
    expect(standsAt(flat, { building: "Toà S1.05", unit: "701" })).toBe(true);
    expect(standsAt(flat, { unit: "0701" })).toBe(false);
    expect(rowlessInBuilding(deep, null)).toBe(true);
    expect(rowlessInBuilding(deep, "lk09")).toBe(true);
    expect(rowlessInBuilding(deep, "LK08")).toBe(false);
  });

  it("a catalog unit reached by its place has the code a person would type", () => {
    expect(codeAtPlace(catalogUnit("1260", "S1.05"))).toBe("S1.05-1260");
    expect(codeAtPlace(catalogUnit("S1.05-1260", "S1.05"))).toBe("S1.05-1260");
    expect(codeAtPlace(catalogUnit("1260", undefined))).toBe("1260");
    expect(codeAtPlace(pendingUnit("LK01-05"))).toBe("LK01-05");
  });
});

/** The 12 cells of the place line, written before the code (E4): kind of unit × with and without a tower. */
const LINES: readonly [
  name: string,
  unit: FoundUnit | null,
  line: string,
  badge: "InCatalog" | "PendingUnit",
][] = [
  ["catalog apartment", catalogUnit("1260", "S1.05"), `${PROJECT} › S1.05 › 1260`, "InCatalog"],
  [
    "catalog apartment, no tower",
    catalogUnit("1260", undefined),
    `${PROJECT} › — › 1260`,
    "InCatalog",
  ],
  [
    "catalog low-rise",
    catalogUnit("05", "LK01", { propertySubType: "Townhouse" }),
    `${PROJECT} › LK01 › 05`,
    "InCatalog",
  ],
  [
    "catalog low-rise, no row",
    catalogUnit("05", undefined, { propertySubType: "Townhouse" }),
    `${PROJECT} › — › 05`,
    "InCatalog",
  ],
  [
    "pending, catalog project",
    pendingUnit("A-7", {
      buildingText: "A",
      unitText: "7",
      project: { name: PROJECT, source: "catalog" },
    }),
    `${PROJECT} › A › 7`,
    "PendingUnit",
  ],
  [
    "pending, catalog project, no tower",
    pendingUnit("Lô 7", { unitText: "7", project: { name: PROJECT, source: "catalog" } }),
    `${PROJECT} › — › 7`,
    "PendingUnit",
  ],
  [
    "pending, company project",
    pendingUnit("LK02-03", { project: { name: MADE, source: "company" } }),
    `${MADE} › LK02 › 03`,
    "PendingUnit",
  ],
  [
    "pending, company project, no tower",
    pendingUnit("Lô góc", { project: { name: MADE, source: "company" } }),
    `${MADE} › — › Lô góc`,
    "PendingUnit",
  ],
  [
    "pending, matched",
    catalogUnit("1260", "S1.05", { pendingId: "p" }),
    `${PROJECT} › S1.05 › 1260`,
    "InCatalog",
  ],
  [
    "pending, matched, no tower",
    catalogUnit("1260", undefined, { pendingId: "p" }),
    `${PROJECT} › — › 1260`,
    "InCatalog",
  ],
  ["new unit", null, `${PROJECT} › A › 7`, "PendingUnit"],
  ["new unit, no tower", null, `${PROJECT} › — › 7`, "PendingUnit"],
];

/** The line as the draft draws it: of a unit chosen, or of a new one typed in the three fields as a person types it. */
function drawnLine(unit: FoundUnit | null, tower: string) {
  const project = { source: "catalog", subdivisionKey: "p", name: PROJECT } as const;
  const typed = [
    (s: DraftState) => openPlace(s, { project }),
    (s: DraftState) => setPlaceBuilding(s, tower),
    (s: DraftState) => setPlaceUnit(s, "7"),
  ].reduce((s, step) => step(s), EMPTY_DRAFT);
  const html = renderToStaticMarkup(
    unit ? <PlaceLine unit={unit} /> : <PlaceLine unit={null} draft={typed} />,
  );
  const textOf = (slot: string) =>
    new RegExp(`data-slot="${slot}"[^>]*>([^<]*)<`).exec(html)?.[1] ?? null;
  return { line: textOf("draft-place-text"), badge: textOf("draft-place-badge") };
}

const TYPED = "LK01-05";
/** One answer of the door for the cell: how many units have the code, and which of the other three parts it has. */
function answerOf(units: number, lowRise: boolean, near: boolean, text: boolean) {
  const place = catalogUnit("0701", "S1.05");
  const result: UnitSearch = {
    code: TYPED,
    units: Array.from({ length: units }, (_, i) => catalogUnit(TYPED, `T${i}`)),
    near: near ? [{ ...catalogUnit("LK01-06", "LK01"), code: "LK01-06" }] : [],
    ...(lowRise ? { lowRise: [catalogUnit("05", "LK01", { propertySubType: "Townhouse" })] } : {}),
  };
  const project = { source: "catalog", subdivisionKey: "p", name: PROJECT } as const;
  const places: PlaceSearch = {
    text: TYPED,
    projects: text ? [project] : [],
    buildings: text ? [{ name: "S1.05", project }] : [],
    units: text ? [place] : [],
    more: false,
    keepers: {},
  };
  return { result, view: { status: "done", result, places } as const };
}

/**
 * The order of the groups, written before the code (AC-2): a unit with the code stands alone; a low-rise code without its
 * project keeps the way to the place; else projects, towers, units by words, then the near codes; the place always last.
 */
const order = (units: number, lowRise: boolean, near: boolean, text: boolean): string =>
  lowRise
    ? "found place"
    : units > 0
      ? "found"
      : [...(text ? ["projects", "buildings", "units"] : []), near ? "near" : "place"].join(" ");

describe("AC-2 · AC-3 · the place line", () => {
  it("the list has its groups in the written order in each of its 24 cells, and settles one of them", () => {
    let ran = 0;
    for (const units of [0, 1, 3])
      for (const lowRise of [false, true])
        for (const near of [false, true])
          for (const text of [false, true]) {
            const cell = JSON.stringify({ units, lowRise, near, text });
            const { result, view } = answerOf(units, lowRise, near, text);
            const groups = suggestionGroups(view, TYPED, true);
            expect(groups.map((g) => g.key).join(" "), cell).toBe(
              order(units, lowRise, near, text),
            );
            const rows = groups.flatMap((g) => g.items);
            // The way to the place is the last row wherever it is offered, and it is offered unless the code settled it.
            const at = rows.findIndex((r) => r.kind === "place");
            expect(at, cell).toBe(units > 0 && !lowRise ? -1 : rows.length - 1);
            expect(rows.filter((r) => r.kind === "unit").length, cell).toBe(
              lowRise ? units + 1 : units > 0 ? units : Number(near) + Number(text),
            );
            expect(soleUnit(result, TYPED, true) !== null, `chosen by itself: ${cell}`).toBe(
              units === 1 && !lowRise,
            );
            // The move takes a catalog unit only: no project, no tower, no place to point at.
            const move = suggestionGroups(view, TYPED, false).flatMap((g) => g.items);
            expect(
              move.map((r) => r.kind),
              `move: ${cell}`,
            ).toEqual(rows.filter((r) => r.kind === "unit").map(() => "unit"));
            ran += 1;
          }
    expect(ran).toBe(24);
  });

  it("a unit found by words says its project, tower and kind under its code; a tower its project", () => {
    const { view } = answerOf(0, false, false, true);
    const said = suggestionGroups(view, TYPED, true)
      .flatMap((g) => g.items)
      .map((r) => [suggestionText(r), suggestionDetail(r)]);
    expect(said.slice(1, 3)).toEqual([
      ["S1.05", PROJECT],
      ["S1.05-0701", `${PROJECT} · S1.05 · ${label("SubTypeCondominium")}`],
    ]);
  });

  it("says project, tower and unit with one label, in each of its 12 cells", () => {
    let ran = 0;
    for (const [name, unit, line, badge] of LINES) {
      const drawn = drawnLine(unit, name.includes("no tower") ? "" : "A");
      expect(drawn.line, name).toBe(line);
      expect(drawn.badge, `wrong place badge: ${name}`).toBe(label(badge));
      ran += 1;
    }
    expect(ran).toBe(12);
    expect(label("InCatalog")).not.toBe(label("PendingUnit"));
  });
});
