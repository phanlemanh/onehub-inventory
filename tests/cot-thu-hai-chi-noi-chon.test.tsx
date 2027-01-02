// @vitest-environment jsdom
// Row IA-3 — the inventory's second column lists places only: «Tất cả hàng», then one group per project with its
// buildings (_acceptance/cot-thu-hai-chi-noi-chon/evals.yaml E1). Each check has a twin that feeds it a wrong column and
// must fail with the pinned message, so a check that never runs cannot pass silently.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { NAV, navFor } from "../src/app/(app)/nav";
import type { GridRow } from "../src/components/candidate/data-region";
import { TouchTarget } from "../src/components/candidate/touch-target";
import { filtersWithState } from "../src/components/candidate/state-menu";
import type { NavSection } from "../src/components/templates/app-shell";
import { groupedSearch } from "../src/components/templates/app-shell/second-column";
import { flattenLinks, linkHref, type NavLink } from "../src/components/templates/nav-items";
import {
  STATUS_ORDER,
  type ColumnFilters,
  type GridView,
} from "../src/components/candidate/grid-view";
import { statusLabel } from "../src/lib/format";
import type { ListingStandardStatus } from "../src/generated/ontology";
import { StatusMenu } from "../src/modules/listings/ui/status-menu";
import { label } from "../src/modules/company-config";
import { litStatus, type LitStatus } from "../src/modules/listings/ui/status-strip";
import { INVENTORY_FIELDS, InventoryGrid } from "../src/modules/listings/ui";
import { savedViewLabels } from "../src/app/(app)/saved-view-labels";
import type { SavedView } from "../src/modules/listings";
import { tallGridViewport } from "./virtual-viewport";

/** A place entry opens the inventory with no parameter, or with the place it names (row 2d's `place=`). */
const PLACE_PARAMS = new Set(["place"]);

/** Throws on the first entry of the column that is not a place: a status shortcut, a saved view, a count. */
function assertPlacesOnly(sections: readonly NavSection[]): void {
  for (const link of sections.flatMap((s) => flattenLinks(s.items))) {
    const url = new URL(link.href, "http://x");
    const params = [...url.searchParams.keys()];
    if (
      url.pathname !== "/inventory" ||
      params.some((p) => !PLACE_PARAMS.has(p)) ||
      /\d/.test(link.title)
    )
      throw new Error(`a non-place entry in the second column: ${link.title} (${link.href})`);
  }
}

function inventorySections(items = NAV): readonly NavSection[] {
  const inventory = items.find((item) => item.href === "/inventory");
  if (!inventory?.sections) throw new Error("no inventory entry with a second column");
  return inventory.sections;
}

const PROJECT: NavSection = {
  title: "[Dự án A]",
  items: [
    {
      href: "/inventory?place=p1",
      title: "[Dự án A]",
      children: [{ href: "/inventory?place=b1", title: "[Toà A]" }],
    },
  ],
};

describe("places only", () => {
  it("the inventory's second column holds «Tất cả hàng» and nothing else before the places", () => {
    const sections = inventorySections();
    expect(sections).toHaveLength(1);
    expect(flattenLinks(sections[0]!.items).map((l) => l.href)).toEqual(["/inventory"]);
    assertPlacesOnly(sections);
  });

  it("the projects follow «Tất cả hàng», and no saved views or status shortcuts join them", () => {
    const sections = inventorySections(navFor({ geography: [PROJECT] }));
    expect(sections).toHaveLength(2);
    expect(sections[1]).toBe(PROJECT);
    assertPlacesOnly(sections);
  });

  it("the check fails on a status shortcut, a saved view and a count", () => {
    const status: NavSection = {
      items: [{ href: "/inventory?status=Active", title: "[Đang bán]" }],
    };
    const view: NavSection = { items: [{ href: "/inventory?view=v1", title: "[Góc nhìn]" }] };
    const count: NavSection = { items: [{ href: "/inventory", title: "Tất cả hàng 12" }] };
    for (const wrong of [status, view, count])
      expect(() => assertPlacesOnly([wrong])).toThrow("a non-place entry in the second column");
    expect(() => assertPlacesOnly([PROJECT])).not.toThrow();
  });
});

// ---- E2 · status strip ------------------------------------------------------------------------------------------------

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => {
  cleanup();
  router.push.mockReset();
  router.replace.mockReset();
});

// What jsdom lacks and the grid asks for.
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

