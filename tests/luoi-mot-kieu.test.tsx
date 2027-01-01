// @vitest-environment jsdom
// Row BH-7 (luoi-mot-kieu-dong-cong-cu) × AC-8, decision:grid-toolbar-one-look: every grid has one toolbar, and no grid can step aside. Part (a) finds
// every grid in src/ and asks that it is declared here and names itself, so its columns can be dragged; part (b) reads
// src/ for a column button of its own; part (c) draws the real DataRegion four ways and reads one order of buttons. Each
// red twin changes a copy of the source or of the page, and the same check names it. Where the buttons stand on the
// screen is measured in the browser (tests/e2e/luoi-mot-kieu.spec.ts).
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { GRID_COPY, GRID_I18N } from "@/components/candidate/grid-copy";
import { GRID_PARTS } from "@/modules/company-config/ui";

import { GRID_LIST } from "./e2e/luoi-mot-kieu-buoc";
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

// ─── (a) every grid is declared, and its columns can be dragged ─────────────────────────────────────────────────────

/** Each file of the product that draws the shared grid: its tables, or why it shows no row to drag. */
const GRIDS: Record<string, { names: string[] } | { noRows: string }> = {
  "modules/listings/ui/inventory-grid.tsx": { names: ["inventory"] },
  "modules/contacts/ui/contacts-grid.tsx": { names: ["contacts"] },
  // Row ZL-8: what went through the brokerage's own account took the place of the share links of row 16.
  "modules/messaging/ui/sent/sent-units.tsx": { names: ["sent"] },
  // It leaves with the re-pin of the signed records that name its file.
  "modules/sharing/ui/sent-grid.tsx": { noRows: "the grid of those links, which no screen draws" },
  "modules/company-config/ui/layer-screen.tsx": {
    names: GRID_PARTS.map((part) => `layer-${part}`),
  },
  // Row DT-11: the projects the company made, linked to the catalog.
  "modules/company-config/ui/link-project.tsx": { names: ["pending-projects"] },
  "modules/imports/ui/import-wizard.tsx": { noRows: "the frame shown while a file is read" },
};

/** The names a file gives its `count` tables: one per part of the settings, or one written out that they all share. */
function namesIn(text: string, count: number): string[] {
  const found = /\bresizeName=(?:"([^"]+)"|\{`([^`$]+)\$\{part\}`\})/.exec(text);
  if (!found) return [];
  return found[1]
    ? Array<string>(count).fill(found[1])
    : GRID_PARTS.map((part) => `${found[2]}${part}`);
}

function checkGrids(files: Files, declared = GRIDS): string[] {
  // The test pages under proto/ are not grids of the product.
  const drawing = Object.entries(files).filter(
    ([file, text]) => /<DataRegion\b/.test(text) && !file.startsWith("app/(app)/proto/"),
  );
  if (drawing.length === 0) throw new Error("no grid found in src");
  const named: { own: string[]; names: string[] }[] = [];
  for (const [file, text] of drawing) {
    const own = declared[file];
    if (!own) throw new Error(`grid not declared: ${file}`);
    if ("noRows" in own) continue;
    const names = namesIn(text, own.names.length);
    if (names.length === 0) throw new Error(`grid cannot resize: ${own.names[0]}`);
    named.push({ own: own.names, names });
  }
  const used = named.flatMap(({ names }) => names);
  const twice = used.find((name, i) => used.indexOf(name) !== i);
  if (twice) throw new Error(`resize name used twice: ${twice}`);
  for (const { own, names } of named)
    if (own.join() !== names.join())
      throw new Error(`grid named ${names.join()}, declared ${own.join()}`);
  for (const file of Object.keys(declared))
    if (!drawing.some(([f]) => f === file)) throw new Error(`declared grid is gone: ${file}`);
  return used;
}

