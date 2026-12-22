// @vitest-environment jsdom
// Row BH-5 (bang-hang-keo-gian-cot) × AC-10, with AC-5's «a view never carries a width»: dragging belongs to the shared
// grid. A table that says its name gets the edges and widths of its own; one that does not has none, «Hiển thị» or not.
// The real DataRegion, two tables and more on one page. jsdom draws nothing, so widths are read off the table's <col>.
// Each red twin breaks the page, the store or a copy of the source, and the same check names it.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { columnWidthsKey } from "@/components/candidate/column-sizes";
import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";

import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.setConfig({ testTimeout: 30_000 });

/** The inner width jsdom gives every grid. */
let gridWidth = 1069;

beforeAll(() => {
  tallGridViewport();
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get(this: HTMLElement) {
      return this.dataset["slot"] === "scroll-area-viewport" ? gridWidth : 0;
    },
  });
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
beforeEach(() => {
  gridWidth = 1069;
  window.localStorage.clear();
});
afterEach(cleanup);

const FIELDS = {
  "Listing.unitNumber": "Căn",
  "Listing.buildingName": "Toà",
  "Listing.subdivisionName": "Dự án",
  "Listing.listPrice": "Giá chào",
} as const;
const COLUMNS = (Object.keys(FIELDS) as (keyof typeof FIELDS)[]).map((field) =>
  typedColumn({ field, header: FIELDS[field] }),
);
const ROWS: GridRow[] = [0, 1, 2].map((i) => ({
  id: `r-${i}`,
  "Listing.unitNumber": `0${i}01`,
  "Listing.buildingName": "S1.01",
  "Listing.subdivisionName": "Vinhomes Ocean Park 1",
  "Listing.listPrice": 5_000_000_000,
}));

interface Table {
  id: string;
  name?: string;
  display?: boolean;
  actions?: boolean;
  /** How many of the columns it has; all of them when not said. */
  columns?: number;
  onViewChange?: (view: unknown) => void;
}
const tables = (list: Table[]) => (
  <>
    {list.map((t) => (
      <div key={t.id} data-table={t.id}>
        <DataRegion
          title={t.id}
          columns={COLUMNS.slice(0, t.columns)}
          rows={ROWS}
          emptyWhy="x"
          resizeName={t.name}
          toolbarFilter={t.display ? { node: <span /> } : undefined}
          rowActions={
            t.actions
              ? () => ({
                  actions: [{ action: "updateListing", label: "Sửa", onSelect: () => {} }],
                  mine: true,
                })
              : undefined
          }
          onViewChange={t.onViewChange}
        />
      </div>
    ))}
  </>
);
const box = (id: string) => document.querySelector<HTMLElement>(`[data-table="${id}"]`)!;

/** The width each column is drawn at, by its header cell's id. */
function widths(id: string): Record<string, number> {
  const cols = [...box(id).querySelectorAll<HTMLElement>("colgroup col")].filter(
    (c) => c.style.width !== "",
  );
  const heads = [...box(id).querySelectorAll<HTMLElement>("thead tr:first-child th[data-col-id]")];
  expect(cols.length, `${id}: one <col> per header`).toBe(heads.length);
  return Object.fromEntries(
    heads.map((th, i) => [th.dataset["colId"]!, parseFloat(cols[i]!.style.width)]),
  );
}
const edges = (id: string) => [
  ...box(id).querySelectorAll<HTMLElement>('[data-slot="column-resize-handle"]'),
];
const edge = (id: string, title: string) =>
  edges(id).find((e) => e.getAttribute("aria-label") === GRID_COPY.sheet.resizeColumn(title))!;
const press = (id: string, title: string, key: string, times = 1) => {
  for (let i = 0; i < times; i += 1) act(() => void fireEvent.keyDown(edge(id, title), { key }));
};
const PROJECT = "Listing.subdivisionName";

/** Opens «Hiển thị» of table `id` and reads its lines; waits for them, so an unopened menu never reads as «no line». */
async function openDisplay(id: string): Promise<string[]> {
  const trigger = box(id).querySelector<HTMLElement>('[data-slot="display-menu"]')!;
  act(() => {
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
  });
  await screen.findAllByRole("menuitemcheckbox");
  return [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')].map((e) =>
    (e.textContent ?? "").trim(),
  );
}
function pickReset() {
  const item = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
    (e) => e.textContent?.trim() === GRID_COPY.sheet.resetWidths,
  )!;
  act(() => void fireEvent.click(item));
}

