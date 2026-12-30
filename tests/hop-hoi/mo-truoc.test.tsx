// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, AC-1 (E1): the same box opened again BEFORE the answer of the save it was left with. What
// was sent stays apart from the box opened since, and comes back by «Mở lại», for every way into a box.
import { screen, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";

import * as P from "../support/inventory-page";
import {
  asking,
  begin,
  box,
  BOXES,
  end,
  give,
  holds,
  leave,
  notices,
  openRoles,
  reopen,
  saving,
  server,
  submit,
  tickRole,
  wayBack,
  WAYS,
  why,
} from "./boxes";
import { noticesDone } from "./notices-done";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", async () => {
  const { inventory } = await import("./inventory-server");
  return {
    useRouter: () => ({
      push: (to: string) => window.history.pushState(null, "", to),
      refresh: () => inventory.refresh(),
      replace: () => {},
    }),
    usePathname: () => window.location.pathname,
    useSearchParams: () => new URLSearchParams(window.location.search),
    redirect: () => {},
  };
});
// What only a server gives the Inventory page (P.DATA, and what the case holds in `inventory`).
vi.mock("@/modules/listings/server", async () => {
  const { inventory } = await import("./inventory-server");
  return {
    mySavedViews: async () => inventory.views,
    mySavedView: async () => inventory.open,
  };
});
vi.mock("@/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("@/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});
vi.mock("@/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "TeamLead"] }),
  sessionDoor: async () => "forbidden",
}));
vi.mock("@/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

beforeEach(begin);
afterEach(end);
afterAll(noticesDone);

/** Closes the box open now without its words, whether or not it asks. */
async function drop() {
  await WAYS["Thôi"]();
  // An edit box that followed its row back asks as if it had been typed in: kept as it was before this row.
  if (asking())
    await P.press(screen.getByRole("button", { name: FRAME_COPY.discard.discard }), "drop");
  await waitFor(() => expect(box()).toBeNull());
}
/** What the other box may have to do with the answer: nothing. */
function untouched(name: string, sent: unknown) {
  expect(box(), `closed by an answer that is not its own: ${name}`).not.toBeNull();
  // An edit box nobody typed in follows its row (row NQ-B): it need not stand as it opened, only without what was sent.
  expect(holds(), `the words sent went into the box opened since: ${name}`).not.toEqual(sent);
  expect(why(), `the box opened since speaks of a save it did not send: ${name}`).toBe("");
}

// The table: what the person does while the answer is waited for × how the save ends, for every way into a box.
//   nothing                    × not taken, down, cut: mo-lai.test.tsx, by each of the four ways out; saved: luu-xong.test.tsx
//   opens the same box         × not taken, down, cut: here; saved: luu-xong.test.tsx
//   saves again from there     × the first fails, the second is saved: here
//   opens another person's box × «Đổi vai» here, «Bàn giao» in luu-xong.test.tsx. In every other screen the box is one and
//                                the same component for every row or record, so the line above is that case.
//   leaves the screen          × the way back is the screen's own (`useWayBack`), one for all: way-back.test.tsx, `bo-nho`
// The way out does not matter after it: the four end in one call. A line cut while the browser believes it is online differs
// from one it knows of only by the banner «Mất kết nối mạng», which only «Đổi vai» puts up: doi-vai.test.tsx.
describe.each(BOXES)("mo-truoc: $name", (at) => {
  it.each(Object.entries(at.fails))(
    "opened again before the answer, %s: nothing sent is lost, nothing goes into the new box",
    async (_, answer) => {
      const typed = await saving(at);
      await leave();
      await at.open();
      await give(answer);
      untouched(at.name, typed);
      await drop();
      expect(wayBack(), `the words sent are lost: ${at.name}`).toHaveLength(1);
      await reopen();
      expect(holds()).toEqual(typed);
    },
  );
  it("saved again from the box opened since, and only the first fails: its words keep their way back", async () => {
    const typed = await saving(at);
    await leave();
    await at.open();
    // Two boxes take no choice and no second save until the answer is there: «Đổi vai» (tests/hop-doi-vai.test.tsx) and
    // «Bàn giao», whose first answer is about the very same rows.
    const waits = ["Đổi vai", "Bàn giao"].includes(at.name);
    if (waits) await give(at.fails.down);
    await at.fill();
    await submit();
    if (!waits) await give(at.fails.down);
    expect(server.sent, "the second save is on its way").toHaveLength(2);
    await give(at.saved());
    await waitFor(() => expect(box(), `kept open by the first answer: ${at.name}`).toBeNull());
    expect(wayBack(), `the words sent first are lost: ${at.name}`).toHaveLength(1);
    // The second merge took the very contact of the first away: there is nothing to come back to, and that is said.
    if (at.name === "Gộp liên hệ") {
      await P.press(wayBack()[0], "«Mở lại»");
      await waitFor(() =>
        expect(notices().join(" ")).toContain(FRAME_COPY.reopenGone(at.about!())),
      );
      expect(box()).toBeNull();
      return;
    }
    await reopen();
    expect(holds()).toEqual(typed);
  });
});

describe("mo-truoc: another person's roles", () => {
  const at = BOXES.find((b) => b.name === "Đổi vai")!;
  it.each(Object.entries(at.fails))("%s: their box is not touched", async (_, answer) => {
    const typed = await saving(at);
    await leave();
    await openRoles("[Tên] N");
    await tickRole("TeamLead");
    const theirs = holds();
    await give(answer);
    expect(holds(), "their box took what was chosen for someone else").toEqual(theirs);
    expect(why()).toBe("");
    await drop();
    await reopen();
    expect(holds()).toEqual(typed);
  });
});
