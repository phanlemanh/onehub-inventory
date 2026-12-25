// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E4: pending units have the quick filter the inventory has, kept in the
// address, and each state shows as a coloured label read from its code, never from its words.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { valueColumn, typedColumn, type TypedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { PlaceChangeProvider, usePlaceChange } from "@/components/templates/app-shell/place-change";
import type { CompanyLayer, LayerPendingUnit } from "@/modules/company-config/layer-types";
import { LAYER_COPY as C } from "@/modules/company-config/ui/copy";
import { CompanyLayerScreen } from "@/modules/company-config/ui/layer-screen";
import { SessionRoles } from "@/modules/identity/ui";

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
    await pick(C.waiting);
    await waitFor(() => filteredTo(3));
    expect(window.location.search).toBe("?match=waiting");
    expect(trigger().getAttribute("aria-label")).toBe(`${C.col.state}: ${C.waiting}`);
    // The keyboard stays on the button, as on the inventory.
    expect(document.activeElement).toBe(trigger());
    await pick(EVERY);
    await waitFor(() => filteredTo(4));
    expect(window.location.search).toBe("");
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