/** Who names the grid that no screen draws, by any path and in any kind of import: its line in GRIDS is true only while nobody does. */
const takersOfUndrawn = (files: Files): string[] =>
  Object.entries(files)
    .filter(([, text]) => /["'`](?:[^"'`\n]*\/)?sent-grid(?:\.tsx)?["'`]/.test(text))
    .map(([file]) => file);

describe("every grid of the product is declared and can be dragged (AC-8 a, AC-10)", () => {
  const CONTACTS = "modules/contacts/ui/contacts-grid.tsx";
  const LAYER = "modules/company-config/ui/layer-screen.tsx";

  it("holds in src/: nine tables, each with a name of its own", () => {
    const names = checkGrids(sources());
    console.log(`grid files: ${Object.keys(GRIDS).length}, tables: ${names.join(", ")}`);
    expect(names).toHaveLength(9);
    // The browser tests walk the same list, so a grid declared here is measured there too.
    expect(GRID_LIST.map((g) => g.name).sort()).toEqual([...names].sort());
  });

  it("the grid that no screen draws is taken in by no file of src/", () => {
    const files = sources();
    expect(files["modules/sharing/ui/sent-grid.tsx"], "the file is gone").toBeDefined();
    expect(takersOfUndrawn(files)).toEqual([]);
  });

  it.each([
    [
      "the door of its module",
      "modules/sharing/ui/index.tsx",
      'export { SentGrid } from "./sent-grid";',
    ],
    [
      "a page",
      "app/(app)/sent/page.tsx",
      'import { SentGrid } from "@/modules/sharing/ui/sent-grid";',
    ],
    [
      "a late import",
      "app/(app)/sent/page.tsx",
      "const Grid = lazy(() => import('../sent-grid.tsx'));",
    ],
  ])("break: the grid that no screen draws comes back through %s", (_by, file, line) => {
    const files = sources();
    expect(files[file], `no file ${file}`).toBeDefined();
    expect(takersOfUndrawn({ ...files, [file]: `${files[file]}\n${line}\n` })).toEqual([file]);
  });

  it("break: a grid nobody declared, one that gave up its name, and names used twice are caught", () => {
    const files = sources();
    const change = (file: string, from: RegExp, to: string) => {
      const text = files[file]!.replace(from, to);
      expect(text, `nothing changed in ${file}`).not.toBe(files[file]);
      return () => checkGrids({ ...files, [file]: text });
    };
    expect(() => checkGrids({ ...files, "modules/x/ui/x-grid.tsx": "<DataRegion />" })).toThrow(
      "grid not declared: modules/x/ui/x-grid.tsx",
    );
    expect(change(CONTACTS, /\bresizeName="contacts"/, "")).toThrow("grid cannot resize: contacts");
    expect(change(CONTACTS, /\bresizeName="contacts"/, 'resizeName="inventory"')).toThrow(
      "resize name used twice: inventory",
    );
    expect(change(LAYER, /\bresizeName=\{`layer-\$\{part\}`\}/, 'resizeName="layer"')).toThrow(
      "resize name used twice: layer",
    );
    expect(change(LAYER, /\bresizeName=\{`layer-/, "resizeName={`cai-dat-")).toThrow(
      "grid named cai-dat-labels",
    );
    expect(() => checkGrids({})).toThrow("no grid found in src");
  });

  it("break: a declared grid that left src/ is caught", () => {
    const { [CONTACTS]: _, ...rest } = sources();
    expect(() => checkGrids(rest)).toThrow(`declared grid is gone: ${CONTACTS}`);
  });
});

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

