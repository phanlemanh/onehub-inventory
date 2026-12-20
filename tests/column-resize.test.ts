// @vitest-environment jsdom
// Row BH-5 (bang-hang-keo-gian-cot) × AC-1, AC-5, AC-6: the rule that gives every column its width once one is dragged
// (column-sizes.ts), and what a kept text may say; what holds over any grid and any run of drags is in
// column-resize-invariant.test.ts. Pure: no grid is drawn here. Each red twin breaks the rule or feeds
// a reading by hand and must be named by the same check.
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  COLUMN_MAX_PX,
  columnWidthsKey,
  layOut,
  parseWidths,
  useColumnWidths,
  type ColumnWidths,
  type LaidColumn,
} from "@/components/candidate/column-sizes";

const data = (id: string, own: number, frozen = false): LaidColumn => ({
  id,
  own,
  min: 60,
  frozen,
  atEnd: false,
  resizable: true,
});
const NUMBER: LaidColumn = {
  id: "#",
  own: 40,
  min: 0,
  frozen: true,
  atEnd: false,
  resizable: false,
};
const ACTIONS: LaidColumn = {
  id: "…",
  own: 50,
  min: 0,
  frozen: true,
  atEnd: true,
  resizable: false,
};
/** 40 + 80 + 90 + 120 + 100 = 430 px of automatic widths. */
const FEW = [NUMBER, data("a", 80, true), data("b", 90, true), data("c", 120), data("d", 100)];

type Lay = typeof layOut;
const widthsOf = (lay: Lay, columns: LaidColumn[], dragged: ColumnWidths, room: number | null) =>
  new Map([...lay(columns, dragged, room)].map(([id, box]) => [id, box.width]));
const sum = (widths: Map<string, number>) => [...widths.values()].reduce((s, w) => s + w, 0);

/** Drags each column in turn, from what is on screen: its edge lands where it was let go, the left side stands. */
function checkEdges(lay: Lay, columns: LaidColumn[], room: number, moves: [string, number][]) {
  let dragged: ColumnWidths = {};
  for (const [id, by] of moves) {
    const before = widthsOf(lay, columns, dragged, room);
    dragged = { ...dragged, [id]: before.get(id)! + by };
    const after = widthsOf(lay, columns, dragged, room);
    for (const column of columns) {
      if (column.id === id) break;
      if (Math.abs(before.get(column.id)! - after.get(column.id)!) > 0.001)
        throw new Error(
          `column left of the edge moved: ${column.id} ${before.get(column.id)} → ${after.get(column.id)}`,
        );
    }
    // A dragged width is kept in whole pixels.
    if (Math.abs(after.get(id)! - before.get(id)! - by) > 0.5)
      throw new Error(`edge of ${id} at ${after.get(id)}, let go at ${before.get(id)! + by}`);
  }
}