/** Throws when a column of table `id` moved. */
function checkStill(id: string, by: string, before: Record<string, number>): void {
  const now = widths(id);
  for (const [column, width] of Object.entries(before))
    if (now[column] !== width)
      throw new Error(`table ${id} moved with ${by}: ${column} ${width} → ${now[column]}`);
}
/** Throws when a table that says no name has an edge. */
function checkNoEdge(id: string): void {
  if (edges(id).length > 0) throw new Error("resize edge on a table with no name");
}

describe("two named tables on one page (AC-10)", () => {
  const TWO: Table[] = [
    { id: "mot", name: "mot", display: true },
    { id: "hai", name: "hai", display: true },
  ];

  it("each keeps its own widths, over a fresh page too; putting one back leaves the other", async () => {
    const page = render(tables(TWO));
    const first = widths("mot");
    const second = widths("hai");
    press("mot", "Dự án", "ArrowRight", 3);
    const now = widths("mot")[PROJECT]!;
    expect(Number(edge("mot", "Dự án").getAttribute("aria-valuenow"))).toBe(now);
    // Drawn narrower than the grid, the columns were stretched: the first press starts from what was on screen.
    const drawn = Number(edge("hai", "Dự án").getAttribute("aria-valuenow"));
    expect(now).toBe(drawn + 48);
    checkStill("hai", "mot", second);
    expect(Object.keys(window.localStorage)).toEqual([columnWidthsKey("mot")]);

    press("hai", "Giá chào", "ArrowLeft", 2);
    const [mot, hai] = [widths("mot"), widths("hai")];
    page.unmount();
    render(tables(TWO));
    expect(widths("mot")).toEqual(mot);
    expect(widths("hai")).toEqual(hai);

    expect(await openDisplay("mot")).toContain(GRID_COPY.sheet.resetWidths);
    pickReset();
    expect(widths("mot")).toEqual(first);
    expect(widths("hai")).toEqual(hai);
  });

  // Row BH-7: one component draws the five tables of Cài đặt, and opening another part changes its name in place.
  it("a table whose name changes in place takes the new name's widths, and gets its own back", () => {
    const part = (name: string) => tables([{ id: "mot", name }]);
    const page = render(part("layer-labels"));
    const first = widths("mot");
    press("mot", "Dự án", "ArrowRight", 3);
    const dragged = widths("mot");
    expect(() => checkStill("mot", "its own drag", first)).toThrow(/^table mot moved with/);
    page.rerender(part("layer-fields"));
    checkStill("mot", "the widths of layer-labels", first);
    page.rerender(part("layer-labels"));
    checkStill("mot", "a visit to layer-fields", dragged);
  });

  it("break: one place for both tables moves the second with the first", () => {
    render(tables(TWO.map((t) => ({ ...t, name: "chung" }))));
    const second = widths("hai");
    press("mot", "Dự án", "ArrowRight", 3);
    expect(() => checkStill("hai", "mot", second)).toThrow(/^table hai moved with mot: /);
  });
});

describe("a table that says no name (AC-10)", () => {
  it("has «Hiển thị» and no edge, no line to put widths back, and reads nobody's widths", async () => {
    render(tables([{ id: "ba", display: true }]));
    const before = widths("ba");
    checkNoEdge("ba");
    expect(await openDisplay("ba")).not.toContain(GRID_COPY.sheet.resetWidths);
    cleanup();
    for (const name of ["undefined", "", "ba", "inventory"])
      window.localStorage.setItem(columnWidthsKey(name), JSON.stringify({ [PROJECT]: 400 }));
    render(tables([{ id: "ba", display: true }]));
    checkStill("ba", "a kept width", before);
  });

  it("break: edges given to every table with «Hiển thị» are caught", () => {
    render(tables([{ id: "ba", display: true, name: "ba" }]));
    expect(() => checkNoEdge("ba")).toThrow("resize edge on a table with no name");
  });
});

