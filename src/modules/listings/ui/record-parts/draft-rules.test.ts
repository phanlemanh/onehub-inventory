// Row 12 (them-can): the draft's steps — choosing a unit, making one by hand, typing again — and the box «Lấy lại…» of
// AC-12 (on to start for a withdrawn listing, off for a sold one; on fills an empty price; off takes back only what it
// filled). Each step returns a new draft and leaves the old one as it was.
import { describe, expect, it } from "vitest";

import { label, type ProjectOption } from "@/modules/company-config";
import { NO_PROJECT, pickOf } from "@/modules/company-config/ui";

import { AddListingBodySchema, PRICE_TYPED_LIMIT, TYPED_LIMIT } from "../../add-listing-body";
import type { PreviousListing } from "../../reuse";
import { SEARCH_CODE_LIMIT, type FoundUnit } from "../../unit-search-types";

import {
  checkDraft,
  choosePlaceUnit,
  chooseUnit,
  DRAFT_TEXT_LIMIT,
  EMPTY_DRAFT,
  codeToSave,
  errorsOf,
  openPlace,
  projectOf,
  searchFor,
  setPlaceBuilding,
  setPlaceUnit,
  setProject,
  previousLine,
  reuseOn,
  setKeeper,
  setText,
  startManual,
  typeCode,
  withReuse,
  type DraftState,
} from "./draft-rules";

const previous = (over: Partial<PreviousListing> = {}): PreviousListing => ({
  id: "l-old",
  standardStatus: "Withdrawn",
  on: "2026-11-20",
  listPrice: 4_650_000_000,
  reuseByDefault: true,
  ...over,
});

const unit = (over: Partial<Extract<FoundUnit, { kind: "unit" }>> = {}): FoundUnit => ({
  kind: "unit",
  unitKey: "k1",
  upi: "UPI-1",
  unitNumber: "S1.05-1260",
  buildingName: "S1",
  subdivisionName: "P1",
  propertySubType: "Condominium",
  livingArea: 110.4,
  ...over,
});

describe("draft steps (them-can)", () => {
  it("choosing a unit puts its code in and clears the code's error; the old draft is unchanged", () => {
    const before: DraftState = { ...EMPTY_DRAFT, code: "1260", errors: { code: "x" } };
    const after = chooseUnit(before, unit(), "S1.05-1260");
    expect(after).toMatchObject({ code: "S1.05-1260", manual: false, errors: {} });
    expect(after.chosen).toMatchObject({ upi: "UPI-1" });
    expect(before.chosen).toBeNull();
    expect(before.errors).toEqual({ code: "x" });
  });

  it("typing again drops the chosen unit, and a unit made by hand keeps its tower and unit", () => {
    const chosen = chooseUnit(EMPTY_DRAFT, unit(), "S1.05-1260");
    expect(typeCode(chosen, "S1.05-126").chosen).toBeNull();
    const byHand = setText(startManual(EMPTY_DRAFT, "ZZ-1"), "buildingText", "Z");
    expect(byHand).toMatchObject({ manual: true, code: "ZZ-1", buildingText: "Z" });
    expect(typeCode(byHand, "ZZ-12")).toMatchObject({ manual: true, buildingText: "Z" });
  });

  it("the keeper and a typed value clear their own error only", () => {
    const s = { ...EMPTY_DRAFT, errors: { keeper: "k", price: "p" } };
    expect(setKeeper(s, "u-2")).toMatchObject({ keeper: "u-2", errors: { price: "p" } });
    expect(setText(s, "price", "4 tỷ").errors).toEqual({ keeper: "k" });
  });

  it("errorsOf keeps the first sentence of each field", () => {
    expect(
      errorsOf([
        { field: "code", problem: "code-empty", message: "a" },
        { field: "code", problem: "code-too-long", message: "b" },
        { field: "price", problem: "price-unread", message: "c" },
      ]),
    ).toEqual({ code: "a", price: "c" });
  });
});

