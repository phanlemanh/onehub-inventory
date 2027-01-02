// @vitest-environment jsdom
// Record bam-quay-lai-giu-bo-loc (row BL-1), E6 and the parts of E3, E5 and E12 the browser is slow to walk: the
// inventory page itself, given by the server with the filters it was first read with while the address tells others.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { startTransition, useEffect } from "react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

import { isAwayFromPage } from "@/components/candidate/leave-page";
import { hearMovesFirst } from "@/components/candidate/page-moves";
import { isTakenBack } from "@/modules/listings/ui/grid-visit";
import { PlaceChangeProvider, usePlaceChange } from "@/components/templates/app-shell/place-change";
import { SessionRoles } from "@/modules/identity/ui";
import { linkHref } from "@/components/templates/nav-items";
import { geoHref, geoSections } from "@/modules/listings/ui/geo-tree";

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
  /** Where the router goes: it draws that address, and pushes it as the drawing is put on show. */
  goes: null as string | null,
  /** Who draws again when the router has another address and the page stays the one it was. */
  heard: new Set<() => void>(),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", async () => {
  const { useEffect, useInsertionEffect, useReducer } = await import("react");
  return {
    useRouter: () => ({
      push: (to: string) => site.push(to),
      refresh,
      replace: () => {},
    }),
    usePathname: () => "/inventory",
    useSearchParams: () => {
      const [, again] = useReducer((n: number) => n + 1, 0);
      useEffect(() => {
        site.heard.add(again);
        return () => void site.heard.delete(again);
      }, []);
      useInsertionEffect(() => {
        if (site.goes === null) return;
        const to = site.goes;
        site.goes = null;
        window.history.pushState({}, "", to);
      });
      return new URLSearchParams(
        site.goes?.split("?").slice(1).join("?") ?? site.shows ?? window.location.search,
      );
    },
    redirect: () => {},
  };
});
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
vi.mock("../../src/modules/sharing/server", () => ({
  sentListingIds: async () => [],
}));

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
    {
      ...TWO,
      subdivisionName: "[Dự án] A",
      buildingName: "[Toà] A2",
      standardStatus: "Hold",
    },
    { ...THREE, subdivisionName: "[Dự án] B", buildingName: "[Toà] B1" },
  ] as typeof P.DATA.current;
});
afterEach(() => void (P.DATA.current = AS_READ));

/** The browser knows its step before any page hears of it, the frame included: this one listens first. */
let tells = () => {};
window.addEventListener("popstate", () => tells(), true);

let reopen = () => {};
let take = (_: string) => false;
function Column() {
  const place = usePlaceChange();
  useEffect(() => {
    reopen = place.reopen;
    take = place.pick;
  });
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
  Page({
    searchParams: Promise.resolve(asked(query)),
  } as never) as Promise<unknown>;
const at = (query: string) => `/inventory${query ? `?${query}` : ""}`;
/** The page as the browser's Back brings it: read once for `first`, the address now telling `now`. */
async function back(first: string, now: string) {
  window.history.replaceState(null, "", at(now));
  const view = render(framed(await drawn(first)));
  await P.settle();
  await P.frame();
  return {
    /** Draws the page once more, at once: what it was read with is ready by then. */
    redraw: async (query: string) => {
      const tree = await drawn(query);
      return () => act(() => view.rerender(framed(tree)));
    },
    take: async (query: string) => {
      const tree = await drawn(query);
      await act(async () => view.rerender(framed(tree)));
      await P.settle();
      await P.frame();
    },
  };
}
/**
 * The address the link of an entry has: the one of a place carries over what else the open address says, a status with
 * it, so it can be the very address the person is at.
 */
function litAddress(own: string): string {
  const place = new URLSearchParams(own).get("place");
  if (place === null) return at(own);
  const project = { kind: "Subdivision", key: place, name: place, count: 0, children: [] } as const;
  const [group] = geoSections([{ ...project, children: [] }] as never, {
    all: "",
    emptyTitle: "",
    empty: "",
  });
  return linkHref(group!.items[0]!, "/inventory", window.location.search.slice(1));
}
/**
 * The lit entry pressed. Its link makes a step of its own, unless the grid writes the address before that step has come:
 * the router then drops it, and the step the person was on is written over. A link to the address on show makes none.
 */
async function pressLit(page: Awaited<ReturnType<typeof back>>, read: string, link: string) {
  const was = window.location.search;
  const to = new URL(litAddress(link), window.location.href);
  await act(async () => reopen());
  await P.settle();
  await P.frame();
  const kept = window.location.search === was;
  if (kept && openedBy(to.search) !== openedBy(was)) window.history.pushState(null, "", to);
  await page.take(read);
  return kept;
}
/** The browser's Back, from a step this page made: the router then shows the address of the step before. */
async function stepBack() {
  await act(async () => {
    const come = new Promise((done) => window.addEventListener("popstate", done, { once: true }));
    window.history.back();
    // With no step behind there is nothing to come: the case then says what is lost.
    await Promise.race([come, new Promise((done) => setTimeout(done, 1_000))]);
    site.heard.forEach((again) => again());
  });
  await P.settle();
  await P.frame();
}
/** The status menu opened, and what picks a status in it, at once. */
async function statusMenu(status: string) {
  const button = P.slot("status-menu")!;
  await act(async () => {
    fireEvent.pointerDown(button, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(button, { button: 0 });
    fireEvent.click(button);
  });
  const other = (await screen.findAllByRole("menuitemradio")).find(
    (el) => el.dataset.status === status,
  )!;
  return () => act(() => void fireEvent.click(other));
}
/** Picks a status in the menu above the list: in place, nothing is read. */
async function pick(status: string) {
  const button = P.slot("status-menu")!;
  await act(async () => {
    fireEvent.pointerDown(button, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(button, { button: 0 });
    fireEvent.click(button);
  });
  await P.press(
    (await screen.findAllByRole("menuitemradio")).find((el) => el.dataset.status === status),
    status,
  );
  await P.settle();
  await P.frame();
}
/** What an address says, whatever the order and the writing. */
const openedBy = (search: string) => [...new URLSearchParams(search)].map(String).sort().join("&");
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
  "a status and a project": {
    query: `status=Active&${PLACE_A}`,
    keeps: () => ids(ONE),
  },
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
    const page = await back("", "status=Hold");
    expect(lit()).toBe("Hold");
    await pressLit(page, "", "");
    expect(lit(), "the lit entry did not open afresh").toBe("all");
    expect(shown()).toEqual(ids(ONE, TWO, THREE));
  });
  // The page may have been read last while a filter was on: nothing reads it again when that filter is left.
  it.each([
    ["every unit", "", () => ids(ONE, TWO, THREE)],
    ["a project", PLACE_A, () => ids(ONE, TWO)],
    ["a project, a status picked in it", `${PLACE_A}&status=Hold`, () => ids(ONE, TWO)],
  ])(
    "the lit entry pressed again, the page read for a filter left since: %s",
    async (_, now, keeps) => {
      const page = await back("status=Active", now);
      await pressLit(page, "status=Active", now.includes("place") ? PLACE_A : "");
      expect(shown(), "the lit entry opened a filter left before").toEqual(keeps());
      expect(lit()).toBe("all");
      expect(new URLSearchParams(window.location.search).has("status")).toBe(false);
    },
  );
});

