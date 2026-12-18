// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh, E1, E3): one place answers which kind a unit is, which fields it
// shows, which it counts and which property subtype the machine guesses. The expected sets are read from the generated
// constants, never copied here.
import { describe, expect, it } from "vitest";
import { UNIT_COMPLETENESS_FIELDS, UNIT_FIELD_SETS } from "../src/generated/display";
import {
  countedFor,
  fieldsFor,
  guessSubType,
  keepOnSave,
  subtypeOf,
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
