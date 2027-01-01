// Row mot-lan-luu-mot-dong, AC-6: the key of a press is one with the person, the listing and everything the call said. The
// parts of a call are read from its own shape, so a new part that the key leaves out turns this red without anyone adding it.
import { describe, expect, it, vi } from "vitest";

import { Change } from "./listings-http";
import { requestKeyOf } from "./owner-call-once";
import type { CallChange } from "./save-door";

vi.mock("server-only", () => ({}));

const PRESS = "7d1f0c52-0a57-4f0e-9a51-6f1f3f0e0001";
const USER = "00000000-0000-4000-8000-0000000000a2";
const LISTING = "00000000-0000-4000-8000-0000000a0001";

const CALL: CallChange = {
  field: "call",
  outcome: "PriceLowered",
  listPrice: 3_900_000_000,
  closePrice: 3_850_000_000,
  closeDate: "2026-12-18",
  details: { legalStatus: "Sổ hồng", furnished: "Furnished" },
  note: "gọi lại sau",
  floorPrice: 3_700_000_000,
};
/** Another value for each part of a call. */
const OTHER: Required<Omit<CallChange, "field">> = {
  outcome: "PriceKept",
  listPrice: 3_800_000_000,
  closePrice: 3_840_000_000,
  closeDate: "2026-12-19",
  details: { legalStatus: "Hợp đồng mua bán", furnished: "Furnished" },
  note: "gọi lại sau Tết",
  floorPrice: 3_600_000_000,
};
const keyOf = (change: CallChange) => requestKeyOf(PRESS, USER, LISTING, change);

describe("the key of a press", () => {
  it("is a hash, and the same content gives it whatever the order it was written in", () => {
    const turned = Object.fromEntries(Object.entries(CALL).reverse()) as CallChange;
    turned.details = { furnished: "Furnished", legalStatus: "Sổ hồng" };
    expect(keyOf(CALL)).toMatch(/^[0-9a-f]{64}$/);
    expect(keyOf(turned)).toBe(keyOf(CALL));
    expect(keyOf({ ...CALL }), "the code itself is kept").not.toContain(PRESS.slice(0, 8));
  });

  it("no note is one thing, however it is said", () => {
    const { note: _, ...bare } = CALL;
    expect(keyOf({ ...bare, note: null })).toBe(keyOf(bare));
  });

  const call = Change.options.find((o) => o.shape.field.value === "call")!;
  const parts = Object.keys(call.shape).filter((p) => p !== "field");
  it("asks every part a call has", () => {
    expect(parts.length).toBeGreaterThan(0);
    expect(Object.keys(OTHER).sort()).toEqual([...parts].sort());
  });
  it.each(parts)("%s: another content is another key", (part) => {
    const other = { ...CALL, [part]: OTHER[part as keyof typeof OTHER] };
    const without = Object.fromEntries(
      Object.entries(CALL).filter(([k]) => k !== part),
    ) as unknown as CallChange;
    expect(keyOf(other), `${part}: another content answered as the first`).not.toBe(keyOf(CALL));
    expect(keyOf(without), `${part}: another content answered as the first`).not.toBe(keyOf(CALL));
  });
  it("another person, listing or press is another key", () => {
    const keys = [
      keyOf(CALL),
      requestKeyOf(PRESS, LISTING, LISTING, CALL),
      requestKeyOf(PRESS, USER, USER, CALL),
      requestKeyOf(USER, USER, LISTING, CALL),
    ];
    expect(new Set(keys).size, "person, listing or press left out of the key").toBe(4);
  });
});