describe("the lit entry pressed again after Back, a word typed in a column beside a status", () => {
  const typed = `filter=Listing.unitNumber:${ONE.unitNumber}&status=Active`;
  it.each([
    ["every unit, the page read for every unit", "", typed, "", () => ids(ONE, TWO, THREE)],
    ["every unit, the page read for both", typed, typed, "", () => ids(ONE, TWO, THREE)],
    ["a project", "", `${PLACE_A}&${typed}`, PLACE_A, () => ids(ONE, TWO)],
  ])("%s: the entry's own list", async (_, read, now, link, keeps) => {
    const page = await back(read, now);
    expect(shown(), "control: both filters are on").toEqual(ids(ONE));
    await pressLit(page, read, link);
    expect(shown(), "the lit entry left the status on").toEqual(keeps());
    expect(new URLSearchParams(window.location.search).has("status")).toBe(false);
  });
});

describe("the lit project pressed again after Back, a status picked in it before", () => {
  it.each([
    ["the page read for the project", PLACE_A],
    ["the page read for every unit", ""],
  ])("%s: the project's own list, at once", async (_, read) => {
    const page = await back(read, `${PLACE_A}&status=Hold`);
    expect(shown(), "control: the status is on").toEqual(ids(TWO));
    await pressLit(page, read, PLACE_A);
    expect(shown(), "the lit entry did not open afresh").toEqual(ids(ONE, TWO));
    expect(openedBy(window.location.search), "the lit entry did not open afresh").toBe(
      openedBy(PLACE_A),
    );
  });
});

describe("the lit entry pressed again after Back, then Back once more: the list that was left", () => {
  const typed = `filter=Listing.unitNumber:${ONE.unitNumber}`;
  it.each([
    ["a status in a project", PLACE_A, `${PLACE_A}&status=Hold`, PLACE_A, () => ids(TWO)],
    ["a status in a project, read for all", "", `${PLACE_A}&status=Hold`, PLACE_A, () => ids(TWO)],
    ["a word typed in a column", "", typed, "", () => ids(ONE)],
    ["a word typed in a project", "", `${PLACE_A}&${typed}`, PLACE_A, () => ids(ONE)],
  ])("%s", async (_, read, now, link, left) => {
    const page = await back(read, now);
    expect(shown(), "control: the filter is on").toEqual(left());
    await pressLit(page, read, link);
    expect(shown(), "control: the entry's own list").not.toEqual(left());
    await stepBack();
    expect(openedBy(window.location.search), "Back once more: not what was left").toBe(
      openedBy(`?${now}`),
    );
    expect(shown(), "Back once more: not what was left").toEqual(left());
  });
  it("the page read for the address on show: no step, as before this row", async () => {
    const page = await back(`${typed}&status=Active`, `${typed}&status=Active`);
    // How long the history is does not tell: a step made after a Back takes the place of the one ahead.
    const made = vi.spyOn(window.history, "pushState");
    await act(async () => reopen());
    await P.settle();
    await P.frame();
    expect(shown(), "control: the entry opened").toEqual(ids(ONE, TWO, THREE));
    expect(made, "a step the link did not bring").not.toHaveBeenCalled();
    made.mockRestore();
    await page.take("");
  });
});

