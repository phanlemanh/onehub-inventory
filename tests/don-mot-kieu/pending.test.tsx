// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E4: pending units have the quick filter the inventory has, kept in the
// address, and each state shows as a coloured label read from its code, never from its words.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { valueColumn, typedColumn, type TypedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { PlaceChangeProvider, usePlaceChange } from "@/components/templates/app-shell/place-change";
import type { CompanyLayer, LayerPendingUnit } from "@/modules/company-config/layer-types";
import { GRID_PARTS, LAYER_COPY as C } from "@/modules/company-config/ui/copy";
import { CompanyLayerScreen } from "@/modules/company-config/ui/layer-screen";
import { SessionRoles } from "@/modules/identity/ui";

import { GRID_LIST } from "../e2e/luoi-mot-kieu-buoc";
import { tallGridViewport } from "../virtual-viewport";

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

const unit = (id: string, rawCode: string, matched = false): LayerPendingUnit => ({
  id,
  rawCode,
  unitKey: null,
  matchedAt: matched ? "2026-12-20T03:00:00.000Z" : null,
  subdivisionKey: null,
  pendingSubdivisionId: null,
  subdivisionName: null,
});
/** Three wait, one is matched; one that waits has a code that reads like a state. */
const UNITS = [
  unit("p1", "[Mã] A-1"),
  unit("p2", C.matchedState),
  unit("p3", "[Mã] A-3"),
  unit("p4", "[Mã] A-4", true),
];
const layerOf = (pendingUnits: LayerPendingUnit[]): CompanyLayer => ({
  labels: [],
  fields: [],
  aliases: [],
  pendingUnits,
  templates: [],
  pendingProjects: [],
});
let served: LayerPendingUnit[] = UNITS;

const AT = "/settings/pending-units";
beforeEach(() => {
  served = UNITS;
  window.history.replaceState(null, "", AT);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        served = served.filter((p) => p.id !== "p1");
        return Response.json({ matched: 0, waiting: 2 });
      }
      return Response.json(layerOf(served));
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const codes = () =>
  [...document.querySelectorAll("tbody [data-slot='typed-cell'][data-kind='text']")].length;
/** The units the grid shows, by their codes. */
const shownCodes = () =>
  served
    .map((p) => p.rawCode)
    .filter((code) =>
      [...document.querySelectorAll("tbody tr td [data-slot='typed-cell']")].some(
        (el) => el.textContent === code && !el.querySelector('[data-slot="badge"]'),
      ),
    );

const header = (field: string) => document.querySelector<HTMLElement>(`th[data-col-id="${field}"]`);
/** The words of the «Đang lọc» strip. */
const chips = () =>
  [...document.querySelectorAll('[data-slot="filter-chip"]')].map((el) => el.textContent);

async function open(match?: string) {
  if (match) window.history.replaceState(null, "", `${AT}?match=${match}`);
  render(
    <SessionRoles roles={["CompanyAdmin"]}>
      <CompanyLayerScreen part="pending-units" concepts={["Unit"]} match={match} />
    </SessionRoles>,
  );
  await waitFor(() => expect(codes()).toBeGreaterThan(0));
}

const trigger = () => document.querySelector<HTMLElement>('[data-slot="status-menu"]')!;
async function openList() {
  act(() => {
    fireEvent.pointerDown(trigger(), { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger(), { button: 0 });
    fireEvent.click(trigger());
  });
  return screen.findAllByRole("menuitemradio");
}
const lines = (items: HTMLElement[]) =>
  items.map((el) => [
    el.querySelector(".flex-1")?.textContent,
    Number(el.querySelector(".tabular-nums")?.textContent),
  ]);
async function pick(words: string) {
  const item = (await openList()).find((el) => el.querySelector(".flex-1")?.textContent === words)!;
  act(() => void fireEvent.click(item));
}
const filteredTo = (n: number) => {
  if (shownCodes().length !== n)
    throw new Error(`quick filter left ${shownCodes().length} rows, not ${n}`);
};

const EVERY = "Mọi tình trạng";

/** One row in every part, so each draws its toolbar. */
const FULL: CompanyLayer = {
  labels: [{ id: "n1", concept: "BedroomsTotal", label: "[Nhãn]" }],
  fields: [{ code: "loai_so", name: "[Trường]", kind: "text", options: [], position: 1 }],
  aliases: [{ id: "a1", field: "Listing.standardStatus", raw: "[chữ]", value: "Active" }],
  pendingUnits: UNITS,
  templates: [{ id: "t1", name: "[Mẫu]", signature: ["ma can"], columns: [{ skip: true }] }],
  pendingProjects: [],
};

describe("the toolbar the browser tests expect of each settings grid (row BH-7, AC-1)", () => {
  it.each(GRID_PARTS)("%s: starts with the state filter only where declared", async (part) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json(FULL)),
    );
    render(
      <SessionRoles roles={["CompanyAdmin"]}>
        <CompanyLayerScreen part={part} concepts={["BedroomsTotal"]} />
      </SessionRoles>,
    );
    await waitFor(() => expect(codes()).toBeGreaterThan(0));
    const bar = document.querySelector('[data-slot="region-toolbar"]')!;
    const slots = [...bar.querySelectorAll("[data-slot]")]
      .map((el) => el.getAttribute("data-slot")!)
      .filter((slot) => slot === "status-menu" || slot === "display-menu");
    const declared = GRID_LIST.find((g) => g.path === `/settings/${part}`)!;
    if (slots.includes("status-menu") !== (declared.states === true))
      throw new Error(
        `the state filter of ${part} is not what tests/e2e/luoi-mot-kieu-buoc.ts declares`,
      );
    expect(slots).toEqual([...(declared.states ? ["status-menu"] : []), "display-menu"]);
  });
});

