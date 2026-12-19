// Row BH-5 (bang-hang-keo-gian-cot) × AC-1, AC-3, AC-5, AC-6: what always holds when the columns of a grid are dragged,
// as written at the head of column-sizes.ts. Walked, not listed: thousands of grids drawn from a fixed seed (how many
// columns, which are hidden, pinned left or right, how wide the grid), each dragged one to six times, with the grid made
// narrower or wider and widths given back in between. After EVERY step the same checks read the result. Two grading
// rounds found cases a list by hand had missed; those two stand here by name and go through the same checks.
import { describe, expect, it } from "vitest";

import {
  layOut,
  parseWidths,
  takeEdge,
  type ColumnWidths,
  type LaidColumn,
} from "@/components/candidate/column-sizes";

type Lay = typeof layOut;
type Take = typeof takeEdge;
interface Rule {
  lay: Lay;
  take: Take;
}
const RULE: Rule = { lay: layOut, take: takeEdge };

/** mulberry32: the same numbers on every machine. */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Step = { id: string; by: number } | { back: string } | { room: number };
interface Walk {
  columns: LaidColumn[];
  room: number;
  steps: Step[];
}

const column = (id: string, own: number, place: "left" | "free" | "right", min = 60) => ({
  id,
  own,
  min: Math.min(min, own),
  frozen: place !== "free",
  atEnd: place === "right",
  resizable: true,
});
const fixed = (id: string, own: number, atEnd: boolean) => ({
  ...column(id, own, atEnd ? "right" : "left", 0),
  resizable: false,
});

/** A grid a person can leave on screen: 14 columns at most, some hidden, some pinned, and what they do to it. */
function grid(seed: number): Walk {
  const next = seeded(seed);
  const int = (from: number, to: number) => from + Math.floor(next() * (to - from + 1));
  const shown = int(1, 14);
  const left = int(0, Math.min(4, shown));
  const right = int(0, Math.min(2, shown - left)) * int(0, 1);
  const data = Array.from({ length: shown }, (_, i) =>
    column(
      `c${i}`,
      int(64, 260),
      i < left ? "left" : i >= shown - right ? "right" : "free",
      int(48, 96),
    ),
  );
  const columns = [fixed("#", int(36, 56), false), ...data];
  if (next() < 0.4) columns.push(fixed("…", 44, true));
  const steps: Step[] = [];
  for (let drags = int(1, 6); drags > 0; drags -= 1) {
    const id = data[int(0, shown - 1)]!.id;
    const by = [16, -16, 2000, -2000, int(-400, 400), int(-60, 60)][int(0, 5)]!;
    steps.push({ id, by });
    const then = next();
    if (then < 0.2) steps.push({ room: int(300, 2500) });
    else if (then < 0.3) steps.push({ back: data[int(0, shown - 1)]!.id });
  }
  return { columns, room: int(300, 2500), steps };
}

const sum = (list: readonly LaidColumn[], boxes: ReturnType<Lay>) =>
  list.reduce((total, c) => total + boxes.get(c.id)!.width, 0);

/** Where both sides of a column stand on screen, with the grid scrolled so far. */
function sides(walk: Walk, boxes: ReturnType<Lay>, id: string, room: number, scrolled: number) {
  const i = walk.columns.findIndex((c) => c.id === id);
  const { atEnd, frozen } = walk.columns[i]!;
  const right = atEnd
    ? Math.min(sum(walk.columns, boxes) - scrolled, room) - sum(walk.columns.slice(i + 1), boxes)
    : sum(walk.columns.slice(0, i + 1), boxes) - (frozen ? 0 : scrolled);
  return { left: right - boxes.get(id)!.width, right };
}

interface Seen {
  drags: number;
  moved: number;
  others: number;
  stopped: number;
  backs: number;
  resizes: number;
  heldBack: number;
  /** The one exception, see `onlyHeldBack`. */
  keptAsDrawn: number;
  full: number;
  filled: number;
}

