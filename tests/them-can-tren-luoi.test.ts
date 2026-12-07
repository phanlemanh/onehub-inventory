// Roadmap row 12b (them-can-tren-luoi): the pure rules and the components of adding units on the inventory grid. One
// describe block per task of the plan (docs/superpowers/plans/2026-12-08-them-can-tren-luoi.md), named as its verify
// command filters it. Every new measure has its two-way pair on the same fixture: a positive control that passes and a
// break case (a small variant made in the test) that fails with the sentence pinned in
// _acceptance/them-can-tren-luoi/evals.yaml.
import { describe, expect, it, vi } from "vitest";

import { nearCodes } from "@/modules/catalog";
import { nearInCompany, type RunAs } from "@/modules/company-config/server";
import type { DbClient } from "@/modules/identity/server";
import { chooseUnit, EMPTY_DRAFT, setText } from "@/modules/listings/ui/record-parts/draft-rules";
import { requestOf, type DraftRequest } from "@/modules/listings/ui/record-parts/draft-submit";
import type { FoundUnit } from "@/modules/listings/unit-search-types";

vi.mock("server-only", () => ({}));
vi.mock("@/components/candidate/data-region", async (actual) => ({
  ...(await actual<object>()),
  openRecordAddress: vi.fn(),
}));

/** A catalog unit whose latest closed listing asked 4 650 000 000 (E13). */
const REUSED: FoundUnit = {
  kind: "unit",
  unitKey: "k-13",
  upi: "UPI-13",
  unitNumber: "S1.05-1260",
  buildingName: "S1",
  subdivisionName: "P1",
  propertySubType: "Condominium",
  previous: {
    id: "closed-13",
    standardStatus: "Withdrawn",
    on: "2026-11-15",
    listPrice: 4_650_000_000,
    reuseByDefault: true,
  },
};

/** The price key the draft sends, or the mark that the body has none. */
const priceSent = (r: DraftRequest): string | "absent" => {
  if (!r.ok) throw new Error(`no request: ${r.message}`);
  return "listPrice" in r.body ? (r.body.listPrice ?? "absent") : "absent";
};

/** E13's check on the body: with reuse on and the price cleared, the body must say so, or the old price comes back. */
const expectClearedSent = (r: DraftRequest) =>
  expect(priceSent(r), "cleared price came back: 4650000000").toBe("");

describe("requestOf (lay lai gia)", () => {
  // Reuse on by default fills the price from the closed listing; the person clears it.
  const cleared = setText(chooseUnit(EMPTY_DRAFT, REUSED, "1260"), "price", "");

  it("reuse on and the price cleared: the body carries an empty listPrice", () => {
    expect(chooseUnit(EMPTY_DRAFT, REUSED, "1260").price).not.toBe("");
    const r = requestOf(cleared, { code: "1260" });
    expect(r).toMatchObject({ ok: true, body: { reuse: true } });
    expectClearedSent(r);
  });

  it("reuse on and a price typed: the typed price is sent (positive control)", () => {
    const typed = setText(cleared, "price", "4,2 tỷ");
    expect(priceSent(requestOf(typed, { code: "1260", listPrice: "4,2 tỷ" }))).toBe("4,2 tỷ");
  });

  it("reuse off and the price empty: no listPrice key", () => {
    const off = { ...cleared, reuse: false };
    const r = requestOf(off, { code: "1260" });
    expect(r).toMatchObject({ ok: true, body: { reuse: false } });
    expect(priceSent(r)).toBe("absent");
    // A unit with no closed listing sends no price key either.
    const plain = chooseUnit(EMPTY_DRAFT, { ...REUSED, previous: undefined }, "1260");
    expect(priceSent(requestOf(plain, { code: "1260" }))).toBe("absent");
  });

  it("break case: a requestOf that drops the empty price fails with the pinned sentence", () => {
    const dropping = (...args: Parameters<typeof requestOf>): DraftRequest => {
      const r = requestOf(...args);
      if (!r.ok || r.body.listPrice !== "") return r;
      const { listPrice: _dropped, ...body } = r.body;
      return { ok: true, body };
    };
    expect(() => expectClearedSent(dropping(cleared, { code: "1260" }))).toThrow(
      "cleared price came back: 4650000000",
    );
  });
});

describe("near codes once (goi y moi can mot lan)", () => {
  /** A run that answers the candidate query with these rows, as the database would. */
  const runWith =
    (rows: readonly { kind: string; id: string; code: string; src: string }[]): RunAs =>
    (fn) =>
      fn({ query: async () => ({ rows, rowCount: rows.length }) } as unknown as DbClient);
  const once = (keys: readonly string[]) => {
    const twice = keys.find((k, i) => keys.indexOf(k) !== i);
    expect(twice, twice ? `unit ${twice} returned 2 times` : "").toBeUndefined();
  };
  const ROWS = [
    { kind: "unit", id: "unt_12a05", code: "12A-05", src: "own" },
    { kind: "unit", id: "unt_12a05", code: "12A.05", src: "catalog" },
    { kind: "unit", id: "unt_other", code: "12A06", src: "catalog" },
  ];

  it("a unit reached by A's own code and the catalog's code comes once, under A's own code", async () => {
    const near = await nearInCompany(runWith(ROWS), "12A05X");
    once(near.map((n) => (n.kind === "unit" ? n.unitKey : n.pendingId)));
    expect(near).toEqual([{ kind: "unit", unitKey: "unt_12a05", code: "12A-05" }]);
    // The catalog's own code wins over A's when it is the closer one to what was typed.
    const closer = await nearInCompany(runWith(ROWS), "12A.05X");
    expect(closer).toEqual([{ kind: "unit", unitKey: "unt_12a05", code: "12A.05" }]);
  });

  it("break case: the near rule without the grouping names the unit returned twice", () => {
    const ungrouped = nearCodes("12A05X", ROWS).map((r) => r.id);
    expect(() => once(ungrouped)).toThrow("unit unt_12a05 returned 2 times");
  });
});
