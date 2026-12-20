// Row BH-5 (bang-hang-keo-gian-cot) × AC-1, AC-2, AC-3, AC-5, AC-6: what always holds when the columns of a grid are
// dragged, as written at the head of column-sizes.ts. Walked, not listed: thousands of grids drawn from a fixed seed (how
// many columns, how wide, which are pinned left or right, how wide the grid), each dragged one to six times, by mouse and
// by key, with the grid made narrower or wider, columns hidden, shown and pinned, and widths given back in between.
// After EVERY step the same checks read the result, and no step is let off one. Three grading rounds and a reading of
// this code found cases a list by hand had missed; those stand here by name and go through the same checks.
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
function seeded(seed: number): (from: number, to: number) => number {
  let a = seed;
  return (from, to) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return from + Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (to - from + 1));
  };
}

type Place = "left" | "free" | "right";
type Key = "ArrowLeft" | "ArrowRight" | "Home" | "End";
type Step =
  | { id: string; by: number } // the mouse takes the edge and lets go
  | { id: string; key: Key }
  | { back: string } // Enter, or a double click
  | { room: number }
  | { hide: string } // or shown again
  | { pin: string; to: Place };
interface Walk {
  columns: LaidColumn[];
  room: number;
  steps: Step[];
}

const column = (id: string, own: number, place: Place, min = 60): LaidColumn => ({
  id,
  own,
  min: Math.min(min, own),
  frozen: place !== "free",
  atEnd: place === "right",
  resizable: true,
});
const fixed = (id: string, own: number, atEnd: boolean): LaidColumn => ({
  ...column(id, own, atEnd ? "right" : "left", 0),
  resizable: false,
});

/** Any grid a person can leave on screen, and what they do to it. */
function grid(seed: number): Walk {
  const int = seeded(seed);
  const shown = int(1, 14);
  const left = int(0, Math.min(4, shown));
  const right = int(0, 1) * int(0, Math.min(2, shown - left));
  const wide = int(0, 9) === 0 ? 700 : 260; // now and then a column wider than 640 px by itself
  const data = Array.from({ length: shown }, (_, i) =>
    column(
      `c${i}`,
      int(64, wide),
      i < left ? "left" : i >= shown - right ? "right" : "free",
      int(48, 96),
    ),
  );
  const columns = [fixed("#", int(36, 56), false), ...data];
  if (int(0, 9) < 4) columns.push(fixed("…", 44, true));
  const room = () => (int(0, 9) === 0 ? int(200, 4000) : int(300, 2500));
  const any = () => data[int(0, shown - 1)]!.id;
  const steps: Step[] = [];
  for (let drags = int(1, 6); drags > 0; drags -= 1) {
    const id = any();
    if (int(0, 3) === 0)
      steps.push({ id, key: (["ArrowLeft", "ArrowRight", "Home", "End"] as const)[int(0, 3)]! });
    else
      steps.push({
        id,
        by: [16, -16, 2000, -2000, int(-400, 400), int(-60, 60), 0][int(0, 6)]!,
      });
    const then = int(0, 19);
    if (then < 4) steps.push({ room: room() });
    else if (then < 8) steps.push({ back: int(0, 2) > 0 ? id : any() });
    else if (then < 10) steps.push({ hide: any() });
    else if (then === 10)
      steps.push({ pin: any(), to: (["left", "free", "right"] as const)[int(0, 2)]! });
  }
  return { columns, room: room(), steps };
}

/** Walks aimed at the place where AC-1 and AC-6 meet: frozen columns dragged wide, a grid that narrows, then drags. */
function narrowed(seed: number): Walk {
  const int = seeded(seed);
  const left = int(2, 4);
  const data = Array.from({ length: left + int(1, 5) }, (_, i) =>
    column(`c${i}`, int(64, 180), i < left ? "left" : "free", int(48, 64)),
  );
  const columns = [fixed("#", 44, false), ...data];
  if (int(0, 1) === 1) columns.push(fixed("…", 44, true));
  const wide = int(1400, 2500);
  const then = Array.from({ length: int(1, 4) }, (): Step => {
    const id = `c${int(0, left - 1)}`;
    return int(0, 3) === 0 ? { back: id } : { id, by: [16, -16, int(-300, 300)][int(0, 2)]! };
  });
  return {
    columns,
    room: wide,
    steps: [
      { id: "c0", by: int(100, 500) },
      { id: "c1", by: int(100, 500) },
      { room: int(400, 800) },
      ...then,
      { room: wide },
    ],
  };
}

