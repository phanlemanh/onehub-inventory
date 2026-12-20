// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh, E1, E3): one place answers which kind a unit is, which fields it
// shows, which it counts and which property subtype the machine guesses. The expected sets are read from the generated
// constants, never copied here.
import { describe, expect, it } from "vitest";
import { UNIT_COMPLETENESS_FIELDS, UNIT_FIELD_SETS } from "../src/generated/display";
import {
  countedFor,
  fieldsFor,
  guessAround,
  guessSubType,
  keepOnSave,
  subtypeOf,
  type SubTypeGuess,
  type UnitAroundRead,
} from "../src/modules/listings/field-set";

const SUBTYPE_OF = {
  Condominium: "Apartment",
  Townhouse: "LowRise",
  "Single Family Residence": "LowRise",
  "Unimproved Land": "Land",
} as const;

describe("unit field sets by property subtype", () => {
  const values = [...Object.keys(SUBTYPE_OF), null, undefined, "", "Duplex"];

  it("maps every property subtype the matrix lists, and an unknown one to no kind", () => {
    let cases = 0;
    for (const value of values) {
      const want =
        value && value in SUBTYPE_OF ? SUBTYPE_OF[value as keyof typeof SUBTYPE_OF] : null;
      expect(subtypeOf(value), String(value)).toBe(want);
      cases += 1;
    }
    expect(cases).toBe(values.length);
  });

  it("shows the declared set of each kind, in the model's order", () => {
    for (const kind of Object.keys(UNIT_FIELD_SETS) as (keyof typeof UNIT_FIELD_SETS)[]) {
      expect(fieldsFor(kind), "field set drift").toEqual(UNIT_FIELD_SETS[kind]);
      expect(countedFor(kind)).toEqual(UNIT_COMPLETENESS_FIELDS[kind]);
    }
  });

  it("shows only the shared part for a unit of no kind, and counts none of its fields", () => {
    const sets = Object.values(UNIT_FIELD_SETS) as readonly (readonly string[])[];
    const shared = (sets[0] ?? []).filter((field) => sets.every((set) => set.includes(field)));
    expect(fieldsFor(null)).toEqual(shared);
    expect(shared).toContain("propertySubType");
    expect(countedFor(null)).toEqual([]);
  });

  it("keeps on save only the fields of the kind chosen at save time", () => {
    const typed = { livingArea: 70, floor: "7", stories: 3, bedroomsTotal: 2 };
    expect(keepOnSave(typed, "Apartment")).toEqual({
      livingArea: 70,
      floor: "7",
      bedroomsTotal: 2,
    });
    expect(keepOnSave(typed, "LowRise")).toEqual({ livingArea: 70, stories: 3, bedroomsTotal: 2 });
    expect(keepOnSave(typed, null)).toEqual({ livingArea: 70 });
  });
});

describe("the machine's guess of a property subtype", () => {
  it("takes the unit's own catalog value first", () => {
    expect(
      guessSubType({ own: "Townhouse", stack: ["Condominium"], project: ["Condominium"] }),
    ).toEqual({
      value: "Townhouse",
      from: "catalog",
    });
  });

  it("takes the one value every unit of the stack shares, then of the project", () => {
    expect(
      guessSubType({ own: null, stack: ["Townhouse", "Townhouse"], project: ["Condominium"] }),
    ).toEqual({
      value: "Townhouse",
      from: "stack",
    });
    expect(guessSubType({ own: null, stack: [], project: ["Condominium", "Condominium"] })).toEqual(
      {
        value: "Condominium",
        from: "project",
      },
    );
    expect(
      guessSubType({
        own: null,
        stack: ["Townhouse", "Condominium"],
        project: ["Condominium", "Condominium"],
      }),
    ).toEqual({ value: "Condominium", from: "project" });
  });

  it("guesses nothing when the project mixes kinds and the stack does not settle it", () => {
    expect(
      guessSubType({ own: null, stack: [], project: ["Condominium", "Townhouse"] }),
    ).toBeNull();
    expect(guessSubType({ own: null, stack: [null], project: [] })).toBeNull();
  });
});

describe("the guess for a pending unit, from its building and its project (Hỏi-4 a)", () => {
  const AROUND = [
    { subdivisionKey: "p1", buildingName: "Dãy A", propertySubType: "Townhouse" },
    { subdivisionKey: "p1", buildingName: "Dãy A", propertySubType: "Townhouse" },
    { subdivisionKey: "p1", buildingName: "Toà S1", propertySubType: "Condominium" },
    { subdivisionKey: "p2", buildingName: "Toà S1", propertySubType: "Condominium" },
  ];

  it("takes its building's shared subtype, the name written in another case or without accents", () => {
    expect(guessAround(AROUND, "p1", "day a")).toEqual({ value: "Townhouse", from: "stack" });
    expect(guessAround(AROUND, "p1", "toà  s1")).toEqual({ value: "Condominium", from: "stack" });
  });

  it("falls back to its project only when every unit of the project shares one", () => {
    expect(guessAround(AROUND, "p2", null)).toEqual({ value: "Condominium", from: "project" });
    expect(guessAround(AROUND, "p2", "Toà khác")).toEqual({
      value: "Condominium",
      from: "project",
    });
    // p1 mixes town houses and apartments: no guess without the building.
    expect(guessAround(AROUND, "p1", null)).toBeNull();
    expect(guessAround(AROUND, "p1", "Dãy Z")).toBeNull();
  });

  it("guesses nothing for a unit with no project, or a project the catalog has no unit of", () => {
    expect(guessAround(AROUND, null, "Dãy A")).toBeNull();
    expect(guessAround(AROUND, "p9", "Dãy A")).toBeNull();
  });
});

