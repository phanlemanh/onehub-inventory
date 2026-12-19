// @vitest-environment jsdom
// Row BH-4 (bang-hang-mot-dong-cong-cu) × AC-2, AC-3, AC-5: the status button on the drawn grid. Its list says how many
// units each status holds under the other filters, in the label file's order; its words say the status that is on; and
// one status said by the button leaves the «Đang lọc» strip. Each check returns its problems in words, and a break —
// counts made without the other filters, a strip that keeps the told chip — shows the same check turning red.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { STATUS_ORDER, filterRows, type ColumnFilters } from "@/components/candidate/grid-view";
import type { ListingStandardStatus } from "@/generated/ontology";
import { statusLabel } from "@/lib/format";
import { label } from "@/modules/company-config";
import {
  INVENTORY_FIELDS,
  InventoryGrid,
  StatusMenu,
  countByStatus,
  everyStatusWords,
  inventoryColumns,
  statusMenuWords,
} from "@/modules/listings/ui";

import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.setConfig({ testTimeout: 20_000 });

beforeAll(() => {
  tallGridViewport();
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(cleanup);

const HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<
  (typeof INVENTORY_FIELDS)[number],
  string
>;
const COLUMNS = inventoryColumns(HEADERS);

/** Written ahead: per status, the prices of its units (tỷ). Every status has one unit above 5 tỷ. */
const PRICES: Record<ListingStandardStatus, number[]> = {
  Incomplete: [2, 6],
  Active: [1, 2, 3, 7],
  Pending: [4, 8],
  Closed: [9],
  Hold: [2, 5, 9],
  Withdrawn: [3, 11],
};
const ROWS: GridRow[] = STATUS_ORDER.flatMap((status) =>
  PRICES[status].map((price, i) => ({
    id: `${status}-${i}`,
    "Listing.unitNumber": `${status.slice(0, 2)}0${i}`,
    "Listing.standardStatus": status,
    "Listing.listPrice": price * 1_000_000_000,
  })),
);
/** «Giá chào ≤ 5 tỷ», another filter the counts must honour. */
const AT_MOST_5: ColumnFilters = { "Listing.listPrice": "<=5" };
/** Counted by hand from PRICES: units at most 5 tỷ per status. */
const BY_HAND: Record<ListingStandardStatus, number> = {
  Incomplete: 1,
  Active: 3,
  Pending: 1,
  Closed: 0,
  Hold: 2,
  Withdrawn: 1,
};

/** What the list shows, top to bottom: words, count, and whether it carries the check. */
type Line = { words: string; count: number; checked: boolean };

/** Opens the status button and reads its list. */
async function openList(): Promise<Line[]> {
  const trigger = document.querySelector<HTMLElement>('[data-slot="status-menu"]');
  if (!trigger) throw new Error("no status button");
  act(() => {
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
  const items = await screen.findAllByRole("menuitemradio");
  return items.map((el) => {
    return {
      words: el.querySelector(".flex-1")?.textContent?.trim() ?? "",
      count: Number(el.querySelector(".tabular-nums")?.textContent?.trim()),
      checked: el.getAttribute("aria-checked") === "true",
    };
  });
}

/** AC-2 against what was written ahead; empty when right. */
function listProblems(lines: Line[], want: Record<ListingStandardStatus, number>): string[] {
  const out: string[] = [];
  const words = [everyStatusWords(), ...STATUS_ORDER.map((s) => statusLabel(s))];
  if (lines.map((l) => l.words).join("|") !== words.join("|"))
    out.push(`list reads ${lines.map((l) => l.words).join(", ")}`);
  const total = STATUS_ORDER.reduce((sum, s) => sum + want[s], 0);
  if (lines[0]?.count !== total)
    out.push(`«${words[0]}» counts ${lines[0]?.count}, wanted ${total}`);
  STATUS_ORDER.forEach((status, i) => {
    const got = lines[i + 1]?.count;
    if (got !== want[status])
      out.push(`«${statusLabel(status)}» counts ${got}, wanted ${want[status]}`);
  });
  return out;
}

describe("status counts (AC-2)", () => {
  it("count under the other filters, in the label file's order, «Mọi trạng thái» the whole", async () => {
    const counts = countByStatus(ROWS, COLUMNS, {
      ...AT_MOST_5,
      "Listing.standardStatus": ["Active"],
    });
    render(<StatusMenu lit="Active" counts={counts} onPick={() => {}} />);
    const lines = await openList();
    expect(listProblems(lines, BY_HAND)).toEqual([]);
    expect(lines.filter((l) => l.checked).map((l) => l.words)).toEqual([statusLabel("Active")]);
    // A picked entry promises the footer's count after the pick: the grid's own filtering, status and price both.
    const footer = filterRows(ROWS, COLUMNS, {
      ...AT_MOST_5,
      "Listing.standardStatus": ["Hold"],
    }).length;
    expect(counts.get("Hold")).toBe(footer);
  });

  it("a status with no unit here still stands in the list, with 0", async () => {
    render(
      <StatusMenu lit={null} counts={countByStatus(ROWS, COLUMNS, AT_MOST_5)} onPick={() => {}} />,
    );
    const closed = (await openList())[STATUS_ORDER.indexOf("Closed") + 1];
    expect(closed).toEqual({ words: statusLabel("Closed"), count: 0, checked: false });
  });

  it("break: counts that forget the other filters are caught, naming the status", async () => {
    render(<StatusMenu lit={null} counts={countByStatus(ROWS, COLUMNS, {})} onPick={() => {}} />);
    expect(listProblems(await openList(), BY_HAND)).toContain(
      `«${statusLabel("Active")}» counts 4, wanted 3`,
    );
  });

  it("the real inventory grid: the button heads the toolbar and its list counts the rows drawn", async () => {
    render(
      <InventoryGrid
        title="Bảng hàng"
        headers={HEADERS}
        rows={ROWS}
        state="ready"
        emptyWhy="x"
        reloadLabel="Tải lại"
      />,
    );
    const toolbar = document.querySelector('[data-slot="region-toolbar"]');
    expect(toolbar?.querySelector('[data-slot="status-menu"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="status-strip"]')).toBeNull();
    const all = Object.fromEntries(STATUS_ORDER.map((s) => [s, PRICES[s].length])) as Record<
      ListingStandardStatus,
      number
    >;
    const lines = await openList();
    expect(listProblems(lines, all)).toEqual([]);
    expect(lines.filter((l) => l.checked).map((l) => l.words)).toEqual([everyStatusWords()]);
  });
});

describe("status button words (AC-3, AC-9)", () => {
  it("«Trạng thái» with no filter, the status's name with one, «Nhiều trạng thái» with several", () => {
    const concept = label("StandardStatus");
    expect(statusMenuWords(null)).toEqual({ words: concept, name: concept });
    expect(statusMenuWords("Active")).toEqual({
      words: statusLabel("Active"),
      name: `${concept}: ${statusLabel("Active")}`,
    });
    expect(statusMenuWords("several").words).toBe(`Nhiều ${concept.toLocaleLowerCase("vi")}`);
  });

  it("several statuses ticked: no line carries the check, and the button is lit", async () => {
    render(
      <StatusMenu lit="several" counts={countByStatus(ROWS, COLUMNS, {})} onPick={() => {}} />,
    );
    const button = document.querySelector('[data-slot="status-menu"]');
    expect(button?.getAttribute("data-lit")).toBe("several");
    expect((await openList()).filter((l) => l.checked)).toEqual([]);
  });

  it("a pick hands over the status, and «Mọi trạng thái» hands over none", async () => {
    const picks: (ListingStandardStatus | null)[] = [];
    render(
      <StatusMenu
        lit="Active"
        counts={countByStatus(ROWS, COLUMNS, {})}
        onPick={(s) => picks.push(s)}
      />,
    );
    await openList();
    fireEvent.click(screen.getByRole("menuitemradio", { name: new RegExp(statusLabel("Closed")) }));
    await openList();
    fireEvent.click(screen.getByRole("menuitemradio", { name: new RegExp(everyStatusWords()) }));
    expect(picks).toEqual(["Closed", null]);
  });
});

/** The «Đang lọc» strip's chip words. */
const chipWords = (): string[] =>
  [...document.querySelectorAll('[data-slot="filter-strip"] [data-slot="filter-chip"]')].map(
    (el) => el.textContent?.trim() ?? "",
  );

/** AC-5: whether the strip says the status filter; with `told` the status button already says one status. */
function renderTold(filters: ColumnFilters, told: boolean) {
  render(
    <DataRegion
      title="Bảng hàng"
      columns={COLUMNS}
      rows={ROWS}
      status="ready"
      emptyWhy="x"
      initialFilters={filters}
      toolbarFilter={{ node: <span />, told: told ? "Listing.standardStatus" : undefined }}
    />,
  );
}

const STATUS_HEADER = HEADERS["Listing.standardStatus"];

describe("told chip (AC-5)", () => {
  it("one status said by the button leaves the strip; the other chips stay", () => {
    renderTold({ "Listing.standardStatus": ["Active"], "Listing.listPrice": "<=5" }, true);
    const chips = chipWords();
    expect(chips.some((c) => c.includes(STATUS_HEADER))).toBe(false);
    expect(chips.some((c) => c.includes(HEADERS["Listing.listPrice"]))).toBe(true);
  });

  it("break: the same filters with nothing told keep the status chip", () => {
    renderTold({ "Listing.standardStatus": ["Active"], "Listing.listPrice": "<=5" }, false);
    expect(chipWords().some((c) => c.includes(STATUS_HEADER))).toBe(true);
  });
});
