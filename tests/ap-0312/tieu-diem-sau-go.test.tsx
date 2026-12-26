// @vitest-environment jsdom
// Record ap-quyet-dinh-thiet-ke-0312, AC-6 (E8), ledger row decision:focus-after-action: after a row is removed and the list
// has read again, the keyboard stands in the next row, in the same column; after the last row, in the row before;
// when no row is left, on the list's heading. Matrix written before the code: 3 lists (the grid's «…» of DataRegion,
// the company's own fee items, the saved views of the «Góc nhìn» list — in the second column until row IA-3
// (cot-thu-hai-chi-noi-chon) moved them to the inventory's toolbar) × 3 places (middle, last, only) = 9 cells.
//
// Where the keyboard stands: document.activeElement, except in the grid, which keeps the document focus on its
// viewport and marks the selected cell (`data-cell-focused`): there it is that cell.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { navFor } from "@/app/(app)/nav";
import { savedViewLabels } from "@/app/(app)/saved-view-labels";
import { ActionPermissionProvider } from "@/components/candidate/action-permission";
import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { AppShell } from "@/components/templates/app-shell";
import { PlaceChangeProvider } from "@/components/templates/app-shell/place-change";
import type { FeeScheduleView } from "@/modules/company-config/fee-store";
import { label } from "@/modules/company-config";
import { FeePart } from "@/modules/company-config/ui/fee-part";
import { SessionRoles } from "@/modules/identity/ui";
import type { SavedView } from "@/modules/listings";
import { ViewsButton } from "@/modules/listings/ui";

import { tallGridViewport } from "../virtual-viewport";

/** The red direction turns the focus step off, through the same functions every list calls. */
const focusStep = vi.hoisted(() => ({ on: true }));
vi.mock("@/components/candidate/focus-after-remove", async (original) => {
  const real = await original<typeof import("@/components/candidate/focus-after-remove")>();
  return {
    ...real,
    restoreFocus: (...args: Parameters<typeof real.restoreFocus>) =>
      focusStep.on ? real.restoreFocus(...args) : Promise.resolve(null),
  };
});

/** The «Góc nhìn» list's views read again when the screen refreshes: `reload` stands for the server. */
const server = vi.hoisted(() => ({ reload: () => {} }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ refresh: () => server.reload(), push: () => {} }),
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

beforeAll(() => {
  const base = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const r = base.call(this);
    const plain = {
      x: r.x,
      y: r.y,
      width: r.width,
      height: r.height,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      left: r.left,
    };
    return { ...plain, toJSON: () => plain } as DOMRect;
  };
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
  window.HTMLElement.prototype.hasPointerCapture ??= () => false;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  focusStep.on = true;
});

type Place = "middle" | "last" | "only";
/** Where the keyboard stands: the row's key and the column, or the list's heading, or the page's body. */
type Spot = { row: string; col: string } | { heading: string } | "body";

interface List {
  name: string;
  /** Shows the list with these row keys. */
  mount: (keys: readonly string[]) => Promise<void>;
  /** Removes one row through the screen, the way a person does. */
  remove: (key: string) => Promise<void>;
  /** The column the remove was pressed in. */
  col: string;
  heading: string;
  spot: () => Spot;
}

const KEYS = ["k1", "k2", "k3"] as const;

/** What the rule wants for one place: [rows shown, row removed, where the keyboard ends]. */
function want(list: List, place: Place): [readonly string[], string, Spot] {
  if (place === "middle") return [KEYS, "k2", { row: "k3", col: list.col }];
  if (place === "last") return [KEYS, "k3", { row: "k2", col: list.col }];
  return [["k1"], "k1", { heading: list.heading }];
}

/** The break of the rule, in words, or null. */
export function focusProblem(list: string, place: Place, got: Spot, wanted: Spot): string | null {
  if (JSON.stringify(got) === JSON.stringify(wanted)) return null;
  if (got === "body") return `focus fell to body after removing the ${place} row of ${list}`;
  return `after removing the ${place} row of ${list} focus is at ${JSON.stringify(got)}, not ${JSON.stringify(wanted)}`;
}

const active = () =>
  document.activeElement && document.activeElement !== document.body
    ? (document.activeElement as HTMLElement)
    : null;

async function pressMenu(trigger: HTMLElement, item: string) {
  await act(async () => {
    fireEvent.click(trigger);
  });
  const entry = (await screen.findAllByRole("menuitem")).find((m) => m.textContent === item);
  if (!entry) throw new Error(`no menu item «${item}»`);
  await act(async () => {
    fireEvent.click(entry);
  });
}

async function confirm() {
  const dialog = await waitFor(() => {
    const d = document.querySelector<HTMLElement>('[data-slot="confirm-change"]');
    if (!d) throw new Error("no confirmation");
    return d;
  });
  const buttons = within(dialog).getAllByRole("button");
  await act(async () => {
    fireEvent.click(buttons[buttons.length - 1]!);
  });
}

