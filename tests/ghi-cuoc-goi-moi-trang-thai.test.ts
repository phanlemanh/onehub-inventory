// Row DT-2 (hồ sơ ghi-cuoc-goi-moi-trang-thai), E2L: the outcomes of a call by listing status. The table is the
// contract's, copied as literals; the test never reads OUTCOMES_BY_STATUS to build what it expects.
import { describe, expect, it } from "vitest";

import type { ListingStandardStatus, OwnerCallOutcome } from "@/generated/ontology";
import {
  applyChange,
  callParts,
  canMove,
  NEEDS_READY,
  OUTCOME_TARGET,
  outcomeFits,
  OUTCOMES_BY_STATUS,
  RECORD_ONLY_OUTCOMES,
  STATUS_NEXT,
} from "@/modules/listings";

const TABLE: Record<ListingStandardStatus, OwnerCallOutcome[]> = {
  Incomplete: ["DetailsCompleted", "OwnerPaused", "OwnerChangedMind", "Talked", "NoAnswer"],
  Active: [
    "PriceLowered",
    "PriceKept",
    "Deposited",
    "SoldHere",
    "SoldElsewhere",
    "OwnerPaused",
    "OwnerChangedMind",
    "Talked",
    "NoAnswer",
  ],
  Pending: ["SoldHere", "DepositFell", "SoldElsewhere", "OwnerChangedMind", "Talked", "NoAnswer"],
  Hold: ["OwnerResumed", "OwnerChangedMind", "Talked", "NoAnswer", "StillPaused"],
  Closed: ["Talked", "NoAnswer", "WantsToRelist"],
  Withdrawn: ["Talked", "NoAnswer", "WantsToRelist"],
};
const TARGET: Partial<Record<OwnerCallOutcome, ListingStandardStatus>> = {
  Deposited: "Pending",
  SoldHere: "Closed",
  SoldElsewhere: "Withdrawn",
  OwnerChangedMind: "Withdrawn",
  OwnerPaused: "Hold",
  DetailsCompleted: "Active",
  DepositFell: "Active",
  OwnerResumed: "Active",
};
const RECORD_ONLY: OwnerCallOutcome[] = ["Talked", "NoAnswer", "StillPaused", "WantsToRelist"];
const STATUSES = Object.keys(TABLE) as ListingStandardStatus[];
const OUTCOME_ORDER: OwnerCallOutcome[] = [
  "PriceLowered",
  "PriceKept",
  "Deposited",
  "SoldHere",
  "SoldElsewhere",
  "NoAnswer",
  "Talked",
  "OwnerPaused",
  "DetailsCompleted",
  "DepositFell",
  "OwnerResumed",
  "StillPaused",
  "OwnerChangedMind",
  "WantsToRelist",
];

describe("outcomes of a call by listing status (E2L)", () => {
  it.each(STATUSES)("the outcomes of %s match the contract, in order", (status) => {
    for (const outcome of TABLE[status])
      expect(
        OUTCOMES_BY_STATUS[status],
        `ghi-cuoc-goi-moi-trang-thai: thiếu ${outcome} ở ${status}`,
      ).toContain(outcome);
    expect(OUTCOMES_BY_STATUS[status], `ghi-cuoc-goi-moi-trang-thai: thứ tự ở ${status}`).toEqual(
      TABLE[status],
    );
  });

  it("each outcome that moves the listing targets the contract's status", () => {
    for (const [outcome, target] of Object.entries(TARGET))
      expect(
        OUTCOME_TARGET[outcome as OwnerCallOutcome],
        `${outcome} targets ${OUTCOME_TARGET[outcome as OwnerCallOutcome]}, contract says ${target}`,
      ).toBe(target);
    expect(Object.keys(OUTCOME_TARGET).toSorted()).toEqual(Object.keys(TARGET).toSorted());
  });

  it("each moving outcome of a status is one real step of the lifecycle", () => {
    for (const status of STATUSES)
      for (const outcome of TABLE[status]) {
        const target = TARGET[outcome];
        if (target)
          expect(canMove(status, target), `${status} → ${target} by ${outcome}`).toBe(true);
      }
  });

  it("each step of the lifecycle has at least one outcome", () => {
    for (const status of STATUSES)
      for (const to of STATUS_NEXT[status])
        expect(
          TABLE[status].some((o) => TARGET[o] === to),
          `no outcome moves ${status} to ${to}`,
        ).toBe(true);
  });

  it("record-only outcomes are the four of the contract, and two outcomes ask the listing to be ready", () => {
    expect([...RECORD_ONLY_OUTCOMES].toSorted()).toEqual(RECORD_ONLY.toSorted());
    expect([...NEEDS_READY].toSorted()).toEqual(["DetailsCompleted", "OwnerResumed"]);
  });

  it("an outcome fits a status only when the contract's row lists it", () => {
    expect(outcomeFits("Closed", "PriceLowered")).toBe(false);
    expect(outcomeFits("Pending", "Deposited")).toBe(false);
    expect(outcomeFits("Hold", "StillPaused")).toBe(true);
    expect(outcomeFits("Active", "StillPaused")).toBe(false);
  });
});

