// Row 12 (them-can): the draft's steps — choosing a unit, making one by hand, typing again — and the box «Lấy lại…» of
// AC-12 (on to start for a withdrawn listing, off for a sold one; on fills an empty price; off takes back only what it
// filled). Each step returns a new draft and leaves the old one as it was.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";

import type { PreviousListing } from "../../reuse";
import type { FoundUnit } from "../../unit-search-types";

import {
  chooseUnit,
  EMPTY_DRAFT,
  errorsOf,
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