describe("«Lấy lại thông tin lần chào trước» (AC-12)", () => {
  it("a withdrawn listing: the box starts on and the empty price takes the previous price", () => {
    const s = chooseUnit(EMPTY_DRAFT, unit({ previous: previous() }), "S1.05-1260");
    expect(reuseOn(s)).toBe(true);
    expect(s.price).toBe("4.650.000.000");
    expect(s.reuse).toBeNull();
  });

  it("a sold listing: the box starts off and the price stays empty", () => {
    const sold = previous({ standardStatus: "Closed", reuseByDefault: false });
    const s = chooseUnit(EMPTY_DRAFT, unit({ previous: sold }), "S1.05-1260");
    expect(reuseOn(s)).toBe(false);
    expect(s.price).toBe("");
  });

  it("a typed price is never overwritten; turning the box off takes back only the price it filled", () => {
    const typed = chooseUnit(
      setText(EMPTY_DRAFT, "price", "5 tỷ"),
      unit({ previous: previous() }),
      "S1.05-1260",
    );
    expect(typed.price).toBe("5 tỷ");
    expect(withReuse(typed, false).price).toBe("5 tỷ");
    const filled = chooseUnit(EMPTY_DRAFT, unit({ previous: previous() }), "S1.05-1260");
    expect(withReuse(filled, false)).toMatchObject({ price: "", reuse: false });
    const edited = setText(filled, "price", "4,7 tỷ");
    expect(withReuse(edited, false).price).toBe("4,7 tỷ");
  });

  it("no closed listing: the box is off and does nothing", () => {
    const s = chooseUnit(EMPTY_DRAFT, unit(), "S1.05-1260");
    expect(reuseOn(s)).toBe(false);
    expect(withReuse(s, true).price).toBe("");
  });

  it("the line of the closed listing: status · day · price", () => {
    expect(previousLine(previous())).toBe(`${label("StatusWithdrawn")} · 20/11/2026 · 4,65 tỷ`);
  });
});

// A-13 (c), the rule table of row 12: the draft and the add door read one truth table of the typed values. Each row is
// sent through the draft's check (checkDraft) and through the door's own schema (AddListingBodySchema), and both must
// agree; the limits are one constant each (TYPED_LIMIT, PRICE_TYPED_LIMIT), so the two can only drift if this fails.
describe("typed values · one truth table for the draft and the add door (A-13 c)", () => {
  const ok = { code: "S1.02-0905", buildingText: "", unitText: "", price: "" };
  const rows: { name: string; typed: typeof ok; accepted: boolean }[] = [
    { name: "code at the limit", typed: { ...ok, code: "A".repeat(TYPED_LIMIT) }, accepted: true },
    { name: "code one over", typed: { ...ok, code: "A".repeat(TYPED_LIMIT + 1) }, accepted: false },
    { name: "code empty once trimmed", typed: { ...ok, code: "   " }, accepted: false },
    {
      name: "tower at the limit",
      typed: { ...ok, buildingText: "T".repeat(TYPED_LIMIT) },
      accepted: true,
    },
    {
      name: "tower one over",
      typed: { ...ok, buildingText: "T".repeat(TYPED_LIMIT + 1) },
      accepted: false,
    },
    {
      name: "unit one over",
      typed: { ...ok, unitText: "U".repeat(TYPED_LIMIT + 1) },
      accepted: false,
    },
    {
      name: "a readable price at the price limit",
      typed: { ...ok, price: `${"0".repeat(PRICE_TYPED_LIMIT - 4)}4 tỷ` },
      accepted: true,
    },
    {
      name: "a readable price one over the price limit",
      typed: { ...ok, price: `${"0".repeat(PRICE_TYPED_LIMIT - 3)}4 tỷ` },
      accepted: false,
    },
  ];
  it.each(rows)("$name: accepted = $accepted on both sides", ({ typed, accepted }) => {
    const draft = checkDraft(typed);
    expect(draft.ok, "the draft").toBe(accepted);
    // What the door is sent for a unit made by hand: the code, tower and unit as typed, the price as typed.
    const body = {
      unit: {
        code: typed.code,
        ...(typed.buildingText ? { buildingText: typed.buildingText } : {}),
        ...(typed.unitText ? { unitText: typed.unitText } : {}),
      },
      ...(typed.price ? { listPrice: typed.price.trim() } : {}),
    };
    expect(AddListingBodySchema.safeParse(body).success, "the door").toBe(accepted);
  });

  it("the search takes the door's own code limit", () => {
    expect(SEARCH_CODE_LIMIT).toBe(TYPED_LIMIT);
    expect(DRAFT_TEXT_LIMIT).toBe(TYPED_LIMIT);
  });
});