const AT = "2026-12-19T08:00:00.000Z";
const listingIn = (status: ListingStandardStatus) => ({
  id: "00000000-0000-4000-8000-0000000a0001",
  companyId: "c",
  buildingName: "S1.01",
  standardStatus: status,
  version: 3,
  unitNumber: "05",
  listPrice: 3_000_000_000,
  legalStatus: "Sổ hồng",
  occupantType: "Owner" as const,
});

describe("what each outcome writes on the listing (E2L, save door)", () => {
  const pairs = STATUSES.flatMap((s) => TABLE[s].map((o) => [s, o] as const));

  it.each(pairs.filter(([, o]) => RECORD_ONLY.includes(o)))(
    "%s · %s records only: no change of the listing",
    (status, outcome) => {
      expect(callParts({ field: "call", outcome }, status)).toEqual([]);
      const out = applyChange(
        listingIn(status),
        { field: "call", outcome, note: "[Tên] nói sẽ báo lại" },
        AT,
      );
      expect(
        out.ok && out.listing.version,
        `ghi-cuoc-goi-moi-trang-thai: kết quả chỉ ghi ${outcome} đổi phiên bản`,
      ).toBe(3);
    },
  );

  it.each(pairs.filter(([, o]) => !RECORD_ONLY.includes(o)))(
    "%s · %s moves the listing as the contract says",
    (status, outcome) => {
      const extra =
        outcome === "PriceLowered"
          ? { listPrice: 2_900_000_000 }
          : outcome === "SoldHere"
            ? { closePrice: 2_950_000_000, closeDate: "2026-12-18" }
            : {};
      const out = applyChange(listingIn(status), { field: "call", outcome, ...extra }, AT);
      expect(out.ok, `ghi-cuoc-goi-moi-trang-thai: máy từ chối ${outcome} ở ${status}`).toBe(true);
      if (!out.ok) return;
      expect(out.listing.standardStatus).toBe(TARGET[outcome] ?? status);
      expect(out.listing.version).toBe(4);
      expect(out.listing.lastConfirmedAt).toBe(AT);
      if (outcome === "OwnerChangedMind")
        expect(out.listing.withdrawnReason).toBe("owner_changed_mind");
    },
  );

  // The misfit is an outcome that only records: a call that carries everything it needs, so the status is the only
  // reason left to refuse it (a price change without a price would be refused even with no status check).
  it.each(STATUSES)("an outcome outside the row of %s is refused", (status) => {
    const misfit = OUTCOME_ORDER.find(
      (o) => RECORD_ONLY.includes(o) && !TABLE[status].includes(o),
    )!;
    expect(
      applyChange(listingIn(status), { field: "call", outcome: misfit }, AT),
      "ghi-cuoc-goi-moi-trang-thai: máy chủ nhận kết quả không hợp",
    ).toEqual({ ok: false, why: { rule: "call" } });
  });

  it("a record-only outcome carries neither details, a price nor a floor", () => {
    expect(
      callParts(
        { field: "call", outcome: "Talked", details: { legalStatus: "Sổ hồng" } },
        "Active",
      ),
    ).toBe("bad");
    expect(
      callParts({ field: "call", outcome: "StillPaused", listPrice: 2_000_000_000 }, "Hold"),
    ).toBe("bad");
    expect(
      callParts({ field: "call", outcome: "WantsToRelist", floorPrice: 2_000_000_000 }, "Closed"),
    ).toBe("bad");
  });

  it("«details completed» takes the price and the details, then moves to Active", () => {
    expect(
      callParts(
        {
          field: "call",
          outcome: "DetailsCompleted",
          listPrice: 3_100_000_000,
          details: { legalStatus: "Sổ hồng" },
        },
        "Incomplete",
      ),
    ).toEqual([
      { field: "details", legalStatus: "Sổ hồng" },
      { field: "listPrice", listPrice: 3_100_000_000 },
      { field: "standardStatus", standardStatus: "Active" },
    ]);
  });

  it("a listing not ready to list is refused with what it misses, after the call's own parts", () => {
    const { legalStatus: _l, listPrice: _p, ...bare } = listingIn("Incomplete");
    expect(applyChange(bare, { field: "call", outcome: "DetailsCompleted" }, AT)).toEqual({
      ok: false,
      why: { rule: "not-ready", missing: ["listPrice", "legalStatus"] },
    });
    const withPrice = applyChange(
      bare,
      { field: "call", outcome: "DetailsCompleted", listPrice: 3_000_000_000 },
      AT,
    );
    expect(withPrice).toEqual({ ok: false, why: { rule: "not-ready", missing: ["legalStatus"] } });
    const { unitNumber: _u, ...noNumber } = listingIn("Hold");
    expect(applyChange(noNumber, { field: "call", outcome: "OwnerResumed" }, AT)).toEqual({
      ok: false,
      why: { rule: "not-ready", missing: ["unitNumber"] },
    });
  });
});
