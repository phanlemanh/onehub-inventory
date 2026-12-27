// @vitest-environment jsdom
// decision:type-tabs-are-the-type-filter
// Row BHH2 (the-loai-hinh-bang-hang) × AC-1, AC-2, AC-4, AC-5, AC-6 on the drawn inventory: the type tabs, the column's
// own filter and the «Đang lọc» strip say one thing whichever door changed it; a press keeps the rest of the grid; the
// columns follow the press, the person's choices and a saved view. jsdom reads no CSS, so both forms of the control are in
// the page at once: which one shows is the browser tests' matter. Each check returns its problems in words, and a broken
// page shows the same check turning red.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { GridView } from "@/components/candidate/grid-view";
import { PlaceChangeProvider, usePlaceChange } from "@/components/templates/app-shell/place-change";
import type { ListingPropertySubType } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { SavedViewState, type SavedView } from "@/modules/listings/saved-view";
import { geoHref, geoTree, inventoryRows } from "@/modules/listings/ui";
import { storedView } from "@/modules/listings/ui/saved-view-api";

import { savedViewLabels } from "../src/app/(app)/saved-view-labels";
import {
  APARTMENT,
  FLOOR_FIELD,
  LAND,
  TOWNHOUSE,
  TYPE,
  TYPE_WORD,
  VILLA,
  cellOf,
  desktopBrowser,
  editorOpen,
  gridOf,
  keepingDoor,
  listingOf,
  openCell,
  type Case,
  type GridProps,
} from "./support/bang-hang-du-cot";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.setConfig({ testTimeout: 60_000 });

const LEGAL = "Listing.legalStatus";
const PRICE = "Listing.listPrice";
const STATUS = "Listing.standardStatus";
const CONCEPT = label("PropertySubType");

type Type = ListingPropertySubType;
type State = "none" | "flat" | "house" | "villa" | "land" | "two";
const TYPES: Record<State, Type[]> = {
  none: [],
  flat: [APARTMENT],
  house: [TOWNHOUSE],
  villa: [VILLA],
  land: [LAND],
  two: [TOWNHOUSE, VILLA],
};
const STATES = Object.keys(TYPES) as State[];

/** Two flats, two townhouses, two villas, a plot of land and a unit of no known type, over two projects. */
const unit = (
  code: string,
  type: Type | undefined,
  project: string,
  price: number,
  building = "[MAU] A",
): Case => ({
  code,
  own: { subdivisionName: project, listPrice: price * 1e9, buildingName: building },
  catalog: type ? { propertySubType: type, ...(type === APARTMENT ? { floor: "12" } : {}) } : {},
});
const P1 = "[MAU] Khu Một";
const P2 = "[MAU] Khu Hai";
const CASES: Case[] = [
  unit("A1", APARTMENT, P1, 3),
  unit("A2", APARTMENT, P2, 4),
  unit("N1", TOWNHOUSE, P1, 9),
  unit("N2", TOWNHOUSE, P2, 11),
  unit("B1", VILLA, P1, 30),
  unit("B2", VILLA, P2, 28),
  unit("D1", LAND, P1, 6),
  unit("C1", undefined, P2, 5),
];
const typeOf = (code: string) => CASES.find((c) => c.code === code)?.catalog?.propertySubType;
const codesOf = (state: State) =>
  CASES.filter((c) => state === "none" || TYPES[state].includes(typeOf(c.code) as Type)).map(
    (c) => c.code,
  );

