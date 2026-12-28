// @vitest-environment jsdom
// Row BL-1, AC-10: every order of four things done on the inventory, walked on the browser's own history. Two things hold
// after each one: the list has the filters the address tells, and they are the ones that step was left with (where only a
// unit was opened or closed, the ones the list has). orders.test.tsx has no open unit, so it cannot see a step that has
// the address of another one and belongs to another visit.
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DID,
  DOES,
  NAVIGATION,
  PANEL,
  leaveOpenRecord,
  seen,
  useShown,
  wrong,
} from "./history-page";

vi.mock("next/navigation", () => ({
  useSearchParams: () => useShown(),
}));
vi.mock("@/components/candidate/data-region", async () => ({
  onRecordAddress: (await import("@/components/candidate/record-panel")).onRecordAddress,
  leaveOpenRecord: (go: () => void) => leaveOpenRecord(go),
}));
beforeEach(() => vi.stubGlobal("navigation", NAVIGATION));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// Left to long-walks.test.tsx: a second status and two steps at once, which are no other kind of step; another screen,
// which opens this one afresh as a reload does; and the question about typed words.
const LONG_ONLY = /another status|twice|another screen|is asked/;
const NAMES = Object.keys(DOES).filter((name) => !LONG_ONLY.test(name));
const WALKS = NAMES.flatMap((a) =>
  NAMES.flatMap((b) => NAMES.flatMap((c) => NAMES.map((d) => [a, b, c, d]))),
);

describe("the list, the address and what was left agree after every step", () => {
  it("counts every walk", () => {
    // Thirteen things, four in a row.
    expect(WALKS).toHaveLength(28_561);
  });
  for (const first of NAMES)
    it(`first: ${first}`, async () => {
      const bad: string[] = [];
      for (const walk of WALKS.filter(([one]) => one === first)) {
        const what = await wrong(walk);
        if (what) bad.push(`${walk.join("; ")} → ${what}`);
      }
      const such = bad.slice(0, 3).join(" | ");
      expect(bad.length, `${bad.length} walks wrong, such as: ${such}`).toBe(0);
    }, 60_000);
  it("Back that closes a unit keeps the list, and the filter picked beside it", async () => {
    await wrong(["opens a unit", "picks a status", "goes Back"]);
    expect(seen().address, "the address and the list apart").toBe("?status=Hold");
    expect(seen()).toMatchObject({ drawn: 1, holds: "status=Hold" });
  });

  it("the same, the page's own filters changed on the way: heard before the router draws", async () => {
    const beside = ["opens a unit", "picks another status", "has the page read again"];
    expect(await wrong(["picks a type tab", ...beside, "goes Back"])).toBeNull();
    expect(seen(), "the list was drawn anew").toMatchObject({ drawn: 1 });
  });

  it.each([
    ["a newer browser", NAVIGATION],
    ["an older browser", undefined],
  ])(
    "the page read again, then a filter picked beside the unit: Back keeps it, %s",
    async (_, own) => {
      vi.stubGlobal("navigation", own);
      const beside = ["opens a unit", "has the page read again", "picks a status", "goes Back"];
      expect(await wrong(["picks another status", ...beside])).toBeNull();
      expect(seen(), "the list was drawn anew").toMatchObject({ drawn: 1, holds: "status=Hold" });
    },
  );

  it("the page read again beside an open unit: Back keeps what was read last", async () => {
    const closed = ["opens a unit", "has the page read again", "goes Back"];
    expect(await wrong(["picks another status", ...closed])).toBeNull();
    expect(await wrong(["picks another status", ...closed, "goes Forward"])).toBeNull();
  });

  it("a question on the way to a unit left open", async () => {
    DID.clear();
    const asked = "is asked at Back twice, and goes";
    const on = ["opens a unit", "picks a status", "presses the entry", "opens a unit", asked];
    expect(await wrong([...on, "picks another status", "goes Back"])).toBeNull();
    expect(DID, "control: nobody was asked").toContain(asked);
  });
  it.each([
    ["a newer browser", NAVIGATION],
    ["an older browser", undefined],
  ])("a step come back to from another screen, its page read again since, %s", async (_, own) => {
    vi.stubGlobal("navigation", own);
    const twice = "goes to another screen and Back twice";
    const read = ["picks a status", "opens a unit", "has the page read again", twice];
    expect(await wrong([...read, "presses «Tất cả hàng»"])).toBeNull();
    // The list it was of is known too: closing the unit there keeps the filter.
    const stays = "is asked at the entry, and stays";
    const unit = ["opens a unit", "picks another status", stays, "loads the page again", twice];
    expect(await wrong([...unit, "goes Back"])).toBeNull();
  });

  it("a question answered with staying: the step is this list's, and what was read is known of", async () => {
    const [stays, forward] = ["is asked at the entry, and stays", "is asked at Forward, and stays"];
    const open = ["picks another status", "has the page read again", "opens a unit", stays];
    const gone = ["opens a unit", "is asked at the entry, and goes", "goes Back"];
    DID.clear();
    expect(await wrong([...open, "has the page read again", stays])).toBeNull();
    expect(
      await wrong([...gone, "picks a status", "loads the page again", forward, "goes Back twice"]),
    ).toBeNull();
    expect(
      [stays, forward].filter((it) => !DID.has(it)),
      "control: nobody was asked",
    ).toEqual([]);
  });
  it("the open record moves while the list goes: the step come to is not the list's", async () => {
    PANEL.follows = true;
    try {
      const search = ["opens a unit", "picks a status", "presses the entry"];
      await wrong([...search, "goes Back"]);
      expect(seen(), "the list left stayed at the step come to").toMatchObject({
        holds: "status=Hold",
      });
    } finally {
      PANEL.follows = false;
    }
  });
  const INSIDE = "follows the link inside the page";
  it("a link inside the page, then a filter beside the unit", async () => {
    for (const links of [[INSIDE], [INSIDE, INSIDE]])
      expect(await wrong([...links, "opens a unit", "picks a status", "goes Back"])).toBeNull();
  });
  it("a step with no state from before the page: it is left with none", async () => {
    const before = [
      { search: "", state: null },
      { search: "?record=1", state: {} },
    ];
    expect(await wrong(["goes Back"], false, before)).toBeNull();
    expect(window.history.state, "the router loads the page again at such a step").toBeNull();
  });
  // Steps this page did not make: from before it named them, from a link outside, and in a tab made from another one.
  const BESIDE = ["picks a status", "goes Back", "goes Forward", "presses the entry", "goes Back"];
  it("steps with no name", async () => {
    const before = ["", "?record=1"].map((search) => ({ search, state: {} }));
    expect(await wrong(BESIDE, false, before)).toBeNull();
  });
  it("a link from outside, with a filter", async () => {
    const link = [{ search: "?status=Active", state: null }];
    expect(await wrong(["opens a unit", ...BESIDE], false, link)).toBeNull();
  });
  it("the steps of the tab this one was made from", async () => {
    const other = ["", "?record=1"].map((search) => ({
      search,
      state: { gridStretch: "1-1" },
    }));
    expect(await wrong(BESIDE, false, other)).toBeNull();
    await wrong(BESIDE.slice(0, 2), false, other);
    expect(seen()).toMatchObject({ drawn: 1, holds: "status=Hold" });
  });
});
