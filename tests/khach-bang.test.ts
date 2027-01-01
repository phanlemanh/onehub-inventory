// The expected answers of ZL-8a (tests/db/khach-bang.ts) are typed by hand from the contract; the rule of who reads which
// line is written apart from them. Here the two meet without a database, and the counts the contract names are held.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  type EntrySide,
  type PersonNow,
  type SeenAs,
  sideOf,
  sidesRead,
  type Writer,
} from "@/modules/messaging/entry-side";

import {
  CALLS_AFTER_HAND_OVER,
  DAY,
  DOINGS,
  GIVEN_TO_F,
  HAND_OVERS,
  LINES,
  type Line,
  may,
  MAY_OF,
  MOMENTS,
  OF_K,
  OLD_LINES,
  type Reader,
  READERS,
  REFUSED_FIRST,
  type Somebody,
  TAGGED,
} from "./db/khach-bang";

const person = (is: Partial<PersonNow>): PersonNow => ({
  ...{ tied: true, buyerType: false, ownsNow: false, everOwned: false },
  ...is,
});
const OWNER = person({ ownsNow: true, everOwned: true });
const BUYER = person({ buyerType: true });
const BOTH = person({ buyerType: true, ownsNow: true, everOwned: true });
const NOW: Record<Somebody, PersonNow> = {
  ...{ M: BUYER, Q: BUYER, N: BUYER, U: person({ buyerType: true, everOwned: true }) },
  ...{ P: BOTH, R: BOTH, V: BOTH, A: OWNER, A2: person({ everOwned: true }), G: OWNER },
  S: person({ tied: false }),
};
const WRITER: Partial<Record<Reader, Writer>> = {
  ...{ K: "buyer-agent", K2: "buyer-agent", D: "list-agent", F: "list-agent" },
};
/** Why each of them may open a conversation today, but for F; K has no reason at P and V while the unit stands. */
const SEEN: Record<Somebody, Partial<Record<Reader, readonly SeenAs[]>>> = {
  ...{ M: { K: ["buyer-agent"] }, U: { K: ["buyer-agent"] }, N: { K: ["buyer-agent"] } },
  ...{ Q: { K2: ["buyer-agent"] }, P: { D: ["keeper"] }, R: { H: ["keeper", "buyer-agent"] } },
  ...{ A: { D: ["keeper"] }, V: { H: ["keeper"] }, A2: {}, S: {}, G: {} },
};
const reasons = (of: Somebody, who: Reader): readonly SeenAs[] => {
  if (who === "T" || who === "CA") return ["company"];
  if (who === "F") return GIVEN_TO_F.includes(of) && !NOW[of].buyerType ? ["assigned"] : [];
  return SEEN[of][who] ?? [];
};
/** Who reads a line of this side; its writer too, while nobody can tell the side and they may still open the conversation. */
const readersOf = (of: Somebody, side: EntrySide, by?: Reader) =>
  READERS.filter((who) => {
    const as = reasons(of, who);
    return sidesRead(as).includes(side) || (side === "unclear" && by === who && as.length > 0);
  });
const then = ({ of, when }: Line): PersonNow =>
  when === "owner" ? OWNER : when === "buyer" ? BUYER : NOW[of];
const called = ({ of, kind, by, when }: Line) => [of, kind, by, when].filter(Boolean).join(" ");

