// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-3): which unit an answer is about, for each person who keeps one. A unit is
// offered for one press only when the words leave no other; whoever keeps the rest is never told of.
import { describe, expect, it } from "vitest";

import type { UnitFacts } from "@/modules/listings";
import type { BurstWords } from "@/modules/messaging/reply/burst";
import { offersOf, type Reading } from "@/modules/messaging/reply/judge";

const TY = (n: number) => Math.round(n * 1_000_000_000);
const unit = (listingId: string, unitCode: string, more: Partial<UnitFacts> = {}): UnitFacts => ({
  listingId,
  unitCode,
  version: 1,
  status: "Active",
  transaction: "sale",
  listPrice: TY(4.2),
  changedAt: null,
  ...more,
});
const burst = (said: string, before: string[] = []): BurstWords => ({
  above: [],
  asked: before.at(-1) ?? null,
  before,
  said: [said],
  wroteAt: new Date("2026-12-25T02:00:00Z"),
});
const KEPT: Reading = { outcome: "PriceKept", price: null };
const LOWERED: Reading = { outcome: "PriceLowered", price: { bare: false, value: TY(4) } };
const DEPOSITED: Reading = { outcome: "Deposited", price: null };

/** The offers as «one: code» or «pick: code, code», to compare at a glance. */
function seen(
  reading: Reading,
  b: BurstWords,
  units: UnitFacts[],
  of: Partial<Parameters<typeof offersOf>[3]> = {},
): string | null {
  const got = offersOf(reading, b, units, { elsewhere: false, askedLast: null, ...of });
  if (got === null) return null;
  return got.kind === "one"
    ? `one: ${got.offer.unitCode}`
    : `pick: ${got.offers.map((o) => o.unitCode).join(", ")}`;
}

const D = [unit("d1", "S1.01-0905"), unit("d2", "S1.01-1203")];
const E = [unit("e1", "S2.05-1508")];
const WAYS = [
  ["S1.01-0905", "Căn S1.01-0905", { d: "one: S1.01-0905", e: null }],
  ["typed loosely", "căn s1.01 0905", { d: "one: S1.01-0905", e: null }],
  ["the last part", "căn 0905", { d: "pick: S1.01-0905", e: null }],
  ["the last part alone", "0905", { d: "pick: S1.01-0905", e: null }],
  ["a unit of E", "căn 1508", { d: null, e: "pick: S2.05-1508" }],
  ["a whole code of E", "S2.05-1508", { d: null, e: "one: S2.05-1508" }],
  ["a unit nobody has", "căn 0777", { d: null, e: null }],
  ["two units of D", "0905 với 1203", { d: "pick: S1.01-0905, S1.01-1203", e: null }],
  ["one of D, one of E", "0905 và 1508", { d: null, e: null }],
  ["no code", "", { d: "pick: S1.01-0905, S1.01-1203", e: "pick: S2.05-1508" }],
] as const;

describe("which unit, for D who keeps two and E who keeps one of the same owner", () => {
  it.each(
    WAYS.flatMap(([way, text, expected]) =>
      (
        [
          [KEPT, "vẫn vậy nhé"],
          [LOWERED, "để 4 tỷ nhé"],
          [DEPOSITED, "nhận cọc rồi"],
        ] as const
      ).map(([reading, rest]) => [way, `${text} ${rest}`.trim(), reading, expected] as const),
    ),
  )("%s: «%s»", (_, text, reading, expected) => {
    const of = { elsewhere: true };
    expect(seen(reading, burst(text), D, of), "listing guessed").toBe(expected.d);
    expect(seen(reading, burst(text), E, of), "listing guessed").toBe(expected.e);
    // The whole answer each of them gets, not only the codes it shows.
    const answer = (units: UnitFacts[]) =>
      JSON.stringify(offersOf(reading, burst(text), units, { elsewhere: true, askedLast: "e1" }));
    expect(answer(D), "other keeper's listing leaked").not.toMatch(/1508|e1/);
    expect(answer(E), "other keeper's listing leaked").not.toMatch(/0905|1203|d1|d2/);
  });
});