describe("the state button of pending units (AC-5)", () => {
  it("counts each state and the whole", async () => {
    await open();
    expect(trigger().textContent).toBe(C.col.state);
    expect(lines(await openList())).toEqual([
      [EVERY, 4],
      [C.waiting, 3],
      [C.matchedState, 1],
    ]);
  });

  it("a pick filters, stays in the address, and is taken back", async () => {
    await open();
    filteredTo(4);
    expect(window.location.search).toBe("");
    expect(document.activeElement, "the keyboard taken as the screen opens").not.toBe(trigger());
    const plain = trigger().className;
    await pick(C.waiting);
    await waitFor(() => filteredTo(3));
    expect(window.location.search).toBe("?match=waiting");
    expect(trigger().getAttribute("aria-label")).toBe(`${C.col.state}: ${C.waiting}`);
    expect(trigger().className, "a state that is on looks like none").not.toBe(plain);
    // The button says it already: the strip does not say it a second time.
    expect(chips()).toEqual([]);
    // The keyboard stays on the button, as on the inventory.
    expect(document.activeElement).toBe(trigger());
    await pick(EVERY);
    await waitFor(() => filteredTo(4));
    expect(window.location.search).toBe("");
  });

  it("both states ticked in the column: no single state in the address, and the strip says it", async () => {
    await open("waiting");
    await act(
      async () =>
        void fireEvent.click(
          header("custom.state")!.querySelector('[data-slot="column-filter"] button')!,
        ),
    );
    const other = [...document.querySelectorAll<HTMLElement>('[role="button"][aria-pressed]')].find(
      (el) => el.textContent?.includes(C.matchedState),
    )!;
    await act(async () => void fireEvent.click(other));
    await waitFor(() => filteredTo(4));
    expect(window.location.search).toBe("");
    expect(trigger().getAttribute("data-lit")).toBe("several");
    expect(chips()).toHaveLength(1);
  });

  it("a pick keeps the order and the hidden columns", async () => {
    await open();
    const sorted = () => header("PendingUnit.rawCode")!.getAttribute("aria-sort");
    await act(
      async () => void fireEvent.click(header("PendingUnit.rawCode")!.querySelector("button")!),
    );
    // The first line of the column's own menu puts it in order.
    const inOrder = (await screen.findAllByRole("menuitem"))[0]!;
    await act(async () => void fireEvent.click(inOrder));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    const order = sorted();
    expect(order).toMatch(/ascending|descending/);
    const display = document.querySelector<HTMLElement>('[data-slot="display-menu"]')!;
    act(() => {
      fireEvent.pointerDown(display, { button: 0, pointerType: "mouse" });
      fireEvent.mouseDown(display, { button: 0 });
      fireEvent.click(display);
    });
    const state = (await screen.findAllByRole("menuitemcheckbox")).find(
      (el) => el.textContent?.trim() === C.col.state,
    )!;
    await act(async () => void fireEvent.click(state));
    expect(header("custom.state")).toBeNull();
    await act(async () => void fireEvent.keyDown(state, { key: "Escape" }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await pick(C.waiting);
    await waitFor(() => filteredTo(3));
    expect(sorted(), "the order was lost").toBe(order);
    expect(header("custom.state"), "a hidden column came back").toBeNull();
  });

  it("opened again from its address it still filters", async () => {
    await open("matched");
    filteredTo(1);
    expect(trigger().textContent).toBe(C.matchedState);
    expect(window.location.search).toBe("?match=matched");
  });

  it("a word it does not know filters nothing", async () => {
    await open("abc");
    filteredTo(4);
  });

  it("never adds a step to the browser's history", async () => {
    await open();
    const before = window.history.length;
    await pick(C.waiting);
    await waitFor(() => filteredTo(3));
    expect(window.history.length).toBe(before);
  });

  it("the entry pressed again opens the part afresh: address and filter go together", async () => {
    window.history.replaceState(null, "", `${AT}?match=waiting`);
    /** The second column's press on the entry that is already open: it follows the link and says so. */
    function Entry() {
      const { reopen } = usePlaceChange();
      const press = () => {
        reopen();
        window.history.replaceState(null, "", AT);
      };
      return <button data-testid="entry" onClick={press} />;
    }
    render(
      <SessionRoles roles={["CompanyAdmin"]}>
        <PlaceChangeProvider>
          <Entry />
          <CompanyLayerScreen part="pending-units" concepts={["Unit"]} match="waiting" />
        </PlaceChangeProvider>
      </SessionRoles>,
    );
    await waitFor(() => filteredTo(3));
    await act(async () => void fireEvent.click(screen.getByTestId("entry")));
    await waitFor(() => filteredTo(4));
    expect(window.location.search).toBe("");
    expect(trigger().textContent).toBe(C.col.state);
    // And a pick made after it stays.
    await pick(C.matchedState);
    await waitFor(() => filteredTo(1));
    expect(window.location.search).toBe("?match=matched");
    // Pressed once more with the keyboard on the entry: the state button takes it only after its own pick.
    screen.getByTestId("entry").focus();
    await act(async () => void fireEvent.click(screen.getByTestId("entry")));
    await waitFor(() => filteredTo(4));
    expect(document.activeElement).toBe(screen.getByTestId("entry"));
  });

  it("the other parts of the company's layer keep their grid when their entry is pressed again", async () => {
    function Entry() {
      const { reopen } = usePlaceChange();
      return <button data-testid="entry" onClick={reopen} />;
    }
    render(
      <SessionRoles roles={["CompanyAdmin"]}>
        <PlaceChangeProvider>
          <Entry />
          <CompanyLayerScreen part="labels" concepts={["Unit"]} />
        </PlaceChangeProvider>
      </SessionRoles>,
    );
    await waitFor(() => expect(document.querySelector('[data-state="ready"]')).not.toBeNull());
    const region = () => document.querySelector('[data-part="labels"]')!.lastElementChild;
    const before = region();
    await act(async () => void fireEvent.click(screen.getByTestId("entry")));
    expect(region()).toBe(before);
    expect(document.querySelector('[data-slot="status-menu"]')).toBeNull();
  });

  it("keeps the filter and counts again once a unit left the list", async () => {
    await open("waiting");
    filteredTo(3);
    const match = [...document.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Khớp"),
    )!;
    await act(async () => void fireEvent.click(match));
    await waitFor(() => filteredTo(2));
    expect(window.location.search).toBe("?match=waiting");
    expect(lines(await openList())).toEqual([
      [EVERY, 3],
      [C.waiting, 2],
      [C.matchedState, 1],
    ]);
  });
});

/** The colour of each label drawn, by its words. */
const tones = () =>
  Object.fromEntries(
    [...document.querySelectorAll<HTMLElement>("tbody [data-slot='typed-cell'] [data-tone]")].map(
      (el) => [el.textContent, el.dataset["tone"]],
    ),
  );

describe("the state's colour (AC-5)", () => {
  it("waiting and matched have their own, and a unit code that reads like a state stays plain", async () => {
    await open();
    expect(tones()).toEqual({ [C.waiting]: "waiting", [C.matchedState]: "done" });
    const code = [
      ...document.querySelectorAll<HTMLElement>("tbody [data-slot='typed-cell']"),
    ].filter((el) => el.textContent === C.matchedState);
    expect(code).toHaveLength(2);
    if (code.filter((el) => el.querySelector("[data-tone]")).length !== 1)
      throw new Error("state colour read from the words");
  });

  /** The column as the screen declares it, in a company's own words. */
  const column = (words: Record<string, string>): TypedColumn => ({
    ...valueColumn({
      field: "custom.state",
      header: "x",
      kind: "text",
      valueLabels: words,
    }),
    valueTones: { waiting: "waiting", matched: "done" },
  });
  const ROWS: GridRow[] = [
    { id: "1", "custom.state": "waiting" },
    { id: "2", "custom.state": "matched" },
  ];

  it("words changed to anything keep their colours", () => {
    render(
      <DataRegion
        title="x"
        columns={[column({ waiting: "Đã khớp", matched: "Khác hẳn" })]}
        rows={ROWS}
      />,
    );
    expect(tones(), "state colour read from the words").toEqual({
      "Đã khớp": "waiting",
      "Khác hẳn": "done",
    });
  });

  it("a column without tones is drawn as before", () => {
    render(
      <DataRegion
        title="x"
        columns={[typedColumn({ field: "PendingUnit.rawCode", header: "x" })]}
        rows={[{ id: "1", "PendingUnit.rawCode": "waiting" }]}
      />,
    );
    expect(tones()).toEqual({});
  });
});
