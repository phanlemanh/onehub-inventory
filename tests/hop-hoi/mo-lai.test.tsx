// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, AC-1 (E1): every way into a box, left in each of the four ways while it saves, the save
// failing in each of three ways: one notice names it and «Mở lại» brings back the very words with the reason; saved
// again it sends what was sent, and leaving it unsaved asks.
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
  reopen,
  saving,
  server,
  submit,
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

let squares = 0;
beforeEach(begin);
afterEach(end);
afterAll(noticesDone);
afterAll(() => console.log(`squares run: ${squares}`));

/** The boxes of this run: `BOXES_PART=2/3` takes every third one from the second, so that parts can run side by side. */
const [part, parts] = (process.env["BOXES_PART"] ?? "1/1").split("/").map(Number) as [
  number,
  number,
];
describe.each(BOXES.filter((_, i) => i % parts === part - 1))("mo-lai: $name", (at) => {
  it.each(
    (Object.keys(WAYS) as (keyof typeof WAYS)[]).flatMap((way) =>
      (Object.keys(at.fails) as (keyof typeof at.fails)[]).map((fail) => [way, fail] as const),
    ),
  )("left by %s, %s", async (way, fail) => {
    const typed = await saving(at);
    await leave(way);
    await give(at.fails[fail]);
    expect(notices(), `one notice: ${JSON.stringify(notices())}`).toHaveLength(1);
    expect(wayBack(), `words lost after a refused save: ${at.name}`).toHaveLength(1);
    if (at.about) expect(notices()[0]).toContain(at.about());
    expect(box(), "a box came back by itself").toBeNull();
    await reopen();
    expect(holds(), `words lost after a refused save: ${at.name}`).toEqual(typed);
    expect(why(), "the box does not say why").not.toBe("");
    await submit();
    expect(server.sent).toHaveLength(2);
    expect(server.sent[1], "another send than the first").toEqual(server.sent[0]);
    await give(at.fails[fail]);
    expect(holds()).toEqual(typed);
    await WAYS[way]();
    await P.frame();
    expect(asking(), `left without asking: ${at.name}`).toBe(!at.silent);
    squares += 1;
  });
  it("left again while the second save is on its way: the notice keeps the words of that one", async () => {
    const typed = await saving(at);
    await leave();
    await give(at.fails.down);
    await reopen();
    await submit();
    await leave();
    await give(at.fails.down);
    expect(wayBack()).toHaveLength(1);
    await reopen();
    expect(holds()).toEqual(typed);
  });
});