describe("a project picked in place, then pressed again", () => {
  it.each([
    ["every unit", "", () => ids(ONE, TWO)],
    ["a status", "status=Hold", () => ids(ONE, TWO)],
  ])("the page read for %s: the project stays", async (_, read, keeps) => {
    const page = await back(read, [PLACE_A, read].filter(Boolean).join("&"));
    const made = vi.spyOn(window.history, "pushState");
    await pressLit(page, read, PLACE_A);
    // Its own list was on show already: Back would seem to do nothing.
    if (!read) expect(made, "a step to the same list").not.toHaveBeenCalled();
    made.mockRestore();
    expect(new URLSearchParams(window.location.search).getAll("place"), "the project went").toEqual(
      new URLSearchParams(PLACE_A).getAll("place"),
    );
    expect(shown()).toEqual(keeps());
  });
});

describe("a place or a status changed in place, then the lit entry", () => {
  it.each([
    ["every unit", ""],
    ["a status", "status=Hold"],
  ])("a project picked from %s, then pressed again: it stays", async (_, query) => {
    const page = await back(query, query);
    await act(async () => void expect(take(geoHref("[Dự án] A")), "taken in place").toBe(true));
    await P.settle();
    await P.frame();
    expect(words(), "control: the project is on").toContain("[Dự án] A");
    await pressLit(page, query, PLACE_A);
    expect(shown(), "the project went").toEqual(ids(ONE, TWO));
    expect(new URLSearchParams(window.location.search).getAll("place"), "the project went").toEqual(
      new URLSearchParams(PLACE_A).getAll("place"),
    );
  });
  it("a status left: it does not come back", async () => {
    const page = await back("status=Hold", "status=Hold");
    await pick("all");
    expect(shown(), "control: the status is off").toEqual(ids(ONE, TWO, THREE));
    await pressLit(page, "status=Hold", "");
    expect(shown(), "the lit entry opened a filter left before").toEqual(ids(ONE, TWO, THREE));
    expect(words()).toBe("");
  });
  it.each([
    ["every unit", "", ""],
    ["a project", PLACE_A, PLACE_A],
  ])("%s: the entry's own list, not what was picked", async (_, query, link) => {
    const page = await back(query, query);
    await pick("Hold");
    expect(shown(), "control: the status is on").toEqual(ids(TWO));
    await pressLit(page, query, link);
    expect(shown(), "not the list of the entry").toEqual(
      link ? ids(ONE, TWO) : ids(ONE, TWO, THREE),
    );
    expect(new URLSearchParams(window.location.search).getAll("place"), "the project went").toEqual(
      new URLSearchParams(link).getAll("place"),
    );
  });
  it("the page read again in between: the step keeps its filter, as before this row", async () => {
    const page = await back("", "");
    await pick("Hold");
    await page.take("status=Hold");
    expect(
      await pressLit(page, "status=Hold", ""),
      "the step the person was on lost its filter",
    ).toBe(true);
    expect(shown(), "not the list of the entry").toEqual(ids(ONE, TWO, THREE));
  });
});

describe("the lit entry pressed where nothing was picked since the grid opened", () => {
  // Also at a step come back to, which the page was not read for.
  it.each([
    ["a status", "status=Hold", ""],
    ["a building searched for", "building=[Toà] B1", ""],
  ])("%s: the step the person was on keeps its address", async (_, query, link) => {
    const all = ids(ONE, TWO, THREE);
    for (const read of [query, "", "status=Active"]) {
      const page = await back(read, query);
      expect(shown(), "control: the filter is on").not.toEqual(all);
      expect(
        await pressLit(page, read, link),
        `read for «${read}»: the step the person was on lost its filter`,
      ).toBe(true);
      expect(shown(), `read for «${read}»: not the list of the entry`).toEqual(all);
      cleanup();
    }
  });
  // The link of a place carries the status over, so the page read for that address stays as it is, as before this row.
  it.each([
    ["a project with a status", `${PLACE_A}&status=Hold`],
    ["two projects with a status", `${PLACE_A}&place=x&status=Hold`],
  ])("%s, the page read for it: the status stays", async (_, query) => {
    const page = await back(query, query);
    expect(shown(), "control: the status is on").toEqual(ids(TWO));
    expect(await pressLit(page, query, PLACE_A), "the step lost its filter").toBe(true);
    expect(shown(), "the status went").toEqual(ids(TWO));
    expect(new URLSearchParams(window.location.search).get("status")).toBe("Hold");
  });
  it("a building searched for, come back to with its project in the address", async () => {
    const there = `building=[Toà] B1&${decodeURIComponent(geoHref("[Dự án] B").split("?")[1]!)}`;
    const page = await back("building=[Toà] B1", there);
    expect(shown(), "control: the building is on").toEqual(ids(THREE));
    expect(
      await pressLit(page, "building=[Toà] B1", ""),
      "the step the person was on lost its filter",
    ).toBe(true);
    expect(shown(), "not the list of the entry").toEqual(ids(ONE, TWO, THREE));
  });
});

