// @vitest-environment jsdom
// Row BH-7 (luoi-mot-kieu-dong-cong-cu) × AC-8: every grid has one toolbar, and no grid can step aside. Part (b) reads
// src/ for a column button of its own; part (c) draws the real DataRegion four ways and reads one order of buttons. Each
// red twin changes a copy of the source or of the page, and the same check names it. Where the buttons stand on the
// screen is measured in the browser (tests/e2e/luoi-mot-kieu.spec.ts).
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";

import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.setConfig({ testTimeout: 20_000 });

beforeAll(() => {
  tallGridViewport();
  // The full-screen button shows only where the browser can do it.
  Object.defineProperty(document, "fullscreenEnabled", { configurable: true, value: true });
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
afterEach(cleanup);

// ─── (b) one column button, one place ────────────────────────────────────────────────────────────────────────────────

const FRAME = "components/candidate/data-region.tsx";
const HEADER = "components/candidate/region-header.tsx";
const MENU = "components/candidate/display-menu.tsx";
type Files = Record<string, string>;

/** Every file of src/ but the tests and the supplier's own components. */
function sources(): Files {
  const root = join(process.cwd(), "src");
  return Object.fromEntries(
    (readdirSync(root, { recursive: true }) as string[])
      .filter(
        (f) => /\.tsx?$/.test(f) && !f.includes(".test.") && !f.startsWith("components/reui/"),
      )
      .map((f) => [f, readFileSync(join(root, f), "utf8")]),
  );
}

/** The old word of the old button, as a button would carry it: its text, its name or its title. */
const OWN_WORD = />\s*Cột\s*<|(?:aria-label|title)=(?:"Cột"|\{"Cột"\})|\bsheet\.columns\b/;

function checkOneColumnButton(files: Files): void {
  if (!files[FRAME]) throw new Error("no grid found in src");
  for (const [file, text] of Object.entries(files)) {
    if (/\bDataGridColumnVisibility\b|columns-toggle/.test(text) || OWN_WORD.test(text))
      throw new Error(`separate column button in ${file}`);
    if (/<DisplayMenu\b/.test(text) && file !== FRAME)
      throw new Error(`display menu placed outside the frame: ${file}`);
    if (/(?<!\[)data-slot="display-menu"/.test(text) && file !== MENU)
      throw new Error(`display menu placed outside the frame: ${file}`);
    if (/(?<!\[)data-slot="region-toolbar"/.test(text) && file !== FRAME && file !== HEADER)
      throw new Error(`toolbar drawn outside the frame: ${file}`);
  }
  for (const door of ["tools", "trailing"])
    if (new RegExp(`\\b${door}\\??:`).test(files[HEADER] ?? ""))
      throw new Error(`the old toolbar's door «${door}» is open`);
}

describe("no grid has a column button of its own (AC-8 b)", () => {
  it("holds in src/, and the old word left the grid's copy", () => {
    const files = sources();
    console.log(`files read: ${Object.keys(files).length}`);
    checkOneColumnButton(files);
    expect(Object.keys(GRID_COPY.sheet)).not.toContain("columns");
  });

  const broken = (file: string, text: string) => () =>
    checkOneColumnButton({ ...sources(), [file]: text });
  const OWN = "modules/x/ui/x-grid.tsx";

  it.each([
    ["the supplier's button imported again", "import { DataGridColumnVisibility } from 'x';"],
    ["the old slot", '<Button data-slot="columns-toggle" />'],
    ["a button of its own through the action door", "<Button size='sm'>Cột</Button>"],
    ["the same button, named for assistive tech only", '<Button aria-label="Cột" />'],
  ])("break: %s is caught", (_, text) => {
    expect(broken(OWN, text)).toThrow(`separate column button in ${OWN}`);
  });

  it("break: a menu or a toolbar of its own, the old doors, and an empty sweep are caught", () => {
    expect(broken(OWN, "<DisplayMenu table={t} />")).toThrow(
      `display menu placed outside the frame: ${OWN}`,
    );
    expect(broken(OWN, '<div data-slot="region-toolbar" />')).toThrow(
      `toolbar drawn outside the frame: ${OWN}`,
    );
    expect(broken(HEADER, "tools?: ReactNode;")).toThrow("the old toolbar's door «tools» is open");
    expect(broken(HEADER, "trailing?: ReactNode;")).toThrow(
      "the old toolbar's door «trailing» is open",
    );
    expect(() => checkOneColumnButton({})).toThrow("no grid found in src");
  });
});

// ─── (c) one order, whatever the grid declares ───────────────────────────────────────────────────────────────────────

const COLUMNS = [
  typedColumn({ field: "Listing.unitNumber", header: "Căn" }),
  typedColumn({ field: "Listing.buildingName", header: "Toà" }),
  typedColumn({ field: "Listing.subdivisionName", header: "Dự án" }),
];
const ROWS: GridRow[] = [0, 1, 2].map((i) => ({
  id: `r-${i}`,
  "Listing.unitNumber": `0${i}01`,
  "Listing.buildingName": "S1.01",
  "Listing.subdivisionName": "Dự án mẫu",
}));
const WAYS = [
  { filter: true, group: true },
  { filter: true, group: false },
  { filter: false, group: true },
  { filter: false, group: false },
];
const KNOWN = [
  "row-filter",
  "head-action",
  "views",
  "display-menu",
  "full-screen-toggle",
  "group-toggle",
  "columns-toggle",
];

function draw({ filter, group }: { filter: boolean; group: boolean }): HTMLElement {
  const { container } = render(
    <DataRegion
      title="Bảng mẫu"
      columns={COLUMNS}
      rows={ROWS}
      status="ready"
      emptyWhy="x"
      groupBy={group ? "Listing.buildingName" : undefined}
      action={{ allowed: true, node: <button data-slot="views">Góc nhìn</button> }}
      headAction={<button data-slot="head-action">Thêm</button>}
      toolbarFilter={
        filter ? { node: <button data-slot="row-filter">Trạng thái</button> } : undefined
      }
    />,
  );
  return container;
}

/** What stands left and right on the line, in order. The left box is the one that pushes the rest away. */
function layoutOf(root: HTMLElement): { left: string[]; right: string[] } {
  const bars = root.querySelectorAll('[data-slot="region-toolbar"]');
  if (bars.length !== 1) throw new Error(`${bars.length} toolbars on one grid`);
  const left = bars[0]!.querySelector(":scope > .mr-auto");
  const all = [...bars[0]!.querySelectorAll<HTMLElement>("[data-slot]")].filter((el) =>
    KNOWN.includes(el.dataset["slot"]!),
  );
  const names = (els: HTMLElement[]) => els.map((el) => el.dataset["slot"]!);
  return {
    left: names(all.filter((el) => left?.contains(el))),
    right: names(all.filter((el) => !left?.contains(el))),
  };
}

function checkLayout(root: HTMLElement, filter: boolean, fullScreen = false): void {
  const got = layoutOf(root);
  const want = {
    left: filter ? ["row-filter"] : [],
    right: [...(fullScreen ? ["head-action"] : []), "views", "display-menu", "full-screen-toggle"],
  };
  if (JSON.stringify(got) !== JSON.stringify(want))
    throw new Error(
      `layout differs ${filter ? "with" : "without"} a left filter: ${JSON.stringify(got)}`,
    );
}

describe("one order of buttons on every grid (AC-8 c)", () => {
  it.each(WAYS)("left filter: $filter, grouping: $group", (way) => {
    checkLayout(draw(way), way.filter);
  });

  it.each(WAYS)(
    "in full screen the main button joins, just before the views (filter $filter, grouping $group)",
    async (way) => {
      document.documentElement.requestFullscreen = async () => {};
      const root = draw(way);
      checkLayout(root, way.filter);
      await act(async () => {
        fireEvent.click(root.querySelector('[data-slot="full-screen-toggle"]')!);
      });
      checkLayout(root, way.filter, true);
    },
  );

  it("break: the old line, columns left and no «Hiển thị», is caught on a grid without a left filter", () => {
    const root = draw({ filter: false, group: false });
    const menu = root.querySelector<HTMLElement>('[data-slot="display-menu"]')!;
    menu.dataset["slot"] = "columns-toggle";
    root.querySelector('[data-slot="region-toolbar"] > .mr-auto')!.append(menu);
    expect(() => checkLayout(root, false)).toThrow("layout differs without a left filter");
  });
});