/** The word written as a whole string anywhere: a copy key that holds it can carry it to a button under any key name. */
const WORD_STRING = /(["'`])Cột\1/;

/** The only lines of src/ that may hold the word as a whole string, each with why it is not a button. */
const WORD_ALLOWED: readonly (readonly [file: string, line: string, why: string])[] = [
  [
    "components/candidate/grid-copy.ts",
    'columnsMenu: "Cột",',
    "label of the sub-menu inside one column's header menu, read by the supplier's grid; not a toolbar button",
  ],
  [
    "modules/imports/ui/copy.ts",
    '`${names.length > 1 ? "Các cột" : "Cột"} ${names.map((n) => `«${n}»`).join(", ")} chưa giữ được làm ${word("CustomField")} — bạn về bước Ghép cột xem lý do và sửa trước khi áp.`,',
    "first word of a sentence in the import notice",
  ],
];

/** Every key path of a word table whose value is the word, read from the table itself, not from its source text. */
function wordKeys(table: unknown, path: string[] = []): string[][] {
  if (typeof table === "string") return table === "Cột" ? [path] : [];
  if (!table || typeof table !== "object") return [];
  return Object.entries(table).flatMap(([key, value]) => wordKeys(value, [...path, key]));
}

const COPY_FILE = "components/candidate/grid-copy.ts";

/**
 * The word reaches a button only through a string in src/ or through a key of the grid's two word tables. The strings
 * are swept line by line above; the tables are read here: the shared copy holds the word under no key, and the one key
 * of the supplier's labels that holds it (the sub-menu inside a column's header menu) is read by no file of ours.
 */
function checkWordTables(
  files: Files,
  copy: unknown = GRID_COPY,
  labels: unknown = GRID_I18N,
): void {
  const inCopy = wordKeys(copy);
  if (inCopy.length > 0) throw new Error(`the grid's copy holds «Cột» at ${inCopy[0]!.join(".")}`);
  for (const key of wordKeys(labels).map((path) => path.at(-1)!))
    for (const [file, text] of Object.entries(files))
      if (file !== COPY_FILE && /\bGRID_I18N\b/.test(text) && new RegExp(`\\b${key}\\b`).test(text))
        throw new Error(`separate column button in ${file}`);
}

function checkOneColumnButton(files: Files): void {
  if (!files[FRAME]) throw new Error("no grid found in src");
  checkWordTables(files);
  const used = new Set<string>();
  for (const [file, text] of Object.entries(files)) {
    if (/\bDataGridColumnVisibility\b|columns-toggle/.test(text) || OWN_WORD.test(text))
      throw new Error(`separate column button in ${file}`);
    for (const line of text.split("\n")) {
      if (!WORD_STRING.test(line)) continue;
      const allowed = WORD_ALLOWED.find(([f, l]) => f === file && l === line.trim());
      if (!allowed) throw new Error(`separate column button in ${file}`);
      used.add(`${allowed[0]}\n${allowed[1]}`);
    }
    if (/<DisplayMenu\b/.test(text) && file !== FRAME)
      throw new Error(`display menu placed outside the frame: ${file}`);
    if (/(?<!\[)data-slot="display-menu"/.test(text) && file !== MENU)
      throw new Error(`display menu placed outside the frame: ${file}`);
    if (/(?<!\[)data-slot="region-toolbar"/.test(text) && file !== FRAME && file !== HEADER)
      throw new Error(`toolbar drawn outside the frame: ${file}`);
  }
  for (const [file, line] of WORD_ALLOWED)
    if (files[file] !== undefined && !used.has(`${file}\n${line}`))
      throw new Error(`exemption matches no line: ${file}`);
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

  it("break: the exempt label read by a grid of ours, and the word put in the shared copy, are caught", () => {
    const reads =
      'import { GRID_I18N } from "./grid-copy";\nexport const B = () => <Button>{GRID_I18N.labels?.columnsMenu}</Button>;';
    expect(broken(OWN, reads)).toThrow(`separate column button in ${OWN}`);
    expect(() =>
      checkWordTables(sources(), {
        ...GRID_COPY,
        sheet: { ...GRID_COPY.sheet, columnButton: "Cột" },
      }),
    ).toThrow("the grid's copy holds «Cột» at sheet.columnButton");
  });

  it("break: the word added to the grid's copy, and an exemption left behind, are caught", () => {
    const COPY = "components/candidate/grid-copy.ts";
    const copy = sources()[COPY]!;
    expect(broken(COPY, copy.replace("sheet: {", 'sheet: {\n    columnButton: "Cột",'))).toThrow(
      `separate column button in ${COPY}`,
    );
    expect(broken(COPY, copy.replace('columnsMenu: "Cột",', 'columnsMenu: "Các cột",'))).toThrow(
      `exemption matches no line: ${COPY}`,
    );
  });

  const broken = (file: string, text: string) => () =>
    checkOneColumnButton({ ...sources(), [file]: text });
  const OWN = "modules/x/ui/x-grid.tsx";

  it.each([
    ["the supplier's button imported again", "import { DataGridColumnVisibility } from 'x';"],
    ["the old slot", '<Button data-slot="columns-toggle" />'],
    ["a button of its own through the action door", "<Button size='sm'>Cột</Button>"],
    ["the same button, named for assistive tech only", '<Button aria-label="Cột" />'],
    [
      "the word through a copy key of another name",
      'const COPY = { columnButton: "Cột" };\nexport const B = () => <Button>{COPY.columnButton}</Button>;',
    ],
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
