// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh, AC-7, E9): completeness by type. The five parts of a listing for
// every unit, plus the counted fields of its kind (Hỏi-1 a); a unit of no kind needs its kind as the sixth part. The
// answers below are written by hand, before the code, so a wrong field set in the model cannot agree with itself.
import { describe, expect, it } from "vitest";

import { completeness, COMPLETENESS_PARTS } from "../src/modules/listings";
import { callHead } from "../src/modules/listings/ui/record-parts/call-mode-rules";

const NOW = new Date("2026-12-18T09:00:00+07:00");

const FULL_LISTING = {
  listPrice: 4_650_000_000,
  furnished: "Furnished",
  legalStatus: "PinkBook",
  financing: "Cash",
  occupantType: "Owner",
} as const;

const PARTS = [...COMPLETENESS_PARTS];

/** Every field any kind counts, with a value; a case takes what it needs and drops the rest. */
const VALUES = {
  livingArea: 70,
  directionFaces: "East",
  floor: "12",
  bedroomsTotal: 2,
  stories: 4,
  lotSizeArea: 100,
} as const;

type Counted = keyof typeof VALUES;
const unitWith = (propertySubType: string | null, fields: readonly Counted[]) => ({
  propertySubType,
  ...Object.fromEntries(fields.map((f) => [f, VALUES[f]])),
});

interface Case {
  name: string;
  listing: Partial<typeof FULL_LISTING>;
  unit: ReturnType<typeof unitWith>;
  have: number;
  need: number;
  missing: readonly string[];
}

// The written matrix: kind × (empty, full, missing one field of its own kind, missing a field of another kind only).
const APARTMENT = ["livingArea", "directionFaces", "floor", "bedroomsTotal"] as const;
const LOW_RISE = ["livingArea", "directionFaces", "stories", "bedroomsTotal"] as const;
const LAND = ["lotSizeArea", "directionFaces"] as const;

const KINDS = [
  { subtype: "Condominium", own: APARTMENT, other: "stories" as Counted },
  { subtype: "Townhouse", own: LOW_RISE, other: "floor" as Counted },
  { subtype: "Single Family Residence", own: LOW_RISE, other: "floor" as Counted },
  { subtype: "Unimproved Land", own: LAND, other: "bedroomsTotal" as Counted },
] as const;

const MATRIX: Case[] = [
  ...KINDS.flatMap(({ subtype, own, other }): Case[] => {
    const need = 5 + own.length;
    const lastOwn = own[own.length - 1]!;
    return [
      {
        name: `${subtype} empty`,
        listing: {},
        unit: unitWith(subtype, []),
        have: 0,
        need,
        missing: [...PARTS, ...own],
      },
      {
        name: `${subtype} full`,
        listing: FULL_LISTING,
        unit: unitWith(subtype, own),
        have: need,
        need,
        missing: [],
      },
      {
        name: `${subtype} lacks ${lastOwn}`,
        listing: FULL_LISTING,
        unit: unitWith(
          subtype,
          own.filter((f) => f !== lastOwn),
        ),
        have: need - 1,
        need,
        missing: [lastOwn],
      },
      {
        name: `${subtype} lacks only ${other}, a field of another kind`,
        listing: FULL_LISTING,
        unit: unitWith(
          subtype,
          own.filter((f) => f !== other),
        ),
        have: need,
        need,
        missing: [],
      },
    ];
  }),
  {
    name: "no kind, empty",
    listing: {},
    unit: unitWith(null, []),
    have: 0,
    need: 6,
    missing: ["propertySubType", ...PARTS],
  },
  {
    name: "no kind, every field typed",
    listing: FULL_LISTING,
    unit: unitWith(null, [...APARTMENT, "stories", "lotSizeArea"]),
    have: 5,
    need: 6,
    missing: ["propertySubType"],
  },
  {
    name: "a kind the model does not know",
    listing: { ...FULL_LISTING, financing: undefined },
    unit: unitWith("Other", [...APARTMENT]),
    have: 4,
    need: 6,
    missing: ["propertySubType", "financing"],
  },
];

/** What is wrong with the missing parts of a unit with no kind, or null: the type comes first (Hỏi-3 a). */
const firstMissingWrong = (missing: readonly string[]): string | null =>
  missing[0] === "propertySubType"
    ? null
    : "property subtype not the first missing part of a unit with no kind";

describe("completeness by type", () => {
  it("has the written matrix: four kinds × four cases, plus three without a kind", () => {
    expect(MATRIX).toHaveLength(KINDS.length * 4 + 3);
  });

  it.each(MATRIX)("$name", ({ listing, unit, have, need, missing }) => {
    const c = completeness(listing, unit);
    expect(c.missing, `completeness by type: missing parts of ${unit.propertySubType}`).toEqual(
      missing,
    );
    expect([c.have, c.need], `completeness by type: count of ${unit.propertySubType}`).toEqual([
      have,
      need,
    ]);
  });

  it("names the type as the first missing part of a unit with no kind (Hỏi-3 a)", () => {
    for (const unit of [unitWith(null, []), unitWith("Other", [...APARTMENT])])
      expect(firstMissingWrong(completeness({}, unit).missing)).toBeNull();
    expect(firstMissingWrong([...PARTS, "propertySubType"])).toBe(
      "property subtype not the first missing part of a unit with no kind",
    );
  });

  it("does not count a field of the apartment set for a townhouse", () => {
    const c = completeness(FULL_LISTING, unitWith("Townhouse", LOW_RISE));
    expect(c.missing.includes("floor" as never), "Townhouse counts Unit.floor").toBe(false);
  });

  it("recounts at once when the kind changes, with the same typed values", () => {
    const typed = unitWith("Condominium", APARTMENT);
    expect(completeness(FULL_LISTING, typed).missing).toEqual([]);
    expect(completeness(FULL_LISTING, { ...typed, propertySubType: "Townhouse" }).missing).toEqual([
      "stories",
    ]);
    expect(
      completeness(FULL_LISTING, { ...typed, propertySubType: "Unimproved Land" }).missing,
    ).toEqual(["lotSizeArea"]);
  });
});

describe("one rule for the record and the call mode", () => {
  it.each(MATRIX)("$name", ({ listing, unit }) => {
    const record = completeness(listing, unit);
    const call = callHead({ ...listing, feeInclusion: undefined }, NOW, unit).completeness;
    expect(
      call,
      `call mode missing ${call.missing.join(",")} differs from record ${record.missing.join(",")}`,
    ).toEqual({ done: record.have, need: record.need, missing: record.missing });
  });
});
