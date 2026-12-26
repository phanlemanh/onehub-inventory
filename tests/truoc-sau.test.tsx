// @vitest-environment jsdom
// Row ZL-4 (so-co-zalo-va-ket-ban), AC-12: «Trước» and «Sau» go on from where the open row stood when it left the table by
// its own change, and stay off when the person changed the filters, the order or the grouping. The cases of the design's
// table («Trước», «Sau»), typed out by hand; the rule stands in useWalkIds of data-region.tsx.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useMemo } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { typedColumn } from "../src/components/candidate/column-kind";
import {
  DataRegion,
  type GridRow,
  type RegionRecord,
} from "../src/components/candidate/data-region";
import { GRID_COPY } from "../src/components/candidate/grid-copy";
import { recordIdIn, recordOpenSelector } from "../src/components/candidate/record-panel";
import { tallGridViewport } from "./virtual-viewport";

beforeAll(() => {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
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
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

const UNIT = "Listing.unitNumber";
const MARK = "Listing.buildingName";
/** Says the same as MARK, and is filtered by picking a value in a list, as the column «Zalo» is. */
const PICK = "Listing.subdivisionName";
const COLUMNS = [
  typedColumn({ field: UNIT, header: "Căn" }),
  typedColumn({ field: MARK, header: "Dấu" }),
  {
    ...typedColumn({ field: PICK, header: "Chọn dấu" }),
    filterBy: { as: "choice" as const, order: ["chua", "da"] },
  },
];
const start = ["a", "b", "c", "d", "e"].map((id) => ({ id, [UNIT]: `S1.${id}` }) as GridRow);

type Marks = Record<string, string>;
function Grid({ marks }: { marks: Marks }) {
  const rows = useMemo(
    () =>
      start.map((row) => {
        const mark = marks[row.id] ?? "chua";
        return { ...row, [MARK]: mark, [PICK]: mark } as GridRow;
      }),
    [marks],
  );
  // As on every screen: the open record stands in the address of the page.
  const record: RegionRecord = {
    render: (row) => ({ title: String(row[UNIT]), body: <p>{row.id}</p> }),
  };
  return <DataRegion title="Vùng" columns={COLUMNS} rows={rows} record={record} groupBy={MARK} />;
}
let reload: (next: Marks) => void = () => {};
function show(marks: Marks = {}) {
  let now = marks;
  const { rerender } = render(<Grid marks={now} />);
  reload = (next) => {
    now = { ...now, ...next };
    rerender(<Grid marks={now} />);
  };
}

const shown = () =>
  [...document.querySelectorAll("[data-record-open]")].map((e) =>
    e.getAttribute("data-record-open"),
  );
const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
const filter = (header: string, text: string) =>
  fireEvent.change(screen.getByLabelText(GRID_COPY.sheet.filterLabel(header)), {
    target: { value: text },
  });
function openMenu(trigger: Element) {
  act(() => {
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
}
async function sort(header: string, way = /Tăng dần/) {
  const head = [...document.querySelectorAll("thead th")].find((th) =>
    th.textContent?.includes(header),
  )!;
  openMenu(head.querySelector("button")!);
  fireEvent.click(
    await screen
      .findByRole("menuitemradio", { name: way })
      .catch(() => screen.findByRole("menuitem", { name: way })),
  );
}
/** Another filter, by one press on a value of the column's list. */
async function pick(value: string) {
  const head = [...document.querySelectorAll("thead th")].find((th) =>
    th.textContent?.includes("Chọn dấu"),
  )!;
  openMenu(head.querySelector('[data-filter-mode="values"] button')!);
  const name = new RegExp(`^${value} ?\\d*$`);
  fireEvent.click(await screen.findByRole("button", { name }));
}
async function group() {
  openMenu(button(GRID_COPY.sheet.display));
  const name = GRID_COPY.sheet.groupBy("Dấu");
  fireEvent.click(await screen.findByRole("menuitemcheckbox", { name }));
}
async function open(id: string) {
  fireEvent.click(document.querySelector<HTMLElement>(recordOpenSelector(id))!);
  await waitFor(() => expect(opened()).toBe(id));
}
const opened = () => {
  const id = document.querySelector('[data-slot="record-panel"]')?.getAttribute("data-record-id");
  expect(recordIdIn(window.location.search), "the address names another record").toBe(id ?? null);
  return id;
};

type Case = {
  what: string;
  marks?: Marks;
  open: string;
  before?: () => void | Promise<void>;
  then: () => void | Promise<void>;
  /** The rows left on screen; the open one is not among them unless it is said here. */
  left?: string[];
  previous: string | null;
  next: string | null;
  /** What the red side of E12 asks for (rang/pha.mjs). */
  says: string;
};
const LEFT = "next is off after the row left";
const FILTERED = "steps on after a filter change";
const ORDERED = "steps on after a new order";

const only = () => {
  filter("Dấu", "chua");
};
const CASES: Case[] = [
  {
    what: "the open row leaves by its own change",
    open: "b",
    before: only,
    then: () => reload({ b: "da" }),
    left: ["a", "c", "d", "e"],
    previous: "a",
    next: "c",
    says: LEFT,
  },
  {
    what: "it leaves together with the row before it",
    open: "c",
    before: only,
    then: () => reload({ b: "da", c: "da" }),
    left: ["a", "d", "e"],
    previous: "a",
    next: "d",
    says: LEFT,
  },
  {
    what: "it leaves together with the row after it",
    open: "c",
    before: only,
    then: () => reload({ c: "da", d: "da" }),
    left: ["a", "b", "e"],
    previous: "b",
    next: "e",
    says: LEFT,
  },
  {
    what: "it leaves, and another row leaves later",
    open: "c",
    before: only,
    then: () => {
      reload({ c: "da" });
      reload({ d: "da" });
    },
    left: ["a", "b", "e"],
    previous: "b",
    next: "e",
    says: LEFT,
  },
  {
    what: "sorted by the column that changed: on from its new place",
    open: "b",
    before: () => sort("Dấu"),
    then: () => reload({ b: "da" }),
    left: ["a", "c", "d", "e", "b"],
    previous: "e",
    next: null,
    says: LEFT,
  },
  {
    what: "it leaves and comes back: from its own place",
    open: "b",
    before: only,
    then: () => {
      reload({ b: "da" });
      reload({ b: "chua" });
    },
    left: ["a", "b", "c", "d", "e"],
    previous: "a",
    next: "c",
    says: LEFT,
  },
  {
    what: "a new filter hides only the open row",
    marks: { b: "da" },
    open: "b",
    then: () => pick("chua"),
    left: ["a", "c", "d", "e"],
    previous: null,
    next: null,
    says: FILTERED,
  },
  {
    what: "a new filter hides several rows",
    marks: { b: "da", c: "da", d: "da" },
    open: "b",
    then: () => pick("chua"),
    left: ["a", "e"],
    previous: null,
    next: null,
    says: FILTERED,
  },
  {
    what: "a word typed into another column's filter hides it",
    open: "b",
    before: only,
    then: () => filter("Căn", "S1.c"),
    left: ["c"],
    previous: null,
    next: null,
    says: FILTERED,
  },
  {
    what: "it left by itself, then the filters change",
    open: "b",
    before: only,
    then: () => {
      reload({ b: "da" });
      expect(button("Sau").disabled).toBe(false);
      filter("Căn", "S1");
    },
    left: ["a", "c", "d", "e"],
    previous: null,
    next: null,
    says: FILTERED,
  },
  {
    what: "it left by itself, then the order changes",
    open: "b",
    before: only,
    then: async () => {
      reload({ b: "da" });
      expect(button("Sau").disabled).toBe(false);
      await sort("Căn");
    },
    left: ["a", "c", "d", "e"],
    previous: null,
    next: null,
    says: ORDERED,
  },
  {
    what: "it left by itself, then the same column is ordered the other way",
    open: "b",
    before: async () => {
      only();
      await sort("Căn");
    },
    then: async () => {
      reload({ b: "da" });
      expect(button("Sau").disabled).toBe(false);
      await sort("Căn", /Giảm dần/);
    },
    left: ["e", "d", "c", "a"],
    previous: null,
    next: null,
    says: ORDERED,
  },
  {
    what: "it left by itself, then the grouping changes",
    open: "b",
    before: only,
    then: async () => {
      reload({ b: "da" });
      expect(button("Sau").disabled).toBe(false);
      await group();
    },
    left: ["a", "c", "d", "e"],
    previous: null,
    next: null,
    says: ORDERED,
  },
  {
    what: "in a grouped table it goes to another group: on from its new place",
    marks: { d: "da" },
    open: "b",
    before: group,
    then: () => reload({ b: "da" }),
    left: ["a", "c", "e", "b", "d"],
    previous: "e",
    next: "d",
    says: LEFT,
  },
];

describe("«Trước», «Sau» when the open row is no longer where it was", () => {
  it.each(CASES)("$what", async ({ marks, open: id, before, then, left, previous, next, says }) => {
    show(marks);
    await before?.();
    await open(id);
    await then();
    await waitFor(() => expect(shown()).toEqual(left));
    expect(opened(), "the record stays open").toBe(id);
    const off = { previous: button("Trước").disabled, next: button("Sau").disabled };
    expect(off, says).toEqual({ previous: previous === null, next: next === null });
    if (next !== null) {
      fireEvent.click(button("Sau"));
      expect(opened()).toBe(next);
    }
  });

  it.each(CASES.filter((c) => c.previous !== null))(
    "$what: «Trước»",
    async ({ marks, open: id, before, then, previous }) => {
      show(marks);
      await before?.();
      await open(id);
      await then();
      fireEvent.click(button("Trước"));
      expect(opened()).toBe(previous);
    },
  );

  it("five in a row, each leaving before «Sau»; after the last one there is nobody", async () => {
    show();
    only();
    await open("a");
    const walked = [opened()];
    for (const id of ["a", "b", "c", "d"]) {
      reload({ [id]: "da" });
      fireEvent.click(button("Sau"));
      walked.push(opened());
    }
    reload({ e: "da" });
    expect(walked).toEqual(["a", "b", "c", "d", "e"]);
    expect([button("Trước").disabled, button("Sau").disabled]).toEqual([true, true]);
  });
});