// ── 1. The grid of DataRegion, removed from the row's «…» ───────────────────────────────────────────────────────
const UNIT = "Listing.unitNumber";
const ROW_ACTIONS_COL = () =>
  document.querySelector("td [data-row-actions-for]")?.closest("td")?.getAttribute("data-col-id") ??
  "";
let gridActionsCol = "";

function GridHarness({ keys }: { keys: readonly string[] }) {
  const [rows, setRows] = useState<GridRow[]>(
    keys.map((k) => ({ id: k, [UNIT]: k.toUpperCase() })),
  );
  return (
    <ActionPermissionProvider permitted={() => true}>
      <DataRegion
        title="Vùng thử"
        columns={[typedColumn({ field: UNIT, header: "Mã" })]}
        rows={rows}
        emptyWhy="Chưa có dòng."
        rowActions={(row) => ({
          mine: true,
          actions: [
            {
              action: "removeListing",
              label: "Bỏ dòng",
              remove: {
                verb: `Bỏ ${row.id}`,
                what: "Dòng rời danh sách.",
                done: "Đã bỏ.",
                // The response comes back, then the list reads again a moment later.
                apply: async () => {
                  setTimeout(() => setRows((r) => r.filter((x) => x.id !== row.id)), 60);
                },
              },
            },
          ],
        })}
      />
    </ActionPermissionProvider>
  );
}

const GRID: List = {
  name: "DataRegion",
  heading: "Vùng thử",
  get col() {
    return gridActionsCol;
  },
  mount: async (keys) => {
    render(<GridHarness keys={keys} />);
    await waitFor(() => expect(document.querySelector('tr[data-row-id="k1"]')).not.toBeNull());
    gridActionsCol = ROW_ACTIONS_COL();
  },
  remove: async (key) => {
    const trigger = document.querySelector<HTMLElement>(
      `[data-row-actions-for="${key}"] [data-slot="row-actions"]`,
    )!;
    await pressMenu(trigger, "Bỏ dòng");
    await confirm();
  },
  spot: () => {
    const a = active();
    if (!a) return "body";
    if (a.matches("h1, h2, h3, h4, h5, h6")) return { heading: a.textContent ?? "" };
    const cell = a.closest('[data-slot="data-grid"], [role="grid"], table')
      ? document.querySelector<HTMLElement>("td[data-cell-focused]")
      : a.closest<HTMLElement>("td");
    const row = cell?.closest("tr")?.getAttribute("data-row-id");
    return row && cell ? { row, col: cell.getAttribute("data-col-id") ?? "" } : "body";
  },
};

// ── 2. The company's own fee items ────────────────────────────────────────────────────────────────────────────────
const AT = "2026-11-14T03:00:00.000Z";
const feeView = (keys: readonly string[]): FeeScheduleView => ({
  items: keys.map((k, i) => ({
    code: k,
    kind: "Own" as const,
    name: `Phí riêng ${i + 1}`,
    rateBasisPoints: 10 * (i + 1),
    included: true,
    defaults: null,
    source: { kind: "added" as const, by: "[Tên]", at: AT },
  })),
});

const FEE: List = {
  name: "FeePart",
  heading: label("FeeSchedule"),
  col: "control/row-actions",
  mount: async (keys) => {
    const view = feeView(keys);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(view), { status: 200 })),
    );
    render(
      <SessionRoles roles={["CompanyAdmin"]}>
        <FeePart screenTitle={label("CompanyLayer")} />
      </SessionRoles>,
    );
    await waitFor(() => expect(document.querySelector('[data-state="ready"]')).not.toBeNull());
  },
  remove: async (key) => {
    const trigger = document.querySelector<HTMLElement>(
      `[data-fee="${key}"] [data-slot="row-actions"]`,
    )!;
    await pressMenu(trigger, label("RemoveFeeItem"));
  },
  spot: () => {
    const a = active();
    if (!a) return "body";
    if (a.matches('[data-slot="frame-panel-title"]')) return { heading: a.textContent ?? "" };
    const row = a.closest("[data-fee]")?.getAttribute("data-fee");
    const part = a.closest("[data-part]")?.getAttribute("data-part");
    return row ? { row, col: `${part}/${a.getAttribute("data-slot")}` } : "body";
  },
};

// ── 3. The saved views of the second column ───────────────────────────────────────────────────────────────────────
const LABELS = savedViewLabels();
const EMPTY = { filters: {}, sort: [], grouped: false, hidden: [] };
const view = (k: string): SavedView => ({
  id: `00000000-0000-4000-8000-0000000000${k === "k1" ? "a1" : k === "k2" ? "b2" : "c3"}`,
  screen: "inventory",
  name: `[MAU] Góc ${k}`,
  view: EMPTY,
});

