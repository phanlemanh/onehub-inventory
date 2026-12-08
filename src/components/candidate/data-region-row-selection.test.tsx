// @vitest-environment jsdom
// Row 16 (gui-link) E7, region layer: ticking rows in the number column, only for a region given `rowSelection`. The
// tick box sits before the row number, named «Chọn căn <mã>»; the header box ticks the rows shown and leaves a ticked
// row a filter hides as it is (Review Focus 1); Shift+Space ticks the selected cell's row while Space alone still opens
// the record; Shift+click ticks every shown row from the last one ticked; the screen's strip shows under the toolbar.
// A break pair: a region that draws ticks without being asked is named.
// decision:row-selection-on-ask
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { tallGridViewport } from "../../../tests/virtual-viewport";

import { typedColumn } from "./column-kind";
import { DataRegion, type GridRow } from "./data-region";
import type { ColumnFilters } from "./grid-view";
import type { RowPick } from "./row-pick";

beforeAll(() => {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia ??= ((query: string) => ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => cleanup());

const CODE = "Listing.unitNumber";
const PRICE = "Listing.listPrice";
const rows: GridRow[] = [
  { id: "a", [CODE]: "1101", [PRICE]: 2_710_000_000 },
  { id: "b", [CODE]: "1102", [PRICE]: 3_100_000_000 },
  { id: "c", [CODE]: "1103", [PRICE]: 4_000_000_000 },
  { id: "d", [CODE]: "2201", [PRICE]: 5_200_000_000 },
];
const columns = [
  typedColumn({ field: CODE, header: "Mã" }),
  typedColumn({ field: PRICE, header: "Giá" }),
];
const name = (code: string) => `Chọn căn ${code}`;

let navigate = vi.fn();

/** The region as a screen gives it, with ticks on unless `ask` is false; `start` is what is ticked at first. */
function Harness({
  ask = true,
  start = [],
  filters,
}: {
  ask?: boolean;
  start?: string[];
  filters?: ColumnFilters;
}) {
  const [ticked, setTicked] = useState<string[]>(start);
  const pick: RowPick = {
    ticked: (id) => ticked.includes(id),
    toggle: (id) => setTicked((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id])),
    toggleShown: (ids) =>
      setTicked((t) =>
        ids.every((id) => t.includes(id))
          ? t.filter((x) => !ids.includes(x))
          : [...t, ...ids.filter((id) => !t.includes(id))],
      ),
    count: ticked.length,
    label: (code) => name(code),
    labelAll: "Chọn tất cả căn đang hiện",
    strip:
      ticked.length > 0 ? (
        <p role="status" data-slot="test-strip">
          {ticked.length} căn đã chọn
        </p>
      ) : null,
    draft: null,
  };
  return (
    <>
      <output data-slot="ticked">{[...ticked].sort().join(",")}</output>
      <DataRegion
        title="Vùng"
        columns={columns}
        rows={rows}
        initialFilters={filters}
        record={{
          render: (row) => ({ title: String(row[CODE]), body: null }),
          address: { openId: null, navigate },
        }}
        {...(ask ? { rowSelection: pick } : {})}
      />
    </>
  );
}

const ticked = () => document.querySelector("[data-slot=ticked]")?.textContent ?? "";
const box = (code: string) => screen.getByRole("checkbox", { name: name(code) });
const cellOf = (rowId: string, field: string) =>
  document.querySelector<HTMLElement>(`tr[data-row-id="${rowId}"] td[data-col-id="${field}"]`)!;

/** What is wrong with the number column of a region that did not ask for ticks; empty when it has none. */
function untouchedProblems(): string[] {
  const problems: string[] = [];
  if (
    document.querySelector('[data-slot="row-tick"], [data-slot="row-tick-all"], [role="checkbox"]')
  )
    problems.push("row selection showed on a grid that did not ask for it");
  if (document.querySelectorAll('[data-slot="row-number"]').length !== rows.length)
    problems.push("a row lost its number");
  return problems;
}

describe("ticking rows in the number column (E7)", () => {
  it("a region that does not ask for ticks draws none", () => {
    render(<Harness ask={false} />);
    expect(untouchedProblems()).toEqual([]);
  });

  it("break: a region that draws ticks without being asked is named", () => {
    render(<Harness />);
    expect(untouchedProblems()).toEqual(["row selection showed on a grid that did not ask for it"]);
  });

  it("each row has its box before its number, named by its code; a click ticks it", () => {
    navigate = vi.fn();
    render(<Harness />);
    for (const row of rows) {
      const cell = box(String(row[CODE])).closest("td");
      expect(cell?.querySelector('[data-slot="row-number"]')?.textContent).not.toBe("");
    }
    act(() => {
      fireEvent.click(box("1102"));
    });
    expect(ticked()).toBe("b");
    expect(box("1102").getAttribute("aria-checked")).toBe("true");
    expect(document.querySelector("[data-slot=test-strip]")?.textContent).toBe("1 căn đã chọn");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("keeps hidden selected rows: the header box ticks the rows shown only (Review Focus 1)", () => {
    render(<Harness start={["d"]} filters={{ [CODE]: "110" }} />);
    expect(document.querySelectorAll('[data-slot="row-tick"]').length).toBe(3);
    const all = screen.getByRole("checkbox", { name: "Chọn tất cả căn đang hiện" });
    act(() => {
      fireEvent.click(all);
    });
    expect(ticked()).toBe("a,b,c,d");
    act(() => {
      fireEvent.click(all);
    });
    expect(ticked()).toBe("d");
  });

  it("Shift+click ticks every shown row from the last one ticked", () => {
    render(<Harness />);
    act(() => {
      fireEvent.click(box("1101"));
    });
    act(() => {
      fireEvent.click(box("1103"), { shiftKey: true });
    });
    expect(ticked()).toBe("a,b,c");
    // The same range again unticks them, as the clicked row goes.
    act(() => {
      fireEvent.click(box("1101"), { shiftKey: true });
    });
    expect(ticked()).toBe("");
  });

  it("Shift+Space ticks the selected cell's row; Space alone still opens the record", async () => {
    navigate = vi.fn();
    render(<Harness />);
    const cell = cellOf("c", PRICE);
    await act(async () => {
      fireEvent.mouseDown(cell);
      fireEvent.mouseUp(cell);
      fireEvent.click(cell);
    });
    await act(async () => {
      fireEvent.keyDown(cell, { key: " ", shiftKey: true });
    });
    expect(ticked()).toBe("c");
    expect(navigate).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.keyDown(cell, { key: " " });
    });
    expect(navigate).toHaveBeenCalledWith("c");
    expect(ticked()).toBe("c");
  });

  it("a click on a data cell selects the cell and leaves the ticks as they are", async () => {
    render(<Harness start={["a"]} />);
    const cell = cellOf("b", PRICE);
    await act(async () => {
      fireEvent.mouseDown(cell);
      fireEvent.mouseUp(cell);
      fireEvent.click(cell);
    });
    expect(ticked()).toBe("a");
  });
});