describe("a project left by «Tất cả hàng», a unit opened, then a status picked", () => {
  /** The link of an entry as the router follows it: the filters are one page to it, so nothing is read. */
  const press = async (href: string) => {
    let taken = false;
    await act(async () => void (taken = take(href)));
    // The router's push lands a beat later, once the grid has drawn what the press took.
    await P.settle();
    await act(async () => {
      if (taken) return;
      window.history.pushState(null, "", href);
      site.heard.forEach((again) => again());
    });
    await P.settle();
    await P.frame();
  };
  /**
   * «Tất cả hàng» as the real router follows it: what the press took is drawn first, and the push comes with the drawing of
   * the address. The list never draws the project again in between (measured in the browser, on a slow page too).
   */
  const leave = async () => {
    await act(async () => {
      take("/inventory");
      site.goes = "/inventory";
      startTransition(() => site.heard.forEach((again) => again()));
    });
    await P.settle();
  };
  it("the address tells the status", async () => {
    await back("", "");
    await press(geoHref("[Dự án] A"));
    expect(words(), "control: the project is on").toContain("[Dự án] A");
    await leave();
    expect(shown(), "control: every unit").toEqual(ids(ONE, TWO, THREE));
    await P.press(document.querySelector(`[data-record-open="${ONE.id}"]`), "a unit");
    expect(P.address().get("record"), "control: the unit is open").toBe(ONE.id);
    await pick("Hold");
    expect(shown()).toEqual(ids(TWO));
    expect(P.address().get("status"), "the address does not tell the status").toBe("Hold");
  });
  it("the same after Back to the project, no unit opened", async () => {
    await back("", "");
    await press(geoHref("[Dự án] A"));
    await leave();
    expect(shown(), "control: every unit").toEqual(ids(ONE, TWO, THREE));
    await stepBack();
    expect(shown(), "control: the project again").toEqual(ids(ONE, TWO));
    await pick("Hold");
    expect(shown()).toEqual(ids(TWO));
    expect(P.address().get("status"), "the address does not tell the status").toBe("Hold");
  });
});