describe("column widths (AC-1, AC-6)", () => {
  it("nothing dragged: every column at its own width, stretched by one ratio when there is room", () => {
    expect([...widthsOf(layOut, FEW, {}, 400).values()]).toEqual([40, 80, 90, 120, 100]);
    expect([...widthsOf(layOut, FEW, {}, 860).values()]).toEqual([80, 160, 180, 240, 200]);
    expect([...widthsOf(layOut, FEW, {}, null).values()]).toEqual([40, 80, 90, 120, 100]);
  });

  it("a table wider than the grid: the dragged column alone changes", () => {
    const widths = widthsOf(layOut, FEW, { c: 200 }, 300);
    expect([...widths.values()]).toEqual([40, 80, 90, 200, 100]);
  });

  it("few columns: each edge lands where it was let go, whatever was dragged before", () => {
    const moves: [string, number][] = [
      ["c", -40],
      ["d", -40],
      ["a", 30],
      ["c", 25],
      ["a", -20],
    ];
    checkEdges(layOut, FEW, 860, moves);
    checkEdges(layOut, [...FEW, ACTIONS], 860, moves);
  });

  it("break: the spare room shared by every column moves the ones on the left", () => {
    const evenly: Lay = (columns, dragged, room) => {
      const boxes = layOut(columns, dragged, null);
      const spare = (room ?? 0) - [...boxes.values()].reduce((s, b) => s + b.width, 0);
      return new Map(
        [...boxes].map(([id, b]) => [id, { ...b, width: b.width + spare / boxes.size }]),
      );
    };
    expect(() => checkEdges(evenly, FEW, 860, [["c", -40]])).toThrow(
      /^column left of the edge moved: # /,
    );
  });

  it("break: an edge that lands short of where it was let go is caught", () => {
    const short: Lay = (columns, dragged, room) =>
      layOut(
        columns,
        Object.fromEntries(Object.entries(dragged).map(([id, width]) => [id, width - 5])),
        room,
      );
    expect(() => checkEdges(short, FEW, 860, [["c", -40]])).toThrow(
      /^edge of c at \S+, let go at /,
    );
  });

  // With nothing dragged the browser stretches the columns, to parts of a pixel. A first drag hands the widths over to
  // layOut, which must give the same ones, or every column on the left shifts (first browser run of the row, 2026-12-19).
  const checkStretch = (lay: Lay, room: number) => {
    const ratio = room / FEW.reduce((s, c) => s + c.own, 0);
    const after = widthsOf(lay, FEW, { d: 300 }, room);
    for (const column of FEW.slice(0, -1)) {
      const [drawn, laid] = [column.own * ratio, after.get(column.id)!];
      if (Math.abs(drawn - laid) > 0.001)
        throw new Error(`column shifts at the first drag: ${column.id} ${drawn} → ${laid}`);
    }
  };
  it("a first drag leaves the columns on its left as the browser drew them, to parts of a pixel", () => {
    for (const room of [861, 1069, 1337]) checkStretch(layOut, room);
  });

  it("break: widths rounded to whole pixels shift the columns on the left", () => {
    const rounded: Lay = (columns, dragged, room) => {
      let left = 0;
      return new Map(
        [...layOut(columns, dragged, room)].map(([id, b]) => {
          const width = Math.round(left + b.width) - Math.round(left);
          left += b.width;
          return [id, { ...b, width }];
        }),
      );
    };
    expect(() => checkStretch(rounded, 1069)).toThrow(/^column shifts at the first drag: /);
  });

  it("the room a narrowed column leaves goes to the columns after it; after the last it stays empty", () => {
    expect(sum(widthsOf(layOut, FEW, { c: 100 }, 860))).toBeCloseTo(860, 6);
    expect(sum(widthsOf(layOut, FEW, { d: 100 }, 860))).toBeCloseTo(760, 6);
    // The «…» never takes it.
    const before = widthsOf(layOut, [...FEW, ACTIONS], {}, 960).get("…");
    expect(widthsOf(layOut, [...FEW, ACTIONS], { d: 100 }, 960).get("…")).toBe(before);
  });

  it("limits: 640 px, 35 % for one frozen column, 80 % for all of them, never below the automatic width", () => {
    const all = { a: 2000, b: 2000, c: 2000, d: 1 };
    for (const [columns, room] of [
      [FEW, 1200],
      [FEW, 429],
      [[...FEW, ACTIONS], 1069],
      [[...FEW, ACTIONS], 653],
      [[...FEW, ACTIONS], 429],
    ] as const) {
      const boxes = layOut(columns, all, room);
      const frozen = columns.filter((c) => c.frozen);
      const own = frozen.reduce((s, c) => s + c.own, 0);
      const wide = frozen.reduce((s, c) => s + boxes.get(c.id)!.width, 0);
      expect(wide, `${columns.length} columns in ${room}`).toBeLessThanOrEqual(
        Math.max(own, room * 0.8) + 1,
      );
      for (const id of ["a", "b"])
        expect(boxes.get(id)!.width).toBeLessThanOrEqual(Math.max(90, room * 0.35) + 1);
      expect(boxes.get("c")!.width).toBe(COLUMN_MAX_PX);
      // The limits are reached, not only kept: written ahead, in whole pixels.
      const reached = `${columns.length} in ${room}`;
      const REACH: Record<string, [number, number]> = {
        "5 in 1200": [420, 420],
        "5 in 429": [150, 150],
        "6 in 1069": [374, 280], // 855 less «#» 89, the first 374 and «…» 111
        "6 in 653": [228, 171], // 522.4 less 54.4, 228 and 68
        "6 in 429": [150, 103],
      };
      expect([boxes.get("a")!.width, boxes.get("b")!.width].map(Math.floor), reached).toEqual(
        REACH[reached],
      );
      expect(boxes.get("d")!.width).toBe(60);
    }
  });

  it("a grid that narrows holds the frozen columns back, and gives the dragged width again when it widens", () => {
    const dragged = { a: 400 };
    expect(widthsOf(layOut, FEW, dragged, 1200).get("a")).toBe(400);
    expect(widthsOf(layOut, FEW, dragged, 700).get("a")).toBe(245);
    expect(widthsOf(layOut, FEW, dragged, 1200).get("a")).toBe(400);
  });
});