describe("the three fields of a place (DT-6, AC-1, AC-4, AC-5)", () => {
  const project = (n: string): ProjectOption => ({
    source: "catalog",
    subdivisionKey: `p${n}`,
    name: `P${n}`,
  });
  const as = (n: string) => ({ typed: `P${n}`, pick: pickOf(project(n)), exact: [] });
  const standing = unit({ unitNumber: "1260", buildingName: "S1.05" });
  const chosen = () =>
    choosePlaceUnit(openPlace(EMPTY_DRAFT, { project: project("1") }), standing, null);
  const expectNoUnit = (s: DraftState) =>
    expect(s.chosen, "the old unit is still chosen").toBeNull();

  it("a unit chosen in them has the code a person would type, and the fields stay open", () => {
    expect(chosen()).toMatchObject({
      manual: true,
      code: "S1.05-1260",
      buildingText: "S1.05",
      unitText: "1260",
      heldBy: null,
    });
  });

  it("another project is another place: tower, number and unit go; the same project changes nothing", () => {
    const s = setText(chosen(), "price", "4 tỷ");
    const other = setProject(s, as("2"));
    expectNoUnit(other);
    expect(other).toMatchObject({ buildingText: "", unitText: "", code: "", price: "4 tỷ" });
    expect(setProject(s, as("1"))).toMatchObject({ unitText: "1260", chosen: s.chosen });
    // The check can fail: a draft that kept its unit is caught.
    expect(() => expectNoUnit(s)).toThrow("the old unit is still chosen");
  });

  it("the first project named takes nothing away of what was typed before it", () => {
    const s = openPlace({ ...EMPTY_DRAFT, code: "LK09-12" });
    expect(projectOf(s)).toBeNull();
    expect(setProject(s, as("1"))).toMatchObject({
      code: "LK09-12",
      buildingText: "LK09",
      unitText: "12",
    });
  });

  it("another tower starts the number again; the same tower spelled another way does not", () => {
    const other = setPlaceBuilding(chosen(), "S1.06");
    expectNoUnit(other);
    expect(other).toMatchObject({ buildingText: "S1.06", unitText: "" });
    expect(setPlaceBuilding(chosen(), `${label("Building")} s1.05`)).toMatchObject({
      unitText: "1260",
    });
  });

  it("another number drops the unit and the code that named it", () => {
    const other = setPlaceUnit(chosen(), "1261");
    expectNoUnit(other);
    expect(codeToSave(other)).toBe("S1.05-1261");
  });

  it("opened from a typed code they hold its place; from words or a picked tower, only what is known", () => {
    const typed = (code: string) => ({ ...EMPTY_DRAFT, code });
    expect(openPlace(typed("lk01-05"))).toMatchObject({
      code: "lk01-05",
      buildingText: "LK01",
      unitText: "05",
    });
    expect(openPlace(typed("thành phố thông minh"))).toMatchObject({
      code: "",
      buildingText: "",
      unitText: "",
    });
    expect(openPlace(typed("s1"), { project: project("1"), building: "S1.05" })).toMatchObject({
      code: "",
      buildingText: "S1.05",
      unitText: "",
      project: as("1"),
    });
  });

  it("a text sent by the add row means another unit: the place goes, the price stays", () => {
    expect(searchFor(setText(chosen(), "price", "4 tỷ"), "B-02")).toMatchObject({
      code: "B-02",
      manual: false,
      project: NO_PROJECT,
      buildingText: "",
      unitText: "",
      chosen: null,
      price: "4 tỷ",
    });
  });
});
