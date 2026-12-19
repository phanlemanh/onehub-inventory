// @vitest-environment jsdom
// Row BH-5 (bang-hang-keo-gian-cot) × AC-1, AC-5, AC-6: the rule that gives every column its width once one is dragged
// (column-sizes.ts), and what a kept text may say. Pure: no grid is drawn here. Each red twin breaks the rule or feeds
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
/** A column the person pinned to the grid's right side. */
const atEnd = (id: string, own: number): LaidColumn => ({ ...data(id, own, true), atEnd: true });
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

  // Second grading round, 2026-12-20: with many columns hidden the first two are drawn wider than 35 % of the grid. The
  // edge said one widest before the drag and another held it after, so the key for «wider» made the column narrower.
  // Swept: every set of columns a person can leave on screen, in every room, after every earlier drag, at every edge.
  const NARROW = [NUMBER, data("a", 78, true), data("b", 134, true), data("c", 100)];
  const SETS = [
    FEW,
    [...FEW, ACTIONS],
    NARROW,
    [...NARROW, ACTIONS],
    [NUMBER, data("a", 78, true)],
    [NUMBER, data("a", 78, true), data("b", 134, true), data("c", 151, true), data("d", 169)],
  ];
  const ROOMS = [300, 429, 653, 860, 1069, 1160, 1640, 2500];
  const EARLIER: ColumnWidths[] = [
    {},
    { a: 60 },
    { b: 2000 },
    { c: 60 },
    { d: 60 },
    { a: 2000, c: 60, e: 60 },
    { b: 374, c: 361 },
  ];
  const PINNED = [
    [...FEW, atEnd("e", 110)],
    [...NARROW, atEnd("e", 110), atEnd("f", 90), ACTIONS],
    [NUMBER, data("a", 78, true), atEnd("e", 110)],
  ];
  /** Where a column's edge stands on screen: frozen at the left, sliding with the grid, or held to its right side. */
  function edgeAt(
    columns: LaidColumn[],
    boxes: ReturnType<Lay>,
    id: string,
    view: [number, number],
  ) {
    const [room, scrolled] = view;
    const i = columns.findIndex((c) => c.id === id);
    const width = (list: LaidColumn[]) => list.reduce((s, c) => s + boxes.get(c.id)!.width, 0);
    if (columns[i]!.atEnd)
      return Math.min(width(columns) - scrolled, room) - width(columns.slice(i));
    return width(columns.slice(0, i + 1)) - (columns[i]!.frozen ? 0 : scrolled);
  }
  /**
   * Takes every edge as a person does: the line is held to what the edge says first, and the edge stands where it was,
   * on screen and not only in width. Near the right end too; the grid keeps its place there (`useKeptPlace`).
   */
  function sweepEdges(lay: Lay): number {
    let edges = 0;
    for (const columns of [...SETS, ...PINNED])
      for (const room of ROOMS)
        for (const dragged of EARLIER) {
          const before = lay(columns, dragged, room);
          const farOf = (boxes: ReturnType<Lay>) =>
            Math.max(0, [...boxes.values()].reduce((s, b) => s + b.width, 0) - room);
          for (const { id, resizable, atEnd: right } of columns) {
            const box = before.get(id)!;
            const where = `${id} of ${columns.length} in ${room} after ${JSON.stringify(dragged)}`;
            if (box.min > box.width || box.width > box.max)
              throw new Error(`an edge says ${box.min} ≤ ${box.width} ≤ ${box.max}: ${where}`);
            if (!resizable) continue;
            for (const by of [-2000, -20, -16, 16, 20, 2000]) {
              const held = Math.min(box.max, Math.max(box.min, box.width + by));
              const after = lay(columns, { ...dragged, [id]: Math.round(held) }, room);
              if (Math.abs(after.get(id)!.width - held) > 0.51)
                throw new Error(`let go at ${held}, landed at ${after.get(id)!.width}: ${where}`);
              // A column dragged before gives nothing up, but for the one that takes the room beside one pinned right.
              // One a narrow grid holds back may take up some of its own again.
              const beside = columns.some((c) => c.atEnd && c.resizable)
                ? columns.findLast((c) => !c.atEnd)!.id
                : null;
              for (const other of Object.keys(dragged)) {
                const was = before.get(other)?.width;
                if (was === undefined || other === id || other === beside) continue;
                if (after.get(other)!.width < was - 0.51)
                  throw new Error(
                    `${other} gave way from ${was} to ${after.get(other)!.width}: ${where}`,
                  );
              }
              for (const scrolled of [0, farOf(before)]) {
                const now = right ? Math.min(scrolled, farOf(after)) : scrolled;
                const line =
                  edgeAt(columns, before, id, [room, scrolled]) +
                  (right ? -1 : 1) * (held - box.width);
                const edge = edgeAt(columns, after, id, [room, now]);
                if (Math.abs(edge - line) > 0.51)
                  throw new Error(`line at ${line}, edge on screen at ${edge}: ${where}`);
              }
            }
            edges += 1;
          }
        }
    return edges;
  }
  it("every edge lands where it was let go and says its true limits, whatever is hidden, pinned or dragged before", () => {
    // Columns with an edge: 4 + 4 + 3 + 3 + 1 + 4 and, with some pinned right, 5 + 5 + 2, in eight rooms after seven
    // drags.
    expect(sweepEdges(layOut)).toBe(31 * 8 * 7);
  });
  it("break: a limit that forgets how wide the column is drawn, and one read off the column's own width", () => {
    const capped: Lay = (columns, dragged, room) =>
      layOut(
        columns,
        Object.fromEntries(
          Object.entries(dragged).map(([id, width]) => [
            id,
            id === "c" || room === null ? width : Math.min(width, Math.floor(room * 0.35)),
          ]),
        ),
        room,
      );
    expect(() => sweepEdges(capped)).toThrow(/^let go at \S+, landed at \S+: /);
    const upside: Lay = (columns, dragged, room) =>
      new Map(
        [...layOut(columns, dragged, room)].map(([id, b]) => [id, { ...b, max: b.width - 1 }]),
      );
    expect(() => sweepEdges(upside)).toThrow(/^an edge says /);
    // A wide first column takes from a second one dragged before.
    const greedy: Lay = (columns, dragged, room) => {
      const boxes = layOut(columns, dragged, room);
      const b = boxes.get("b");
      const wide = dragged["a"] ?? 0;
      return !b || dragged["b"] === undefined || wide <= 100 || wide === 2000
        ? boxes
        : new Map([...boxes, ["b", { ...b, min: 0, width: b.width - 5 }]]);
    };
    expect(() => sweepEdges(greedy)).toThrow(/^b gave way from \S+ to \S+: /);
    // The table no longer fills the grid: a column pinned right slides left with the one beside it.
    const unfilled: Lay = (columns, dragged, room) => {
      const boxes = layOut(columns, dragged, room);
      const beside = columns.findLast((c) => !c.atEnd)!.id;
      const want = dragged[beside];
      const box = boxes.get(beside)!;
      return want === undefined || want > box.width
        ? boxes
        : new Map([...boxes, [beside, { ...box, min: 60, width: Math.max(60, want) }]]);
    };
    expect(() => sweepEdges(unfilled)).toThrow(/^line at \S+, edge on screen at \S+: /);
  });

  it("the frozen columns never take more than 80 % of the grid, or what they take with nothing dragged", () => {
    const checkRoomLeft = (lay: Lay) => {
      for (const columns of SETS.slice(0, 4))
        for (const room of ROOMS) {
          const take = (dragged: ColumnWidths) =>
            columns
              .filter((c) => c.frozen)
              .reduce((s, c) => s + lay(columns, dragged, room).get(c.id)!.width, 0);
          const most = Math.max(room * 0.8, take({})) + 0.5;
          for (const dragged of [...EARLIER, { a: 2000, b: 2000 }, { a: 60, b: 2000 }])
            if (take(dragged) > most)
              throw new Error(`frozen columns take ${take(dragged)} of ${room}, most is ${most}`);
        }
    };
    checkRoomLeft(layOut);
    const loose: Lay = (columns, dragged, room) =>
      new Map(
        [...layOut(columns, dragged, room)].map(([id, b]) => [
          id,
          { ...b, width: Math.max(b.width, dragged[id] ?? 0) },
        ]),
      );
    expect(() => checkRoomLeft(loose)).toThrow(/^frozen columns take \S+ of /);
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
    act(() => result.current.set("Listing.subdivisionName", 210.6));
    expect(window.localStorage.getItem(columnWidthsKey("mot"))).toBe(
      '{"Listing.subdivisionName":211}',
    );
    act(() => result.current.set("Listing.subdivisionName", null));
    expect(window.localStorage.length).toBe(0);
  });

  it("a browser that refuses to read opens at the automatic widths; one that refuses to write still drags", () => {
    const { result } = renderHook(() => useColumnWidths("chan"));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    act(() => result.current.set("a", 200));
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
    act(() => result.current.set("a", 200));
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
    act(() => result.current.set("a", 200));
    expect(result.current.widths).toEqual({ a: 200 });
    act(() => result.current.set("c", 90));
    expect(result.current.widths).toEqual({ a: 200, c: 90 });
    act(() => result.current.set("a", null));
    expect(result.current.widths).toEqual({ c: 90 });
    read.mockRestore();
    expect(window.localStorage.getItem(columnWidthsKey("chi-ghi"))).toBe(before);
  });
});