describe("kept widths (AC-5)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("a text this code did not write says nothing; a value that is no width is left out", () => {
    for (const raw of [null, "không phải JSON", "[1,2]", "7", "null", '"x"'])
      expect(parseWidths(raw), String(raw)).toEqual({});
    expect(parseWidths('{"a":-5,"b":"90","c":120,"d":null,"e":0}')).toEqual({ c: 120 });
  });

  it("keeps column names and whole pixels under the table's name, and nothing once every column is back", () => {
    const { result } = renderHook(() => useColumnWidths("mot"));
    act(() => result.current.set({ "Listing.subdivisionName": 211 }));
    expect(window.localStorage.getItem(columnWidthsKey("mot"))).toBe(
      '{"Listing.subdivisionName":211}',
    );
    act(() => result.current.set({}));
    expect(window.localStorage.length).toBe(0);
  });

  it("a browser that refuses to read opens at the automatic widths; one that refuses to write still drags", () => {
    const { result } = renderHook(() => useColumnWidths("chan"));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    act(() => result.current.set({ a: 200 }));
    expect(result.current.widths).toEqual({ a: 200 });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    act(() => result.current.reset());
    expect(result.current.widths).toEqual({});
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const shut = renderHook(() => useColumnWidths("chan-doc")).result;
    expect(shut.current.widths).toEqual({});
  });

  it("a browser that keeps widths and then refuses to take them away: putting them back holds all the same", () => {
    const { result } = renderHook(() => useColumnWidths("chan-xoa"));
    act(() => result.current.set({ a: 200 }));
    expect(window.localStorage.getItem(columnWidthsKey("chan-xoa"))).toBe('{"a":200}');
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    act(() => result.current.reset());
    expect(result.current.widths).toEqual({});
  });

  it("a browser that refuses to read but takes a write: the drag holds, and what it kept before is not wiped", () => {
    const before = '{"a":111,"b":222}';
    window.localStorage.setItem(columnWidthsKey("chi-ghi"), before);
    const read = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { result } = renderHook(() => useColumnWidths("chi-ghi"));
    expect(result.current.widths).toEqual({});
    act(() => result.current.set({ a: 200 }));
    expect(result.current.widths).toEqual({ a: 200 });
    act(() => result.current.set({ a: 200, c: 90 }));
    expect(result.current.widths).toEqual({ a: 200, c: 90 });
    act(() => result.current.set({ c: 90 }));
    expect(result.current.widths).toEqual({ c: 90 });
    read.mockRestore();
    expect(window.localStorage.getItem(columnWidthsKey("chi-ghi"))).toBe(before);
  });
});