/** Walks one grid and throws at the first thing that does not hold, naming it. */
function follow({ lay, take }: Rule, walk: Walk, seen: Seen): void {
  const { columns } = walk;
  const ids = columns.filter((c) => c.resizable).map((c) => c.id);
  let room = walk.room;
  let kept: ColumnWidths = {};
  let before = lay(columns, kept, room);
  walk.steps.forEach((step, n) => {
    const at = `step ${n + 1} ${JSON.stringify(step)}, grid ${room}`;
    const dragged = ids.filter((id) => kept[id] !== undefined);
    const others = (but: string, after: ReturnType<Lay>) => {
      for (const id of dragged)
        if (id !== but && Math.abs(after.get(id)!.width - before.get(id)!.width) > 0.001)
          throw new Error(
            `${id} dragged before went from ${before.get(id)!.width} to ${after.get(id)!.width}: ${at}`,
          );
      seen.others += dragged.filter((id) => id !== but).length;
    };
    /**
     * What is kept for a column changes by its own edge. One exception, and no other: a column the narrow grid holds
     * back (AC-6) would take up its own width again as another edge leaves room (against AC-1), so it keeps what is on
     * screen. Counted, so the exception hides nothing else.
     */
    const was = kept;
    const onlyHeldBack = (but: string) => {
      for (const id of dragged) {
        if (id === but || kept[id] === was[id]) continue;
        const drawn = before.get(id)!.width;
        if (drawn >= was[id]! || kept[id] !== drawn)
          throw new Error(`${id} keeps ${kept[id]} for ${was[id]}, drawn at ${drawn}: ${at}`);
        seen.keptAsDrawn += 1;
      }
    };
    let after: ReturnType<Lay>;
    if ("room" in step) {
      room = step.room;
      after = lay(columns, kept, room);
      for (const id of dragged) if (after.get(id)!.width !== kept[id]) seen.heldBack += 1;
      seen.resizes += 1;
    } else if ("back" in step) {
      kept = take(columns, kept, room, step.back, null);
      after = lay(columns, kept, room);
      if (kept[step.back] !== undefined) throw new Error(`${step.back} kept a width: ${at}`);
      others(step.back, after);
      onlyHeldBack(step.back);
      seen.backs += 1;
    } else {
      const { id, by } = step;
      const box = before.get(id)!;
      const held = Math.min(box.max, Math.max(box.min, box.width + by));
      kept = take(columns, kept, room, id, held);
      after = lay(columns, kept, room);
      // Whole pixels are kept, so an edge may stand one off; AC-1 allows two.
      if (Math.abs(after.get(id)!.width - held) > 1)
        throw new Error(`${id} let go at ${held}, drawn at ${after.get(id)!.width}: ${at}`);
      others(id, after);
      onlyHeldBack(id);
      const i = columns.findIndex((c) => c.id === id);
      for (const c of box.atEnd ? columns.slice(i + 1) : columns.slice(0, i))
        if (Math.abs(after.get(c.id)!.width - before.get(c.id)!.width) > 0.001)
          throw new Error(`${c.id} on the still side of the edge moved: ${at}`);
      // Columns that together outgrow the grid have no room to share: the ones nobody dragged stay at their own width.
      const full = [before, after].every((boxes) =>
        columns.every((c) => !dragged.concat(id).includes(c.id) || boxes.get(c.id)!.width >= c.own),
      );
      if (full && columns.reduce((s, c) => s + c.own, 0) >= room) {
        for (const c of columns)
          if (c.id !== id && !dragged.includes(c.id) && after.get(c.id)!.width !== c.own)
            throw new Error(`${c.id}, never dragged, left its own width: ${at}`);
        seen.full += 1;
      }
      const far = (boxes: ReturnType<Lay>) => Math.max(0, sum(columns, boxes) - room);
      for (const scrolled of [0, far(before)]) {
        const side = box.atEnd ? "left" : "right";
        const line =
          sides(walk, before, id, room, scrolled)[side] +
          (box.atEnd ? box.width - held : held - box.width);
        // At the right end a narrower table ends short of the grid's side, and the grid keeps its place (useKeptPlace).
        const now = columns[i]!.atEnd ? Math.min(scrolled, far(after)) : scrolled;
        const edge = sides(walk, after, id, room, now)[side];
        if (Math.abs(edge - line) > 2)
          throw new Error(`edge of ${id} at ${edge}, line stopped at ${line}: ${at}`);
      }
      seen.drags += 1;
      if (Math.abs(held - box.width) > 1) seen.moved += 1;
      if (held !== box.width + by) seen.stopped += 1;
    }
    const frozen = columns.filter((c) => c.frozen);
    const most = Math.max(room * 0.8, sum(frozen, lay(columns, {}, room)));
    if (sum(frozen, after) > most + 0.01)
      throw new Error(`frozen columns take ${sum(frozen, after)}, most is ${most}: ${at}`);
    for (const c of columns) {
      const { min, width, max } = after.get(c.id)!;
      if (!(min <= width && width <= max))
        throw new Error(`edge of ${c.id} says ${min} ≤ ${width} ≤ ${max}: ${at}`);
    }
    // The room a drag leaves goes to the scrolling columns on its right nobody dragged; it is empty only without one.
    const last = columns.findLast((c) => !c.frozen);
    if (last && kept[last.id] === undefined) {
      if (sum(columns, after) < room - 0.5)
        throw new Error(`${room - sum(columns, after)} px left empty beside ${last.id}: ${at}`);
      seen.filled += 1;
    }
    for (const [id, width] of Object.entries(kept))
      if (!Number.isInteger(width)) throw new Error(`${id} keeps ${width}, no whole pixels: ${at}`);
    const again = lay(columns, parseWidths(JSON.stringify(kept)), room);
    if (JSON.stringify([...again]) !== JSON.stringify([...after]))
      throw new Error(`the page opened again draws other widths: ${at}`);
    before = after;
  });
}