const sum = (list: readonly number[]) => list.reduce((total, n) => total + n, 0);
type Boxes = ReturnType<Lay>;
const widthOf = (list: readonly LaidColumn[], boxes: Boxes) =>
  sum(list.map((c) => boxes.get(c.id)!.width));
const apart = (a: number, b: number, by = 0.01) => Math.abs(a - b) > by;

/** Where both sides of a column stand on screen, with the grid scrolled so far. */
function sides(
  columns: readonly LaidColumn[],
  boxes: Boxes,
  id: string,
  room: number,
  scrolled: number,
) {
  const i = columns.findIndex((c) => c.id === id);
  const { atEnd, frozen } = columns[i]!;
  const right = atEnd
    ? Math.min(widthOf(columns, boxes) - scrolled, room) - widthOf(columns.slice(i + 1), boxes)
    : widthOf(columns.slice(0, i + 1), boxes) - (frozen ? 0 : scrolled);
  return { left: right - boxes.get(id)!.width, right };
}

/** How wide AC-6 lets a column go beside the others as they stand, worked out here by itself. */
function widest(columns: readonly LaidColumn[], boxes: Boxes, id: string, room: number): number {
  const mine = columns.find((c) => c.id === id)!;
  const ratio = Math.max(1, room / sum(columns.map((c) => c.own)));
  const now = boxes.get(id)!.width;
  if (!mine.frozen) return Math.max(640, now);
  const frozen = columns.filter((c) => c.frozen);
  const all = Math.max(room * 0.8, sum(frozen.map((c) => c.own * ratio)));
  // A frozen column made narrower keeps the room of its automatic width: it may ask for it back.
  const others = frozen.filter((c) => c.id !== id);
  const beside = sum(others.map((c) => Math.max(boxes.get(c.id)!.width, c.own * ratio)));
  const most = Math.floor(Math.min(640, room * 0.35, all - beside) + 0.001);
  return Math.max(most, Math.floor(mine.own * ratio), now);
}

const none = () => ({
  mouse: 0,
  keys: 0,
  backs: 0,
  resizes: 0,
  hides: 0,
  pins: 0,
  still: 0, // an edge let go where it stood
  moved: 0,
  stopped: 0, // an edge its limit stopped
  others: 0, // other dragged columns read beside an edge
  heldBack: 0, // of them, those a narrow grid held back just then
  outgrown: 0, // undragged columns read while the table outgrew the grid
  filled: 0,
  shared: 0, // a scrolling column given back, read against its neighbours
  untouched: 0, // the last dragged column given back
  returned: 0, // a grid as it was before, drawn as it was before
});
type Seen = ReturnType<typeof none>;