// ---- E3 · type the machine fills (the matrix, written before the code) ------------------------------------------------

type Guesser = (
  around: readonly UnitAroundRead[],
  project: string | null,
  building: string | null,
) => SubTypeGuess | null;

const CATALOG: readonly UnitAroundRead[] = [
  { subdivisionKey: "mix", buildingName: "Dãy NP", propertySubType: "Townhouse" },
  { subdivisionKey: "mix", buildingName: "Dãy NP", propertySubType: "Townhouse" },
  { subdivisionKey: "mix", buildingName: "Dãy Lẫn", propertySubType: "Townhouse" },
  { subdivisionKey: "mix", buildingName: "Dãy Lẫn", propertySubType: "Townhouse" },
  { subdivisionKey: "mix", buildingName: "Dãy Lẫn", propertySubType: "Single Family Residence" },
  { subdivisionKey: "mix", buildingName: "Toà S1", propertySubType: "Condominium" },
  { subdivisionKey: "one", buildingName: "Toà A", propertySubType: "Condominium" },
  { subdivisionKey: "one", buildingName: "Toà B", propertySubType: "Condominium" },
];

interface GuessCase {
  name: string;
  project: string | null;
  building: string | null;
  want: string | null;
  from?: SubTypeGuess["from"];
}

/** Each pending unit of the matrix and what the rule of Hỏi-4 a answers for it. */
const CASES: readonly GuessCase[] = [
  {
    name: "project of one type",
    project: "one",
    building: null,
    want: "Condominium",
    from: "project",
  },
  { name: "project of two types", project: "mix", building: null, want: null },
  { name: "row of one type", project: "mix", building: "Dãy NP", want: "Townhouse", from: "stack" },
  { name: "row of two types", project: "mix", building: "Dãy Lẫn", want: null },
  {
    name: "row typed without accents",
    project: "mix",
    building: "day np",
    want: "Townhouse",
    from: "stack",
  },
  {
    name: "row unknown, project of one type",
    project: "one",
    building: "Toà Z",
    want: "Condominium",
    from: "project",
  },
  { name: "no project", project: null, building: "Dãy NP", want: null },
];

/** What is wrong with a guesser over the matrix, or null. */
function guessCasesWrong(guess: Guesser): string | null {
  for (const c of CASES) {
    const got = guess(CATALOG, c.project, c.building);
    if (c.want === null && got)
      return c.building
        ? `mixed row ${c.building} filled ${got.value}, expected none`
        : `project ${c.project} filled ${got.value}, expected none`;
    if (c.want !== null && !got)
      return c.from === "project"
        ? `project ${c.project} of one type left empty`
        : `row ${c.building} left empty`;
    if (got && (got.value !== c.want || got.from !== c.from))
      return `${c.name}: ${got.value} from ${got.from}, expected ${c.want} from ${c.from}`;
  }
  return null;
}

/** The most common subtype of a list, the rule Hỏi-4 b would have taken. */
const mostCommon = (values: readonly (string | null)[]): string | null => {
  const counts = new Map<string, number>();
  for (const v of values) if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

describe("E3 · type the machine fills", () => {
  it("a catalog unit of each type, or a pending unit matched to one, keeps its own type", () => {
    for (const own of ["Condominium", "Townhouse", "Single Family Residence", "Unimproved Land"])
      expect(guessSubType({ own, stack: ["Condominium"], project: ["Condominium"] })).toEqual({
        value: own,
        from: "catalog",
      });
  });

  it("a pending unit: the matrix of Hỏi-4 a", () => {
    expect(guessCasesWrong(guessAround)).toBeNull();
  });

  it("break: the most common type instead of the shared one fills a mixed row", () => {
    const common: Guesser = (around, project, building) => {
      const row = around.filter((u) => u.subdivisionKey === project && u.buildingName === building);
      const value = mostCommon(row.map((u) => u.propertySubType));
      return value ? { value, from: "stack" } : guessAround(around, project, building);
    };
    expect(guessCasesWrong(common)).toBe("mixed row Dãy Lẫn filled Townhouse, expected none");
  });

  it("break: skipping the project leaves a project of one type empty", () => {
    const rowOnly: Guesser = (around, project, building) => {
      const guess = guessAround(around, project, building);
      return guess?.from === "project" ? null : guess;
    };
    expect(guessCasesWrong(rowOnly)).toBe("project one of one type left empty");
  });
});
