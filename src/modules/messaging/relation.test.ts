// Row ZL-4 (so-co-zalo-va-ket-ban), AC-5: what the screens say of a person on the network. The table below is the design's,
// typed out by hand («Lời mời: các trạng thái»): what the network said last, down; the mark of our last invitation, across.
import { describe, expect, it } from "vitest";

import { standing, type RelationView, type Says, type ZaloColumn } from "./relation";
import type { Relation } from "./service-protocol";

type Mark = "no mark" | "within 30 days" | "unclear" | "past 30 days";
type Cell = [says: Says | null, offers: "invite" | "look" | null, column: ZaloColumn];

const MARKS: readonly Mark[] = ["no mark", "within 30 days", "unclear", "past 30 days"];

const invitation = (
  state: "going" | "asked" | "unclear",
  more: Partial<NonNullable<RelationView["invitation"]>> = {},
): NonNullable<RelationView["invitation"]> => ({
  state,
  at: "2026-12-24T03:00:00.000Z",
  by: "[Tên]",
  mine: false,
  held: state === "asked",
  lookedSince: true,
  ...more,
});

const person = (relation: Relation, more: Partial<RelationView> = {}): RelationView => ({
  known: "person",
  conversationId: "c1",
  relation,
  missed: false,
  talked: false,
  ...more,
});

/** Each cell is read after a lookup that followed the invitation, as the table is. */
function seen(relation: Relation, mark: Mark, missed: boolean): RelationView {
  if (mark === "no mark") return person(relation, { missed });
  if (mark === "within 30 days")
    return person(relation, { missed, invitation: invitation("asked") });
  if (mark === "past 30 days")
    return person(relation, { missed, invitation: invitation("asked", { held: false }) });
  // A lookup that says `asked` confirms an unclear invitation, and the query then calls it asked.
  if (relation === "asked") return person(relation, { missed, invitation: invitation("asked") });
  return person(relation, { missed, invitation: invitation("unclear") });
}

const asked: Cell = ["asked", null, "asked"];
const friend: Cell = ["friend", null, "friend"];
const none: Cell = ["none", "invite", "not-friend"];
const askedUs: Cell = ["asked-us", "invite", "not-friend"];
const unknown: Cell = ["unknown", "invite", "not-friend"];
const stillUnclear: Cell = ["still-unclear", "invite", "unclear"];

const TABLE: [row: string, relation: Relation, missed: boolean, cells: [Cell, Cell, Cell, Cell]][] =
  [
    ["not friends", "none", false, [none, asked, none, none]],
    ["we invited, waiting", "asked", false, [["pending", null, "asked"], asked, asked, asked]],
    ["friends", "friend", false, [friend, friend, friend, friend]],
    ["they invited us", "asked-us", false, [askedUs, asked, askedUs, askedUs]],
    ["the relation is not said", "unknown", false, [unknown, asked, stillUnclear, unknown]],
    ["not found, found before", "none", true, [none, asked, stillUnclear, none]],
  ];

const answer = (view: RelationView): Cell => {
  const { says, offers, column } = standing(view);
  return [says, offers, column];
};

describe("the 26 cells of the design", () => {
  const cells = TABLE.flatMap(([row, relation, missed, line]) =>
    MARKS.map((mark, i) => ({ row, mark, view: seen(relation, mark, missed), cell: line[i]! })),
  );

  it("are 24 in the table and two that stand alone", () => {
    expect(cells).toHaveLength(24);
  });

  it.each(cells)("$row × $mark", ({ view, cell }) => {
    expect(answer(view)).toEqual(cell);
  });

  it("not found, and friends before: still friends", () => {
    expect(answer(person("friend", { missed: true }))).toEqual(friend);
  });

  it("not found, and never found", () => {
    expect(answer({ ...person("unknown"), known: "not-found" })).toEqual([
      "not-found",
      null,
      "not-found",
    ]);
  });
});

describe("the rows without a cell", () => {
  it("nobody looked yet: no sentence, and no button of the block's own", () => {
    expect(answer({ ...person("unknown"), known: "never" })).toEqual([null, null, "not-looked"]);
  });

  it("the owner's number changed: look again first, whatever was known", () => {
    for (const relation of ["friend", "asked", "asked-us", "none", "unknown"] as const)
      expect(answer({ ...person(relation), known: "number-changed" })).toEqual([
        "number-changed",
        "look",
        "not-looked",
      ]);
  });

  it.each([
    ["friend", "friend"],
    ["asked", "asked"],
    ["asked-us", "not-friend"],
    ["none", "not-friend"],
    ["unknown", "not-friend"],
  ] as const)("the person belongs to another contact, and is %s", (relation, column) => {
    expect(answer({ ...person(relation), known: "attached" })).toEqual(["attached", null, column]);
  });

  it.each([
    ["none", "not-friend"],
    ["asked-us", "not-friend"],
    ["unknown", "not-friend"],
  ] as const)("an invitation is going, last known %s", (relation, column) => {
    // The column keeps its word until there is a result.
    expect(answer(person(relation, { invitation: invitation("going") }))).toEqual([
      "going",
      null,
      column,
    ]);
  });

  it("an invitation that ended unclear, and nobody looked since: look first", () => {
    for (const relation of ["none", "asked-us", "unknown"] as const)
      expect(
        answer(person(relation, { invitation: invitation("unclear", { lookedSince: false }) })),
      ).toEqual(["unclear", "look", "unclear"]);
  });

  it("past day 30 and nobody looked since: the mark stays, with a look", () => {
    for (const relation of ["none", "asked", "asked-us", "unknown"] as const)
      expect(
        answer(
          person(relation, {
            invitation: invitation("asked", { held: false, lookedSince: false }),
          }),
        ),
      ).toEqual(["asked", "look", "asked"]);
  });

  it("confirmed by a lookup, then missed by the next: still held", () => {
    expect(answer(person("asked", { missed: true, invitation: invitation("asked") }))).toEqual(
      asked,
    );
  });

  it("missed after somebody saw them wait: still waiting", () => {
    expect(answer(person("asked", { missed: true }))).toEqual(["pending", null, "asked"]);
  });

  it("day 40, one refused and one that stayed unclear with no relation said since: may be invited", () => {
    // Refused is no invitation at all; unclear never grows a rule of 30 days.
    expect(answer(person("unknown"))).toEqual(unknown);
    expect(
      answer(
        person("unknown", {
          invitation: invitation("unclear", { at: "2026-11-14T03:00:00.000Z" }),
        }),
      ),
    ).toEqual(stillUnclear);
  });

  it("who invited, and whether they talked, change nothing", () => {
    expect(
      answer(person("none", { talked: true, invitation: invitation("asked", { mine: true }) })),
    ).toEqual(asked);
    expect(answer(person("none", { talked: true }))).toEqual(none);
  });
});