describe("a table with a «…» column (AC-10, AC-6)", () => {
  const frozen = () =>
    [...box("bon").querySelectorAll<HTMLElement>("thead tr:first-child th[data-pinned]")].map(
      (th) => th.dataset["colId"]!,
    );
  const frozenPx = () => frozen().reduce((sum, id) => sum + widths("bon")[id]!, 0);
  function checkFrozen(before: string[], now: string[]): void {
    if (before.join() !== now.join())
      throw new Error(`frozen columns changed by a drag: ${before.join()} → ${now.join()}`);
  }

  /** A check of a limit says nothing about a column that never moved: the column is drawn at the widest it may be. */
  function checkAtMost(title: "Căn" | "Toà"): void {
    const el = edge("bon", title);
    const [now, most] = [el.getAttribute("aria-valuenow"), el.getAttribute("aria-valuemax")];
    if (now !== most) throw new Error(`${title} stands at ${now}, its widest is ${most}`);
  }
  function checkWider(before: Record<string, number>, id: string): void {
    const [was, now] = [before[id]!, widths("bon")[id]!];
    if (!(now > was + 1)) throw new Error(`the drag moved nothing: ${id} ${was} → ${now}`);
  }

  it.each([1069, 653, 429])(
    "in a grid %i px wide, the first two dragged to the end leave the rest room and stay put",
    (width) => {
      gridWidth = width;
      render(tables([{ id: "bon", name: "bon", actions: true }]));
      const [before, own] = [frozen(), frozenPx()];
      expect(before.length).toBeGreaterThanOrEqual(3);
      const unmoved = widths("bon");
      for (const title of ["Căn", "Toà"] as const) {
        press("bon", title, "End");
        checkAtMost(title);
      }
      checkWider(unmoved, "Listing.unitNumber");
      checkFrozen(before, frozen());
      // Red: the same check on the widths before the drag.
      expect(() => checkWider(widths("bon"), "Listing.unitNumber")).toThrow(
        /^the drag moved nothing: Listing\.unitNumber /,
      );
      expect(frozenPx()).toBeLessThanOrEqual(Math.max(own, width * 0.8) + 1);
    },
  );

  it("break: a column that is not at its widest is caught", () => {
    gridWidth = 1069;
    render(tables([{ id: "bon", name: "bon", actions: true }]));
    expect(() => checkAtMost("Căn")).toThrow(/^Căn stands at \d+, its widest is \d+$/);
  });

  it("break: a list of frozen columns that lost one is caught", () => {
    gridWidth = 1069;
    render(tables([{ id: "bon", name: "bon", actions: true }]));
    const before = frozen();
    expect(() =>
      checkFrozen(
        before,
        before.filter((id) => id !== "Listing.buildingName"),
      ),
    ).toThrow(/^frozen columns changed by a drag: /);
  });
});

// Row BH-7: with both its columns frozen, a table of two had nobody to give room or take it.
describe("a table of two columns (BH-7 · AC-10)", () => {
  const SHORT: Table = { id: "ngan", name: "ngan", actions: true, columns: 2 };
  const [FIRST, SECOND] = ["Listing.unitNumber", "Listing.buildingName"] as const;
  const frozen = (id: string) =>
    [...box(id).querySelectorAll<HTMLElement>('thead tr:first-child th[data-pinned="start"]')].map(
      (th) => th.dataset["colId"]!,
    );
  const total = () => Object.values(widths("ngan")).reduce((sum, w) => sum + w, 0);
  function checkScrolls(id: string): void {
    const free = edges(id).filter((e) => !e.closest("th")!.hasAttribute("data-pinned"));
    if (free.length === 0) throw new Error(`table ${id}: every column stands still`);
  }

  it("keeps the first frozen; the second takes its drag and fills the grid when the first gives room", () => {
    render(tables([SHORT, { id: "bon", name: "bon", actions: true }]));
    checkScrolls("ngan");
    expect(frozen("ngan")).toContain(FIRST);
    expect(frozen("ngan")).not.toContain(SECOND);
    // A longer table keeps its first two.
    expect(frozen("bon")).toEqual(expect.arrayContaining([FIRST, SECOND]));

    // Stretched by the browser until a drag, so what stood on screen is read off the edges.
    const drawn = (title: string) => Number(edge("ngan", title).getAttribute("aria-valuenow"));
    const [first, second] = [drawn("Căn"), drawn("Toà")];
    press("ngan", "Toà", "ArrowRight", 3);
    expect(drawn("Toà")).toBe(second + 48);
    expect(drawn("Căn")).toBe(first);
    press("ngan", "Toà", "Enter");

    press("ngan", "Căn", "ArrowLeft", 3);
    expect(drawn("Căn")).toBe(first - 48);
    expect(drawn("Toà")).toBe(second + 48);
    expect(total()).toBeCloseTo(gridWidth, 0);
  });

  it("break: a table whose columns all stand still is caught", () => {
    render(tables([SHORT]));
    for (const e of edges("ngan")) e.closest("th")!.setAttribute("data-pinned", "start");
    expect(() => checkScrolls("ngan")).toThrow("table ngan: every column stands still");
  });
});

