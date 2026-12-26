// @vitest-environment jsdom
// Record bam-quay-lai-giu-bo-loc (row BL-1), E6 and the parts of E3, E5 and E12 the browser is slow to walk: the
// inventory page itself, given by the server with the filters it was first read with while the address tells others.
import { act, cleanup, render } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PlaceChangeProvider, usePlaceChange } from "@/components/templates/app-shell/place-change";
import { SessionRoles } from "@/modules/identity/ui";
import { geoHref } from "@/modules/listings/ui/geo-tree";

import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
const refresh = vi.hoisted(() => vi.fn());
/** Where the page sends the person, and the person's saved views: none can be read unless a case says so. */
const site = vi.hoisted(() => ({
  push: (_: string) => {},
  views: null as null | [],
  view: null as unknown,
  unreadable: false,
  /** What the router shows when that is not the window's address yet. */
  shows: null as string | null,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: (to: string) => site.push(to), refresh, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(site.shows ?? window.location.search),
  redirect: () => {},
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../../src/modules/listings/server", () => ({
  mySavedViews: async () => site.views,
  mySavedView: async () => site.view,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () =>
      site.unreadable ? { kind: "unreadable" } : { kind: "ready", data: DATA, live: true },
    standInRole: () => null,
  };
});
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
  // Nobody to look up on the network: the page opens without that part (row ZL-4).
  sessionDoor: async () => "forbidden",
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

beforeEach(() => {
  P.pageBrowser();
  refresh.mockImplementation(P.refreshPage);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Object.assign(site, { unreadable: false, shows: null });
  window.history.replaceState(null, "", "/");
});

/** The three units, told apart by status, project and code. */
const [ONE, TWO, THREE] = P.DATA.current as [
  (typeof P.DATA.current)[number],
  (typeof P.DATA.current)[number],
  (typeof P.DATA.current)[number],
];
const AS_READ = P.DATA.current;
beforeEach(() => {
  P.DATA.current = [
    { ...ONE, subdivisionName: "[Dự án] A", buildingName: "[Toà] A1" },
    { ...TWO, subdivisionName: "[Dự án] A", buildingName: "[Toà] A2", standardStatus: "Hold" },
    { ...THREE, subdivisionName: "[Dự án] B", buildingName: "[Toà] B1" },
  ] as typeof P.DATA.current;
});
afterEach(() => void (P.DATA.current = AS_READ));

let reopen = () => {};
function Column() {
  const place = usePlaceChange();
  useEffect(() => void (reopen = place.reopen));
  return null;
}
const framed = (tree: unknown) => (
  <PlaceChangeProvider>
    <Column />
    <SessionRoles roles={P.ROLES}>{tree as never}</SessionRoles>
  </PlaceChangeProvider>
);
const asked = (query: string) => {
  const at = new URLSearchParams(query);
  return Object.fromEntries([...new Set(at.keys())].map((word) => [word, at.getAll(word)]));
};
const drawn = (query: string) =>
  Page({ searchParams: Promise.resolve(asked(query)) } as never) as Promise<unknown>;
const at = (query: string) => `/inventory${query ? `?${query}` : ""}`;
/** The page as the browser's Back brings it: read once for `first`, the address now telling `now`. */
async function back(first: string, now: string) {
  window.history.replaceState(null, "", at(now));
  const view = render(framed(await drawn(first)));
  await P.settle();
  await P.frame();
  return {
    take: async (query: string) => {
      const tree = await drawn(query);
      await act(async () => view.rerender(framed(tree)));
      await P.settle();
      await P.frame();
    },
  };
}
const shown = () =>
  [...document.querySelectorAll<HTMLElement>("[data-record-open]")]
    .map((el) => el.dataset.recordOpen!)
    .sort();
const ids = (...units: { id: string }[]) => units.map((u) => u.id).sort();
const lit = () => P.slot("status-menu")!.dataset.lit;
const words = () => decodeURIComponent(window.location.search.slice(1).replace(/\+/g, " "));

