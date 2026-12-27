// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, E1 and E5 on the Inventory page: what only its boxes have. Two of them stand in a record,
// which may be closed, or another one, by the time the way back is pressed; a view is sent as the grid was when it was
// saved; and a box never comes back by itself.
import { cleanup, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { openListingRefusal } from "@/modules/listings/messages";
import { DRAFT_COPY } from "@/modules/listings/ui/record-parts/draft-copy";
import { KEEPER_COPY } from "@/modules/listings/ui/record-parts/keeper-copy";
import * as P from "../support/inventory-page";
import {
  begin,
  box,
  BOXES,
  end,
  give,
  holds,
  inventoryPage,
  leave,
  notices,
  reopen,
  saving,
  server,
  sortByUnit,
  submit,
  wayBack,
  WAYS,
  why,
} from "./boxes";
import { inventory } from "./inventory-server";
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

const HERE = P.codeOf(P.HERE);
/** A type tab of the toolbar (row BHH2), one the unit is not of; it filters the table and leaves the record alone. */
const OTHER_TYPE = "Single Family Residence";
const pressTab = (type: string) =>
  P.press(
    document.querySelector<HTMLElement>(
      `[data-slot="type-scope"] [role="tab"][data-type="${type}"]`,
    )!,
    "the type tab",
  );
/** The unit has a line of the table, or a card of the phone's list. */
const onTable = () =>
  [...P.slot("data-region")!.querySelectorAll("tbody tr")].some((tr) =>
    tr.textContent!.includes(HERE),
  );
const named = (name: string) => BOXES.find((b) => b.name === name)!;
const IN_RECORD = ["Đổi người giữ căn", "Gắn sang căn khác"].map(named);
/** The box was left while it saved, and the save failed. */
const leftOf = async (at: (typeof BOXES)[number]) => {
  const typed = await saving(at);
  await leave();
  await give(at.fails.down);
  expect(wayBack(), `words lost after a refused save: ${at.name}`).toHaveLength(1);
  return typed;
};
describe("in a record: the unit to move to was taken by someone else meanwhile", () => {
  const at = named("Gắn sang căn khác");
  const TAKEN = {
    status: 400,
    body: { error: "invalid", why: { rule: "unit-open", unitNumber: "1306" } },
  };
  const said = openListingRefusal("1306");
  it("the box says so, not that the server failed", async () => {
    await saving(at);
    await give(TAKEN);
    expect(box()!.textContent, "the box does not say the unit was taken").toContain(said);
    expect(why(), "the box says the server failed").not.toContain(DRAFT_COPY.saveFailed("fault"));
  });
  it("left: the notice says so, and so does the box it brings back", async () => {
    const typed = await saving(at);
    await leave();
    await give(TAKEN);
    expect(notices().join(" "), "the notice does not say the unit was taken").toContain(said);
    await reopen();
    expect(holds()).toEqual(typed);
    expect(box()!.textContent).toContain(said);
  });
});
describe.each(IN_RECORD)("in a record: $name", (at) => {
  it("the record was closed: it opens again, then the box", async () => {
    const typed = await leftOf(at);
    await P.closeRecord();
    expect(P.recordShown()).toBeNull();
    await reopen();
    expect(P.recordShown(), "the way back leads to another record").toBe(P.HERE);
    expect(holds()).toEqual(typed);
    await submit();
    expect(server.sent[1]).toEqual(server.sent[0]);
  });
  it("another record is open: the box's own record comes back", async () => {
    const typed = await leftOf(at);
    await P.backTo(`/inventory?record=${P.AFTER}`);
    expect(P.recordShown()).toBe(P.AFTER);
    await reopen();
    expect(P.recordShown(), "the way back leads to another record").toBe(P.HERE);
    expect(holds()).toEqual(typed);
  });
  it("typing in another record: asked once, and staying keeps both", async () => {
    const typed = await leftOf(at);
    await P.backTo(`/inventory?record=${P.AFTER}`);
    await P.press(P.slot("record-edit"), "«Sửa» of the record");
    const field = P.slot("record-panel")!.querySelector<HTMLInputElement>("input:not([type])")!;
    await P.typeIn(field, "3,3 tỷ");
    await P.press(wayBack()[0], "«Mở lại»");
    await waitFor(() =>
      expect(P.questions(), "typed words dropped without asking").toHaveLength(1),
    );
    await P.stay();
    expect(P.recordShown()).toBe(P.AFTER);
    expect(field.value).toBe("3,3 tỷ");
    expect(box()).toBeNull();
    expect(wayBack(), "the way back is gone though it was not taken").toHaveLength(1);
    await P.press(wayBack()[0], "«Mở lại»");
    await waitFor(() => expect(P.questions()).toHaveLength(1));
    await P.drop();
    await waitFor(() => expect(holds()).toEqual(typed));
    expect(P.questions(), "asked twice").toHaveLength(0);
    expect(P.recordShown()).toBe(P.HERE);
  });
  it("the unit is no longer on the grid: said, and neither record nor box opens", async () => {
    await leftOf(at);
    await P.closeRecord();
    const all = P.DATA.current;
    try {
      P.DATA.current = all.filter((l) => l.id !== P.HERE);
      inventory.refresh();
      await waitFor(() => expect(P.slot("data-region")!.textContent).not.toContain(HERE));
      await P.press(wayBack()[0], "«Mở lại»");
      await waitFor(() => expect(wayBack(), "a way back that leads nowhere").toHaveLength(0));
      expect(notices().join(" "), "nobody says the unit is gone").toContain(
        FRAME_COPY.reopenGone(HERE),
      );
      expect(box()).toBeNull();
      expect(P.recordShown()).toBeNull();
    } finally {
      P.DATA.current = all;
    }
  });
  it("a type tab took the unit off the table: its record still opens, and the box", async () => {
    const typed = await leftOf(at);
    await P.closeRecord();
    await pressTab(OTHER_TYPE);
    await waitFor(() => expect(onTable(), "the tab left the unit on the table").toBe(false));
    await reopen();
    expect(P.recordShown(), "the way back leads to another record").toBe(P.HERE);
    expect(holds()).toEqual(typed);
    expect(onTable(), "the way back dropped the filter").toBe(false);
  });
  it("the page was left with the box open: it does not come back by itself", async () => {
    await leftOf(at);
    await reopen();
    cleanup();
    await P.settle();
    await inventoryPage()();
    expect(P.recordShown()).toBe(P.HERE);
    expect(box(), "a box came back by itself").toBeNull();
  });
  it("Back closed the record with the box open: the record opens without it", async () => {
    await leftOf(at);
    await reopen();
    await P.backTo("/inventory");
    await P.backTo(`/inventory?record=${P.HERE}`);
    expect(P.recordShown()).toBe(P.HERE);
    expect(box(), "a box came back by itself").toBeNull();
  });
});

describe("a view", () => {
  it.each(["Góc nhìn: lưu", "Góc nhìn: lưu thành góc nhìn mới"])(
    "%s: sent as the grid was when it was saved, whatever it shows now",
    async (name) => {
      await leftOf(named(name));
      await sortByUnit();
      await reopen();
      await submit();
      expect(server.sent[1], "another arrangement was saved").toEqual(server.sent[0]);
    },
  );
});

describe("the unit a listing moves to", () => {
  it("the listing changed by someone else meanwhile: said, and nothing sent over it", async () => {
    await leftOf(named("Gắn sang căn khác"));
    const all = P.DATA.current;
    try {
      P.DATA.current = all.map((l) =>
        l.id === P.HERE ? { ...l, version: (l.version ?? 1) + 5 } : l,
      );
      inventory.refresh();
      await P.settle();
      await P.frame();
      await reopen();
      await submit();
      expect(server.sent, "the other's change was written over").toHaveLength(1);
      expect(why()).toBe(DRAFT_COPY.moveConflict);
      // Told by now: the next press is meant.
      await submit();
      expect(server.sent).toHaveLength(2);
    } finally {
      P.DATA.current = all;
    }
  });
});

describe("who keeps a unit", () => {
  it("left again before the list is read: asked first", async () => {
    const typed = await leftOf(named("Đổi người giữ căn"));
    const now = fetch;
    vi.stubGlobal("fetch", (at: string, init?: RequestInit) =>
      at.endsWith("/imports/list-agents") ? new Promise(() => {}) : now(at, init),
    );
    await reopen();
    expect(holds()).toEqual(typed);
    await WAYS["Thôi"]();
    await P.frame();
    expect(P.questions(), "the person chosen dropped without asking").toHaveLength(1);
  });
  it("the answer says someone else changed it: the way back saves from there", async () => {
    await saving(named("Đổi người giữ căn"));
    await leave();
    inventory.keeper = { userId: "b2", name: "[Tên] B" };
    await give({ status: 409, body: { error: "changed", keeper: { name: "[Tên] B" } } });
    await reopen();
    await submit();
    expect(JSON.parse(server.sent[1]!.body), "a way back that can never save").toEqual({
      from: "b2",
      to: "b1",
    });
  });
  it("the answer says nobody keeps it now: opened again, the change goes through", async () => {
    await saving(named("Đổi người giữ căn"));
    await leave();
    inventory.keeper = null;
    // As the server says it: a name that is empty, where reading it says no keeper.
    await give({ status: 409, body: { error: "changed", keeper: { name: "" } } });
    await reopen();
    await submit();
    expect(JSON.parse(server.sent[1]!.body), "a unit nobody keeps can never be given").toEqual({
      from: null,
      to: "b1",
    });
  });
  it("changed by someone else meanwhile: said, and nothing written over it", async () => {
    await leftOf(named("Đổi người giữ căn"));
    server.sent.length = 0;
    inventory.keeper = { userId: "b2", name: "[Tên] B" };
    await reopen();
    await submit();
    expect(JSON.parse(server.sent[0]!.body).from, "the other's change was written over").toBe("k0");
    await give({ status: 409, body: { error: "changed", keeper: { name: "[Tên] B" } } });
    expect(why()).toBe(KEEPER_COPY.changedMeanwhile(HERE, "[Tên] B"));
  });
});