/** Walks one grid and throws at the first thing that does not hold, naming it. */
function follow({ lay, take }: Rule, walk: Walk, seen: Seen): void {
  let all = walk.columns;
  let room = walk.room;
  let kept: ColumnWidths = {};
  const hidden = new Set<string>();
  /** What the person asked for: only their own hand on a column changes it. */
  const asked = new Map<string, number>();
  let drawnAs = new Map<string, Boxes>();
  const shown = () => {
    const place = (c: LaidColumn) => (c.atEnd ? 2 : c.frozen ? 0 : 1);
    return all
      .filter((c) => !hidden.has(c.id))
      .sort((a, b) => place(a) - place(b) || Number(a.id === "…") - Number(b.id === "…"));
  };
  let columns = shown();
  let before = lay(columns, kept, room);

  walk.steps.forEach((step, n) => {
    const at = `step ${n + 1} ${JSON.stringify(step)}, grid ${room}`;
    const id = "id" in step ? step.id : "back" in step ? step.back : null;
    if (id !== null && hidden.has(id)) return;
    const total = widthOf(columns, before);
    const held = new Map([...asked].filter(([c]) => before.get(c) && before.get(c)!.width < asked.get(c)!)); // prettier-ignore
    let after: Boxes;

    if (id === null) {
      if ("room" in step) {
        room = step.room;
        seen.resizes += 1;
      } else if ("hide" in step) {
        if (hidden.has(step.hide)) hidden.delete(step.hide);
        else if (columns.filter((c) => c.resizable).length > 1) hidden.add(step.hide);
        seen.hides += 1;
      } else if ("pin" in step) {
        all = all.map((c) =>
          c.id === step.pin ? { ...c, frozen: step.to !== "free", atEnd: step.to === "right" } : c,
        );
        seen.pins += 1;
      }
      columns = shown();
      after = lay(columns, kept, room);
      const same = drawnAs.get(JSON.stringify([columns, room]));
      if (same) {
        for (const c of columns)
          if (apart(after.get(c.id)!.width, same.get(c.id)!.width))
            throw new Error(`${c.id} came back at another width than it was left: ${at}`);
        seen.returned += 1;
      }
    } else {
      const box = before.get(id)!;
      let want: number | null = null;
      if ("key" in step) {
        const key = { ArrowLeft: box.width - 16, ArrowRight: box.width + 16, Home: 0, End: 9999 };
        want = Math.min(box.max, Math.max(box.min, key[step.key]));
        seen.keys += 1;
      } else if ("by" in step) {
        want = Math.min(box.to, Math.max(box.from, box.width + step.by));
        seen.mouse += 1;
        if (want !== box.width + step.by) seen.stopped += 1;
      } else seen.backs += 1;
      kept = take(columns, kept, room, id, want);
      after = lay(columns, kept, room);
      const now = after.get(id)!.width;
      const gave = want === null && asked.delete(id);
      if (want === null) {
        if (kept[id] !== undefined) throw new Error(`${id} kept a width: ${at}`);
      } else {
        // Whole pixels are kept, so an edge may stand one off; AC-1 allows two.
        if (apart(now, want, 1)) throw new Error(`${id} let go at ${want}, drawn at ${now}: ${at}`);
        if (apart(want, box.width, 0.5)) {
          asked.set(id, kept[id]!);
          seen.moved += 1;
        } else seen.still += 1;
      }

      // With the last dragged one given back nothing is kept: the whole grid stands as nobody ever touched it.
      const untouched = gave && asked.size === 0;
      if (untouched) {
        if (Object.keys(kept).length > 0)
          throw new Error(`nothing is dragged, yet ${JSON.stringify(kept)} stays: ${at}`);
        seen.untouched += 1;
      }

      // Every other column, one by one. Those nobody dragged may change only to give or take the room of the grid.
      const i = columns.findIndex((c) => c.id === id);
      const atEnd = columns[i]!.atEnd;
      const beside = columns.findLast((c) => !c.atEnd);
      const full = total > room - 0.5 && widthOf(columns, after) > room - 0.5;
      const overflows = total > room + 0.5 && widthOf(columns, after) > room + 0.5;
      columns.forEach((c, j) => {
        if (j === i) return;
        const [was, is] = [before.get(c.id)!.width, after.get(c.id)!.width];
        if (asked.has(c.id)) {
          if (apart(was, is))
            throw new Error(`${c.id} dragged before went from ${was} to ${is}: ${at}`);
          seen.others += 1;
          if (held.has(c.id)) seen.heldBack += 1;
        } else if (apart(was, is) && !untouched) {
          if (c.frozen || (atEnd ? c !== beside : j < i))
            throw new Error(`${c.id} on the still side of the edge moved: ${at}`);
          if (overflows)
            throw new Error(`${c.id} went from ${was} to ${is} with no room to share: ${at}`);
          if (want !== null && full && now > box.width && is > was)
            throw new Error(`${c.id} grew beside a column that grew: ${at}`);
        }
        if (overflows && !asked.has(c.id)) seen.outgrown += 1;
      });

      // Given back, a scrolling column stands at its automatic width: the same share as the others on its right.
      const given = columns[i]!;
      if (gave && !given.frozen && asked.size > 0 && total <= room + 0.5) {
        const share = now / given.own;
        for (const c of columns.slice(i).filter((c) => !c.frozen && !asked.has(c.id)))
          if (apart(after.get(c.id)!.width, c.own * share))
            throw new Error(
              `${c.id} takes ${after.get(c.id)!.width}, beside ${id} its share is ${c.own * share}: ${at}`,
            );
        seen.shared += 1;
      }

      if ("by" in step) {
        const far = (boxes: Boxes) => Math.max(0, widthOf(columns, boxes) - room);
        for (const scrolled of [0, far(before)]) {
          const side = box.atEnd ? "left" : "right";
          const line =
            sides(columns, before, id, room, scrolled)[side] +
            (box.atEnd ? box.width - want! : want! - box.width);
          // At the right end a narrower table ends short of the grid's side, and the grid keeps its place (useKeptPlace).
          const still = atEnd ? Math.min(scrolled, far(after)) : scrolled;
          const edge = sides(columns, after, id, room, still)[side];
          if (Math.abs(edge - line) > 2)
            throw new Error(`edge of ${id} at ${edge}, line stopped at ${line}: ${at}`);
        }
      }
    }

    // What a person asked for is kept, whatever else was dragged and however narrow the grid was (AC-6).
    for (const [c, width] of asked)
      if (kept[c] !== width)
        throw new Error(`${c} was dragged to ${width}, ${kept[c]} is kept: ${at}`);

    const frozen = columns.filter((c) => c.frozen);
    const most = Math.max(room * 0.8, widthOf(frozen, lay(columns, {}, room)));
    if (widthOf(frozen, after) > most + 0.01)
      throw new Error(`frozen columns take ${widthOf(frozen, after)}, most is ${most}: ${at}`);
    for (const c of columns) {
      const { min, from, width, to, max } = after.get(c.id)!;
      if (!(min <= from && from <= width && width <= to && to <= max))
        throw new Error(`edge of ${c.id} says ${min} ≤ ${from} ≤ ${width} ≤ ${to} ≤ ${max}: ${at}`);
      if (!c.resizable) continue;
      if (apart(max, widest(columns, after, c.id, room), 1) || min !== Math.min(c.min, width))
        throw new Error(
          `${c.id} may go from ${min} to ${max}, the rule says ${c.min} to ${widest(columns, after, c.id, room)}: ${at}`,
        );
      // The mouse stops short of that at one place only: where a column pinned right has its edge change sides.
      if (!c.atEnd && (from !== min || to !== max))
        throw new Error(`the mouse takes ${c.id} from ${from} to ${to} only: ${at}`);
    }
    // The room a drag leaves goes to the scrolling columns on its right nobody dragged; it is empty only without one.
    const last = columns.findLast((c) => !c.frozen);
    if (last && !asked.has(last.id)) {
      const empty = room - widthOf(columns, after);
      if (empty > 0.5) throw new Error(`${empty} px left empty beside ${last.id}: ${at}`);
      seen.filled += 1;
    }
    for (const [name, width] of Object.entries(kept))
      if (!name.startsWith("=") && !Number.isInteger(width))
        throw new Error(`${name} keeps ${width}, no whole pixels: ${at}`);
    const again = lay(columns, parseWidths(JSON.stringify(kept)), room);
    if (JSON.stringify([...again]) !== JSON.stringify([...after]))
      throw new Error(`the page opened again draws other widths: ${at}`);
    if (id !== null) drawnAs = new Map();
    drawnAs.set(JSON.stringify([columns, room]), after);
    before = after;
  });
}