describe("the expected answers of the contract", () => {
  it.each(LINES.map((line) => [called(line), line] as const))("side of %s", (_, line) => {
    const writer = (line.by && WRITER[line.by]) ?? "other";
    expect(sideOf(line.kind, then(line), writer)).toBe(line.side);
  });

  it.each(LINES.map((line) => [called(line), line] as const))("readers of %s", (_, line) => {
    const readers = readersOf(line.of, line.side, line.by);
    expect(readers).toEqual(READERS.filter((who) => line.readers.includes(who)));
  });

  it.each(TAGGED)("a line of $of tagged $to", (tagged) => {
    expect(readersOf(tagged.of, tagged.to, "by" in tagged ? tagged.by : undefined)).toEqual(
      tagged.readers,
    );
  });

  it("a line about buying is lost to its writer once it is tagged so", () => {
    const wrote = LINES.filter((l) => l.of === "V" && l.by === "H" && l.side === "unclear");
    expect(wrote.map((l) => l.readers)).toEqual([
      ["H", "T", "CA"],
      ["H", "T", "CA"],
    ]);
    expect(TAGGED.find((t) => t.of === "V" && t.to === "buyer")?.readers).not.toContain("H");
  });

  it("no line stands twice, and every kind of line is there for every kind of person", () => {
    expect(new Set(LINES.map(called)).size).toBe(LINES.length);
    expect(LINES).toHaveLength(54);
    for (const of of ["A", "A2", "M", "U", "P", "R", "V"] as const)
      expect(new Set(LINES.filter((l) => l.of === of).map((l) => l.kind)), of).toEqual(
        new Set(["in", "out", "note", "assign", "confirm"]),
      );
  });

  it("K does everything with the buyers of K, and nothing with anybody else", () => {
    for (const of of MAY_OF)
      for (const doing of DOINGS)
        expect(may(of, "K", doing), `${of} ${doing}`).toBe(of === "M" || of === "U");
    expect(OF_K.inbox.filter((of) => !may(of, "K", "read"))).toEqual([]);
    expect(OF_K.refused.filter((of) => of !== "A" && may(of, "K", "read"))).toEqual([]);
  });

  it("whoever may read somebody reads a line of theirs, and nobody else does", () => {
    for (const of of ["M", "U", "P", "R"] as const) {
      const readers = new Set(LINES.filter((l) => l.of === of).flatMap((l) => l.readers));
      expect(
        READERS.filter((who) => readers.has(who)),
        of,
      ).toEqual(READERS.filter((who) => may(of, who, "read")));
    }
  });

  it("holds as many cases as the contract names", () => {
    expect(READERS.length * DOINGS.length).toBe(42);
    expect(HAND_OVERS).toHaveLength(12);
    expect(MOMENTS).toHaveLength(4);
    expect(new Set(REFUSED_FIRST).size).toBe(13);
  });

  it("the contract lets no call through after a hand-over; the calls are counted in tests/db/khach-doi-tay.db.test.ts", () => {
    expect(CALLS_AFTER_HAND_OVER).toBe(0);
  });

  it("a hand-over never shows a buyer's lines to a list agent, and only an erasure or taking the buyer out takes them from the company", () => {
    for (const { how, of, readers } of HAND_OVERS) {
      expect(of, how).toEqual(how.includes("merged") ? ["M", "Q"] : ["M"]);
      expect(
        ["D", "F", "H"].filter((who) => readers.includes(who as Reader)),
        how,
      ).toEqual([]);
      // Taken out of the book: the owner's word of 25/12, nobody reads them, and the lines stay.
      const closed = how.includes("erased") || how.includes("taken out");
      expect([readers.includes("T"), readers.includes("CA")], how).toEqual([!closed, !closed]);
      if (closed) expect(readers).toEqual([]);
    }
    const reads = (who: Reader) =>
      HAND_OVERS.filter((h) => h.readers.includes(who)).map((h) => h.how);
    expect(reads("K")).toEqual(["Q is merged into M", "D records M as an owner and takes it back"]);
    expect(reads("K2")).toEqual(["K2 looks after M", "M is merged into Q"]);
  });

  it("the team lead does everything, the admin never looks up or invites", () => {
    for (const of of MAY_OF)
      for (const doing of DOINGS) {
        expect(may(of, "T", doing), `T ${of} ${doing}`).toBe(true);
        expect(may(of, "CA", doing), `CA ${of} ${doing}`).toBe(
          doing !== "find" && doing !== "invite",
        );
      }
  });

  it("a list agent does everything with an owner whose unit they keep, and nothing with a buyer, given by hand or not", () => {
    for (const of of MAY_OF)
      for (const doing of DOINGS) {
        expect(may(of, "D", doing), `D ${of} ${doing}`).toBe(of === "P");
        expect(may(of, "F", doing), `F ${of} ${doing}`).toBe(false);
        expect(may(of, "H", doing), `H ${of} ${doing}`).toBe(of === "R");
      }
    expect(GIVEN_TO_F).toEqual(expect.arrayContaining(["M", "P"]));
  });

  it("the shares of a day are those of the contract", () => {
    const contract = readFileSync("_acceptance/ket-ban-va-nhan-tin-khach/contract.md", "utf8");
    const { buyers, company } = DAY;
    expect(contract).toContain(
      `trần cả sàn là ${company["find-user"]} lượt tìm và ${company["ask-friend"]} lời mời một ngày`,
    );
    expect(contract).toContain(
      `lượt tìm thứ ${buyers["find-user"] + 1} và lời mời thứ ${buyers["ask-friend"] + 1};`,
    );
  });

  it("an old line differs from a line written now only for whoever buys and once owned", () => {
    const were: Record<(typeof OLD_LINES)[number]["person"], PersonNow> = {
      ...{
        "only an owner": OWNER,
        "owned once": NOW.A2,
        "only a buyer": BUYER,
        "buys and owns": BOTH,
      },
      ...{ "buys and owned once": NOW.U, neither: person({}), "not tied": NOW.S },
    };
    expect(OLD_LINES.map((l) => l.person).toSorted()).toEqual(Object.keys(were).toSorted());
    const differ = OLD_LINES.filter((old) => {
      const now = were[old.person];
      const today = [
        sideOf("in", now),
        sideOf("out", now, "list-agent"),
        sideOf("out", now, "other"),
        sideOf("assign", now),
      ];
      return today.join() !== [old.in, old.listAgent, old.other, old.given].join();
    });
    expect(differ.map((l) => l.person)).toEqual(["buys and owned once"]);
    // What the contract says of old lines of whoever buys and owns or owned: the list agent's are the owner's, the rest unclear.
    for (const { person: who, ...sides } of OLD_LINES)
      if (were[who].buyerType && were[who].everOwned)
        expect(sides, who).toEqual({
          in: "unclear",
          listAgent: "list",
          other: "unclear",
          given: "list",
        });
  });
});
