// Ready to list (row 15, _acceptance/anh-va-san-sang-ban AC-8, AC-9; eval E9): the one readiness rule on all 16
// combinations of its four parts, written out before the code, and the rule as the shared save door applies it.
import { describe, expect, it } from "vitest";

import type { Listing } from "@/generated/ontology";
import {
  applyChange,
  readyAfter,
  readyToList,
  READY_PARTS,
  type ReadyPart,
} from "@/modules/listings";

const AT = "2026-11-29T08:00:00.000Z";

const base = (over: Partial<Listing> = {}): Listing =>
  ({
    id: "l-1",
    companyId: "c-1",
    version: 1,
    standardStatus: "Incomplete",
    listAgentUserId: "u-1",
    ...over,
  }) as Listing;

const FULL: Partial<Listing> = {
  listPrice: 4_650_000_000,
  feeInclusion: "Included",
  legalStatus: "Sổ hồng",
  occupantType: "Vacant",
};

/** Each part present (1) or absent (0), in the order ListPrice, FeeInclusion, LegalStatus, OccupantType. */
const COMBINATIONS: [string, ReadyPart[]][] = [
  ["1111", []],
  ["1110", ["OccupantType"]],
  ["1101", ["LegalStatus"]],
  ["1100", ["LegalStatus", "OccupantType"]],
  ["1011", ["FeeInclusion"]],
  ["1010", ["FeeInclusion", "OccupantType"]],
  ["1001", ["FeeInclusion", "LegalStatus"]],
  ["1000", ["FeeInclusion", "LegalStatus", "OccupantType"]],
  ["0111", ["ListPrice"]],
  ["0110", ["ListPrice", "OccupantType"]],
  ["0101", ["ListPrice", "LegalStatus"]],
  ["0100", ["ListPrice", "LegalStatus", "OccupantType"]],
  ["0011", ["ListPrice", "FeeInclusion"]],
  ["0010", ["ListPrice", "FeeInclusion", "OccupantType"]],
  ["0001", ["ListPrice", "FeeInclusion", "LegalStatus"]],
  ["0000", ["ListPrice", "FeeInclusion", "LegalStatus", "OccupantType"]],
];

const FIELD: Record<ReadyPart, keyof Listing> = {
  ListPrice: "listPrice",
  FeeInclusion: "feeInclusion",
  LegalStatus: "legalStatus",
  OccupantType: "occupantType",
};

function listingOf(bits: string): Listing {
  const l: Record<string, unknown> = { ...base() };
  READY_PARTS.forEach((part, i) => {
    if (bits[i] === "1") l[FIELD[part]] = FULL[FIELD[part]];
  });
  return l as unknown as Listing;
}

/** The 16 combinations under one rule: the pinned message of every combination the rule answers wrongly. */
function matrix(rule: (l: Listing) => { ready: boolean; missing: ReadyPart[] }): string[] {
  return COMBINATIONS.flatMap(([bits, missing]) => {
    const r = rule(listingOf(bits));
    if (r.ready && missing.includes("FeeInclusion")) return ["fee inclusion not required"];
    if (r.ready !== (missing.length === 0)) return [`san-sang-ban: ${bits} ready wrong`];
    return JSON.stringify(r.missing) === JSON.stringify(missing)
      ? []
      : [`san-sang-ban: ${bits} missing ${r.missing.join(",")}`];
  });
}

describe("readyToList", () => {
  it("answers every one of the 16 combinations as written", () => {
    expect(COMBINATIONS).toHaveLength(16);
    expect(matrix(readyToList)).toEqual([]);
  });

  it("break: a rule that skips the fee inclusion lets a listing without it be ready", () => {
    const skipsFee = (l: Listing) =>
      readyToList({ ...l, feeInclusion: l.feeInclusion ?? "Included" } as Listing);
    expect(matrix(skipsFee)).toContain("fee inclusion not required");
  });

  it("counts a legal status of only spaces as missing", () => {
    expect(readyToList(base({ ...FULL, legalStatus: "   " })).missing).toEqual(["LegalStatus"]);
  });

  it("counts a price of 0 as missing", () => {
    expect(readyToList(base({ ...FULL, listPrice: 0 })).missing).toEqual(["ListPrice"]);
  });

  it("does not ask for photos, furnishing or financing (Hỏi-2)", () => {
    expect(readyToList(base(FULL)).ready).toBe(true);
  });
});

describe("readyAfter", () => {
  it("leaves any status other than Đang bán to the other rules", () => {
    expect(readyAfter(base(), base({ standardStatus: "Hold" }))).toEqual({ ok: true });
  });

  it("lets an Active listing that lacked a part before row 15 keep editing what it has", () => {
    const before = base({ ...FULL, standardStatus: "Active", legalStatus: undefined });
    const after = { ...before, listPrice: 4_700_000_000 };
    expect(readyAfter(before, after)).toEqual({ ok: true });
  });

  it("refuses an edit of an Active listing that takes a part away, naming what is missing", () => {
    const before = base({ ...FULL, standardStatus: "Active", legalStatus: undefined });
    const after = { ...before, occupantType: undefined };
    expect(readyAfter(before, after)).toEqual({
      ok: false,
      missing: ["LegalStatus", "OccupantType"],
    });
  });
});

describe("applyChange with the readiness rule (one rule at the shared save door)", () => {
  // Every status the moves table lets into Active, written out: a new source status turns this red.
  const SOURCES = ["Incomplete", "Pending", "Hold"] as const;

  it("lets every source into Đang bán when ready, and refuses it with the missing list when one part lacks", () => {
    expect(SOURCES).toHaveLength(3);
    for (const from of SOURCES) {
      const ready = applyChange(
        base({ ...FULL, standardStatus: from }),
        { field: "standardStatus", standardStatus: "Active" },
        AT,
      );
      expect(ready.ok, `san-sang-ban-cua: ${from} đủ mà không vào`).toBe(true);
      for (const part of READY_PARTS) {
        const l = base({ ...FULL, standardStatus: from, [FIELD[part]]: undefined });
        const out = applyChange(l, { field: "standardStatus", standardStatus: "Active" }, AT);
        expect(out, `san-sang-ban-cua: ${from} thiếu ${part} vẫn vào Đang bán`).toEqual({
          ok: false,
          why: { rule: "not-ready", missing: [part] },
        });
      }
    }
  });

  it("refuses clearing the legal status of an Active listing; the listing is not changed", () => {
    const l = base({ ...FULL, standardStatus: "Active" });
    const out = applyChange(l, { field: "details", legalStatus: null }, AT);
    expect(out).toEqual({ ok: false, why: { rule: "not-ready", missing: ["LegalStatus"] } });
    expect(l.legalStatus).toBe("Sổ hồng");
  });

  it("refuses clearing the occupant type of an Active listing", () => {
    const out = applyChange(
      base({ ...FULL, standardStatus: "Active" }),
      { field: "details", occupantType: null },
      AT,
    );
    expect(out).toEqual({ ok: false, why: { rule: "not-ready", missing: ["OccupantType"] } });
  });

  it("still lets a ready Active listing change its price, and lets it leave Đang bán", () => {
    const l = base({ ...FULL, standardStatus: "Active" });
    expect(applyChange(l, { field: "listPrice", listPrice: 4_700_000_000 }, AT).ok).toBe(true);
    expect(applyChange(l, { field: "standardStatus", standardStatus: "Hold" }, AT).ok).toBe(true);
  });
});
