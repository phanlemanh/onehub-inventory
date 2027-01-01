// @vitest-environment jsdom
// Record bam-quay-lai-giu-bo-loc (row BL-1), E6: when the inventory page draws its grid anew. The router is a stand-in
// that shows an address only when told to, since the real one shows it a beat after the window has it. As with the real
// one, an address is taken in a transition of the moment it is written, so all else that moment starts comes with it.
import { act, cleanup, render } from "@testing-library/react";
import {
  createContext,
  startTransition,
  Suspense,
  use,
  useContext,
  useEffect,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

import type { ColumnFilters } from "@/components/candidate/grid-view";
import { hearPageMoves } from "@/components/candidate/page-moves";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { GridVisits, useGridAddress } from "@/modules/listings/ui/grid-visit";

// As src/instrumentation-client.ts does, before the router is there.
hearPageMoves();

/** What the router shows, and what the page gives the grid with it. */
interface Shown {
  search: string;
  filters: ColumnFilters | undefined;
  failed: boolean;
  /** Not on show before it. */
  until: Promise<void> | null;
}
const Router = createContext<Shown>({
  search: "",
  filters: {},
  failed: false,
  until: null,
});
const useShown = () => new URLSearchParams(useContext(Router).search);
/** The question of the open record: `typed` holds the way out until `answer`. */
const record = vi.hoisted(() => ({
  typed: false,
  asked: 0,
  go: null as (() => void) | null,
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => useShown(),
}));
vi.mock("@/components/candidate/data-region", async () => ({
  onRecordAddress: (await import("@/components/candidate/record-panel")).onRecordAddress,
  leaveOpenRecord: (go: () => void) => {
    if (!record.typed) return go();
    record.asked++;
    record.go = go;
  },
}));

/** How often the list opened an address, and how many grids did so. */
let drawn = 0;
let wrote: (search: string) => void = () => {};
/** The list opens the address anew as the inventory's does: a new grid, or the same one with its region drawn again. */
let grids = 0;
function Grid() {
  useEffect(() => void grids++, []);
  return <Region key={usePlaceChange().reopened} />;
}
function Region() {
  const page = useGridAddress();
  useEffect(() => {
    wrote = page!.wrote;
  });
  useEffect(() => void drawn++, []);
  return null;
}

function Wait() {
  const { until } = useContext(Router);
  if (until) use(until);
  return null;
}
let change: (to: Partial<Shown>) => void = () => {};
let again = () => {};
function Page({ start }: { start: Shown }) {
  const [shown, setShown] = useState(start);
  const [, setDraws] = useState(0);
  useEffect(() => {
    change = (to) => setShown((s) => ({ ...s, ...to }));
    again = () => setDraws((n) => n + 1);
  }, []);
  return (
    <Router value={shown}>
      <Suspense>
        <GridVisits filters={shown.filters} readFailed={shown.failed}>
          <Grid />
        </GridVisits>
        <Wait />
      </Suspense>
    </Router>
  );
}

/** The page at an address, its grid drawn once. */
function open(search = "") {
  // The router gives the step a state before the page is on show; steps with none are in history.test.tsx.
  window.history.replaceState({}, "", `/inventory${search}`);
  // The page of a saved view gives no filters.
  let filters: ColumnFilters | undefined = search.includes("view=") ? undefined : {};
  let taken = () => {};
  // The real router listens before the page does, and draws what Back brought before the next listener is called.
  let routerFirst = false;
  const hears = () => {
    if (routerFirst) flushSync(() => change({ search: window.location.search }));
  };
  window.addEventListener("popstate", hears);
  onTestFinished(() => window.removeEventListener("popstate", hears));
  render(<Page start={{ search, filters, failed: false, until: null }} />);
  /** The router shows what the window has, or `at`; the page may bring other filters with it. */
  const show = async (
    at = window.location.search,
    next: ColumnFilters | undefined = filters,
    failed = false,
  ): Promise<void> => {
    filters = next;
    await act(async () => {
      taken();
      startTransition(() => change({ search: at, filters: next, failed, until: null }));
    });
    // The page waits out the task, to hear whether it was Back.
    await act(() => new Promise<void>((ok) => setTimeout(ok)));
  };
  return {
    show,
    /** The page is drawn again, the router with nothing new yet. */
    again: () => act(async () => again()),
    read: (ok: boolean, next?: ColumnFilters) => show(window.location.search, next ?? filters, !ok),
    /** The page of a saved view arrives: it gives no filters. */
    gone: () =>
      act(async () => {
        filters = undefined;
        change({ filters });
      }),
    /** The grid writes its filters: the window at once, the router when shown. */
    write: (to: string) =>
      act(async () => {
        const until = new Promise<void>((ok) => (taken = ok));
        window.history.replaceState({}, "", `/inventory${to}`);
        startTransition(() => change({ search: to, until }));
        wrote(to);
      }),
    go: async (to: string, next?: ColumnFilters) => {
      window.history.pushState({}, "", `/inventory${to}`);
      await show(to, next ?? filters);
    },
    /** Back over the step the record made: the browser's own, so the step has the state it was left with. */
    closeRecord: async (atOnce = false) => {
      routerFirst = atOnce;
      const heard = new Promise((ok) => window.addEventListener("popstate", ok, { once: true }));
      await act(async () => {
        window.history.back();
        await heard;
      });
      routerFirst = false;
      await show();
    },
    back: async (to: string, next?: ColumnFilters) => {
      window.history.replaceState({}, "", `/inventory${to}`);
      await act(async () => void window.dispatchEvent(new PopStateEvent("popstate")));
      await show(to, next ?? filters);
    },
  };
}

beforeEach(() => {
  drawn = grids = 0;
  Object.assign(record, { typed: false, asked: 0, go: null });
});
afterEach(cleanup);

const A = "?status=Active";
const B = "?status=Incomplete";

describe("a list opened anew", () => {
  it("the entry of the screen pressed while a filter is on, the page's filters the same", async () => {
    const page = open();
    await page.write(A);
    await page.show();
    expect(drawn, "the grid's own filter drew it anew").toBe(1);
    await page.go("");
    expect(drawn, "list does not match the address").toBe(2);
    expect(grids, "what the grid saved went with it").toBe(1);
  });
  it("the same with a filter of a column", async () => {
    const page = open();
    await page.write("?filter=Listing.unitNumber%3AS1");
    await page.show();
    await page.go("");
    expect(drawn, "list does not match the address").toBe(2);
    expect(grids, "what the grid saved went with it").toBe(1);
  });
  // The router took both writes at once and never showed the first: that one is over, and is not the grid's any more.
  for (const [first, via] of Object.entries({
    "": "the entry of the screen",
    [B]: "an address",
  }))
    it(`a filter changed and put back at once, then ${via} the grid had in between`, async () => {
      const page = open(A);
      await page.write(first);
      await page.write(A);
      await page.show(A);
      expect(drawn, "the grid's own filter drew it anew").toBe(1);
      await page.go(first);
      expect(drawn, "list does not match the address").toBe(2);
      expect(grids, "what the grid saved went with it").toBe(1);
    });
  it("the same, the page left with Back", async () => {
    const page = open(A);
    await page.write(B);
    await page.write(A);
    await page.show(A);
    await page.back(B);
    expect(drawn, "Back: not what was left").toBe(2);
    expect(grids, "what the grid saved went with it").toBe(1);
  });
  it("the same, what is typed in the open record asked about first", async () => {
    const page = open(A);
    await page.write("");
    await page.write(A);
    await page.show(A);
    record.typed = true;
    await page.go("");
    expect([record.asked, drawn], "nobody was asked").toEqual([1, 1]);
  });
  it("Back to an address of the visit before", async () => {
    const page = open();
    await page.write(A);
    await page.show();
    await page.go("");
    await page.write(B);
    await page.show();
    await page.back(A);
    expect(drawn, "Back: not what was left").toBe(3);
    expect(grids, "what the grid saved went with it").toBe(1);
  });
  it("Back over «Tất cả hàng», which the grid took itself", async () => {
    const page = open();
    await page.write("?place=p");
    await page.show();
    await page.write("");
    await page.show();
    expect(drawn, "the sort went with the grid").toBe(1);
    await page.back("?place=p");
    expect(drawn, "Back: not what was left").toBe(2);
    expect(grids, "what the grid saved went with it").toBe(1);
  });
  it("Back from a saved view, the address a beat before the page", async () => {
    const page = open("?view=1");
    await page.back(A);
    expect(drawn, "drawn with what the view's page gave").toBe(1);
    await page.show(A, {});
    expect(drawn, "Back: not what was left").toBe(2);
    expect(grids, "the grid of another page stayed").toBe(2);
  });
  it("a saved view opened, the address a beat before the page", async () => {
    const page = open();
    await page.go("?view=1");
    expect(drawn, "drawn with what the page before gave").toBe(1);
    await page.gone();
    expect(drawn, "the view did not open").toBe(2);
    expect(grids, "the grid of another page stayed").toBe(2);
  });
  it("the first read that works, after one that failed", async () => {
    const page = open("?place=p");
    await page.read(false);
    cleanup();
    drawn = grids = 0;
    const again = open("?place=p");
    await again.read(true, { "Listing.subdivisionName": ["p"] });
    expect(drawn).toBe(1);
  });
});

describe("the same grid", () => {
  it("the page read again for the address the grid wrote", async () => {
    const page = open();
    await page.write(A);
    await page.show();
    await page.show(A, { "Listing.standardStatus": ["Active"] });
    expect(drawn).toBe(1);
  });
  it("a filter typed and taken away fast, the router late with the first", async () => {
    const page = open();
    await page.write(A);
    await page.write("");
    await page.again();
    await page.show();
    expect(drawn, "a late address of the grid's own drew it anew").toBe(1);
  });
  // The panel writes the record with the router's own state, so the router never shows it (record-panel.tsx).
  const openRecord = () =>
    act(async () => {
      const search = new URLSearchParams(window.location.search);
      search.set("record", "1");
      window.history.pushState(window.history.state, "", `/inventory?${search}`);
      window.dispatchEvent(new Event("record-address"));
    });
  it("Back that only closes a record, a filter picked beside it", async () => {
    const page = open();
    await openRecord();
    await page.write(`${A}&record=1`);
    await page.show();
    await page.closeRecord();
    expect(drawn, "the filter picked beside the record went").toBe(1);
    expect(window.location.search, "address and list apart").toBe(A);
  });
  it("the same, the router drawing before the page hears of Back", async () => {
    const page = open();
    await openRecord();
    await page.write(`${A}&record=1`);
    await page.show();
    await page.closeRecord(true);
    expect(drawn, "the filter picked beside the record went").toBe(1);
    expect(window.location.search, "address and list apart").toBe(A);
  });
  it("Back that closes a record, then Back to the address before a step the grid made", async () => {
    const page = open();
    await page.write(A);
    await page.show();
    await page.write("");
    await page.show();
    await openRecord();
    await page.closeRecord();
    expect(drawn).toBe(1);
    await page.back(A);
    expect(drawn, "Back: not what was left").toBe(2);
    expect(grids, "what the grid saved went with it").toBe(1);
  });
  it("Back to another screen: its step gets nothing of the grid's", async () => {
    const page = open();
    await openRecord();
    await page.closeRecord();
    expect(window.history.state, "control: the grid's own step").toHaveProperty("gridStretch");
    window.history.replaceState({}, "", "/");
    await act(async () => void window.dispatchEvent(new PopStateEvent("popstate")));
    expect(window.history.state, "the step of another screen was named").toEqual({});
  });
  it("Back to another screen, the list drawn once more before it goes: its step gets nothing either", async () => {
    const page = open();
    await openRecord();
    await page.closeRecord();
    window.history.replaceState({}, "", `/${window.location.search}`);
    await page.show();
    expect(window.history.state, "the step of another screen was named").toEqual({});
  });
  it("Back from the step a lit entry made, before the page shows it: the step come to keeps its filter", async () => {
    const page = open();
    await page.write(A);
    await page.show();
    expect(window.history.state, "control: the grid's own step").toHaveProperty("gridStretch");
    window.history.pushState({}, "", `/inventory${B}`);
    wrote(B);
    await page.closeRecord();
    expect(window.location.search, "the step come to lost its filter").toBe(A);
    await page.show();
    expect(window.location.search).toBe(A);
  });
  it("from one saved view to another", async () => {
    const page = open("?view=1");
    await page.go("?view=2");
    expect(drawn).toBe(1);
  });
});

describe("something typed in the open record, the entry of the screen pressed", () => {
  const start = async () => {
    const page = open();
    await page.write(`${A}&record=1`);
    await page.show();
    record.typed = true;
    await page.go("");
    return page;
  };
  it("asks, the grid and the whole address kept until the answer", async () => {
    const page = await start();
    expect(record.asked, "nobody was asked").toBe(1);
    expect(drawn, "the words went before the answer").toBe(1);
    expect(window.location.search).toBe(`${A}&record=1`);
    await page.show();
    expect([drawn, record.asked]).toEqual([1, 1]);
  });
  it("answered once the list is gone: nothing is written on the screen come to", async () => {
    await start();
    cleanup();
    window.history.pushState({}, "", "/");
    record.go!();
    expect(window.location.pathname + window.location.search).toBe("/");
    expect(window.history.state).toEqual({});
  });
  it("the list's address drawn once the window is at another screen, nothing typed any more: nothing is written there", async () => {
    const page = open();
    await page.write(`${A}&record=1`);
    await page.show();
    window.history.pushState({}, "", "/");
    await page.show(B);
    expect(drawn, "control: that address was drawn").toBe(2);
    expect(window.location.pathname + window.location.search).toBe("/");
    expect(window.history.state).toEqual({});
  });
  it("let go: the grid of the address", async () => {
    const page = await start();
    await page.show();
    record.typed = false;
    await act(async () => record.go!());
    expect(window.location.search).toBe("");
    await page.show();
    expect([drawn, record.asked]).toEqual([2, 1]);
    expect(grids, "what the grid holds went with it").toBe(1);
  });
  it("asks again the next time", async () => {
    const page = await start();
    await page.show();
    record.typed = false;
    await act(async () => record.go!());
    await page.show();
    await page.write(B);
    await page.show();
    record.typed = true;
    await page.go("");
    expect(record.asked).toBe(2);
  });
});
