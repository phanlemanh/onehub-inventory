// Row 12 (them-can): the draft's steps — choosing a unit, making one by hand, typing again — and the box «Lấy lại…» of
// AC-12 (on to start for a withdrawn listing, off for a sold one; on fills an empty price; off takes back only what it
// filled). Each step returns a new draft and leaves the old one as it was.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";

import { AddListingBodySchema, PRICE_TYPED_LIMIT, TYPED_LIMIT } from "../../add-listing-body";
import type { PreviousListing } from "../../reuse";
import { SEARCH_CODE_LIMIT, type FoundUnit } from "../../unit-search-types";

import {
  checkDraft,
  chooseUnit,
  DRAFT_TEXT_LIMIT,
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
