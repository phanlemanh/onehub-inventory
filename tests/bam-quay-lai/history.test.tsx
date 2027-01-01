// @vitest-environment jsdom
// Row BL-1, AC-10: every order of four things done on the inventory, walked on the browser's own history. Two things hold
// after each one: the list has the filters the address tells, and they are the ones that step was left with (where only a
// unit was opened or closed, the ones the list has). orders.test.tsx has no open unit, so it cannot see a step that has
// the address of another one and belongs to another visit.
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

import {
  AWAY,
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
const LONG_ONLY = /another status|twice|another screen|is asked|before its page/;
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
    const twice = "goes Back twice";
    // Opened a step further on, so that Back twice has somewhere to go, and at another list than the one it leaves.
    const began = [
      { search: "?status=Active", state: {} },
      { search: "", state: {} },
    ];
    const open = ["picks another status", "has the page read again", "opens a unit", stays];
    const gone = ["opens a unit", "is asked at the entry, and goes", "goes Back"];
    DID.clear();
    expect(await wrong([...open, "has the page read again", stays])).toBeNull();
    expect(
      await wrong(
        [...gone, "picks a status", "loads the page again", forward, twice],
        false,
        began,
      ),
    ).toBeNull();
    expect(
      [stays, forward, twice].filter((it) => !DID.has(it)),
      "control: not done, or nobody was asked",
    ).toEqual([]);
  });
  it.each([
    ["a newer browser", NAVIGATION],
    ["an older browser", undefined],
  ])("the grid's own question at Back, answered with staying, %s", async (_, own) => {
    vi.stubGlobal("navigation", own);
    DID.clear();
    // The same unit is open at both steps, so the frame asks nothing. The page is read again at the step the person was
    // stopped at: it is still of the list they kept, as the step two further on is.
    const asked = "is asked at Back twice, and stays";
    const two = [
      "opens a unit",
      "presses the entry",
      "opens a unit",
      "picks another status",
      asked,
    ];
    const on = ["picks a status", "goes Forward twice"];
    expect(await wrong([...two, "has the page read again", ...on])).toBeNull();
    // The same, read again before the router has drawn the address the person stays at.
    let heard = 0;
    const reads = () => {
      if (++heard === 1) queueMicrotask(() => void DOES["has the page read again"]!());
    };
    window.addEventListener("popstate", reads);
    onTestFinished(() => window.removeEventListener("popstate", reads));
    expect(await wrong([...two, ...on]), "read again at once").toBeNull();
    expect(heard, "control: the page was not read again there").toBeGreaterThan(0);
    expect(DID, "control: nobody was asked").toContain(asked);
  });
  describe.each([
    ["a newer browser", NAVIGATION],
    ["an older browser", undefined],
  ])("Back once more after the frame's question, %s", (_, own) => {
    beforeEach(() => void vi.stubGlobal("navigation", own));
    const before = (first: string) => [first, ""].map((search) => ({ search, state: {} }));
    it("on the way back: the person goes, and is not asked again", async () => {
      const asked = "is asked at Back, and goes Back again on the way";
      expect(await wrong(["opens a unit", asked], false, before("?status=Hold"))).toBeNull();
      expect(seen()).toMatchObject({ holds: "status=Hold", address: "?status=Hold" });
      // The page is the same there: without the frame the grid itself would ask.
      expect(
        await wrong(["picks a status", "presses the entry", "opens a unit", asked]),
      ).toBeNull();
      expect(seen()).toMatchObject({ holds: "status=Hold", address: "?status=Hold" });
    });
    it("while the question stands: the person goes, and is not asked again", async () => {
      const asked = "is asked at Back, and goes Back again";
      const walk = ["goes Back", "opens a unit", "goes on to another unit"];
      expect(await wrong(["opens a unit", "picks a status", asked])).toBeNull();
      expect(await wrong([...walk, asked], false, before("?status=Hold"))).toBeNull();
    });
    // The page read for that step is this one's, or another: there the grid goes without a question, as it does at any.
    it.each([
      ["is asked at Back, and goes Back again on the way", "", "status=Hold"],
      ["is asked at Back, goes Back again on the way, and stays", "", ""],
      ["is asked at Back, and goes Back again on the way", "status=Hold", "status=Hold"],
    ])(
      "on the way back, to a step with the same unit open and another list: %s, its page read for «%s»",
      async (asked, read, holds) => {
        const there = [
          { search: "?record=1&status=Hold", state: { read } },
          ...before("").slice(1),
        ];
        expect(await wrong(["opens a unit", asked], false, there)).toBeNull();
        expect(seen().holds).toBe(holds);
      },
    );
  });
  it("a step the person once went to from a unit: at the entry they are asked all the same", async () => {
    DID.clear();
    const asked = "is asked at the entry, and stays";
    const walk = ["picks a status", "opens a unit", "goes Back", "opens a unit", asked];
    expect(await wrong(walk)).toBeNull();
    expect(DID, "nobody was asked").toContain(asked);
  });
  it("a step once come to from another unit, and again from the same one over another list: they are asked", async () => {
    DID.clear();
    const asked = "is asked at Back twice, and stays";
    const walk = ["picks a status", "opens a unit", "goes Back", "goes Forward"];
    expect(await wrong([...walk, "presses the entry", "opens a unit", asked])).toBeNull();
    expect(DID, "nobody was asked").toContain(asked);
  });
  it("the page drawn while the frame takes the person back: nothing is written there", async () => {
    // The step come to has the filters of the list and no name yet: nothing but the frame tells it is not the person's.
    const before = ["?record=2", ""].map((search) => ({ search, state: {} }));
    const walk = ["opens a unit", "is asked at Back twice, the page drawn on the way"];
    AWAY.told = false;
    expect(await wrong(walk, false, before)).toBeNull();
    expect(AWAY.told, "control: the page was not drawn there").toBe(true);
    expect(AWAY.changed, "the step the person is not at was named").toBe(false);
  });
  it("the record panel says it moved while the frame takes the person back: that step is not the list's", async () => {
    const before = ["?record=2", ""].map((search) => ({ search, state: {} }));
    const walk = ["opens a unit", "is asked at Back twice, the panel's word on the way"];
    expect(await wrong([...walk, "picks a status", "goes Back"], false, before)).toBeNull();
    expect(AWAY.told, "control: nothing came there").toBe(true);
    expect(AWAY.changed, "the step the person is not at was named").toBe(false);
  });
  it.each([
    ["a newer browser", NAVIGATION],
    ["an older browser", undefined],
  ])(
    "a step drawn only while the frame takes the person back from the next: nothing is written there, %s",
    async (_, own) => {
      vi.stubGlobal("navigation", own);
      DID.clear();
      const before = ["?status=Hold", "?record=1", "?record=1&status=Active"].map((search) => ({
        search,
        state: {},
      }));
      const two = "is asked at two Backs, the first not drawn before the second, and stays";
      expect(await wrong([two, "goes Back"], false, before)).toBeNull();
      expect(DID, "control: nobody was asked").toContain(two);
    },
  );
  it.each([
    ["a newer browser", NAVIGATION],
    ["an older browser", undefined],
  ])("the list's own question answered once the person is at another step, %s", async (_, own) => {
    vi.stubGlobal("navigation", own);
    DID.clear();
    const steps = ["?record=1&status=Active", "?record=1", "?record=1&status=Active"];
    const before = steps.map((search) => ({ search, state: {} }));
    const late = "is asked by the list at Back, goes Back again, and lets go only then";
    expect(await wrong([late], false, before)).toBeNull();
    expect(DID, "control: nobody was asked").toContain(late);
  });
  it("a late answer at the step they were asked to leave agrees to no other step: they are asked there", async () => {
    DID.clear();
    const steps = ["?record=1&status=Active", "?record=1&status=Active", "?record=1"];
    const before = steps.map((search) => ({ search, state: { read: "" } }));
    const late = "is asked by the list at Back, comes Forward again, and lets go only then";
    const again = "is asked at Back twice, and stays";
    expect(await wrong([late, again], false, before)).toBeNull();
    expect([...DID], "nobody was asked").toEqual([late, again]);
  });
  it.each([
    ["Back", "Back", ["picks a status", "opens a unit"], []],
    ["Back to a step of before that filter", "Back", ["opens a unit", "picks a status"], []],
    [
      "Back in a page read for it",
      "Back",
      ["picks a status", "loads the page again", "opens a unit"],
      [],
    ],
    ["Forward", "Forward", ["picks a status", "opens a unit", "goes Back"], ["goes Back"]],
  ])(
    "«Tất cả hàng», then %s before its page has come: the step keeps its filter, in the list and in the address",
    async (_, way, walk, after) => {
      const presses = `presses «Tất cả hàng», and goes ${way} before its page has come`;
      expect(await wrong([...walk, presses, ...after])).toBeNull();
      expect(seen()).toMatchObject({ holds: "status=Hold" });
    },
  );
  it("the open record moves while the list goes: the step come to is not the list's", async () => {
    PANEL.follows = true;
    try {
      const search = ["opens a unit", "picks a status", "presses the entry"];
      await wrong([...search, "goes Back"]);
      expect(seen(), "the list left stayed at the step come to").toMatchObject({
        holds: "status=Hold",
      });
      // The same unit open there: the grid itself asks, and who stays is at the address left.
      PANEL.to = "1";
      DID.clear();
      const asked = "is asked at Back twice, and stays";
      expect(
        await wrong([...search, "opens a unit", asked]),
        "the address left is lost",
      ).toBeNull();
      expect(DID, "control: nobody was asked").toContain(asked);
    } finally {
      Object.assign(PANEL, { follows: false, to: "2" });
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