const WALKS = 6000;
function walkAll(rule: Rule): Seen {
  const seen = none();
  for (let seed = 1; seed <= WALKS; seed += 1) {
    const walk = grid(seed);
    try {
      follow(rule, walk, seen);
    } catch (error) {
      const shape = walk.columns.map(
        (c) => `${c.id}:${c.own}${c.atEnd ? "R" : c.frozen ? "L" : ""}`,
      );
      throw new Error(
        `${(error as Error).message} [seed ${seed}; ${walk.room}; ${shape.join(" ")}; ${JSON.stringify(walk.steps)}]`,
        { cause: error },
      );
    }
  }
  return seen;
}

const PLAIN = [fixed("#", 40, false), column("can", 78, "left"), column("toa", 134, "left")];
/** What the third grading round found, step by step, on the widths of Bảng hàng. */
const FOUND: Record<string, Walk> = {
  "a scrolling column dragged past 640 px, then one on its left made wider": {
    columns: [...PLAIN, column("gia", 100, "free")],
    room: 1640,
    steps: [
      { id: "toa", by: -300 },
      { id: "gia", by: -16 },
      { id: "toa", by: 100 },
    ],
  },
  "a column pinned right dragged to its widest, then Căn to its own": {
    columns: [
      ...PLAIN,
      column("du-an", 120, "free"),
      column("phan-khu", 110, "free"),
      column("trang-thai", 130, "free"),
      column("gia", 150, "right"),
    ],
    room: 1160,
    steps: [
      { id: "gia", by: 2000 },
      { id: "can", by: 2000 },
    ],
  },
  "a third column pinned left and dragged, then Căn to its widest": {
    columns: [...PLAIN, column("gia", 120, "left"), column("phap-ly", 110, "free")],
    room: 1160,
    steps: [
      { id: "gia", by: 130 },
      { id: "can", by: 2000 },
    ],
  },
  "a grid that narrowed, then one frozen column made narrower and wider again": {
    columns: [...PLAIN, column("gia", 110, "left"), column("phap-ly", 110, "free")],
    room: 1160,
    steps: [
      { id: "can", by: 200 },
      { id: "toa", by: 80 },
      { room: 653 },
      { id: "can", by: -16 },
      { id: "can", by: 16 },
    ],
  },
};

