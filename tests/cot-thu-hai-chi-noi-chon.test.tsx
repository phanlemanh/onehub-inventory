// @vitest-environment jsdom
// Row IA-3 — the inventory's second column lists places only: «Tất cả hàng», then one group per project with its
// buildings (_acceptance/cot-thu-hai-chi-noi-chon/evals.yaml E1). Each check has a twin that feeds it a wrong column and
// must fail with the pinned message, so a check that never runs cannot pass silently.
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NAV, navFor } from "../src/app/(app)/nav";
import { TouchTarget } from "../src/components/candidate/touch-target";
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
import {
  filtersWithStatus,
  litStatus,
  type LitStatus,
} from "../src/modules/listings/ui/status-strip";
import { useGeoPlace } from "../src/modules/listings/ui/use-geo-place";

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

/** AC-2: a chip taken while a saved view is open keeps that view's arrangement; only the status filter changes. */
function assertViewKept(status: string, open: GridView, after: GridView | undefined): void {
  const rest = (v: GridView) => {
    const { [STATUS]: _status, ...filters } = v.filters;
    void _status;
    return JSON.stringify({ ...v, filters });
  };
  if (after === undefined || rest(after) !== rest(open))
    throw new Error(`chip ${status} dropped the open view`);
}

/** AC-5 (round 4): a saved view opened from the «Góc nhìn» button opens its own arrangement, no pick of another view. */
function assertOpensOwnView(id: string, carried: GridView | undefined): void {
  if (carried !== undefined) throw new Error(`saved view ${id} opened with another view's pick`);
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
    const active = filtersWithStatus(before, "Active");
    expect(active[STATUS]).toEqual(["Active"]);
    assertPlaceKept("Active", before, active);
    const all = filtersWithStatus(before, null);
    expect(STATUS in all).toBe(false);
    assertPlaceKept(ALL, before, all);
    expect(litStatus(all)).toBeNull();
  });

  it("a chip taken while a saved view is open keeps the view's arrangement, nothing navigates", () => {
    // A stand-in saved view: the sample company keeps none (saved views need the database).
    const open: GridView = {
      filters: { ...PLACE, "Listing.listPrice": ">2000000000", [STATUS]: ["Hold"] },
      sort: [{ field: "Listing.listPrice", direction: "desc" }],
      grouped: true,
      hidden: ["Listing.unitNumber"],
    };
    const { result } = renderHook(() =>
      useGeoPlace({ tree: undefined, rows: [], columns: [], view: open, active: false }),
    );
    act(() => result.current.pickStatus("Active"));
    expect(result.current.view?.filters[STATUS]).toEqual(["Active"]);
    assertViewKept(statusLabel("Active"), open, result.current.view);
    act(() => result.current.pickStatus(null));
    expect(STATUS in (result.current.view?.filters ?? {})).toBe(false);
    assertViewKept(ALL, open, result.current.view);
    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("a chip taken on saved view A does not follow the user into saved view B", () => {
    // Round 4, in-contract finding (AC-5): B opened with A's arrangement and the chip's status, marked «đã đổi».
    const a: GridView = { filters: { ...PLACE }, sort: [], grouped: false, hidden: [] };
    const b: GridView = {
      filters: { "Listing.listPrice": ">5000000000" },
      sort: [{ field: "Listing.listPrice", direction: "asc" }],
      grouped: true,
      hidden: [],
    };
    const { result, rerender } = renderHook(
      ({ view, openId }: { view: GridView; openId: string }) =>
        useGeoPlace({ tree: undefined, rows: [], columns: [], view, active: false, openId }),
      { initialProps: { view: a, openId: "A" } },
    );
    act(() => result.current.pickStatus("Active"));
    expect(result.current.view?.filters[STATUS]).toEqual(["Active"]);
    rerender({ view: b, openId: "B" });
    assertOpensOwnView("B", result.current.view);
    // Round 5, in-contract finding (AC-5): back on A, the pick made there came back with «đã đổi». The grid is not
    // remounted between saved views, so A, then B, then A again must open A's own saved arrangement.
    rerender({ view: a, openId: "A" });
    assertOpensOwnView("A", result.current.view);
  });

  it("the view check fails when a pick of another view is carried over", () => {
    expect(() => assertOpensOwnView("B", undefined)).not.toThrow();
    expect(() =>
      assertOpensOwnView("B", {
        filters: { [STATUS]: ["Active"] },
        sort: [],
        grouped: false,
        hidden: [],
      }),
    ).toThrow("saved view B opened with another view's pick");
  });

  it("a chip pressed before the grid has reported its arrangement is taken once it has", () => {
    // Pressed right after the page opened, the press was dropped: the address kept no status (three e2e cases).
    const { result, rerender } = renderHook(
      ({ view }: { view: GridView | null }) =>
        useGeoPlace({ tree: undefined, rows: [], columns: [], view, active: false }),
      { initialProps: { view: null as GridView | null } },
    );
    act(() => result.current.pickStatus("Active"));
    const opened: GridView = { filters: { ...PLACE }, sort: [], grouped: false, hidden: [] };
    rerender({ view: opened });
    expect(result.current.view?.filters[STATUS]).toEqual(["Active"]);
    assertPlaceKept("Active", opened.filters, result.current.view?.filters ?? {});
  });

  it("the checks fail on a count, a dropped place", () => {
    expect(() => assertNoCount([ALL, "Đang bán 12"])).toThrow("chip Đang bán 12 shows a count");
    expect(() =>
      assertPlaceKept("Active", { ...PLACE, [STATUS]: ["Hold"] }, { [STATUS]: ["Active"] }),
    ).toThrow("chip Active dropped the place");
    const open: GridView = { filters: { ...PLACE }, sort: [], grouped: false, hidden: [] };
    expect(() => assertViewKept("Đang bán", open, undefined)).toThrow(
      "chip Đang bán dropped the open view",
    );
    expect(() =>
      assertViewKept("Đang bán", open, { ...open, filters: { [STATUS]: ["Active"] } }),
    ).toThrow("chip Đang bán dropped the open view");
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
