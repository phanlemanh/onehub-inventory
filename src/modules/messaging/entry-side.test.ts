import { describe, expect, it } from "vitest";

import { type EntrySide, type PersonNow, type SeenAs, sideOf, sidesRead } from "./entry-side";

/** Who the person of the conversation is when a line is written: the rows of the contract's table. */
const now = (changes: Partial<PersonNow> = {}): PersonNow => ({
  tied: true,
  buyerType: false,
  ownsNow: false,
  everOwned: false,
  ...changes,
});
type Expected = {
  in: EntrySide;
  "list-agent": EntrySide;
  "buyer-agent": EntrySide;
  other: EntrySide;
};
const all = (side: EntrySide): Expected => ({
  in: side,
  "list-agent": side,
  "buyer-agent": side,
  other: side,
});
const PEOPLE: [string, PersonNow, Expected][] = [
  ["owns a unit, no buyer type", now({ ownsNow: true, everOwned: true }), all("list")],
  ["owned once, no buyer type", now({ everOwned: true }), all("list")],
  ["a buyer who never owned", now({ buyerType: true }), all("buyer")],
  ["a buyer who owned once", now({ buyerType: true, everOwned: true }), all("buyer")],
  [
    "a buyer who owns now",
    now({ buyerType: true, ownsNow: true, everOwned: true }),
    { in: "unclear", "list-agent": "list", "buyer-agent": "buyer", other: "unclear" },
  ],
  ["tied and neither", now(), all("none")],
  ["not tied", now({ tied: false }), all("none")],
  // Someone typed the number of a known person, and nobody has tied the conversation to them yet.
  ["not tied, the number of a buyer", now({ tied: false, buyerType: true }), all("none")],
  [
    "not tied, the number of an owner",
    now({ tied: false, ownsNow: true, everOwned: true }),
    all("none"),
  ],
];
const WRITERS = ["list-agent", "buyer-agent", "other"] as const;

describe("the side of a line", () => {
  describe.each(PEOPLE)("%s", (_, person, expected) => {
    it("what the person writes", () => expect(sideOf("in", person)).toBe(expected.in));
    it.each(WRITERS)("a message or a note by %s", (writer) => {
      expect(sideOf("out", person, writer)).toBe(expected[writer]);
      expect(sideOf("note", person, writer)).toBe(expected[writer]);
    });
    it.each(["assign", "confirm"] as const)("a line of the kind %s is the owner's", (kind) => {
      for (const writer of WRITERS) expect(sideOf(kind, person, writer)).toBe("list");
    });
  });

  it("owner without a unit counted as a buyer", () => {
    expect(sideOf("in", now({ everOwned: true }))).not.toBe("buyer");
  });

  it("a message that asks about a unit is the owner's where the writer does not say which side, and changes nothing else (the owner, 26/12)", () => {
    const both = now({ buyerType: true, ownsNow: true, everOwned: true });
    expect(sideOf("out", both, "other", true), "a team lead's question about a unit").toBe("list");
    for (const [, person, expected] of PEOPLE)
      for (const writer of WRITERS) {
        const want = expected[writer] === "unclear" ? "list" : expected[writer];
        expect(sideOf("out", person, writer, true)).toBe(want);
      }
  });

  it("a writer nobody named never gives a side to a line of a person who is both", () => {
    const both = now({ buyerType: true, ownsNow: true, everOwned: true });
    expect(sideOf("out", both)).toBe("unclear");
  });
});

describe("the sides a person reads", () => {
  const READS: [readonly SeenAs[], readonly EntrySide[]][] = [
    [["company"], ["none", "list", "buyer", "unclear"]],
    [["keeper"], ["none", "list"]],
    [["assigned"], ["none", "list"]],
    [["buyer-agent"], ["buyer"]],
    [
      ["keeper", "assigned"],
      ["none", "list"],
    ],
    [
      ["keeper", "buyer-agent"],
      ["none", "list", "buyer"],
    ],
    [
      ["company", "buyer-agent"],
      ["none", "list", "buyer", "unclear"],
    ],
    [[], []],
  ];
  it.each(READS)("%j", (as, sides) => {
    const read = sidesRead(as);
    expect(new Set(read)).toEqual(new Set(sides));
    expect(read, "a side is named twice").toHaveLength(sides.length);
  });

  it("keeping, being given and looking after a buyer do not open an unclear line", () => {
    const some: SeenAs[] = ["keeper", "assigned", "buyer-agent"];
    expect(sidesRead(some)).not.toContain("unclear");
  });
});