const none = (): Seen => ({
  drags: 0,
  moved: 0,
  others: 0,
  stopped: 0,
  backs: 0,
  resizes: 0,
  heldBack: 0,
  keptAsDrawn: 0,
  full: 0,
  filled: 0,
});

describe("what always holds when columns are dragged (AC-1, AC-3, AC-5, AC-6)", () => {
  it.each(Object.entries(FOUND))("%s", (_, walk) => {
    const seen = none();
    follow(RULE, walk, seen);
    expect(seen.drags).toBe(walk.steps.filter((step) => "id" in step).length);
  });

  it("thousands of grids, every step of every walk; and the walks do meet what the checks speak of", () => {
    const seen = walkAll(RULE);
    const { drags, backs, resizes, keptAsDrawn, ...met } = seen;
    console.log(
      `the one exception: ${keptAsDrawn} of ${seen.others} dragged columns beside an edge`,
    );
    expect(keptAsDrawn).toBe(1);
    expect({ drags, backs, resizes }).toEqual({ drags: 21_259, backs: 2_121, resizes: 4_237 });
    for (const [what, times] of Object.entries(met)) expect(times, what).toBeGreaterThan(500);
  });

  // Each twin breaks the rule one way; the same walk must name it.
  const lay = (change: (boxes: ReturnType<Lay>, args: Parameters<Lay>) => void): Rule => ({
    ...RULE,
    lay: (...args) => {
      const boxes = layOut(...args);
      change(boxes, args);
      return boxes;
    },
  });
  /** Keeps the dragged column alone, as it was let go. */
  const plain: Rule = {
    ...RULE,
    take: (_, dragged, __, id, width) => {
      const { [id]: ___, ...rest } = dragged;
      return width === null ? rest : { ...rest, [id]: Math.round(width) };
    },
  };
  it("break: a limit that does not look at the other dragged columns", () => {
    const blind = lay((boxes, [columns, , room]) => {
      for (const c of columns)
        if (c.frozen && c.resizable && room !== null) {
          const box = boxes.get(c.id)!;
          box.max = Math.max(box.max, Math.floor(room * 0.35));
        }
    });
    blind.take = plain.take;
    const pinned = FOUND["a column pinned right dragged to its widest, then Căn to its own"]!;
    expect(() => follow(blind, pinned, none())).toThrow(/^gia dragged before went from /);
    expect(() => walkAll(blind)).toThrow(/ dragged before went from | let go at /);
  });
  it("break: a widest that another column's drag moves", () => {
    const shared = lay((boxes, [columns, dragged, room]) => {
      for (const c of columns) {
        const box = boxes.get(c.id)!;
        if (c.frozen || dragged[c.id] === undefined || box.width <= 640) continue;
        const { [c.id]: _, ...rest } = dragged;
        box.width = Math.min(
          box.width,
          Math.max(640, layOut(columns, rest, room).get(c.id)!.width),
        );
      }
    });
    const wide = FOUND["a scrolling column dragged past 640 px, then one on its left made wider"]!;
    expect(() => follow(shared, wide, none())).toThrow(/^gia dragged before went from 750 to 666/);
    expect(() => walkAll(shared)).toThrow(/ dragged before went from /);
  });
  it("break: a column held back by a narrow grid that takes up its own again at another's drag", () => {
    const narrowed =
      FOUND["a grid that narrowed, then one frozen column made narrower and wider again"]!;
    expect(() => follow(plain, narrowed, none())).toThrow(/^toa dragged before went from /);
    expect(() => walkAll(plain)).toThrow(/ dragged before went from /);
  });
  it("break: an edge off the line, a column on its left that moves, a limit passed, room left empty, a page that forgets", () => {
    const short: Rule = {
      ...RULE,
      take: (columns, dragged, room, id, width) =>
        takeEdge(columns, dragged, room, id, width && width + 5),
    };
    expect(() => walkAll(short)).toThrow(/^\S+ let go at /);
    const parts: Rule = {
      ...RULE,
      take: (columns, dragged, room, id, width) => ({
        ...takeEdge(columns, dragged, room, id, width),
        ...(width === null ? {} : { [id]: width + 0.25 }),
      }),
    };
    expect(() => walkAll(parts)).toThrow(/ keeps \S+, no whole pixels: /);
    const sliding = lay((boxes, [columns, dragged]) => {
      const first = columns.find((c) => c.resizable && dragged[c.id] === undefined);
      if (first) boxes.get(first.id)!.width += Object.keys(dragged).length;
    });
    expect(() => walkAll(sliding)).toThrow(/ on the still side of the edge moved: /);
    const loose = lay((boxes, [columns, dragged]) => {
      for (const c of columns)
        if (c.frozen && dragged[c.id]! > boxes.get(c.id)!.width)
          Object.assign(boxes.get(c.id)!, { width: dragged[c.id], max: 5000 });
    });
    expect(() => walkAll(loose)).toThrow(/^frozen columns take /);
    const empty = lay((boxes, [columns, dragged, room]) => {
      const last = columns.findLast((c) => !c.frozen);
      if (last && Object.keys(dragged).length > 0 && sum(columns, boxes) < room! + 1)
        boxes.get(last.id)!.width = last.own;
    });
    expect(() => walkAll(empty)).toThrow(/ px left empty beside /);
    let calls = 0;
    const forgets = lay((boxes) => {
      calls += 1;
      for (const box of boxes.values()) box.max += calls;
    });
    expect(() => walkAll(forgets)).toThrow(/^the page opened again draws other widths: /);
  });
  it("break: a width that cannot be given back, a share nobody may have, an edge on the wrong side, limits that cross", () => {
    const sticky: Rule = {
      ...RULE,
      take: (columns, dragged, room, id, width) =>
        width === null ? dragged : takeEdge(columns, dragged, room, id, width),
    };
    expect(() => walkAll(sticky)).toThrow(/^\S+ kept a width: .* \[seed \d+; \d+; /);
    const rewrites: Rule = {
      lay: (columns, dragged, room) =>
        layOut(
          columns,
          Object.fromEntries(Object.entries(dragged).map(([k, v]) => [k, v % 5000])),
          room,
        ),
      take: (columns, dragged, room, id, width) =>
        Object.fromEntries(
          Object.entries(takeEdge(columns, dragged, room, id, width)).map(([k, v]) => [
            k,
            k === id ? v : v + 5000,
          ]),
        ),
    };
    expect(() => walkAll(rewrites)).toThrow(/^\S+ keeps \S+ for \S+, drawn at \S+: /);
    const greedy = lay((boxes, [columns, dragged, room]) => {
      const last = columns.findLast((c) => !c.frozen && dragged[c.id] === undefined);
      if (!last || Object.keys(dragged).length === 0) return;
      if (columns.reduce((s, c) => s + c.own, 0) < room!) return;
      const box = boxes.get(last.id)!;
      Object.assign(box, { width: box.width + 3, max: box.max + 3 });
    });
    const wide: Walk = {
      columns: [...PLAIN, column("du-an", 700, "free"), column("phap-ly", 700, "free")],
      room: 1160,
      steps: [
        { id: "du-an", by: 50 },
        { id: "toa", by: 20 },
      ],
    };
    expect(() => follow(RULE, wide, none())).not.toThrow();
    expect(() => follow(greedy, wide, none())).toThrow(/^\S+, never dragged, left its own width: /);
    const held = lay((boxes, [columns]) => {
      for (const c of columns) boxes.get(c.id)!.atEnd = c.atEnd;
    });
    expect(() => walkAll(held)).toThrow(/^edge of \S+ at \S+, line stopped at \S+: /);
    const crossed = lay((boxes, [, dragged]) => {
      if (Object.keys(dragged).length > 0) for (const box of boxes.values()) box.min = box.max + 1;
    });
    expect(() => walkAll(crossed)).toThrow(/^edge of \S+ says \S+ ≤ \S+ ≤ \S+: /);
  });
});