const WALKS = 6000;
const AIMED = 2000;
function walkAll(rule: Rule): Seen {
  const seen = none();
  for (let seed = 1; seed <= WALKS + AIMED; seed += 1) {
    const walk = seed <= WALKS ? grid(seed) : narrowed(seed);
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
/** What grading and reading found, step by step, on the widths of Bảng hàng. */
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
  "a grid that narrowed, then one frozen column made narrower, and the grid wide again": {
    columns: [...PLAIN, column("gia", 110, "left"), column("phap-ly", 110, "free")],
    room: 1160,
    steps: [
      { id: "can", by: 200 },
      { id: "toa", by: 80 },
      { room: 653 },
      { id: "can", by: -16 },
      { id: "can", by: 16 },
      { back: "can" },
      { room: 1160 },
    ],
  },
  "two frozen columns dragged wide, a grid that narrowed, one given back, and the grid wide again":
    {
      columns: [
        ...PLAIN,
        column("du-an", 400, "free"),
        column("phan-khu", 500, "free"),
        fixed("…", 44, true),
      ],
      room: 1160,
      steps: [
        { id: "can", by: 2000 },
        { id: "toa", by: 269 },
        { room: 768 },
        { back: "can" },
        { room: 1160 },
      ],
    },
  "a table that outgrew the grid, then a column on the left made wider and narrower": {
    columns: [
      ...PLAIN,
      column("du-an", 169, "free"),
      column("phan-khu", 151, "free"),
      column("trang-thai", 143, "free"),
      column("gia", 98, "free"),
    ],
    room: 1160,
    steps: [
      { id: "gia", by: 461 },
      { id: "du-an", by: 160 },
      { id: "du-an", by: -340 },
    ],
  },
  "a column pinned right taken to its narrowest by key, past the place its edge changes sides": {
    columns: [...PLAIN, column("du-an", 900, "free"), column("gia", 98, "right")],
    room: 1160,
    steps: [
      { id: "gia", by: -200 },
      { id: "du-an", by: -400 },
      { id: "gia", key: "Home" },
    ],
  },
};
const found = (name: string) => Object.entries(FOUND).find(([key]) => key.startsWith(name))![1];

describe("what always holds when columns are dragged (AC-1, AC-2, AC-3, AC-5, AC-6)", () => {
  it.each(Object.entries(FOUND))("%s", (_, walk) => {
    const seen = none();
    follow(RULE, walk, seen);
    expect(seen.mouse + seen.keys + seen.backs + seen.resizes).toBe(walk.steps.length);
  });

  it("thousands of grids, every step of every walk; and the walks do meet what the checks speak of", () => {
    const seen = walkAll(RULE);
    console.log(`walked: ${JSON.stringify(seen)}`);
    for (const [what, times] of Object.entries(seen)) expect(times, what).toBeGreaterThan(200);
  });
});

// Each twin breaks the rule one way; the same walks must name it.
describe("break: the walks go red", () => {
  const lay = (change: (boxes: Boxes, args: Parameters<Lay>) => void): Rule => ({
    ...RULE,
    lay: (...args) => {
      const boxes = layOut(...args);
      change(boxes, args);
      return boxes;
    },
  });
  const take = (change: (next: Record<string, number>, args: Parameters<Take>) => void): Rule => ({
    ...RULE,
    take: (...args) => {
      const next = { ...takeEdge(...args) };
      change(next, args);
      return next;
    },
  });
  /** Only the dragged widths are kept, not what stood on screen. */
  const plain = take((next) => {
    for (const key of Object.keys(next)) if (key.startsWith("=")) delete next[key];
  });
  const on = (rule: Rule, name: string) => () => follow(rule, found(name), none());

  it("a later drag changes a column dragged before", () => {
    expect(on(plain, "a scrolling column")).toThrow(/^gia let go at 750\.\S+, drawn at 640: /);
    expect(on(plain, "two frozen columns")).toThrow(/^toa dragged before went from /);
    expect(() => walkAll(plain)).toThrow(/ \[seed \d+; \d+; /);
  });
  it("a drag shares out room there is none of", () => {
    expect(on(plain, "a table that outgrew")).toThrow(
      /^phan-khu went from \S+ to \S+ with no room to share: /,
    );
  });
  it("a drag in a narrow grid writes over what was asked for", () => {
    const over = take((next, [columns, dragged, room, id]) => {
      const boxes = layOut(columns, dragged, room);
      for (const c of columns)
        if (c.id !== id && next[c.id] !== undefined) next[c.id] = boxes.get(c.id)!.width;
    });
    expect(on(over, "two frozen columns")).toThrow(/^toa was dragged to 403, \S+ is kept: /);
  });
  it("limits that are too tight, too loose, or not the same for the mouse", () => {
    for (const [name, change] of [
      ["only 60 px more", (b: { width: number; max: number; to: number }) => (b.max = b.to = Math.min(b.max, b.width + 60))], // prettier-ignore
      ["40 px past the widest", (b: { max: number; to: number }) => (b.max = b.to = b.max + 40)],
    ] as const) {
      const rule = lay((boxes) => boxes.forEach(change));
      expect(() => walkAll(rule), name).toThrow(/^\S+ may go from \S+ to \S+, the rule says /);
    }
    const high = lay((boxes) => {
      for (const b of boxes.values()) b.min = b.from = Math.min(b.width, b.min + 40);
    });
    expect(() => walkAll(high)).toThrow(/^\S+ may go from \S+ to \S+, the rule says /);
    const short = lay((boxes) => {
      for (const b of boxes.values()) b.to = b.width;
    });
    expect(() => walkAll(short)).toThrow(/^the mouse takes \S+ from \S+ to \S+ only: /);
    const crossed = lay((boxes) => {
      for (const b of boxes.values()) b.from = b.to + 1;
    });
    expect(() => walkAll(crossed)).toThrow(/^\S+ let go at |^edge of \S+ says \S+ ≤ \S+ ≤ /);
    expect(() =>
      follow(crossed, { columns: PLAIN, room: 900, steps: [{ room: 800 }] }, none()),
    ).toThrow(/^edge of # says \S+ ≤ \S+ ≤ \S+ ≤ \S+ ≤ \S+: /);
    const loose = lay((boxes, [columns, dragged]) => {
      for (const c of columns) {
        const width = dragged[c.id];
        if (!c.frozen || width === undefined) continue;
        const b = boxes.get(c.id)!;
        Object.assign(b, { width, max: Math.max(b.max, width), to: Math.max(b.to, width) });
      }
    });
    expect(on(loose, "a grid that narrowed")).toThrow(/^frozen columns take /);
  });
  it("an edge off the line, a width in parts of a pixel, one that cannot be given back", () => {
    const off = take((next, [, , , id, width]) => {
      if (width !== null && next[id]) next[id] += 5;
    });
    expect(() => walkAll(off)).toThrow(/^\S+ let go at /);
    const parts = take((next, [, , , id, width]) => {
      if (width !== null && next[id]) next[id] += 0.25;
    });
    expect(() => walkAll(parts)).toThrow(/ keeps \S+, no whole pixels: /);
    const sticky = take((next, [, dragged, , id, width]) => {
      if (width === null && dragged[id]) next[id] = dragged[id];
    });
    expect(on(sticky, "a grid that narrowed")).toThrow(/^can kept a width: /);
    const leaves = take((next, [, , , , width]) => {
      if (width === null) next["=left"] = 1;
    });
    expect(() => walkAll(leaves)).toThrow(/^nothing is dragged, yet \S+ stays: /);
    const held = lay((boxes, [columns]) => {
      for (const c of columns) boxes.get(c.id)!.atEnd = c.atEnd;
    });
    expect(() => walkAll(held)).toThrow(/^edge of \S+ at \S+, line stopped at \S+: /);
  });
  it("columns that move on the still side, grow beside one that grows, or leave the room empty", () => {
    const wide: Walk = {
      columns: [...PLAIN, column("du-an", 120, "free"), column("phap-ly", 120, "free")],
      room: 1160,
      steps: [{ id: "du-an", by: 50 }],
    };
    const add = (id: string, by: number) =>
      lay((boxes, [, dragged]) => {
        if (dragged["du-an"] === undefined) return;
        const b = boxes.get(id)!;
        const width = b.width + by;
        Object.assign(b, { width, max: Math.max(640, width), to: Math.max(640, width) });
      });
    expect(() => follow(RULE, wide, none())).not.toThrow();
    expect(() => follow(add("toa", 1), wide, none())).toThrow(
      /^toa on the still side of the edge moved: /,
    );
    expect(() => follow(add("phap-ly", 60), wide, none())).toThrow(
      /^phap-ly grew beside a column that grew: /,
    );
    expect(() => follow(add("phap-ly", -60), wide, none())).toThrow(
      /^\S+ px left empty beside phap-ly: /,
    );
  });
  it("a column given back that takes more than its share of the room", () => {
    const walk: Walk = {
      columns: [...PLAIN, column("du-an", 120, "free"), column("phap-ly", 120, "free")],
      room: 1160,
      steps: [{ id: "toa", by: 30 }, { id: "du-an", by: 90 }, { back: "du-an" }],
    };
    expect(() => follow(RULE, walk, none())).not.toThrow();
    const shares = lay((boxes, [, dragged]) => {
      if (dragged.toa === undefined || dragged["du-an"] !== undefined) return;
      const b = boxes.get("phap-ly")!;
      Object.assign(b, { width: b.width + 9, max: 640, to: 640 });
    });
    expect(() => follow(shares, { ...walk, steps: walk.steps.slice(1) }, none())).not.toThrow();
    expect(() => follow(shares, walk, none())).toThrow(
      /^phap-ly takes \S+, beside du-an its share is \S+: step 3 /,
    );
  });
  it("a page that forgets, a grid that does not come back as it was left", () => {
    const rooms = (...list: number[]): Walk => ({
      columns: [fixed("#", 40, false)],
      room: 900,
      steps: list.map((room) => ({ room })),
    });
    let calls = 0;
    const forgets = lay((boxes) => {
      calls += 1;
      for (const b of boxes.values()) b.min -= calls;
    });
    expect(() => follow(forgets, rooms(800), none())).toThrow(
      /^the page opened again draws other widths: /,
    );
    let last = 900;
    let turns = 0;
    const drifts = lay((boxes, [, , room]) => {
      if (room !== last) turns += 1;
      last = room!;
      for (const b of boxes.values())
        Object.assign(b, { width: b.width + turns, max: b.max + turns, to: b.to + turns });
    });
    expect(() => follow(drifts, rooms(800, 900, 800), none())).toThrow(
      /^# came back at another width than it was left: step 3 /,
    );
  });
});