const PLACE_A = decodeURIComponent(geoHref("[Dự án] A").split("?")[1]!);
/** Every kind of filter the address holds: the address, and the units it keeps. */
const KINDS: Record<string, { query: string; keeps: () => string[] }> = {
  "a status": { query: "status=Hold", keeps: () => ids(TWO) },
  "a project": { query: PLACE_A, keeps: () => ids(ONE, TWO) },
  "a building": { query: "building=[Toà] B1", keeps: () => ids(THREE) },
  "a column of words": {
    query: `filter=Listing.unitNumber:${THREE.unitNumber}`,
    keeps: () => ids(THREE),
  },
  "a keeper": {
    query: `filter=Listing.listAgentId:khong-co`,
    keeps: () => ids(ONE, TWO, THREE),
  },
  "a status and a project": { query: `status=Active&${PLACE_A}`, keeps: () => ids(ONE) },
};
describe("Back · the page of the first read, the address of the last", () => {
  for (const [kind, { query, keeps }] of Object.entries(KINDS)) {
    it(`${kind}, picked since`, async () => {
      await back("", query);
      expect(shown(), "Back: not what was left").toEqual(keeps());
      for (const [word, value] of new URLSearchParams(query))
        if (!value.endsWith("khong-co") && word !== "building")
          expect(new URLSearchParams(window.location.search).getAll(word)).toContain(value);
    });
    it(`${kind}, dropped since`, async () => {
      await back(query, "");
      expect(shown(), "Back: not what was left").toEqual(ids(ONE, TWO, THREE));
      expect(words()).toBe("");
    });
  }
  it("a page being drawn, the window still at the address left", async () => {
    site.shows = "status=Hold";
    await back("", "");
    expect(shown(), "Back: not what was left").toEqual(ids(TWO));
  });
  it("the lit entry pressed again opens what the page gave", async () => {
    await back("", "status=Hold");
    expect(lit()).toBe("Hold");
    await act(async () => reopen());
    await P.settle();
    await P.frame();
    expect(lit(), "the lit entry did not open afresh").toBe("all");
    expect(shown()).toEqual(ids(ONE, TWO, THREE));
  });
});

describe("the first read failed", () => {
  it("the first that works shows the project of the address, and keeps it there", async () => {
    site.unreadable = true;
    const page = await back(PLACE_A, PLACE_A);
    site.unreadable = false;
    await page.take(PLACE_A);
    expect(shown(), "place filter lost after the failed read").toEqual(ids(ONE, TWO));
    expect(P.address().getAll("place")).toEqual(new URLSearchParams(PLACE_A).getAll("place"));
  });
});

describe("the entry of the screen pressed, something typed in the open record", () => {
  const typed = () =>
    [...document.querySelectorAll<HTMLInputElement>("input, textarea")].some(
      (el) => el.value === "123",
    );
  const start = async () => {
    const page = await back("", "status=Active");
    await P.press(
      document.querySelector(`[data-record-open="${P.HERE === TWO.id ? ONE.id : P.HERE}"]`),
      "a unit",
    );
    await P.press(P.slot("record-edit"), "«Sửa»");
    await P.typeIn(
      [
        ...P.slot("record-panel")!.querySelectorAll<HTMLInputElement>(
          'input:not([type="hidden"]):not([readonly])',
        ),
      ].find((el) => el.type === "text" || el.type === "")!,
      "123",
    );
    expect(typed()).toBe(true);
    const before = window.location.search;
    window.history.pushState(null, "", "/inventory");
    await page.take("");
    return { page, before };
  };
  it("asks; «Ở lại» keeps the record, the words, the filter and the address", async () => {
    const { page, before } = await start();
    expect(P.questions(), "the words went without a question").toHaveLength(1);
    await P.stay();
    await page.take("");
    expect(typed()).toBe(true);
    expect(lit()).toBe("Active");
    expect(window.location.search).toBe(before);
    expect(P.questions()).toHaveLength(0);
  });
  it("asks; «Bỏ» opens every unit", async () => {
    const { page } = await start();
    await P.drop();
    await page.take("");
    expect(typed()).toBe(false);
    expect(window.location.search).toBe("");
    expect(shown()).toEqual(ids(ONE, TWO, THREE));
  });
});