describe("a link to a unit that left the inventory", () => {
  const GONE = "record=khong-con";
  const said = () => vi.mocked(toast).mock.calls.length;
  beforeEach(() => void vi.mocked(toast).mockClear());
  it("is told where it is opened", async () => {
    await back(GONE, GONE);
    expect(said()).toBe(1);
  });
  it("is told when it leaves while its record is open", async () => {
    const page = await back(`record=${TWO.id}`, `record=${TWO.id}`);
    expect(said(), "control: the unit is there").toBe(0);
    P.DATA.current = P.DATA.current.filter((unit) => unit.id !== TWO.id);
    await page.take(`record=${TWO.id}`);
    expect(said(), "the unit went and nobody says so").toBe(1);
  });
  it("is told where a link of the list itself asks for it", async () => {
    const page = await back("", "");
    window.history.pushState(null, "", at(GONE));
    await page.take(GONE);
    expect(said(), "the link opened nothing and nobody says so").toBe(1);
  });
  it("is told once each time it is come to", async () => {
    const there = `status=Active&${GONE}`;
    const page = await back(there, there);
    window.history.pushState(null, "", "/inventory");
    await page.take("");
    expect(said(), "control: once where it was opened").toBe(1);
    await act(async () => {
      const back = new Promise((come) => window.addEventListener("popstate", come, { once: true }));
      window.history.back();
      await back;
    });
    await page.take(there);
    expect(said(), "Back says it twice").toBe(2);
  });
  it("the same where the page is not read again", async () => {
    const there = `status=Active&${GONE}`;
    await back(there, there);
    window.history.pushState(null, "", "/inventory");
    await act(async () => site.heard.forEach((again) => again()));
    await P.settle();
    expect(said(), "control: once where it was opened").toBe(1);
    await stepBack();
    expect(said(), "come to again and nobody says so").toBeGreaterThan(1);
    expect(said(), "come to again and told more than once").toBeLessThan(3);
  });
  it("is not told at an address with no unit", async () => {
    await back(GONE, "");
    expect(said(), "told of a unit the address does not name").toBe(0);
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
  const typing = async (ahead = false) => {
    const page = await back("", "status=Active");
    await P.press(
      document.querySelector(`[data-record-open="${P.HERE === TWO.id ? ONE.id : P.HERE}"]`),
      "a unit",
    );
    if (ahead) {
      window.history.pushState(null, "", "/inventory?status=Active");
      await stepBack();
    }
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
    return page;
  };
  const start = async () => {
    const page = await typing();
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
  const holds = () => statusMenu("Hold");
  /** Goes, and picks «Hold» at the step come to, before the frame has the person back; `then` comes at once after it. */
  const picksOnTheWay = async (go: () => void, then = () => {}) => {
    const pick = await holds();
    const come: string[] = [];
    const picked = new Promise<void>((done) => {
      onTestFinished(
        hearMovesFirst("step", () => {
          if (come.push(window.location.search) > 1) return false;
          queueMicrotask(() => {
            expect(isAwayFromPage(), "control: the person is being taken back").toBe(true);
            pick();
            expect(window.location.search, "written over the step come to").toBe(come[0]);
            then();
            done();
          });
          return false;
        }),
      );
    });
    go();
    await picked;
    return come;
  };
  const SOON = { timeout: 5_000 };
  const later = () => act(() => new Promise<void>((ok) => setTimeout(ok, 40)));
  it("Back, and a status picked while the frame takes the person back: written once they are", async () => {
    await typing();
    const record = P.address().get("record");
    const come = await picksOnTheWay(() => window.history.back());
    await vi.waitFor(() => expect(come, "control: there and back").toHaveLength(2), SOON);
    await later();
    expect(isAwayFromPage()).toBe(false);
    expect(P.address().get("record"), "control: the step the person was at").toBe(record);
    expect(P.address().get("status"), "the status picked is not in the address").toBe("Hold");
    expect(shown(), "control: the list has it").toEqual(ids(TWO));
  });
  // Row NQ-E: a status picked no longer draws the grid anew, so the frame is still there and remembers. The lit entry of
  // the column draws it anew as it always did: the frame forgets, and the step is not theirs all the same.
  it.each([
    ["the same, the page drawn once more on the way: that step is still not theirs", false],
    [
      "the same, the list opened afresh on the way, so that the frame forgets: that step is still not theirs",
      true,
    ],
  ])("%s", async (_, afresh) => {
    const page = await typing();
    const record = P.address().get("record");
    const redraw = await page.redraw("");
    let named: unknown = "not drawn there";
    const come = await picksOnTheWay(
      () => window.history.back(),
      () => {
        if (afresh) act(() => reopen());
        expect(isAwayFromPage(), "control: whether the frame has forgotten").toBe(!afresh);
        // As the router leaves a step of its own.
        window.history.replaceState({}, "");
        redraw();
        named = window.history.state;
      },
    );
    expect(named, "the step the person is not at was named").toEqual({});
    await vi.waitFor(() => expect(come).toHaveLength(2), SOON);
    await later();
    expect(P.address().get("record"), "control: the step the person was at").toBe(record);
    const status = P.address().get("status");
    expect(status, "the address says another list than the one on show").toBe(lit());
    // Opened afresh, the list drops the status picked just before.
    expect(status, "the status picked is not in the address").toBe(afresh ? "Active" : "Hold");
  });
  it("the same, gone back once more on the way: the step they are at then keeps its address", async () => {
    window.history.replaceState(null, "", "/inventory?status=Incomplete");
    window.history.pushState(null, "", "/inventory");
    // The page opens at the second of them.
    await typing();
    // The browser joins the step of the frame and the one the person makes: they end two steps back.
    const { go } = window.history;
    const joined = vi.spyOn(window.history, "go");
    joined.mockImplementationOnce(() => go.call(window.history, -1));
    onTestFinished(() => joined.mockRestore());
    const come = await picksOnTheWay(() => window.history.back());
    await vi.waitFor(() => expect(come).toHaveLength(2), SOON);
    await later();
    expect(come, "control: gone on").toEqual(["?status=Active", "?status=Incomplete"]);
    expect(isAwayFromPage()).toBe(false);
    expect(window.location.search, "written at a step the person went on to").toBe(
      "?status=Incomplete",
    );
  });
  /** The step the person makes on the way is told first, and then the frame's own back to where they were. */
  const toldTwice = () => {
    const { go } = window.history;
    const apart = vi.spyOn(window.history, "go");
    apart.mockImplementationOnce(() => {
      go.call(window.history, -1);
      const stop = hearMovesFirst("step", () => {
        stop();
        setTimeout(() => go.call(window.history, 2));
        return false;
      });
    });
    onTestFinished(() => apart.mockRestore());
  };
  it("the same, told of another step before the one back: written once they are", async () => {
    window.history.replaceState(null, "", "/inventory?status=Incomplete");
    window.history.pushState(null, "", "/inventory");
    await typing();
    const own = window.location.search;
    toldTwice();
    const come = await picksOnTheWay(() => window.history.back());
    await vi.waitFor(() => expect(come).toHaveLength(3), SOON);
    await later();
    expect(come, "control: elsewhere, then back").toEqual([
      "?status=Active",
      "?status=Incomplete",
      own,
    ]);
    expect(shown(), "control: the list has it").toEqual(ids(TWO));
    expect(P.address().get("status"), "the status picked is not in the address").toBe("Hold");
  });
  it("a status picked at the page the frame let them go to: not written there, but once they are back", async () => {
    window.history.replaceState({}, "", "/");
    window.history.pushState(null, "", "/inventory");
    await typing();
    const pick = await holds();
    toldTwice();
    const come: string[] = [];
    onTestFinished(
      hearMovesFirst("step", () => {
        const there = window.location.pathname;
        if (come.push(there) === 2)
          queueMicrotask(() => {
            expect(isAwayFromPage(), "control: let go").toBe(false);
            pick();
            expect(window.location.pathname + window.location.search, "written elsewhere").toBe(
              "/",
            );
          });
        return false;
      }),
    );
    window.history.back();
    await vi.waitFor(() => expect(come).toHaveLength(3), SOON);
    await later();
    expect(come, "control: elsewhere, then back").toEqual(["/inventory", "/", "/inventory"]);
    expect(P.address().get("status"), "never written after that").toBe("Hold");
  });
  // Its own address too: another page may be there by then.
  it.each(["another page", "its own address"])(
    "the same, the list left on the way for %s: what it owed is dropped",
    async (to) => {
      await typing();
      const here = to === "another page" ? "/" : at(window.location.search.slice(1));
      await picksOnTheWay(
        () => window.history.back(),
        () => {
          cleanup();
          // A step of its own: the one the frame goes to is not there any more.
          window.history.pushState(null, "", here);
        },
      );
      window.dispatchEvent(new PopStateEvent("popstate"));
      await later();
      expect(window.location.pathname + window.location.search, "written with no list").toBe(here);
    },
  );
  it("an older browser that says so until the next step: the list does not wait for it", async () => {
    // Forward onto the last step of the tab: the frame takes it for Back and goes on, where there is no step.
    await typing(true);
    const record = P.address().get("record");
    const come = await picksOnTheWay(() => window.history.forward());
    await later();
    expect(come, "control: no step back").toHaveLength(1);
    expect(isTakenBack(), "control: still said to be away").toBe(true);
    expect(shown(), "the list waits").toEqual(ids(TWO));
    window.history.back();
    await vi.waitFor(() => expect(come).toHaveLength(2), SOON);
    await later();
    expect(P.address().get("record"), "control: the step the person was at").toBe(record);
    expect(P.address().get("status"), "never written after that").toBe("Hold");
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

describe("the entry of the screen pressed over a filter, something begun in the list itself", () => {
  const PRICE = "Listing.listPrice";
  const cell = () =>
    document.querySelector<HTMLElement>(`tr[data-row-id="${ONE.id}"] td[data-col-id="${PRICE}"]`)!;
  const editor = () => document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input');
  const addBox = () => P.slot("them-can-dong-trong")!.querySelector("input")!;
  const beat = () => act(() => new Promise<void>((ok) => setTimeout(ok, 40)));
  /** The router goes there: the page is the one it was, so nothing is read again. */
  const goes = async (to: string) => {
    window.history.pushState(null, "", to);
    await act(async () => site.heard.forEach((again) => again()));
    await P.settle();
    await P.frame();
  };
  /** The price of the first unit opened in its cell, `text` typed, Enter. */
  const price = async (text: string) => {
    await act(async () => {
      fireEvent.mouseDown(cell());
      fireEvent.mouseUp(cell());
      fireEvent.click(cell());
    });
    await act(async () => void fireEvent.keyDown(cell(), { key: "Enter" }));
    await act(async () => void fireEvent.change(editor()!, { target: { value: text } }));
    await act(async () => void fireEvent.keyDown(editor()!, { key: "Enter" }));
    await beat();
  };
  const start = async () => {
    const page = await back("", "");
    await pick("Active");
    expect(shown(), "control: the status is on").not.toContain(TWO.id);
    return page;
  };

  it("the code typed in the add row is still there", async () => {
    await start();
    await P.typeIn(addBox(), "ZZ-9");
    await goes("/inventory");
    expect(shown(), "control: every unit").toEqual(ids(ONE, TWO, THREE));
    expect(addBox().value, "the code typed in the add row went").toBe("ZZ-9");
  });
  it.each(["abc", "900 tỷ"])("a price the cell still asks about, «%s», stays", async (text) => {
    await start();
    await price(text);
    expect(editor(), "control: the cell still asks").not.toBeNull();
    await goes("/inventory");
    await beat();
    expect(editor()?.value, "what was typed in the cell went").toBe(text);
  });
  it("a price saved in its cell is the one every unit shows", async () => {
    const server = P.keepServer();
    await start();
    await price("2,8 tỷ");

    await server.answer();
    expect(cell().textContent, "control: saved").toContain("2,8");
    await goes("/inventory");
    expect(shown(), "control: every unit").toEqual(ids(ONE, TWO, THREE));
    expect(cell().textContent, "the price saved went back to the one before").toContain("2,8");
    await stepBack();
    expect(cell().textContent, "Back: the price saved went back").toContain("2,8");
  });
  it("a price on its way when the entry is pressed: shown, and put back when the server refuses it", async () => {
    const server = P.keepServer();
    await start();
    await price("2,8 tỷ");
    await goes("/inventory");
    expect(cell().textContent, "the price on its way is not shown").toContain("2,8");
    await server.answer(500);
    expect(cell().textContent, "a price refused still stands").toContain("2,71");
  });
  it.each([
    ["Back while a cell still asks: the list waits, and the step come to keeps its filter", false],
    [
      "Back while a cell still asks: a status picked before the person is back is written once they are",
      true,
    ],
  ])("%s", async (_, picks) => {
    // Which step the browser is at, as newer ones say (jsdom has no Navigation API).
    let index = 0;
    let by = 0;
    type Entry = { key: string; index: number };
    type Hears = (event: { navigationType: string; from: Entry }) => void;
    const hear = new Set<Hears>();
    const steps = {
      currentEntry: { key: "0", index: 0 } as Entry,
      addEventListener: (_: string, hears: Hears) => void hear.add(hears),
      removeEventListener: (_: string, hears: Hears) => void hear.delete(hears),
    };
    let choose = () => {};
    const { history } = window;
    const [put, go] = [history.pushState.bind(history), history.go.bind(history)];
    const moved = (to: number) => {
      index = to;
      steps.currentEntry = { key: `${index}`, index };
    };
    vi.stubGlobal("navigation", steps);
    vi.spyOn(history, "pushState").mockImplementation((...step) => {
      moved(index + 1);
      put(...step);
    });
    vi.spyOn(history, "go").mockImplementation((n = 0) => {
      by = n;
      go(n);
      if (n > 0) queueMicrotask(choose);
    });
    vi.spyOn(history, "back").mockImplementation(() => history.go(-1));
    tells = () => {
      const from = steps.currentEntry;
      moved(index + by);
      for (const hears of [...hear]) hears({ navigationType: "traverse", from });
    };
    onTestFinished(() => {
      tells = () => {};
      vi.restoreAllMocks();
    });

    await back("status=Hold", "status=Hold");
    await goes("/inventory");
    await pick("Active");
    const was = shown();
    await price("abc");
    if (picks) {
      const incomplete = await statusMenu("Incomplete");
      choose = () => {
        choose = () => {};
        incomplete();
        expect(words(), "written over the step come to").toBe("status=Hold");
      };
    }
    await stepBack();
    await beat();
    // The page takes the person back to their step: the router hears of that one too.
    await act(async () => site.heard.forEach((again) => again()));
    await beat();
    if (picks) {
      expect(shown(), "control: the list has it").not.toEqual(was);
      expect(words(), "the status picked is not in the address").toBe("status=Incomplete");
    } else {
      expect(editor()?.value, "what was typed in the cell went").toBe("abc");
      expect(words(), "the address left the list").toBe("status=Active");
      expect(shown()).toEqual(was);
      await act(async () => void fireEvent.keyDown(editor()!, { key: "Escape" }));
    }
    await beat();
    await stepBack();
    expect(words(), "the step come to lost its filter").toBe("status=Hold");
    expect(shown()).toEqual(ids(TWO));
  });
  it("an older copy of the page drawn again: a colleague's price is not written over", async () => {
    const server = P.keepServer();
    const old = P.DATA.current;
    const page = await back(PLACE_A, PLACE_A);
    server.elsewhere(ONE.id, { field: "listPrice", listPrice: 2_600_000_000 });
    const theirs = server.listing(ONE.id).listPrice;
    expect(theirs, "control: a colleague's price").not.toBe(ONE.listPrice);
    P.DATA.current = old.map((l) => (l.id === ONE.id ? server.listing(ONE.id) : l));
    window.history.pushState(null, "", "/inventory");
    await page.take("");
    expect(cell().textContent, "control: the newer copy").not.toContain("2,71");
    P.DATA.current = old;
    window.history.pushState(null, "", at(PLACE_A));
    await page.take(PLACE_A);
    expect(cell().textContent, "control: the older copy").toContain("2,71");
    await price("2,8 tỷ");
    await server.answer();
    expect(server.listing(ONE.id).listPrice, "a colleague's price was written over").toBe(theirs);
  });
  it("two projects at once, a status, Back: both again, in the list and in the address", async () => {
    const two = `${PLACE_A}&place=${encodeURIComponent("[Dự án] B")}`;
    await back(two, two);
    expect(shown(), "control two").toEqual(ids(ONE, TWO, THREE));
    const was = words();
    await goes("/inventory?status=Hold");
    expect(shown(), "hold").toEqual(ids(TWO));
    await stepBack();
    expect(shown(), "back").toEqual(ids(ONE, TWO, THREE));
    expect(words(), "the address lost a project").toBe(was);
  });
  it("a word of a column the grid never opened with, then Back: each address by its own", async () => {
    await back("", "");
    expect(shown(), "control: every unit").toEqual(ids(ONE, TWO, THREE));
    await goes(`/inventory?filter=Listing.unitNumber:${ONE.unitNumber}`);
    expect(shown(), "the word of the column is not read").toEqual(ids(ONE));
    await stepBack();
    expect(shown(), "Back: not what was left").toEqual(ids(ONE, TWO, THREE));
    expect(words(), "Back: the address of the word").toBe("");
  });
  it("a unit open, a status, the entry: its record closes; Back: it is open again", async () => {
    await back("", "");
    await goes(`/inventory?record=${ONE.id}`);
    await act(async () => void window.dispatchEvent(new Event("record-address")));
    await P.settle();
    expect(document.querySelector('[data-slot="record-panel"]'), "control open").not.toBeNull();
    await pick("Active");
    await goes("/inventory");
    expect(shown()).toEqual(ids(ONE, TWO, THREE));
    expect(document.querySelector('[data-slot="record-panel"]'), "record still open").toBeNull();
    await stepBack();
    expect(document.querySelector('[data-slot="record-panel"]'), "record not back").not.toBeNull();
    expect(lit()).toBe("Active");
  });
  it("the code typed in one project adds the unit it names from another one", async () => {
    const added: unknown[] = [];
    const door = globalThis.fetch;
    vi.stubGlobal("fetch", (to: string, how?: RequestInit) => {
      if (how?.method === "POST" && String(to) === "/api/v1/listings")
        added.push(JSON.parse(String(how.body)));
      return door(to, how);
    });
    P.doors.add = async () => Response.json({ id: "l-9", code: "ZZ-9" }, { status: 201 });
    P.doors.units = [{ kind: "unit", upi: "u-9", unitNumber: "ZZ-9" }] as never;
    await back(PLACE_A, PLACE_A);
    await P.typeIn(addBox(), "ZZ-9");
    await goes(`/inventory?place=${encodeURIComponent("[Dự án] B")}`);
    expect(shown(), "control: the other project").toEqual(ids(THREE));
    expect(added, "added with no one asking").toEqual([]);
    expect(addBox().value, "control: the code").toBe("ZZ-9");
    await act(() => new Promise<void>((ok) => setTimeout(ok, 600)));
    await act(async () => void fireEvent.keyDown(addBox(), { key: "Enter" }));
    await P.settle();
    expect(added).toEqual([{ unit: { upi: "u-9" } }]);
    // Added: the code is spent, here and at the next address.
    expect(addBox().value, "the code of a unit added is left").toBe("");
    await goes("/inventory");
    expect(addBox().value, "the code of a unit added came back").toBe("");
  });
  it("a unit being added when the entry is pressed is not sent twice", async () => {
    const answers: ((answer: Response) => void)[] = [];
    P.doors.add = () => new Promise((ok) => answers.push(ok));
    P.doors.units = [{ kind: "unit", upi: "u-9", unitNumber: "ZZ-9" }] as never;
    await start();
    await P.typeIn(addBox(), "ZZ-9");
    await act(() => new Promise<void>((ok) => setTimeout(ok, 600)));
    const enter = async () => {
      await act(async () => void fireEvent.keyDown(addBox(), { key: "Enter" }));
      await P.settle();
    };
    await enter();
    expect(answers, "control: on its way").toHaveLength(1);
    await goes("/inventory");
    await act(() => new Promise<void>((ok) => setTimeout(ok, 600)));
    expect(
      P.slot("them-can-dong-trong")!.getAttribute("aria-busy"),
      "nothing shows it is on its way",
    ).toBe("true");
    await enter();
    expect(answers, "the unit was sent twice").toHaveLength(1);
    await act(async () => answers[0]!(Response.json({}, { status: 500 })));
    await P.settle();
    expect(addBox().value, "the code of a unit not added went").toBe("ZZ-9");
    expect(
      document.querySelector('[data-state="loi"]'),
      "nobody says it was not added",
    ).toBeTruthy();
    await enter();
    expect(answers, "it cannot be sent again").toHaveLength(2);
  });
  // The page is read again for a building, so the grid there is a new one: what was sent from the row is still its own.
  it.each([
    ["is refused", 500, {}, "loi", "ZZ-9"],
    ["was listed since", 409, {}, "da-co-tin", "ZZ-9"],
    ["is added", 201, { id: "l-9", code: "ZZ-9" }, "vua-them", ""],
  ])(
    "a unit being added when a building is gone to %s: sent once, and said there",
    async (_, status, body, state, left) => {
      const answers: ((answer: Response) => void)[] = [];
      P.doors.add = () => new Promise((ok) => answers.push(ok));
      P.doors.units = [{ kind: "unit", upi: "u-9", unitNumber: "ZZ-9" }] as never;
      const page = await start();
      await P.typeIn(addBox(), "ZZ-9");
      await act(() => new Promise<void>((ok) => setTimeout(ok, 600)));
      const enter = async () => {
        await act(async () => void fireEvent.keyDown(addBox(), { key: "Enter" }));
        await P.settle();
      };
      await enter();
      expect(answers, "control: on its way").toHaveLength(1);
      window.history.pushState(null, "", at("building=[Toà] B1"));
      await page.take("building=[Toà] B1");
      expect(shown(), "control: the building").toEqual(ids(THREE));
      await act(() => new Promise<void>((ok) => setTimeout(ok, 600)));
      await enter();
      expect(answers, "the unit was sent twice").toHaveLength(1);
      refresh.mockClear();
      await act(async () => answers[0]!(Response.json(body, { status })));
      await P.settle();
      expect(
        P.slot("them-can-dong-trong")!.querySelector(`[data-state="${state}"]`),
        "nobody says what became of the unit",
      ).toBeTruthy();
      expect(addBox().value).toBe(left);
      expect(refresh, "the page is read again for a unit added alone").toHaveBeenCalledTimes(
        status === 201 ? 1 : 0,
      );
    },
  );
  it("a unit added just before a building is gone to: the cursor stays out of the add row there", async () => {
    // The page is not read again for the unit yet.
    refresh.mockImplementation(() => {});
    P.doors.add = async () => Response.json({ id: "l-9", code: "ZZ-9" }, { status: 201 });
    P.doors.units = [{ kind: "unit", upi: "u-9", unitNumber: "ZZ-9" }] as never;
    const page = await start();
    await P.typeIn(addBox(), "ZZ-9");
    await act(() => new Promise<void>((ok) => setTimeout(ok, 600)));
    await act(async () => void fireEvent.keyDown(addBox(), { key: "Enter" }));
    await P.settle();
    expect(P.slot("them-can-dong-trong")!.querySelector('[data-state="vua-them"]')).toBeTruthy();
    window.history.pushState(null, "", at("building=[Toà] B1"));
    await page.take("building=[Toà] B1");
    expect(shown(), "control: the building").toEqual(ids(THREE));
    expect(document.activeElement, "the add row took the cursor").not.toBe(addBox());
  });
  it("a price saved before the entry is written over, not taken for someone else's", async () => {
    const server = P.keepServer();
    await start();
    await price("2,8 tỷ");
    await server.answer();
    await goes("/inventory");
    await price("2,9 tỷ");
    await server.answer();
    expect(cell().textContent, "the second price was refused").toContain("2,9");
    expect(server.listing(ONE.id).listPrice).toBe(2_900_000_000);
  });
});