function ViewsHarness({ keys }: { keys: readonly string[] }) {
  const [views, setViews] = useState(keys.map(view));
  useEffect(() => {
    server.reload = () => {
      const gone = (fetchCalls.at(-1) ?? "").split("/").at(-1);
      setTimeout(() => setViews((v) => v.filter((x) => x.id !== gone)), 60);
    };
  }, []);
  return (
    <SessionRoles roles={["ListAgent"]}>
      <PlaceChangeProvider>
        <AppShell nav={navFor()} roles={["ListAgent"]}>
          <p>Bảng hàng</p>
          <ViewsButton views={views} open={null} changed={false} labels={LABELS} />
        </AppShell>
      </PlaceChangeProvider>
    </SessionRoles>
  );
}
let fetchCalls: string[] = [];
const keyOfView = (href: string | null) =>
  href?.endsWith("a1") ? "k1" : href?.endsWith("b2") ? "k2" : href?.endsWith("c3") ? "k3" : null;

const VIEWS: List = {
  name: "ViewsButtonList",
  heading: `${label("SavedView")} của tôi`,
  col: "row-actions",
  mount: async (keys) => {
    fetchCalls = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        fetchCalls.push(String(url));
        return new Response(null, { status: 204 });
      }),
    );
    render(<ViewsHarness keys={keys} />);
    fireEvent.click(document.querySelector<HTMLElement>('[data-slot="views-button"]')!);
    await waitFor(() => expect(document.querySelector('[data-slot="views-list"]')).not.toBeNull());
  },
  remove: async (key) => {
    const link = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]")).find(
      (a) => keyOfView(a.getAttribute("href")) === key,
    )!;
    const trigger = link.closest("li")!.querySelector<HTMLElement>('[data-slot="row-actions"]')!;
    await pressMenu(trigger, LABELS.remove);
    await confirm();
  },
  spot: () => {
    const a = active();
    if (!a) return "body";
    if (a.matches('[data-slot="popover-title"]')) return { heading: a.textContent ?? "" };
    const li = a.closest("li");
    const row = keyOfView(li?.querySelector("a[href]")?.getAttribute("href") ?? null);
    return row ? { row, col: a.getAttribute("data-slot") ?? a.tagName.toLowerCase() } : "body";
  },
};

const LISTS = [GRID, FEE, VIEWS];
const PLACES: Place[] = ["middle", "last", "only"];

describe("focus after removing a row (AC-6)", () => {
  const cells = LISTS.flatMap((list) => PLACES.map((place) => [list, place] as const));

  it("the matrix has nine cells", () => {
    expect(cells).toHaveLength(9);
  });

  for (const [list, place] of cells) {
    it(`${list.name} — ${place}`, async () => {
      const [keys, removed, wanted] = want(list, place);
      await list.mount(keys);
      expect(list.col, `${list.name}: the column the remove was pressed in`).not.toBe("");
      await list.remove(removed);
      const wantedNow =
        "row" in (wanted as object) ? { ...(wanted as object), col: list.col } : wanted;
      await waitFor(
        () => expect(focusProblem(list.name, place, list.spot(), wantedNow as Spot)).toBeNull(),
        { timeout: 3000 },
      );
    });
  }

  it("a cancelled remove keeps the row and puts focus back on its «…»", async () => {
    await VIEWS.mount(KEYS);
    const trigger = () =>
      Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]"))
        .find((a) => keyOfView(a.getAttribute("href")) === "k2")!
        .closest("li")!
        .querySelector<HTMLElement>('[data-slot="row-actions"]')!;
    await pressMenu(trigger(), LABELS.remove);
    const dialog = await waitFor(() => {
      const d = document.querySelector<HTMLElement>('[data-slot="confirm-change"]');
      if (!d) throw new Error("no confirmation");
      return d;
    });
    await act(async () => {
      fireEvent.click(within(dialog).getAllByRole("button")[0]!);
    });
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
    expect(fetchCalls.filter((u) => u.includes("saved-views"))).toEqual([]);
  });

  it("red: with the focus step off, focus falls to the body", async () => {
    focusStep.on = false;
    const [keys, removed, wanted] = want(GRID, "middle");
    await GRID.mount(keys);
    await GRID.remove(removed);
    await waitFor(() => expect(document.querySelector('tr[data-row-id="k2"]')).toBeNull());
    await new Promise((r) => setTimeout(r, 200));
    expect(
      focusProblem(GRID.name, "middle", GRID.spot(), {
        ...(wanted as object),
        col: GRID.col,
      } as Spot),
    ).toBe("focus fell to body after removing the middle row of DataRegion");
  });
});