const STATUS = "Listing.standardStatus";
/**
 * Written ahead: «Mọi trạng thái», then the statuses in the order of the label file (row BH-4). Built from the label
 * file, never from the words function the button uses (finding t2 of S4 round 1: read from it, a wrong word passed).
 */
const ALL = `Mọi ${label("StandardStatus").toLocaleLowerCase("vi")}`;
const CHIPS = [ALL, ...STATUS_ORDER.map((s) => statusLabel(s))];
const PLACE: ColumnFilters = {
  "Listing.subdivisionName": ["[Dự án A]"],
  "Listing.buildingName": ["[Toà A]"],
};

/**
 * Row BH-4: the status button's list stands where the chips stood. Draws the button (once), opens it and reads each
 * line: its words, without the count that stands apart, and whether it carries the check.
 */
async function chips(
  lit: LitStatus,
  onPick: (status: ListingStandardStatus | null) => void = () => {},
): Promise<{ name: string; pressed: boolean }[]> {
  if (!document.querySelector('[data-slot="status-menu"]'))
    render(<StatusMenu lit={lit} counts={new Map()} onPick={onPick} />);
  const trigger = document.querySelector<HTMLElement>('[data-slot="status-menu"]')!;
  act(() => {
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
  return (await screen.findAllByRole("menuitemradio")).map((el) => ({
    name: el.querySelector(".flex-1")?.textContent?.trim() ?? "",
    pressed: el.getAttribute("aria-checked") === "true",
  }));
}

/** Throws when a chip's name carries a number. */
function assertNoCount(names: readonly string[]): void {
  const counted = names.find((n) => /\d/.test(n));
  if (counted !== undefined) throw new Error(`chip ${counted} shows a count`);
}

/** Throws when taking a status dropped the picked place or another filter. */
function assertPlaceKept(status: string, before: ColumnFilters, after: ColumnFilters): void {
  for (const [field, value] of Object.entries(before)) {
    if (field === STATUS) continue;
    if (JSON.stringify(after[field as keyof ColumnFilters]) !== JSON.stringify(value))
      throw new Error(`chip ${status} dropped the place`);
  }
}

/** What the grid shows: its groups, its rows in their order, its columns and the status its button says is picked. */
interface OnShow {
  groups: (string | null)[];
  rows: (string | undefined)[];
  columns: (string | null)[];
  lit: string | undefined;
}

/** AC-2: a chip taken while a saved view is open keeps that view's arrangement; only the status filter changes. */
function assertViewKept(status: string, kept: OnShow, after: OnShow): void {
  const arranged = ({ groups, rows, columns }: OnShow) => JSON.stringify({ groups, rows, columns });
  if (arranged(after) !== arranged(kept)) throw new Error(`chip ${status} dropped the open view`);
}

/** AC-5 (round 4): a saved view opened from the «Góc nhìn» button opens its own arrangement, no pick of another view. */
function assertOpensOwnView(id: string, own: OnShow, shown: OnShow): void {
  if (JSON.stringify(shown) !== JSON.stringify(own))
    throw new Error(`saved view ${id} opened with another view's pick`);
}

describe("status strip", () => {
  const CASES: [string, ColumnFilters, string | null][] = [
    ["no status filter", {}, ALL],
    ...STATUS_ORDER.map((s): [string, ColumnFilters, string | null] => [
      `only ${s}`,
      { [STATUS]: [s] },
      statusLabel(s),
    ]),
    ["two statuses", { [STATUS]: [STATUS_ORDER[0]!, STATUS_ORDER[1]!] }, null],
  ];

  it("cases written ahead: none, each status, two", () => {
    expect(CASES).toHaveLength(STATUS_ORDER.length + 2);
    expect(STATUS_ORDER).toHaveLength(6);
  });

  it.each(CASES)("%s lights the expected chip", async (_, filters, wanted) => {
    const drawn = await chips(litStatus(filters));
    expect(drawn.map((c) => c.name)).toEqual(CHIPS);
    expect(drawn.filter((c) => c.pressed).map((c) => c.name)).toEqual(wanted ? [wanted] : []);
    assertNoCount(drawn.map((c) => c.name));
  });

  it("a line asks once for its status, «Mọi trạng thái» for none, and nothing navigates", async () => {
    const onPick = vi.fn();
    await chips(null, onPick);
    fireEvent.click(
      screen.getByRole("menuitemradio", { name: new RegExp(`^${statusLabel("Active")}`) }),
    );
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick).toHaveBeenLastCalledWith("Active");
    await chips(null, onPick);
    fireEvent.click(screen.getByRole("menuitemradio", { name: new RegExp(`^${ALL}`) }));
    expect(onPick).toHaveBeenCalledTimes(2);
    expect(onPick).toHaveBeenLastCalledWith(null);
    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("taking a status changes the status filter only; «Mọi trạng thái» drops it only", () => {
    const before: ColumnFilters = {
      ...PLACE,
      "Listing.listPrice": ">2000000000",
      [STATUS]: ["Hold"],
    };
    const active = filtersWithState(before, STATUS, "Active");
    expect(active[STATUS]).toEqual(["Active"]);
    assertPlaceKept("Active", before, active);
    const all = filtersWithState(before, STATUS, null);
    expect(STATUS in all).toBe(false);
    assertPlaceKept(ALL, before, all);
    expect(litStatus(all)).toBeNull();
  });

  // Row NQ-E: the pick filters the grid that is open instead of reopening it from a remembered arrangement, so these
  // three are read off the grid itself (the same with a saved view of the page: tests/giu-chu-dang-go/page.test.tsx).
  const FIELDS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as Record<
    (typeof INVENTORY_FIELDS)[number],
    string
  >;
  const UNITS = STATUS_ORDER.flatMap((status, i) =>
    ["Toà A", "Toà B"].map((building, j) => ({
      id: `${status}-${j}`,
      "Listing.unitNumber": `A-${i}${j}`,
      "Listing.subdivisionName": "Dự án A",
      "Listing.buildingName": building,
      "Listing.standardStatus": status,
      "Listing.listPrice": 2_000_000_000 + i * 1_000_000_000,
    })),
  ) as GridRow[];
  const saved = (id: string, view: GridView) =>
    ({ id, name: `[MAU] ${id}`, screen: "inventory", view }) as unknown as SavedView;
  const PLACE_A: ColumnFilters = {
    "Listing.subdivisionName": ["Dự án A"],
    "Listing.buildingName": ["Toà A"],
  };
  const gridOf = (view: GridView, openViewId: string) => (
    <InventoryGrid
      title="Bảng hàng"
      headers={FIELDS}
      rows={UNITS}
      state="ready"
      emptyWhy="x"
      reloadLabel="Tải lại"
      savedViews={[saved(openViewId, view)]}
      openView={saved(openViewId, view)}
      viewLabels={savedViewLabels()}
    />
  );
  const onShow = (): OnShow => ({
    groups: [...document.querySelectorAll('[data-slot="group-label"] > .font-medium')].map(
      (name) => name.textContent,
    ),
    // A group's own line has an id too: it is no unit.
    rows: [...document.querySelectorAll<HTMLElement>("tr[data-row-id]")]
      .map((tr) => tr.dataset.rowId)
      .filter((id) => UNITS.some((unit) => unit.id === id)),
    columns: [...document.querySelectorAll("thead tr:first-child th[data-col-id]")].map((th) =>
      th.getAttribute("data-col-id"),
    ),
    lit: document.querySelector<HTMLElement>('[data-slot="status-menu"]')!.dataset.lit,
  });
  async function pickOnGrid(name: string) {
    const button = document.querySelector<HTMLElement>('[data-slot="status-menu"]')!;
    await act(async () => {
      fireEvent.pointerDown(button, { button: 0, pointerType: "mouse" });
      fireEvent.mouseDown(button, { button: 0 });
      fireEvent.click(button);
    });
    const line = await screen.findByRole("menuitemradio", { name: new RegExp(`^${name}`) });
    await act(async () => void fireEvent.click(line));
  }

  it("a chip taken while a saved view is open keeps the view's arrangement, nothing navigates", async () => {
    const open: GridView = {
      filters: { ...PLACE_A, "Listing.listPrice": ">2,5", [STATUS]: ["Hold"] },
      sort: [{ field: "Listing.listPrice", direction: "desc" }],
      grouped: true,
      hidden: ["Listing.buildingName"],
    };
    render(gridOf(open, "A"));
    const { columns, groups } = onShow();
    expect(groups, "control: the view groups its rows").toHaveLength(1);
    expect(columns).not.toContain("Listing.buildingName");
    const dear = UNITS.filter((u) => (u["Listing.listPrice"] as number) > 2_500_000_000);
    const inA = dear.filter((u) => u["Listing.buildingName"] === "Toà A").map((u) => u.id);
    const taken = STATUS_ORDER.find((s) => s !== "Hold" && inA.includes(`${s}-0`))!;
    await pickOnGrid(statusLabel(taken));
    assertViewKept(
      statusLabel(taken),
      { groups, rows: [`${taken}-0`], columns, lit: taken },
      onShow(),
    );
    expect(onShow().lit).toBe(taken);
    await pickOnGrid(ALL);
    // Every other filter, the order (dearest first) and the columns are the view's still.
    assertViewKept(ALL, { groups, rows: [...inA].reverse(), columns, lit: "all" }, onShow());
    expect(onShow().lit).toBe("all");
    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("a chip taken on saved view A does not follow the user into saved view B", async () => {
    // Round 4, in-contract finding (AC-5): B opened with A's arrangement and the chip's status, marked «đã đổi».
    const a: GridView = { filters: { ...PLACE_A }, sort: [], grouped: false, hidden: [] };
    const b: GridView = {
      filters: { "Listing.listPrice": ">5" },
      sort: [{ field: "Listing.listPrice", direction: "asc" }],
      grouped: true,
      hidden: [],
    };
    const own = async (view: GridView, id: string) => {
      const alone = render(gridOf(view, id));
      const shown = onShow();
      alone.unmount();
      return shown;
    };
    const [ownA, ownB] = [await own(a, "A"), await own(b, "B")];
    expect(ownA.rows).not.toEqual(ownB.rows);
    expect([ownA.groups.length, ownB.groups.length], "control: one view groups").toEqual([0, 2]);
    const { rerender } = render(gridOf(a, "A"));
    await pickOnGrid(statusLabel("Active"));
    expect(onShow()).toMatchObject({ rows: ["Active-0"], lit: "Active" });
    await act(async () => rerender(gridOf(b, "B")));
    assertOpensOwnView("B", ownB, onShow());
    // Round 5, in-contract finding (AC-5): A, then B, then A again must open A's own saved arrangement.
    await act(async () => rerender(gridOf(a, "A")));
    assertOpensOwnView("A", ownA, onShow());
  });

  it("the view check fails when a pick of another view is carried over", () => {
    const own: OnShow = { groups: [], rows: ["Active-0", "Hold-0"], columns: ["a"], lit: "all" };
    expect(() => assertOpensOwnView("B", own, { ...own })).not.toThrow();
    expect(() =>
      assertOpensOwnView("B", own, { ...own, rows: ["Active-0"], lit: "Active" }),
    ).toThrow("saved view B opened with another view's pick");
  });

  it("a chip pressed as soon as the page is drawn is taken", async () => {
    // Pressed right after the page opened, the press was dropped: the address kept no status (three e2e cases).
    render(gridOf({ filters: { ...PLACE_A }, sort: [], grouped: false, hidden: [] }, "A"));
    await pickOnGrid(statusLabel("Active"));
    expect(onShow()).toMatchObject({ rows: ["Active-0"], lit: "Active" });
  });

  it("the checks fail on a count, a dropped place", () => {
    expect(() => assertNoCount([ALL, "Đang bán 12"])).toThrow("chip Đang bán 12 shows a count");
    expect(() =>
      assertPlaceKept("Active", { ...PLACE, [STATUS]: ["Hold"] }, { [STATUS]: ["Active"] }),
    ).toThrow("chip Active dropped the place");
    const kept: OnShow = { groups: ["g"], rows: ["Active-0"], columns: ["a", "b"], lit: "Active" };
    expect(() => assertViewKept("Đang bán", kept, { ...kept })).not.toThrow();
    expect(() =>
      assertViewKept("Đang bán", kept, { ...kept, rows: ["Active-0", "Active-1"] }),
    ).toThrow("chip Đang bán dropped the open view");
    expect(() => assertViewKept("Đang bán", kept, { ...kept, groups: [] })).toThrow(
      "chip Đang bán dropped the open view",
    );
    expect(() => assertViewKept("Đang bán", kept, { ...kept, columns: ["a"] })).toThrow(
      "chip Đang bán dropped the open view",
    );
  });
});

// Supervisor's ruling G-0812-30: the status chips stand in a touch target whose 44 px finger area spills past a 28 px
// layout box, so the strip costs the phone list 16 px less. The old two kinds must not change by one class.
describe("touch target that spills past its edge", () => {
  const OLD = {
    fixed: "relative inline-flex size-11 shrink-0 items-center justify-center",
    phoneOnly:
      "relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center md:min-h-0 md:min-w-0",
  };
  const target = (props: { phoneOnly?: boolean; spill?: boolean }, onClick = vi.fn()) => {
    const { container } = render(
      <TouchTarget {...props}>
        <button type="button" onClick={onClick}>
          x
        </button>
      </TouchTarget>,
    );
    return container.querySelector<HTMLElement>('[data-slot="touch-target"]')!;
  };

  it("the two old kinds keep their exact classes and no new mark", () => {
    expect(target({}).className).toBe(OLD.fixed);
    expect(target({ phoneOnly: true }).className).toBe(OLD.phoneOnly);
    expect(target({}).hasAttribute("data-spill")).toBe(false);
  });

  it("the spilling kind keeps the control's height and reaches 44 px on a phone only", () => {
    const span = target({ spill: true });
    const classes = span.className.split(/\s+/);
    expect(span.getAttribute("data-spill")).toBe("");
    // The layout box is the control's own height: no 44 px minimum height and no fixed size.
    expect(classes.some((c) => /^(min-h-11|size-11|h-11)$/.test(c))).toBe(false);
    // The finger area: a 44 px box centred on the control, drawn on a phone only.
    for (const c of ["before:absolute", "before:h-11", "before:top-1/2", "md:before:hidden"])
      expect(classes).toContain(c);
    expect(classes).toContain("min-w-11");
    // The control is drawn above the spill, so a press on the control itself lands on the control (mini, b63c0e98:
    // the spill drew over the chip and a click on it waited for the pointer until the test timed out).
    for (const c of ["*:relative", "*:z-[1]"]) expect(classes).toContain(c);
  });

  it("a tap on the spilled edge presses the control inside", () => {
    const pressed = vi.fn();
    fireEvent.click(target({ spill: true }, pressed));
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it("the status button stands in the spilling kind", () => {
    // Row BH-4: one button replaces the strip's seven chips.
    render(<StatusMenu lit={null} counts={new Map()} onPick={() => {}} />);
    const chips = screen.getAllByRole("button");
    expect(chips.length).toBe(1);
    for (const chip of chips)
      expect(chip.closest('[data-slot="touch-target"]')?.hasAttribute("data-spill")).toBe(true);
  });
});

describe("a place's link is the same on the server and in the page", () => {
  // Round 6 of IA-3: the server hands the second column its address with repeated parameters gathered in one place,
  // the page keeps the order of its address bar; a place link that keeps the address must not tell them apart, or the
  // hydration guard of row 1u turns the browser run red.
  const PLACE: NavLink = {
    href: "/inventory?place=b1",
    title: "[Toà 1]",
    keepAddress: { except: ["place"] },
  };
  const AS_TYPED =
    "filter=Listing.buildingName%3AS1.0&status=Active%2CPending&filter=Listing.listPrice%3A%3C%3D5";
  const AS_SERVER =
    "filter=Listing.buildingName%3AS1.0&filter=Listing.listPrice%3A%3C%3D5&status=Active%2CPending";

  it("gathers repeated parameters in the order their name first appears", () => {
    expect(groupedSearch(new URLSearchParams(AS_TYPED))).toBe(AS_SERVER);
    expect(groupedSearch(new URLSearchParams(AS_SERVER))).toBe(AS_SERVER);
    expect(groupedSearch(new URLSearchParams(""))).toBe("");
  });

  it("the kept link reads the same from either order", () => {
    const fromPage = linkHref(PLACE, "/inventory", groupedSearch(new URLSearchParams(AS_TYPED)));
    const fromServer = linkHref(PLACE, "/inventory", groupedSearch(new URLSearchParams(AS_SERVER)));
    expect(fromPage).toBe(fromServer);
    expect(new URL(fromPage, "http://x").searchParams.getAll("filter")).toHaveLength(2);
    expect(new URL(fromPage, "http://x").searchParams.get("place")).toBe("b1");
  });

  it("the check fails on the address read as it stands", () => {
    // Without gathering, the two orders give two links: the comparison above would see it.
    expect(linkHref(PLACE, "/inventory", AS_TYPED)).not.toBe(
      linkHref(PLACE, "/inventory", AS_SERVER),
    );
  });
});
