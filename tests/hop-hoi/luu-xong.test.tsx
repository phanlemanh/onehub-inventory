// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, AC-3 (E4): left while it was saved, and saved: the next time it is a new box, with no old
// word and no way back. And 450 units given a project: left after the first 200, the rest is still sent, each unit once.
import { screen } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LAYER_COPY } from "@/modules/company-config/ui/copy";

import * as P from "../support/inventory-page";
import {
  begin,
  box,
  BOXES,
  DOWN,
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

describe.each(BOXES)("luu-xong: $name", (at) => {
  const anew = async () => {
    expect(wayBack(), "a way back to words that were saved").toHaveLength(0);
    expect(box()).toBeNull();
    await at.open();
    await P.frame();
    expect(holds(), `old words in a new box: ${at.name}`).toEqual(at.next());
  };
  it("left while it was saved", async () => {
    await saving(at);
    await leave();
    await give(at.saved());
    await anew();
  });
  it("saved once it was opened again", async () => {
    await saving(at);
    await leave();
    await give(at.fails.down);
    await reopen();
    await submit();
    await give(at.saved());
    await vi.waitFor(() => expect(box(), "the box closes once it is saved").toBeNull());
    await anew();
  });
});

describe("luu-xong: two people's rows handed over", () => {
  it("one saved late closes its own box, not the other's", async () => {
    const at = BOXES.find((b) => b.name === "Bàn giao")!;
    const one = server.handovers[0]!;
    server.handovers = [one, { ...one, userId: "y", name: "[Tên] Y" }];
    await at.draw();
    for (const { name } of server.handovers) {
      const opener = screen
        .getAllByRole("button")
        .find((b) => (b.getAttribute("aria-label") ?? b.textContent).includes(name));
      await P.press(opener, `the rows of ${name}`);
      await at.fill();
      await submit();
      await leave();
      await give(DOWN);
    }
    expect(wayBack()).toHaveLength(2);
    await reopen();
    await submit();
    await leave();
    await reopen();
    const typed = holds();
    await give({ status: 200, body: {} });
    expect(holds(), "words lost to the answer of another box").toEqual(typed);
  });
});

/** Drawing 450 rows takes 16 s on GitHub's usual machine and 24 s on a slow one: the limit is on the work, not a rule. */
describe("luu-xong: 450 units", { timeout: 90_000 }, () => {
  const at = BOXES.find((b) => b.name === "Gán dự án cho nhiều căn")!;
  const UNITS = Array.from({ length: 450 }, (_, i) => `u${i}`);
  const ids = (i: number) => (JSON.parse(server.sent[i]!.body) as { ids: string[] }).ids;
  const OK = (matched: number) => ({ status: 200, body: { matched, waiting: 0 } });
  beforeEach(() => {
    const one = server.layer.pendingUnits[0]!;
    server.layer.pendingUnits = UNITS.map((id) => ({ ...one, id, rawCode: `A-${id}` }));
  });
  const all = () => P.press(document.querySelector('[data-slot="row-tick-all"]'), "every row");

  it.each([
    ["the first turn went through", OK(200)],
    ["the second turn failed", DOWN],
  ])("%s: 200 done, 250 left, sent once each", async (_, answer) => {
    await at.draw();
    await all();
    await P.press(screen.getByRole("button", { name: LAYER_COPY.assign }));
    await at.fill();
    await submit();
    if (answer === DOWN) await give(OK(200));
    await leave();
    // What the server did is no longer among the units that wait.
    server.layer.pendingUnits = server.layer.pendingUnits.slice(200);
    await give(answer);
    expect(notices(), JSON.stringify(notices())).toHaveLength(1);
    expect(notices()[0]).toContain("200 căn");
    expect(notices()[0]).toContain("250 căn");
    // Other ticks meanwhile are not what the box was about.
    await P.press(document.querySelector('[data-slot="row-tick"] [role="checkbox"]'), "a row");
    const before = server.sent.length;
    await reopen();
    await submit();
    await give(OK(200));
    await give(OK(50));
    const again = server.sent.slice(before).flatMap((_, i) => ids(before + i));
    expect(again, "a unit was never sent").toEqual(UNITS.slice(200));
    expect(new Set([...ids(0), ...again]).size).toBe(450);
    expect(wayBack()).toHaveLength(0);
  });
});