describe("a saved view never carries a width (AC-5)", () => {
  it("dragging a column says nothing about the view; a filter does", () => {
    const seen: unknown[] = [];
    render(tables([{ id: "mot", name: "mot", onViewChange: (view) => seen.push(view) }]));
    const before = seen.length;
    const checkQuiet = () => {
      if (seen.length !== before) throw new Error("view marked changed by a column width");
    };
    const now = () => Number(edge("mot", "Dự án").getAttribute("aria-valuenow"));
    const own = now();
    press("mot", "Dự án", "ArrowRight");
    expect(now()).toBe(own + 16);
    checkQuiet();
    act(
      () =>
        void fireEvent.change(box("mot").querySelector('[aria-label="Lọc cột Dự án"]')!, {
          target: { value: "Ocean" },
        }),
    );
    expect(checkQuiet).toThrow("view marked changed by a column width");
    expect(Object.keys(seen.at(-1) as object).sort()).toEqual([
      "filters",
      "grouped",
      "hidden",
      "sort",
    ]);
  });
});

// Every place in the product that names a table. A name is written out, or starts with a fixed part of its own.
type Named = { file: string; name: string };
function readNames(files: Record<string, string>): Named[] {
  return Object.entries(files).flatMap(([file, text]) =>
    [...text.matchAll(/\bresizeName=(?:"([^"]+)"|\{`([^`$]+)\$\{[^`]*`\}|(\S+))/g)].map((m) => {
      if (m[3] !== undefined) throw new Error(`a table's name is not written out: ${file} ${m[3]}`);
      return { file, name: m[1] ?? `${m[2]}…` };
    }),
  );
}
function checkNames(names: Named[]): void {
  if (names.length === 0) throw new Error("no table declares a name");
  // A name put together («bang-…») may come out as any name that starts with its fixed part.
  const fixed = (name: string) => name.replace(/…$/, "");
  const meet = (a: string, b: string) =>
    a === b ||
    (a.endsWith("…") && fixed(b).startsWith(fixed(a))) ||
    (b.endsWith("…") && fixed(a).startsWith(fixed(b)));
  names.forEach(({ name }, i) => {
    const other = names.slice(0, i).find((n) => meet(n.name, name));
    if (other) throw new Error(`two tables share the name ${other.name}`);
  });
}
function sources(): Record<string, string> {
  const root = join(process.cwd(), "src");
  return Object.fromEntries(
    (readdirSync(root, { recursive: true }) as string[])
      .filter(
        (f) => f.endsWith(".tsx") && !f.includes(".test.") && !f.startsWith("app/(app)/proto/"),
      )
      .map((f) => [f, readFileSync(join(root, f), "utf8")]),
  );
}

// The class of defect both grading rounds of 2026-12-20 found: a check that stays green whatever the page does. A check of
// this row throws a pinned message, and every message is asked for by a broken page or reading in the same file. Checks
// that compare one-sidedly without a message are listed with their counterpart in the record, quet-phep-do.md.
const CHECKED = [
  "tests/column-resize.test.ts",
  "tests/column-resize-invariant.test.ts",
  "tests/column-resize-view.test.tsx",
  "tests/column-resize-shared.test.tsx",
  "tests/column-resize-cell.test.tsx",
  "tests/display-menu.test.tsx",
  "tests/e2e/bang-hang-keo-gian-cot.spec.ts",
];
const LITERAL = /"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
/** The fixed parts of each message a file throws, in order. */
function thrown(text: string): string[][] {
  return [...text.matchAll(/throw new Error\(([\s\S]*?)\);/g)].flatMap((m) =>
    [...m[1]!.matchAll(LITERAL)]
      .map((l) => (l[1] ?? l[2]!).split(/\$\{[^}]*\}/).filter((part) => part !== ""))
      .filter((parts) => parts.join("").trim().length > 5),
  );
}
/** The text a file asks a broken check for, a pattern's free parts as «·». */
function askedFor(text: string): string[] {
  return [...text.matchAll(/toThrow\(\s*(?:\/((?:[^/\\\n]|\\.)+)\/|"([^"]+)"|`([^`]+)`)/g)].map(
    (m) =>
      (m[1] ?? m[2] ?? m[3]!)
        .replace(/^\^|\$$/g, "")
        .replace(/-\?\\d\+|\\[Sd]\+|\.\+|\$\{[^}]*\}/g, "·")
        .replace(/\\(.)/g, "$1"),
  );
}
/** Not checks: a browser that refuses, played by a mock, and lookups that stop the test when they find nothing. */
const STEPS = [
  "blocked",
  "no column «",
  "no row with a price this session may edit",
  "no «Hiển thị» button",
];
/**
 * Messages nobody asks for. An asked text may stop early, so the message's leading parts must stand in it, in order, as
 * many as make ten letters: enough to tell one message from another.
 */