describe("one press only when nothing else could be meant", () => {
  const [first] = D as [UnitFacts, UnitFacts];

  it("takes the only unit an owner has in the brokerage", () => {
    expect(seen(KEPT, burst("còn em"), [first])).toBe("one: S1.01-0905");
    expect(seen(KEPT, burst("còn em"), [first], { elsewhere: true })).toBe("pick: S1.01-0905");
    expect(seen(KEPT, burst("căn 0905 giữ giá"), [first])).toBe("one: S1.01-0905");
  });

  it("lets the person choose between two codes with one ending", () => {
    const alike = unit("d3", "S2.05-0905");
    expect(seen(KEPT, burst("căn 0905 giữ giá"), [first, alike]), "listing guessed").toBe(
      "pick: S1.01-0905, S2.05-0905",
    );
    expect(seen(KEPT, burst("căn 0905 giữ giá"), [first], { elsewhere: true })).toBe(
      "pick: S1.01-0905",
    );
    expect(seen(KEPT, burst("S2.05-0905 giữ giá"), [first, alike])).toBe("one: S2.05-0905");
  });

  it("lets the person choose between the sale and the lease of one unit", () => {
    const rent = unit("d4", "S1.01-0905", { transaction: "lease", listPrice: 12_000_000 });
    expect(seen(KEPT, burst("S1.01-0905 vẫn vậy"), [first, rent])).toBe(
      "pick: S1.01-0905, S1.01-0905",
    );
    // Only one of the two fits, and it is still a button to press, not a choice made for the person.
    expect(seen(LOWERED, burst("S1.01-0905 để 4 tỷ"), [first, rent])).toBe("pick: S1.01-0905");
  });

  it("offers every unit that fits, the one asked last first, then by code", () => {
    const four = ["S1.01-1101", "S1.01-0905", "S1.01-0203", "S1.01-1003"].map((c) => unit(c, c));
    expect(seen(KEPT, burst("mấy căn vẫn giữ giá nhé"), four, { askedLast: "S1.01-1003" })).toBe(
      "pick: S1.01-1003, S1.01-0203, S1.01-0905, S1.01-1101",
    );
    const held = [unit("a", "S1.01-0101", { status: "Hold" }), first];
    expect(seen(KEPT, burst("vẫn giữ giá nhé"), held)).toBe("pick: S1.01-0905");
  });

  it("says of each unit its own way, its own old price and the one new price", () => {
    const [low, high] = [
      unit("p1", "S1.01-0905", { listPrice: TY(3.5) }),
      unit("p2", "S1.01-1203", { listPrice: TY(4.2) }),
    ];
    const NEW: Reading = { outcome: "PriceNew", price: { bare: false, value: TY(4) } };
    const got = offersOf(NEW, burst("đăng giá 4 tỷ nhé"), [low, high], {
      elsewhere: false,
      askedLast: null,
    });
    expect(
      got?.kind === "pick" && got.offers.map((o) => [o.unitCode, o.outcome, o.from, o.to]),
    ).toEqual([
      ["S1.01-0905", "PriceRaised", TY(3.5), TY(4)],
      ["S1.01-1203", "PriceLowered", TY(4.2), TY(4)],
    ]);
  });

  it("does not take a phone, a price, a year or an area for a unit code", () => {
    for (const text of [
      "giữ giá, gọi 0900 000 012",
      "năm 2026 vẫn giá cũ",
      "căn 100m2 vẫn giá cũ",
      "căn 2 phòng vẫn 4 tỷ 2",
      "căn 2pn vẫn 4200tr",
    ])
      expect(seen(KEPT, burst(text), [first]), text).toBe("one: S1.01-0905");
  });

  it("takes a tower for what it says of the unit", () => {
    const two = [first, unit("d5", "S1.02-0905")];
    expect(seen(KEPT, burst("tòa S1.02 căn 0905 giữ giá"), two)).toBe("one: S1.02-0905");
    expect(seen(KEPT, burst("S1.02 giữ giá nhé"), two)).toBe("one: S1.02-0905");
    expect(seen(KEPT, burst("S1.02 giữ giá nhé"), two, { elsewhere: true })).toBe(
      "pick: S1.02-0905",
    );
    expect(seen(KEPT, burst("tòa S1.01 giữ giá nhé"), [first])).toBe("one: S1.01-0905");
    expect(seen(KEPT, burst("căn 1205 giữ giá"), [unit("a", "A1205")])).toBe("one: A1205");
    expect(seen(KEPT, burst("B1205 giữ giá"), [unit("a", "A1205")])).toBeNull();
    for (const [mine, said] of [
      ["T1-0905", "căn 0905 tòa T5 giữ giá"],
      ["P1-0905", "căn 0905 tòa P5 giữ giá"],
      ["T1-0905", "T5 0905 giữ giá"],
      ["A-0905", "tòa B căn 0905 giữ giá"],
      ["B-0905", "căn A-0905 giữ giá"],
      ["S1.01-0905", "căn 0905 toà số 5 giữ giá"],
    ] as const)
      expect(seen(KEPT, burst(said), [unit("a", mine)]), said).toBeNull();
    for (const [mine, said] of [
      ["T1-0905", "căn 0905 tòa T1 giữ giá"],
      ["A-0905", "tòa A căn 0905 giữ giá"],
      ["A-0905", "căn A-0905 giữ giá"],
    ] as const)
      expect(seen(KEPT, burst(said), [unit("a", mine)]), said).toBe(`one: ${mine}`);
    expect(seen(KEPT, burst("t7 em qua, giữ giá"), [first])).toBe("one: S1.01-0905");
  });

  it("reads a short last part only after the word for a unit", () => {
    const low = [unit("l1", "LK5-12"), unit("l2", "LK5-14")];
    expect(seen(KEPT, burst("căn 12 giữ giá"), low)).toBe("one: LK5-12");
    expect(seen(KEPT, burst("12 giờ anh gọi, giữ giá"), low)).toBe("pick: LK5-12, LK5-14");
  });
});
