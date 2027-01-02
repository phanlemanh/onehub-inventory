// @vitest-environment jsdom
// Record giu-chu-khi-ho-so-dung-lai (row NQ-E), AC-7 to AC-9, on the inventory page inside the real frame of the signed-in
// screens. The frame and the page each ask who is there, and the frame has a rule of its own for it: a page drawn alone,
// as in page.test.tsx, shows what this row's grid does and not what a person gets. Every case here but those marked
// «this row» holds on the code before the row too: inside the frame nothing may be worse than it was.
import { cleanup, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import FrameLayout from "../../src/app/(app)/layout";
import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
const ME = { user: "user-1", company: "company-1" };
type Who = { user: string; company: string } | null;
const site = vi.hoisted(() => ({
  /** Who answers the frame, and who answers the page. */
  frame: null as unknown,
  page: null as unknown,
  asking: "frame" as "frame" | "page",
  roles: ["ListAgent", "BuyerAgent"],
  forbidden: false,
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => P.refreshPage(), replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../../src/modules/listings/server", async () => ({
  ReplyCallBody: (await import("zod")).z.unknown(),
  mySavedViews: async () => [],
  mySavedView: async () => null,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () =>
      site.forbidden ? { kind: "forbidden" } : { kind: "ready", data: DATA, live: true },
    standInRole: () => null,
  };
});
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => {
    const who = (site.asking === "frame" ? site.frame : site.page) as Who;
    if (!who) return null;
    const company = { id: who.company, name: "[Sàn]" };
    return {
      userId: who.user,
      name: "[Tên]",
      email: "dau-chu@example.test",
      company,
      companies: [company],
      roles: site.roles,
    };
  },
  databaseConfigured: () => true,
  sessionDoor: async () => "forbidden",
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.setConfig({ testTimeout: 20_000 });

/** The page in its frame, each asking for itself who is there. */
const Screen = async (props: Parameters<typeof Page>[0]) => {
  site.asking = "page";
  const page = await Page(props);
  site.asking = "frame";
  return FrameLayout({ children: page });
};
const open = (query?: string) => P.openPage(Screen as never, query);
type Opened = Awaited<ReturnType<typeof open>>;
async function read(page: Opened, frame: Who, its: Who = frame) {
  Object.assign(site, { frame, page: its });
  await P.readAgain(page, Screen as never);
  await P.frame();
  await P.settle();
}
const box = () => document.querySelector<HTMLInputElement>("#record-edit-listPrice");
async function typing() {
  await P.press(P.slot("record-edit"));
  await P.typeIn(box(), "7,77");
  expect(box()?.value, "nothing was typed: this case measures nothing").toBe("7,77");
}
const lit = () => P.slot("status-menu")?.dataset.lit;
async function hold() {
  await P.press(P.slot("status-menu"), "the statuses");
  await P.press(
    document.querySelector('[role="menuitemradio"][data-status="Hold"]'),
    "the status Hold",
  );
  await P.frame();
  await P.settle();
  expect(lit(), "the scene: no status was picked").toBe("Hold");
}

beforeEach(() => {
  P.pageBrowser();
  Object.assign(site, {
    frame: ME,
    page: ME,
    asking: "frame",
    roles: ["ListAgent", "BuyerAgent"],
    forbidden: false,
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("gone · in the frame", () => {
  it("the frame is the real one, around the page", async () => {
    await open();
    expect(P.slot("app-shell-second-column")).not.toBeNull();
    expect(P.recordShown()).toBe(P.HERE);
  });

  const SAME = {
    "read as before": () => {},
    "other roles, the page still theirs": () => void (site.roles = ["TeamLead"]),
  };
  for (const [what, change] of Object.entries(SAME))
    it(`${what}: the words being typed stay`, async () => {
      const page = await open();
      await typing();
      change();
      await read(page, ME);
      expect(box()?.value, "typed words lost").toBe("7,77");
    });

  // Worse than before the row until its grid stopped counting nobody as somebody else.
  it("this row · the page alone could not tell who is there: words, status and address stay", async () => {
    const page = await open();
    await typing();
    await hold();
    const words = box()?.value;
    for (const its of [null, ME]) {
      await read(page, ME, its);
      expect(box()?.value, "typed words lost").toBe(words);
      expect(lit(), "the status was dropped").toBe("Hold");
      expect(P.address().get("status")).toBe("Hold");
    }
  });

  it("nobody could tell who is there, then it could: the list, its status, its address and the open unit are there", async () => {
    const page = await open();
    await hold();
    await read(page, null);
    await read(page, ME);
    expect(lit(), "the status was dropped").toBe("Hold");
    expect(P.address().get("status")).toBe("Hold");
    expect(P.recordShown()).toBe(P.HERE);
  });

  for (const [who, next] of Object.entries({
    "another person": { user: "user-2", company: "company-1" },
    "another brokerage": { user: "user-1", company: "company-2" },
  }))
    for (const [how, before] of Object.entries({
      "at once": [],
      "after a reading that named nobody": [[null, null]],
      "after one the page alone could not tell": [[ME, null]],
    }) as [string, [Who, Who][]][])
      it(`${who}, ${how}: no word of the one before`, async () => {
        const page = await open();
        await typing();
        for (const [frame, its] of before) await read(page, frame, its);
        await read(page, next);
        expect(screen.queryByDisplayValue(/7,77/), "words of another person").toBeNull();
        expect(document.body.textContent, "words of another person").not.toContain("7,77");
        expect(P.recordShown(), "the record did not open again for them").toBe(P.HERE);
      });

  it("the page is not theirs to see any more: it says so, with no word left", async () => {
    const page = await open();
    await typing();
    site.forbidden = true;
    await read(page, ME);
    expect(P.slot("page-state")?.getAttribute("data-kind")).toBe("forbidden");
    expect(screen.queryByDisplayValue(/7,77/)).toBeNull();
    expect(P.recordShown()).toBeNull();
  });
});
