// @vitest-environment jsdom
// Record bam-quay-lai-giu-bo-loc (row BL-1), E6: when the inventory page draws its grid anew. The router is a stand-in
// that shows an address only when told to, since the real one shows it a beat after the window has it.
import { act, cleanup, render } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

import type { ColumnFilters } from "@/components/candidate/grid-view";
import { GridVisits, useGridAddress } from "@/modules/listings/ui/grid-visit";

/** The address the router shows. */
const router = vi.hoisted(() => ({ search: "" }));
/** The question of the open record: `typed` holds the way out until `answer`. */
const record = vi.hoisted(() => ({ typed: false, asked: 0, go: null as (() => void) | null }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(router.search) }));
vi.mock("@/components/candidate/data-region", async () => ({
  onRecordAddress: (await import("@/components/candidate/record-panel")).onRecordAddress,
  leaveOpenRecord: (go: () => void) => {
    if (!record.typed) return go();
    record.asked++;
    record.go = go;
  },
}));

let drawn = 0;
let wrote: (search: string, step?: boolean) => void = () => {};
function Grid() {
  const page = useGridAddress();
  useEffect(() => {
    wrote = page!.wrote;
  });
  useEffect(() => void drawn++, []);
  return null;
}

/** The page at an address, its grid drawn once. */
function open(search = "") {
  window.history.replaceState(null, "", `/inventory${search}`);
  router.search = search;
  // The page of a saved view gives no filters.
  let filters: ColumnFilters | undefined = search.includes("view=") ? undefined : {};
  let failed = false;
  const tree = () => (
    <GridVisits filters={filters} readFailed={failed}>
      <Grid />
    </GridVisits>
  );
  // The real router listens before the page does, and draws what Back brought before the next listener is called.
  let routerFirst = false;
  const hears = () => {
    if (!routerFirst) return;
    router.search = window.location.search;
    view.rerender(tree());
  };
  window.addEventListener("popstate", hears);
  onTestFinished(() => window.removeEventListener("popstate", hears));
  const view = render(tree());
  /** The router shows what the window has, or `at`; the page may bring other filters with it. */
  const show = async (
    at = window.location.search,
    next: ColumnFilters | undefined = filters,
  ): Promise<void> => {
    await act(async () => {
      router.search = at;
      filters = next;
      view.rerender(tree());
    });
    // The page waits out the task, to hear whether it was Back.
    await act(() => new Promise<void>((ok) => setTimeout(ok)));
  };
  return {
    show,
    read: (ok: boolean, next?: ColumnFilters) => {
      failed = !ok;
      return show(router.search, next ?? filters);
    },
    /** The page of a saved view arrives: it gives no filters. */
    gone: () =>
      act(async () => {
        filters = undefined;
        view.rerender(tree());
      }),
    /** The grid writes its filters: the window at once, the router when shown. */
    write: (to: string, step = false) =>
      act(async () => {
        window.history.replaceState(null, "", `/inventory${to}`);
        wrote(to, step);
      }),
    go: async (to: string, next?: ColumnFilters) => {
      window.history.pushState(null, "", `/inventory${to}`);
      await show(to, next ?? filters);
    },
    backAtOnce: async (to: string) => {
      window.history.replaceState(null, "", `/inventory${to}`);
      routerFirst = true;
      window.dispatchEvent(new PopStateEvent("popstate"));
      routerFirst = false;
      await show(to);
    },
    back: async (to: string, next?: ColumnFilters) => {
      window.history.replaceState(null, "", `/inventory${to}`);
      await act(async () => void window.dispatchEvent(new PopStateEvent("popstate")));
      await show(to, next ?? filters);
    },
  };
}

beforeEach(() => {
  drawn = 0;
  Object.assign(record, { typed: false, asked: 0, go: null });
});
afterEach(cleanup);

const A = "?status=Active";
const B = "?status=Incomplete";

describe("a grid drawn anew", () => {
  it("the entry of the screen pressed while a filter is on, the page's filters the same", async () => {
    const page = open();
    await page.write(A);
    await page.show();
    expect(drawn, "the grid's own filter drew it anew").toBe(1);
    await page.go("");
    expect(drawn, "list does not match the address").toBe(2);
  });
  it("the same with a filter of a column", async () => {
    const page = open();
    await page.write("?filter=Listing.unitNumber%3AS1");
    await page.show();
    await page.go("");
    expect(drawn, "list does not match the address").toBe(2);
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
  });
  it("Back over «Tất cả hàng», which the grid took itself", async () => {
    const page = open();
    await page.write("?place=p");
    await page.show();
    await page.write("", true);
    await page.show();
    expect(drawn, "the sort went with the grid").toBe(1);
    await page.back("?place=p");
    expect(drawn, "Back: not what was left").toBe(2);
  });
  it("Back from a saved view, the address a beat before the page", async () => {
    const page = open("?view=1");
    await page.back(A);
    expect(drawn, "drawn with what the view's page gave").toBe(1);
    await page.show(A, {});
    expect(drawn, "Back: not what was left").toBe(2);
  });
  it("a saved view opened, the address a beat before the page", async () => {
    const page = open();
    await page.go("?view=1");
    expect(drawn, "drawn with what the page before gave").toBe(1);
    await page.gone();
    expect(drawn, "the view did not open").toBe(2);
  });
  it("the first read that works, after one that failed", async () => {
    const page = open("?place=p");
    await page.read(false);
    cleanup();
    drawn = 0;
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
    await page.show("");
    await page.show(A);
    await page.show("");
    expect(drawn, "a late address of the grid's own drew it anew").toBe(1);
  });
  // The panel writes the record with the router's own state, so the router never shows it (record-panel.tsx).
  const openRecord = () =>
    act(async () => {
      const search = new URLSearchParams(window.location.search);
      search.set("record", "1");
      window.history.pushState(null, "", `/inventory?${search}`);
      window.dispatchEvent(new Event("record-move"));
    });
  it("Back that only closes a record, a filter picked beside it", async () => {
    const page = open();
    await openRecord();
    await page.write(`${A}&record=1`);
    await page.show();
    await page.back("");
    expect(drawn, "the filter picked beside the record went").toBe(1);
  });
  it("the same, the router drawing before the page hears of Back", async () => {
    const page = open();
    await openRecord();
    await page.write(`${A}&record=1`);
    await page.show();
    await page.backAtOnce("");
    expect(drawn, "the filter picked beside the record went").toBe(1);
  });
  it("Back that closes a record, then Back to the address before a step the grid made", async () => {
    const page = open();
    await page.write(A);
    await page.show();
    await page.write("", true);
    await page.show();
    await openRecord();
    await page.back("");
    expect(drawn).toBe(1);
    await page.back(A);
    expect(drawn, "Back: not what was left").toBe(2);
  });
  it("from one saved view to another", async () => {
    window.history.replaceState(null, "", "/inventory?view=1");
    router.search = "?view=1";
    const tree = () => (
      <GridVisits>
        <Grid />
      </GridVisits>
    );
    const view = render(tree());
    router.search = "?view=2";
    await act(async () => view.rerender(tree()));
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
  it("let go: the grid of the address", async () => {
    const page = await start();
    await page.show();
    record.typed = false;
    await act(async () => record.go!());
    expect(window.location.search).toBe("");
    await page.show();
    expect([drawn, record.asked]).toEqual([2, 1]);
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