function unasked(text: string): string[] {
  const asked = askedFor(text);
  const holds = (whole: string, parts: string[]) => {
    let [from, letters] = [0, 0];
    for (const [i, part] of parts.entries()) {
      const at = whole.indexOf(part.replace(/:\s*$/, ""), from);
      if (at < 0) return false;
      from = at + part.length;
      letters += part.length;
      if (letters >= 10 && i < parts.length - 1) return true;
    }
    return true;
  };
  return thrown(text)
    .filter((parts) => !STEPS.includes(parts[0]!) && !asked.some((whole) => holds(whole, parts)))
    .map((parts) => parts.join("…"));
}

/** Messages thrown at two places of a file: a red twin of one would pass for the other's. */
function thrownTwice(text: string): string[] {
  const all = thrown(text)
    .filter((parts) => !STEPS.includes(parts[0]!))
    .map((parts) => parts.join("…"));
  return all.filter((message, i) => all.indexOf(message) !== i);
}

describe("every check of this row has a red twin (AC-1 to AC-10)", () => {
  it.each(CHECKED)("%s: each message it throws is asked for by a broken reading", (file) => {
    const text = readFileSync(join(process.cwd(), file), "utf8");
    expect(thrown(text).length, "messages read").toBeGreaterThan(0);
    expect(unasked(text)).toEqual([]);
    expect(thrownTwice(text)).toEqual([]);
  });

  it("break: a message nobody asks for is named", () => {
    const text = `if (a) throw new Error(\`edge of \${t} lost\`);\nif (b) throw new Error("no line");`;
    expect(unasked(`${text} expect(f).toThrow(/^edge of \\S+ lost$/);`)).toEqual(["no line"]);
    expect(unasked(`${text} expect(f).toThrow("no line");`)).toEqual(["edge of … lost"]);
    expect(thrownTwice(text)).toEqual([]);
    expect(thrownTwice(text + text)).toEqual(["edge of … lost", "no line"]);
  });
});

describe("no two tables share a name (AC-10)", () => {
  it("every name in src/ is its own, the inventory's among them", () => {
    const names = readNames(sources());
    console.log(
      `tables that declare a name: ${names.map((n) => `${n.name} (${n.file})`).join(", ")}`,
    );
    expect(() => checkNames(names)).not.toThrow();
    expect(names.map((n) => n.name)).toContain("inventory");
  });

  it("break: a second table under a name in use, and a sweep that reads nothing, are caught", () => {
    const copy = { ...sources(), "x.tsx": '<DataRegion resizeName="inventory" />' };
    expect(() => checkNames(readNames(copy))).toThrow("two tables share the name inventory");
    expect(() => checkNames(readNames({}))).toThrow("no table declares a name");
    const pair = (a: string, b: string) => () =>
      checkNames(readNames({ "x.tsx": `<A resizeName=${a} /><B resizeName=${b} />` }));
    expect(pair("{`bang-${id}`}", '"bang-mot"')).toThrow("two tables share the name bang-…");
    expect(pair('"bang-mot"', "{`bang-${id}`}")).toThrow("two tables share the name bang-mot");
    expect(pair("{`bang-${id}`}", "{`bang-m${id}`}")).toThrow("two tables share the name bang-…");
    expect(pair('"bang"', '"bang-mot"')).not.toThrow();
    expect(() => readNames({ "x.tsx": "<DataRegion resizeName={name} />" })).toThrow(
      "a table's name is not written out",
    );
  });
});