let phone = false;
beforeAll(() => {
  desktopBrowser();
  window.matchMedia = ((query: string) => ({
    matches: /max-width/.test(query) ? phone : !phone && /min-width/.test(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
beforeEach(() => {
  phone = false;
  window.history.replaceState(null, "", "/inventory");
  vi.mocked(toast).mockClear();
});
afterEach(cleanup);

// ---- the page and its doors ------------------------------------------------------------------------------------------

type Place = ReturnType<typeof usePlaceChange>;
const place: { now: Place | null } = { now: null };
function Probe() {
  const now = usePlaceChange();
  useEffect(() => {
    place.now = now;
  });
  return null;
}
const page = (children: ReactNode) => (
  <PlaceChangeProvider>
    <Probe />
    {children}
  </PlaceChangeProvider>
);

const TREE = geoTree(
  inventoryRows({ listings: CASES.map(listingOf), listingUnits: [], units: [] }),
  [],
);
const open = (more: Partial<GridProps> = {}, cases: readonly Case[] = CASES) =>
  render(page(gridOf(cases, { geoTree: TREE, ...more })));

const address = (types: readonly Type[]) => types.map((type) => `${TYPE}:${type}`);
const stored = (view: Partial<GridView>): SavedView => ({
  id: "00000000-0000-4000-8000-0000000000a6",
  screen: "inventory",
  name: "[MAU] góc nhìn",
  view: SavedViewState.parse(
    JSON.parse(
      JSON.stringify(
        storedView({ filters: {}, sort: [], grouped: false, hidden: [], ...view } as GridView),
      ),
    ),
  ),
});
const openedView = (view: SavedView): Partial<GridProps> => ({
  savedViews: [view],
  openView: view,
  viewLabels: savedViewLabels(),
});

const one = (selector: string): HTMLElement => {
  const found = document.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  return found;
};
const click = (el: Element) => act(async () => void fireEvent.click(el));
const tab = (type: Type | null) =>
  one(`[data-slot="type-scope"] [role="tab"][data-type="${type ?? "all"}"]`);
const pressTab = (type: Type | null) => click(tab(type));
const header = (field: string) =>
  document.querySelector<HTMLElement>(`thead th[data-col-id="${field}"]`);
/** Ticks types in the column's own list, one by one, and leaves the list open. */
async function tick(root: ParentNode, types: readonly Type[]) {
  await click(root.querySelector('[data-slot="column-filter"] button')!);
  for (const type of types) await click(choiceOf(type));
}
const choices = () => [
  ...document.querySelectorAll<HTMLElement>('[role="button"][aria-pressed], [role="option"]'),
];
const choiceOf = (type: Type) => {
  const found = choices().find((el) => el.textContent?.includes(TYPE_WORD[type]));
  if (!found) throw new Error(`the column's list has no ${TYPE_WORD[type]}`);
  return found;
};
const chip = (field: string) =>
  document.querySelector<HTMLElement>(`[data-slot="filter-strip"] [data-chip-field="${field}"]`);
const dropChip = (field: string) => click(chip(field)!.querySelector("button")!);
const escape = () =>
  act(
    async () => void fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" }),
  );
/** Picks in the button's list: a type, or null for the first line, «Mọi loại hình». */
async function pickInList(type: Type | null) {
  await act(async () => {
    const trigger = one('[data-slot="type-menu"]');
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
  const line = `[role="menuitemradio"][data-type="${type ?? "all"}"]`;
  await vi.waitFor(() => one(line));
  await click(one(line));
}
/** Turns a column on or off in «Hiển thị». */
async function toggle(field: string) {
  await act(async () => {
    const trigger = one('[data-slot="display-menu"]');
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
  await vi.waitFor(() => one('[role="menuitemcheckbox"]'));
  const name = field === FLOOR_FIELD ? label("UnitFloorLocation") : label("LegalStatus");
  const wanted = field === TYPE ? CONCEPT : name;
  const item = [...document.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')].find(
    (el) => el.textContent?.trim() === wanted,
  );
  if (!item)
    throw new Error(
      `«Hiển thị» has no ${wanted}, only ${[...document.querySelectorAll('[role="menuitemcheckbox"]')].map((el) => el.textContent).join(", ")}`,
    );
  await click(item);
  await escape();
}
/** «Tất cả hàng» of the second column: lit already, it reopens the grid; from a place, it leaves the place. */
const pressListing = (from: "lit" | "place") =>
  act(async () => {
    if (from === "lit") return place.now!.reopen();
    if (place.now!.pick("/inventory")) throw new Error("the listing entry was taken in place");
    window.history.replaceState(null, "", "/inventory");
  });
const pickPlace = (name: string) =>
  act(async () => {
    const node = TREE.find((n) => n.name === name)!;
    if (!place.now!.pick(geoHref(node.key))) throw new Error("the place was not taken in place");
  });

// ---- what the page says ----------------------------------------------------------------------------------------------

const rowsShown = () =>
  [
    ...document.querySelectorAll('tbody tr[data-row-id], [data-slot="phone-card"][data-row-id]'),
  ].map((tr) => tr.getAttribute("data-row-id")!.replace(/^id-/, ""));
const litTabs = () =>
  [...document.querySelectorAll('[data-slot="type-scope"] [role="tab"][aria-selected="true"]')].map(
    (el) => el.getAttribute("data-type")!,
  );
const columnsShown = () => [
  ...new Set(
    [...document.querySelectorAll("thead tr:first-child th[data-col-id]")].map((th) =>
      th.getAttribute("data-col-id")!,
    ),
  ),
];
const NAMES: Record<string, string> = {
  all: "all",
  [APARTMENT]: "flat",
  [TOWNHOUSE]: "townhouse",
  [VILLA]: "villa",
};

/** One state, three places that say it: the lit tab, the rows the column's filter leaves, the chip of the strip. */
function stateProblems(state: State): string[] {
  const wantTab =
    state === "none" ? "all" : state === "land" || state === "two" ? null : TYPES[state][0]!;
  const wantChip = state === "land" || state === "two";
  const lit = litTabs();
  const rows = rowsShown().sort().join(" ");
  const want = codesOf(state).sort().join(" ");
  const words = chip(TYPE)?.textContent ?? "";
  return [
    ...lit
      .filter((type) => type !== wantTab)
      .map((type) =>
        chip(TYPE) === null && type !== "all"
          ? `one filter state: the chip left but the ${NAMES[type]} tab is still lit`
          : `one filter state: the ${NAMES[type]} tab is lit under ${state}`,
      ),
    ...(wantTab !== null && !lit.includes(wantTab)
      ? [`one filter state: the ${NAMES[wantTab]} tab is not lit`]
      : []),
    ...(rows === want ? [] : [`one filter state: rows ${rows}, wanted ${want}`]),
    ...((chip(TYPE) !== null) === wantChip
      ? []
      : [`one filter state: the strip ${wantChip ? "misses" : "repeats"} the type chip`]),
    ...(wantChip
      ? TYPES[state].filter((t) => !words.includes(TYPE_WORD[t])).map((t) => `the chip misses ${t}`)
      : []),
  ];
}

/** What the type column's own filter holds, read in its list; a column the tab hides is turned on first. */
async function filterProblems(state: State): Promise<string[]> {
  if (phone) await click(one('[data-slot="phone-filter-button"]'));
  else if (!header(TYPE)) await toggle(TYPE);
  await tick(phone ? one(`[data-slot="phone-filters"] [data-field="${TYPE}"]`) : header(TYPE)!, []);
  const held = choices()
    .filter((el) => el.getAttribute("aria-pressed") === "true")
    .map((el) =>
      (Object.keys(TYPE_WORD) as Type[]).find((t) => el.textContent?.includes(TYPE_WORD[t])),
    )
    .sort();
  const want = [...TYPES[state]].sort();
  return held.join() === want.join()
    ? []
    : [`one filter state: the column's filter holds ${held.join()}, wanted ${want.join()}`];
}

// ---- AC-1 ------------------------------------------------------------------------------------------------------------

describe("BHH2 AC-1 · the tabs on the page", () => {
  it("stand first, in order, each with its count; an empty kind has its tab, 0, and can be pressed", async () => {
    open(
      {},
      CASES.filter((c) => typeOf(c.code) !== VILLA),
    );
    const lead = one('[data-slot="toolbar-lead"]');
    const slots = [...lead.querySelectorAll("[data-slot]")].map((el) =>
      el.getAttribute("data-slot"),
    );
    expect(slots.indexOf("type-scope")).toBeLessThan(slots.indexOf("status-menu"));
    const read = () =>
      [...lead.querySelectorAll('[role="tab"]')].map((el) => [
        el.firstChild?.textContent,
        el.querySelector('[data-slot="type-count"]')?.textContent,
      ]);
    expect(read()).toEqual([
      ["Tất cả", "6"],
      [TYPE_WORD[APARTMENT], "2"],
      [TYPE_WORD[TOWNHOUSE], "2"],
      [TYPE_WORD[VILLA], "0"],
    ]);
    expect(litTabs()).toEqual(["all"]);
    expect(one('[data-slot="type-scope"] [role="tablist"]').getAttribute("aria-label")).toBe(
      CONCEPT,
    );
    expect(tab(VILLA).getAttribute("aria-disabled")).not.toBe("true");
    await pressTab(VILLA);
    expect(litTabs()).toEqual([VILLA]);
    expect(rowsShown()).toEqual([]);
  });

  it("under a price filter each tab says the rows its press shows", async () => {
    open({ filters: { [PRICE]: ">9" } });
    const said = () =>
      [null, APARTMENT, TOWNHOUSE, VILLA].map((type) =>
        Number(tab(type as Type | null).querySelector('[data-slot="type-count"]')?.textContent),
      );
    expect(said()).toEqual([3, 0, 1, 2]);
    const promised = said();
    const shown: number[] = [];
    for (const type of [null, APARTMENT, TOWNHOUSE, VILLA]) {
      await pressTab(type as Type | null);
      // The press changes the type alone: every tab goes on saying the same.
      expect(said()).toEqual(promised);
      shown.push(rowsShown().length);
    }
    expect(shown).toEqual(promised);
  });

  it("when only a part was read each tab counts the rows on the screen, not all that were asked for", () => {
    const flats = Array.from({ length: 45 }, (_, i) => unit(`P${i + 1}`, APARTMENT, P1, 3));
    open({ state: "partial" }, [...flats, unit("B9", VILLA, P1, 30)]);
    const said = (type: Type | null) =>
      Number(tab(type).querySelector('[data-slot="type-count"]')?.textContent);
    // The grid keeps the first forty rows of a partial read, and the villa is the forty-sixth.
    expect([said(null), said(APARTMENT), said(VILLA)]).toEqual([40, 40, 0]);
  });

  it("each tab names its type in the words of the column", async () => {
    const words = { ...TYPE_WORD, [VILLA]: "[MAU] Nhà vườn" };
    const base = gridOf(CASES) as unknown as { props: { children: { props: GridProps } } };
    const attributes = base.props.children.props.unitAttributes!;
    open({ unitAttributes: { ...attributes, words: { ...attributes.words, subTypes: words } } });
    expect(tab(VILLA).firstChild?.textContent).toBe("[MAU] Nhà vườn");
    expect(cellOf(document.body, "B1", TYPE).textContent).toContain("[MAU] Nhà vườn");
  });

  it("a grid without the type column draws the status button alone", () => {
    open({ unitAttributes: undefined });
    expect(document.querySelector('[data-slot="type-scope"]')).toBeNull();
    expect(document.querySelector('[data-slot="status-menu"]')).not.toBeNull();
  });
});

// ---- AC-2 ------------------------------------------------------------------------------------------------------------

type Door = {
  name: string;
  impossible?: (state: State) => string | null;
  go: (state: State) => Promise<void>;
};
const onlyNone = (why: string) => (state: State) => (state === "none" ? null : why);
const DOORS: Door[] = [
  {
    name: "tab",
    impossible: (s) => (s === "land" || s === "two" ? "no tab holds it" : null),
    go: async (s) => {
      open();
      await pressTab(s === "none" ? TOWNHOUSE : APARTMENT);
      await pressTab(TYPES[s][0] ?? null);
    },
  },
  {
    name: "column filter",
    go: async (s) => {
      open();
      await tick(header(TYPE)!, s === "none" ? [TOWNHOUSE, TOWNHOUSE] : TYPES[s]);
      await escape();
    },
  },
  {
    name: "chip removed",
    impossible: onlyNone("a removed chip leaves no type filter"),
    go: async () => {
      open({ addressFilters: address([TOWNHOUSE, VILLA]) });
      await dropChip(TYPE);
    },
  },
  {
    name: "«Xoá tất cả»",
    impossible: onlyNone("it leaves no filter"),
    go: async () => {
      open({ filters: { [PRICE]: ">1" } });
      await pressTab(TOWNHOUSE);
      await click(one('[data-slot="clear-all"]'));
    },
  },
  {
    name: "«Tất cả hàng»",
    impossible: onlyNone("it leaves no filter"),
    go: async () => {
      open();
      await pressTab(TOWNHOUSE);
      await pressListing("lit");
      expect(stateProblems("none"), "no place picked").toEqual([]);
      await pickPlace(P1);
      await pressTab(TOWNHOUSE);
      expect(rowsShown()).toEqual(["N1"]);
      await pressListing("place");
    },
  },
  { name: "address", go: async (s) => void open({ addressFilters: address(TYPES[s]) }) },
  {
    name: "saved view",
    go: async (s) =>
      void open(openedView(stored({ filters: s === "none" ? {} : { [TYPE]: TYPES[s] } }))),
  },
  {
    name: "phone filter sheet",
    go: async (s) => {
      phone = true;
      open();
      await click(one('[data-slot="phone-filter-button"]'));
      await tick(
        one(`[data-slot="phone-filters"] [data-field="${TYPE}"]`),
        s === "none" ? [LAND, LAND] : TYPES[s],
      );
      await escape();
      await escape();
    },
  },
];

describe("BHH2 AC-2 · one filter state, whichever door changed it", () => {
  const seen: string[] = [];
  for (const door of DOORS)
    for (const state of STATES) {
      const why = door.impossible?.(state) ?? null;
      if (why !== null) {
        seen.push(`${door.name} × ${state}: cannot be, ${why}`);
        continue;
      }
      it(`${door.name} × ${state}`, async () => {
        await door.go(state);
        expect(stateProblems(state)).toEqual([]);
        expect(await filterProblems(state)).toEqual([]);
        seen.push(`${door.name} × ${state}: measured`);
      });
    }

  it("covers the 48 cells", () => {
    console.info(
      `one filter state: ${seen.length} cells, ${seen.filter((s) => s.endsWith("measured")).length} measured`,
    );
    console.info(seen.filter((s) => !s.endsWith("measured")).join("\n"));
    expect(seen).toHaveLength(48);
  });

  it("turns red on a tab that keeps a state of its own", async () => {
    open({ addressFilters: address([TOWNHOUSE, VILLA]) });
    await dropChip(TYPE);
    tab(TOWNHOUSE).setAttribute("aria-selected", "true");
    expect(stateProblems("none")).toContain(
      "one filter state: the chip left but the townhouse tab is still lit",
    );
    expect(await filterProblems("house")).toEqual([
      `one filter state: the column's filter holds , wanted ${TOWNHOUSE}`,
    ]);
  });
});

/** The six things a press on a tab leaves alone, as the page shows them. */
function around(): Record<string, string> {
  const sorted = [...document.querySelectorAll("thead th[aria-sort]")]
    .filter((th) => th.getAttribute("aria-sort") !== "none")
    .map((th) => `${th.getAttribute("data-col-id")} ${th.getAttribute("aria-sort")}`);
  return {
    "the place": place.now ? (new URL(window.location.href).searchParams.get("place") ?? "") : "",
    "the status": one('[data-slot="status-menu"]').getAttribute("data-lit") ?? "",
    "the price filter": chip(PRICE)?.textContent ?? "",
    "the sort": sorted.join(),
    "the groups": String(document.querySelectorAll('[data-slot="group-label"]').length > 0),
    "the open record":
      document.querySelector('[data-slot="record-panel"]')?.getAttribute("data-record-id") ??
      document.querySelector('[data-slot="record-panel"]')?.textContent?.slice(0, 40) ??
      "",
  };
}
const resetProblems = (before: Record<string, string>, after: Record<string, string>) =>
  Object.keys(before)
    .filter((thing) => before[thing] !== after[thing])
    .map((thing) => `a tab press reset ${thing}`);

describe("BHH2 AC-2 · a press changes the type and nothing else", () => {
  const arranged: GridView = {
    filters: { [STATUS]: ["Active"], [PRICE]: ">1", "Listing.subdivisionName": [P1] },
    sort: [{ field: PRICE, direction: "desc" }],
    grouped: true,
    hidden: [],
  };

  it("keeps the place, the status, the price filter, the sort, the groups, the open record, and the grid itself", async () => {
    window.history.replaceState(null, "", "/inventory?record=id-A1");
    open(openedView(stored(arranged)));
    const before = around();
    expect(
      Object.entries(before).filter(([thing, read]) => thing !== "the place" && !read),
    ).toEqual([]);
    const region = one('[data-slot="data-region"]');
    for (const type of [TOWNHOUSE, VILLA, null] as const) {
      await pressTab(type);
      expect(resetProblems(before, around())).toEqual([]);
      expect(document.querySelector('[data-slot="data-region"]')).toBe(region);
    }
    // The red side: the same reading on a page opened afresh.
    cleanup();
    window.history.replaceState(null, "", "/inventory");
    open();
    expect(resetProblems(before, around())).toEqual([
      "a tab press reset the status",
      "a tab press reset the price filter",
      "a tab press reset the sort",
      "a tab press reset the groups",
      "a tab press reset the open record",
    ]);
  });

  it("keeps the place a person picked, in the address too", async () => {
    open();
    await pickPlace(P2);
    const at = new URL(window.location.href).searchParams.get("place");
    expect(at).toBeTruthy();
    await pressTab(TOWNHOUSE);
    expect(rowsShown()).toEqual(["N2"]);
    expect(new URL(window.location.href).searchParams.get("place")).toBe(at);
    expect(new URL(window.location.href).searchParams.getAll("filter")).toEqual([
      `${TYPE}:${TOWNHOUSE}`,
    ]);
  });
});

describe("BHH2 AC-2 · an open cell on the table", () => {
  const input = () => one('[data-slot="cell-editor"] input') as HTMLInputElement;
  const wait = () => act(async () => void (await new Promise((done) => setTimeout(done, 40))));
  async function typePrice(text: string) {
    const kept = keepingDoor(CASES);
    open({ door: kept.door });
    await openCell(document.body, "A1", PRICE);
    await act(async () => void fireEvent.change(input(), { target: { value: text } }));
    return kept;
  }

  it("words nobody understands, or a price to confirm: the table waits, the cell stays with its question", async () => {
    for (const text of ["abc", "9 tỷ"]) {
      const { sent } = await typePrice(text);
      await act(async () => void fireEvent.keyDown(input(), { key: "Enter" }));
      expect(editorOpen(), text).toBe(true);
      await pressTab(TOWNHOUSE);
      await wait();
      expect(editorOpen(), text).toBe(true);
      expect(litTabs(), text).toEqual(["all"]);
      expect(rowsShown(), text).toContain("A1");
      expect(sent).toEqual([]);
      await escape();
      await act(
        async () =>
          void fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" }),
      );
      cleanup();
    }
  });

  it.each(["saved", "refused"] as const)(
    "a good price still on its way: the press is taken at once, and the answer (%s) lands after it",
    async (answer) => {
      const kept = keepingDoor(CASES, answer === "refused" ? ["fault"] : []);
      let release = () => {};
      const held = new Promise<void>((done) => (release = done));
      open({
        door: {
          save: async (change) => {
            await held;
            return kept.door.save(change);
          },
        },
      });
      await openCell(document.body, "A1", PRICE);
      await act(async () => void fireEvent.change(input(), { target: { value: "3,1 tỷ" } }));
      await act(async () => void fireEvent.keyDown(input(), { key: "Enter" }));
      await pressTab(TOWNHOUSE);
      await wait();
      expect(litTabs()).toEqual([TOWNHOUSE]);
      expect(editorOpen()).toBe(false);
      expect(rowsShown().sort()).toEqual(["N1", "N2"]);
      await act(async () => release());
      await wait();
      expect(litTabs()).toEqual([TOWNHOUSE]);
      expect(rowsShown().sort()).toEqual(["N1", "N2"]);
      expect(kept.sent).toHaveLength(1);
      await pressTab(null);
      expect(cellOf(document.body, "A1", PRICE).textContent).toContain(
        answer === "saved" ? "3,1" : "3",
      );
      if (answer === "refused")
        expect(cellOf(document.body, "A1", PRICE).textContent).not.toContain("3,1");
    },
  );

  it("a cell whose unit the screen has taken away holds the tabs no longer", async () => {
    // Only a company's real rows are read again while the page stands.
    const real = { live: true, door: keepingDoor(CASES).door, geoTree: TREE };
    const drawn = open(real);
    await openCell(document.body, "A1", PRICE);
    expect(editorOpen()).toBe(true);
    drawn.rerender(
      page(
        gridOf(
          CASES.filter((c) => c.code !== "A1"),
          real,
        ),
      ),
    );
    expect(editorOpen()).toBe(false);
    await pressTab(TOWNHOUSE);
    await wait();
    expect(litTabs()).toEqual([TOWNHOUSE]);
  });

  it("no cell open: the press is taken at once", async () => {
    open();
    fireEvent.click(tab(TOWNHOUSE));
    expect(litTabs()).toEqual([TOWNHOUSE]);
  });
});

// ---- AC-4 ------------------------------------------------------------------------------------------------------------

/** The columns of «Tất cả», as the owner chose them (Hỏi-1): those of today. */
const ALL_COLUMNS = [
  "Listing.unitNumber",
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Listing.complexName",
  STATUS,
  PRICE,
  "custom.netToSeller",
  "Listing.listAgentKey",
  "Unit.livingArea",
  "Unit.bedroomsTotal",
  TYPE,
  FLOOR_FIELD,
  "Unit.directionFaces",
  "Listing.furnished",
  LEGAL,
  "Listing.financing",
  "Listing.occupantType",
  "Listing.lastConfirmedAt",
  "custom.ghi_chu",
];
const WANT_COLUMNS = new Map<Type | null, readonly string[]>([
  [null, ALL_COLUMNS],
  [APARTMENT, ALL_COLUMNS.filter((f) => f !== TYPE)],
  [TOWNHOUSE, ALL_COLUMNS.filter((f) => f !== TYPE && f !== FLOOR_FIELD)],
  [VILLA, ALL_COLUMNS.filter((f) => f !== TYPE && f !== FLOOR_FIELD)],
]);
const OWN_COLUMN = {
  customColumns: [{ code: "ghi_chu", header: "[MAU] Ghi chú", kind: "text" as const }],
};
/** A tab only takes columns away. */
const addedProblems = (shown: readonly string[]) =>
  shown
    .filter((field) => !ALL_COLUMNS.includes(field))
    .map((field) => `a tab shows a column the all tab does not: ${field}`);

const has = (field: string) => columnsShown().includes(field);

describe("BHH2 AC-4 · the columns of each tab", () => {
  it("are the four lists written ahead, in the same order, with the company's own column in each", async () => {
    open(OWN_COLUMN);
    for (const [type, want] of WANT_COLUMNS) {
      await pressTab(type);
      const shown = columnsShown().filter((field) => field.includes("."));
      expect(shown).toEqual(want);
      expect(addedProblems(shown)).toEqual([]);
    }
    expect(addedProblems([...ALL_COLUMNS, "Unit.lotSizeArea"])).toEqual([
      "a tab shows a column the all tab does not: Unit.lotSizeArea",
    ]);
  });

  it("are right when the page opens on a tab's address", () => {
    open({ ...OWN_COLUMN, addressFilters: address([TOWNHOUSE]) });
    expect(columnsShown().filter((f) => f.includes("."))).toEqual(WANT_COLUMNS.get(TOWNHOUSE));
  });

  it("are the tab's again when Back leaves a saved view for the address the page was loaded at", async () => {
    const at = { addressFilters: address([TOWNHOUSE]) };
    const drawn = open(at);
    const loaded = columnsShown();
    expect([has(FLOOR_FIELD), has(TYPE)]).toEqual([false, false]);
    const again = (more: Partial<GridProps>) =>
      act(async () => drawn.rerender(page(gridOf(CASES, { geoTree: TREE, ...at, ...more }))));
    await again(openedView(stored({ filters: {} })));
    expect([litTabs(), has(FLOOR_FIELD), has(TYPE)]).toEqual([["all"], true, true]);
    await again({});
    expect(litTabs()).toEqual([TOWNHOUSE]);
    expect(rowsShown().sort()).toEqual(["N1", "N2"]);
    expect(columnsShown()).toEqual(loaded);
  });

  it("stay the person's and the tab's when the saved view they stand on is removed by someone", async () => {
    const view = stored({ filters: { [TYPE]: [TOWNHOUSE] }, hidden: [TYPE, FLOOR_FIELD] });
    const drawn = open({ ...openedView(view), askedView: view.id });
    await toggle(LEGAL);
    const arranged = columnsShown();
    expect([has(FLOOR_FIELD), has(TYPE), has(LEGAL)]).toEqual([false, false, false]);
    const gone = { savedViews: [], openView: null, askedView: view.id };
    await act(async () =>
      drawn.rerender(
        page(gridOf(CASES, { geoTree: TREE, viewLabels: savedViewLabels(), ...gone })),
      ),
    );
    expect(litTabs()).toEqual([TOWNHOUSE]);
    expect(columnsShown()).toEqual(arranged);
    await pressTab(null);
    expect(
      [has(FLOOR_FIELD), has(TYPE), has(LEGAL)],
      "a view removed while open: the column the person turned off came back",
    ).toEqual([true, true, false]);
  });

  it("are the tab's once a read works that a first one failed", async () => {
    // A failed read knows neither the type column nor the word of the address for it.
    const at = { addressFilters: address([TOWNHOUSE]), geoTree: TREE };
    const drawn = open({ ...at, unitAttributes: undefined, readFailed: true });
    expect(document.querySelector('[data-slot="type-scope"]')).toBeNull();
    await act(async () => drawn.rerender(page(gridOf(CASES, at))));
    expect(litTabs()).toEqual([TOWNHOUSE]);
    expect([has(FLOOR_FIELD), has(TYPE)]).toEqual([false, false]);
  });
});

// ---- AC-5 ------------------------------------------------------------------------------------------------------------

const listingEntryProblems = () => [
  ...(has(LEGAL) ? [] : [`the listing entry of the second column kept a column choice: ${LEGAL}`]),
];

describe("BHH2 AC-5 · columns the person turns on and off", () => {
  async function twoChanges() {
    await pressTab(TOWNHOUSE);
    await toggle(LEGAL);
    await toggle(FLOOR_FIELD);
    expect([has(LEGAL), has(FLOOR_FIELD), has(TYPE)]).toEqual([false, true, false]);
  }

  it("a column turned off is off at every tab; a tab's own column turned on is on there alone", async () => {
    const { unmount } = open();
    await twoChanges();
    await pressTab(APARTMENT);
    expect([has(LEGAL), has(FLOOR_FIELD), has(TYPE)]).toEqual([false, true, false]);
    await pressTab(VILLA);
    expect([has(LEGAL), has(FLOOR_FIELD), has(TYPE)]).toEqual([false, false, false]);
    await pressTab(null);
    expect([has(LEGAL), has(FLOOR_FIELD), has(TYPE)]).toEqual([false, true, true]);
    await pressTab(TOWNHOUSE);
    expect([has(LEGAL), has(FLOOR_FIELD), has(TYPE)]).toEqual([false, true, false]);
    // A reload starts again.
    unmount();
    open();
    expect(columnsShown().filter((f) => f.includes("."))).toEqual(
      ALL_COLUMNS.filter((f) => f !== "custom.ghi_chu"),
    );
  });

  async function pickStatus(line: string) {
    const trigger = one('[data-slot="status-menu"]');
    await act(async () => {
      fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
      fireEvent.mouseDown(trigger, { button: 0 });
      fireEvent.click(trigger);
    });
    await vi.waitFor(() => one(line));
    await click(one(line));
  }

  it("the status button leaving no filter at all keeps a column the person turned off", async () => {
    open();
    await toggle(LEGAL);
    await pickStatus('[role="menuitemradio"][data-status="Active"]');
    expect(has(LEGAL)).toBe(false);
    await pickStatus('[role="menuitemradio"]');
    expect(rowsShown()).toHaveLength(CASES.length);
    expect(has(LEGAL)).toBe(false);
  });

  it("the status button, which draws the grid anew, keeps both", async () => {
    open();
    await twoChanges();
    await pickStatus('[role="menuitemradio"][data-status="Active"]');
    expect(litTabs()).toEqual([TOWNHOUSE]);
    expect([has(LEGAL), has(FLOOR_FIELD), has(TYPE)]).toEqual([false, true, false]);
    await pressTab(VILLA);
    expect([has(LEGAL), has(FLOOR_FIELD)]).toEqual([false, false]);
    await pressTab(TOWNHOUSE);
    expect([has(LEGAL), has(FLOOR_FIELD)]).toEqual([false, true]);
  });

  it.each(["lit", "place"] as const)("«Tất cả hàng» starts again (%s)", async (from) => {
    open();
    if (from === "place") await pickPlace(P1);
    await twoChanges();
    await pressListing(from);
    expect(litTabs()).toEqual(["all"]);
    expect(listingEntryProblems()).toEqual([]);
    expect([has(FLOOR_FIELD), has(TYPE)]).toEqual([true, true]);
    await pressTab(TOWNHOUSE);
    expect(has(FLOOR_FIELD)).toBe(false);
    // The red side: the same reading with the person's choice still on.
    await toggle(LEGAL);
    expect(listingEntryProblems()).toEqual([
      `the listing entry of the second column kept a column choice: ${LEGAL}`,
    ]);
  });

  it("ticking types in the column's list lights the tab and moves no column; a press on the lit tab does", async () => {
    open();
    const before = columnsShown();
    const left = () =>
      before.some((f) => !columnsShown().includes(f))
        ? "a column left while its filter list was open"
        : null;
    await tick(header(TYPE)!, [TOWNHOUSE]);
    expect(litTabs()).toEqual([TOWNHOUSE]);
    expect(left()).toBeNull();
    await click(choiceOf(VILLA));
    expect(litTabs()).toEqual([]);
    expect(left()).toBeNull();
    await click(choiceOf(VILLA));
    await escape();
    await pressTab(TOWNHOUSE);
    expect(left()).toBe("a column left while its filter list was open");
    expect(columnsShown()).toEqual(before.filter((f) => f !== TYPE && f !== FLOOR_FIELD));
  });

  it("a type filter gone to none gives back the tab's columns, not the person's", async () => {
    open({ filters: { [PRICE]: ">1" } });
    await pressTab(TOWNHOUSE);
    await toggle(LEGAL);
    await click(one('[data-slot="clear-all"]'));
    expect([has(LEGAL), has(FLOOR_FIELD), has(TYPE)]).toEqual([false, true, true]);
    // Land is no tab: an address with it opens on the columns of «Tất cả», and its chip gives nothing up.
    cleanup();
    open({ addressFilters: address([LAND]) });
    expect([has(FLOOR_FIELD), has(TYPE)]).toEqual([true, true]);
    await dropChip(TYPE);
    expect([has(FLOOR_FIELD), has(TYPE)]).toEqual([true, true]);
  });
});

describe("BHH2 AC-5 · the button's list picks as the tabs do", () => {
  it("land from a tab brings the columns of «Tất cả»; the lit line puts a column back; the first line clears", async () => {
    open();
    await pickInList(TOWNHOUSE);
    expect(litTabs()).toEqual([TOWNHOUSE]);
    expect([has(FLOOR_FIELD), has(TYPE)]).toEqual([false, false]);
    await pickInList(LAND);
    expect(stateProblems("land")).toEqual([]);
    expect([has(FLOOR_FIELD), has(TYPE)]).toEqual([true, true]);
    await pickInList(null);
    expect(stateProblems("none")).toEqual([]);

    // Ticked in the column's list no column moves; the line already lit, pressed, brings its tab's columns.
    await tick(header(TYPE)!, [TOWNHOUSE]);
    await escape();
    expect(has(FLOOR_FIELD)).toBe(true);
    await pickInList(TOWNHOUSE);
    expect(litTabs()).toEqual([TOWNHOUSE]);
    expect([has(FLOOR_FIELD), has(TYPE)]).toEqual([false, false]);
  });
});

describe("BHH2 AC-7 · the pick that takes the control's own room", () => {
  it("moves the keyboard to the type's chip, though the chip is drawn after the control went", async () => {
    // jsdom has no layout: the room, what is seen and the moment the observer speaks are played here.
    let room = 300;
    const speak: (() => void)[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly told: () => void) {}
        observe(el: Element) {
          if (el.matches('[data-slot="toolbar-lead"]')) speak.push(() => this.told());
        }
        unobserve() {}
        disconnect() {}
      },
    );
    const proto = Element.prototype as { checkVisibility?: () => boolean };
    const before = proto.checkVisibility;
    proto.checkVisibility = function (this: Element) {
      return !(room < 240 && this.closest('[data-slot="type-scope"]'));
    };
    try {
      open();
      const lead = one('[data-slot="toolbar-lead"]');
      lead.getClientRects = () => [{}] as unknown as DOMRectList;
      lead.getBoundingClientRect = () => ({ width: room }) as DOMRect;

      const menu = one('[data-slot="type-menu"]');
      menu.focus();
      await click(menu);
      const line = await vi.waitFor(() => one(`[role="menuitemradio"][data-type="${TOWNHOUSE}"]`));
      room = 200; // what the pick brings to the line takes the room, before anyone is told
      await click(line);
      await act(async () => void (await new Promise((done) => setTimeout(done, 60))));
      expect(chip(TYPE)).toBeNull();
      expect(document.activeElement).toBe(one('[data-slot="status-menu"]'));

      await act(async () => speak.forEach((say) => say()));
      expect(chip(TYPE)).not.toBeNull();
      expect(chip(TYPE)!.contains(document.activeElement)).toBe(true);
    } finally {
      if (before) proto.checkVisibility = before;
      else delete proto.checkVisibility;
      vi.unstubAllGlobals();
    }
  });
});

describe("BHH2 AC-9 · the filter of a column the tab hides", () => {
  it("its chip removed, the keyboard goes to a filter box, never to nothing", async () => {
    open({ filters: { [FLOOR_FIELD]: "10-20" } });
    await pressTab(TOWNHOUSE);
    expect(has(FLOOR_FIELD)).toBe(false);
    expect(chip(FLOOR_FIELD)).not.toBeNull();
    expect(rowsShown()).toEqual([]);
    await dropChip(FLOOR_FIELD);
    await act(async () => void (await new Promise((done) => setTimeout(done, 40))));
    expect(rowsShown().sort()).toEqual(["N1", "N2"]);
    expect(document.activeElement?.closest('[data-slot="column-filter"]')).not.toBeNull();
  });
});

// ---- AC-6 ------------------------------------------------------------------------------------------------------------

const changedMark = () => document.querySelector('[data-slot="save-view-changes"]') !== null;
const viewProblems = (want: { floor: boolean }) => [
  ...(want.floor && !has(FLOOR_FIELD) ? ["an old view opens without its floor column"] : []),
  ...(changedMark() ? ["a view reads as changed before anyone changed it"] : []),
];

describe("BHH2 AC-6 · saved views", () => {
  it("one stored before this row opens on its tab with the columns it was stored with", async () => {
    open(openedView(stored({ filters: { [TYPE]: [TOWNHOUSE] } })));
    expect(litTabs()).toEqual([TOWNHOUSE]);
    expect(viewProblems({ floor: true })).toEqual([]);
    // The red side: the tab's own columns laid over the view.
    await toggle(FLOOR_FIELD);
    expect(viewProblems({ floor: true })).toEqual([
      "an old view opens without its floor column",
      "a view reads as changed before anyone changed it",
    ]);
  });

  it.each([[[]], [[TYPE, FLOOR_FIELD]], [[TYPE, FLOOR_FIELD, LEGAL]]])(
    "hidden %j: another tab reads as changed, back at its own it does not",
    async (hidden) => {
      open(
        openedView(
          stored({ filters: { [TYPE]: [TOWNHOUSE] }, hidden: hidden as GridView["hidden"] }),
        ),
      );
      const opened = columnsShown();
      expect(viewProblems({ floor: hidden.length === 0 })).toEqual([]);
      for (const field of hidden) expect(has(field)).toBe(false);
      await pressTab(APARTMENT);
      expect(changedMark()).toBe(true);
      await pressTab(TOWNHOUSE);
      expect(changedMark()).toBe(false);
      expect(columnsShown()).toEqual(opened);
    },
  );
});
