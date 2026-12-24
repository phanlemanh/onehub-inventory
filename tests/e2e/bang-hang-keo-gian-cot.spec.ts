// Row BH-5 (_acceptance/bang-hang-keo-gian-cot): dragging the columns of Bảng hàng wider or narrower. Sample company, no
// database. Each check throws a pinned message (evals.yaml E1–E8); each has its red twin in the same test, on the same
// page broken through suaTrang, or on a reading fed by hand. The widths are walked inside the tests (the 1440 project).
import { existsSync, readFileSync, writeFileSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { sampleInventory } from "../../src/app/(app)/inventory-sample-data";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { formatMoney, statusLabel } from "../../src/lib/format";
import { SAMPLE_SUBDIVISIONS, sampleUnits } from "../../src/modules/catalog/sample";
import {
  openDisplay,
  pickStatus,
  tickDisplay,
  toggleGrouping,
} from "./bang-hang-mot-dong-cong-cu-buoc";
import { regionReady, rowsShown } from "./phone-list";
import { chupAnh, suaTrang, themKieu } from "./sua-trang";
import { moSuaO } from "./support/mo-sua-o";

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "1440", "the widths are walked inside the test");
});
test.use({ actionTimeout: 30_000 });

const KEY = "onehub:column-widths:inventory";
const RECORD_ID = "4d415500-0001-4000-8000-000000000001";
const PLACE = SAMPLE_SUBDIVISIONS[1]!.name;
const RESET = GRID_COPY.sheet.resetWidths;
/** The header menu's first line (grid-copy.ts gives it to the grid's own words). */
const SORT_UP = "Tăng dần";
/** The columns of the sample company, in order, and whether the column's filter takes a number rule. Written ahead. */
const COLUMNS: readonly [title: string, number: boolean][] = [
  ["Căn", false],
  ["Toà", false],
  ["Dự án", false],
  ["Phân khu", false],
  ["Trạng thái", false],
  ["Giá chào", true],
  ["Về tay", true],
  // Row BH-6: who keeps the unit, right after what the seller nets.
  ["Đầu chủ", false],
  ["Diện tích", true],
  ["Phòng ngủ", true],
  // Row 3i: the property type, the floor (a number rule on the number it starts with) and the direction.
  ["Loại hình", false],
  ["Tầng", true],
  ["Hướng", false],
  ["Nội thất", false],
  ["Pháp lý", false],
  ["Tài chính", false],
  ["Hiện trạng", false],
  ["Xác nhận lúc", true],
];
const TITLES = COLUMNS.map(([title]) => title);
/** The narrowest column in ch of the grid's text: one with a number rule, any other. The first keeps title and sort. */
const FLOOR_CH = { number: 11, other: 8.3 };

// ─── steps ───────────────────────────────────────────────────────────────────────────────────────────────────────────

async function settled(page: Page): Promise<void> {
  await rowsShown(page);
  await regionReady(page);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
}

async function open(page: Page, path: string, width: number): Promise<void> {
  await page.setViewportSize({ width, height: width < 768 ? 800 : width === 1024 ? 768 : 900 });
  await page.goto(path);
  await settled(page);
}

interface Column {
  id: string;
  title: string;
  left: number;
  right: number;
  width: number;
  pinned: boolean;
  /** Where the edge a person takes stands: the right side, the left one for a column held to the grid's right side. */
  edge: number;
  atEnd: boolean;
  /** Pinned right, wherever its edge is. */
  end: boolean;
}
/** Every header cell as drawn, left to right in the table's order; the row numbers are titled «#». */
function columns(page: Page): Promise<Column[]> {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="data-region-body"] thead tr:first-child th[data-col-id]',
      ),
    ].map((th) => {
      const { left, right, width } = th.getBoundingClientRect();
      const name = th.querySelector('[data-slot="sheet-header"]')?.firstElementChild?.textContent;
      const end = th.dataset["pinned"] === "end";
      // Read off the edge itself: a column pinned right has it on the left only while the table fills the grid.
      const handle = th
        .querySelector('[data-slot="column-resize-handle"]')
        ?.getBoundingClientRect();
      const atEnd = handle ? handle.left - left < width / 2 : end;
      return {
        id: th.dataset["colId"]!,
        title: (name ?? th.textContent ?? "").trim(),
        left,
        right,
        width,
        pinned: th.hasAttribute("data-pinned"),
        edge: atEnd ? left : right,
        atEnd,
        end,
      };
    }),
  );
}
const at = (all: readonly Column[], title: string): Column => {
  const found = all.find((c) => c.title === title);
  if (!found) throw new Error(`no column «${title}» (${all.map((c) => c.title).join(", ")})`);
  return found;
};
/** Where the mouse takes an edge, from the column's right side: a frozen cell is clipped at its border. */
const GRAB = 2;
const widthOf = async (page: Page, title: string) => at(await columns(page), title).width;
const edgeOf = (page: Page, title: string): Locator =>
  page.getByRole("separator", { name: GRID_COPY.sheet.resizeColumn(title), exact: true });
const everyEdge = (page: Page): Locator => page.locator('[data-slot="column-resize-handle"]');

/** Brings a column's edge into view between the frozen columns and the grid's right side. */
async function bringEdge(page: Page, title: string): Promise<void> {
  await page.evaluate(
    (id) => {
      const port = document.querySelector(
        '[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]',
      )!;
      const th = port.querySelector<HTMLElement>(`thead th[data-col-id="${id}"]`)!;
      if (th.hasAttribute("data-pinned")) return;
      const box = port.getBoundingClientRect();
      const held = (side: string) =>
        [...port.querySelectorAll(`thead th[data-pinned="${side}"]`)].map((p) =>
          p.getBoundingClientRect(),
        );
      const frozen = Math.max(box.left, ...held("start").map((p) => p.right));
      const side = Math.min(box.right, ...held("end").map((p) => p.left));
      const { right } = th.getBoundingClientRect();
      if (right > side - 4) port.scrollLeft += right - side + 40;
      else if (right < frozen + 24) port.scrollLeft -= frozen + 60 - right;
    },
    at(await columns(page), title).id,
  );
}

/** Where the guide line stands, or null when it is not shown. */
function line(page: Page): Promise<number | null> {
  return page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-slot="column-resize-line"]');
    const box = el?.getBoundingClientRect();
    return box && box.width > 0 && box.height > 0 ? box.left : null;
  });
}

interface Held {
  before: Column[];
  during: Column[];
  line: number | null;
  mouse: number;
}
/** Takes a column's edge with the real mouse and moves it by `by` px, held inside the window; does not let go. */
async function hold(page: Page, title: string, by: number): Promise<Held> {
  await bringEdge(page, title);
  const before = await columns(page);
  const taken = at(before, title);
  const x = taken.edge + (taken.atEnd ? GRAB : -GRAB);
  const box = (await edgeOf(page, title).boundingBox())!;
  const y = box.y + box.height / 2;
  const to = Math.min(page.viewportSize()!.width - 3, Math.max(3, x + by));
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + (to - x) / 2, y, { steps: 4 });
  await page.mouse.move(to, y, { steps: 4 });
  return { before, during: await columns(page), line: await line(page), mouse: to };
}
async function drag(page: Page, title: string, by: number): Promise<Held> {
  const held = await hold(page, title, by);
  await page.mouse.up();
  await page.mouse.move(5, 5);
  return held;
}

// ─── checks ──────────────────────────────────────────────────────────────────────────────────────────────────────────

function assertCount(measured: number, total: number): void {
  if (measured !== total) throw new Error(`measured ${measured} of ${total} cases`);
}
const px = (n: number) => String(Math.round(n * 10) / 10);
/** Two readings of one width: the same but for the browser's own rounding of the boxes it reports. */
const same = (a: number, b: number) => Math.abs(a - b) < 0.1;

/** AC-1: while the edge is held, the line follows the pointer and no column has moved. */
function checkHeld(held: Held): void {
  for (const c of held.before) {
    const now = at(held.during, c.title).width;
    if (!same(now, c.width))
      throw new Error(`column moved before release: ${c.title} ${px(c.width)} → ${px(now)}`);
  }
  if (held.line === null) throw new Error("no line while the edge is held");
  if (Math.abs(held.line - held.mouse) > 2)
    throw new Error(`line at ${px(held.line)}, pointer at ${px(held.mouse)}`);
}

/** AC-1: after the release the edge stands where the line stopped; with `left`, the columns before it have not moved. */
function checkLanded(
  held: Held,
  after: Column[],
  title: string,
  others: "all" | "left" | "beside",
): void {
  const { edge } = at(after, title);
  if (Math.abs(edge - held.line!) > 2)
    throw new Error(`edge at ${px(edge)}, line stopped at ${px(held.line!)}`);
  // `left`: the columns after the edge share the room; `beside`: the one before a column pinned right takes it.
  const beside = others === "beside" ? held.before.findLast((c) => !c.end)!.title : null;
  for (const c of held.before) {
    if (c.title === title) {
      if (others === "left") return;
      continue;
    }
    if (c.title === beside) continue;
    const now = at(after, c.title).width;
    if (same(now, c.width)) continue;
    throw new Error(
      others === "left"
        ? `column left of the edge moved: ${c.title} ${px(c.width)} → ${px(now)}`
        : `other column moved: ${c.title} ${px(c.width)} → ${px(now)}`,
    );
  }
}

/** A drag that did nothing keeps every width too: what comes after it says something only once the column moved. */
function checkTook(before: Column[], after: Column[], title: string, by: number): void {
  const took = at(after, title).width - at(before, title).width;
  if (Math.abs(took - by) > 1.5)
    throw new Error(`the drag of ${title} took ${px(took)} px, expected ${by}`);
}

/** What a press on a header could have done by mistake: the order of the rows, a menu, the selected cells. */
const sheetState = (page: Page) =>
  page.evaluate(() => ({
    rows: [...document.querySelectorAll<HTMLElement>("tbody tr[data-row-id]")]
      .slice(0, 8)
      .map((tr) => tr.dataset["rowId"]),
    menus: document.querySelectorAll('[role="menu"]').length,
    cells: [
      ...document.querySelectorAll<HTMLElement>("td[data-cell-selected], td[data-cell-focused]"),
    ]
      .map((td) => `${td.closest("tr")!.dataset["rowId"]} ${td.dataset["colId"]}`)
      .join(),
  }));
type Sheet = Awaited<ReturnType<typeof sheetState>>;
function checkSheet(before: Sheet, after: Sheet): void {
  if (before.rows.join() !== after.rows.join()) throw new Error("drag sorted the grid");
  if (before.menus !== after.menus) throw new Error("drag opened a menu");
  if (before.cells !== after.cells) throw new Error("drag changed the selected cells");
}

/** Chooses one cell of the grid, so a press that reached the grid would show. */
async function choose(page: Page, field: string, row = 0): Promise<void> {
  const cell = page
    .locator(`[data-slot="data-region-body"] tbody td[data-col-id="${field}"]`)
    .nth(row);
  await cell.click({ position: { x: 6, y: 6 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
}
/** A press that missed the edge changes no width either: what lies under the pointer is the edge itself. */
async function checkOnEdge(page: Page, title: string, x: number, y: number): Promise<void> {
  const name = await page.evaluate(
    ([left, top]) => document.elementFromPoint(left!, top!)?.getAttribute("aria-label") ?? "",
    [x, y],
  );
  if (name !== GRID_COPY.sheet.resizeColumn(title))
    throw new Error(`the press misses the edge of ${title}: «${name}»`);
}

/** Makes one drawn column wider on the page, behind the product's back. */
async function bend(page: Page, title: string, by: number): Promise<void> {
  const all = await columns(page);
  await suaTrang(
    page,
    ({ i, width }) => {
      const cols = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="data-region-body"] colgroup col'),
      ].filter((c) => c.style.width !== "");
      cols[i]!.style.width = `${width}px`;
    },
    { i: all.findIndex((c) => c.title === title), width: at(all, title).width + by },
  );
}

// ─── AC-1 · drag ─────────────────────────────────────────────────────────────────────────────────────────────────────

test.describe("AC-1 · drag", () => {
  for (const width of [1440, 1024])
    test(`AC-1 · drag: a frozen, a text and a price column at ${width}, wider then narrower`, async ({
      page,
    }) => {
      const DRAGS = ["Toà", "Dự án", "Giá chào"].flatMap((title) =>
        [80, -24].map((by) => ({ title, by })),
      );
      await open(page, "/inventory", width);
      await choose(page, "Listing.buildingName");
      let measured = 0;
      for (const { title, by } of DRAGS) {
        const sheet = await sheetState(page);
        const held = await hold(page, title, by);
        checkHeld(held);
        await page.mouse.up();
        const after = await columns(page);
        console.log(
          `${width} ${title} ${by}: line ${px(held.line!)}, edge ${px(at(after, title).right)}`,
        );
        checkLanded(held, after, title, "all");
        checkSheet(sheet, await sheetState(page));
        expect(await line(page)).toBeNull();
        measured += 1;
      }
      assertCount(measured, 6);

      // A press that does not move changes nothing.
      await bringEdge(page, "Dự án");
      const [still, sheet] = [await columns(page), await sheetState(page)];
      expect(sheet.cells).toContain("Listing.buildingName");
      const [x, y] = [
        at(still, "Dự án").right - GRAB,
        (await edgeOf(page, "Dự án").boundingBox())!.y + 8,
      ];
      await checkOnEdge(page, "Dự án", x, y);
      await expect(checkOnEdge(page, "Dự án", x - 40, y)).rejects.toThrow(
        "the press misses the edge of Dự án",
      );
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.up();
      const pressed = await columns(page);
      for (const c of still) expect(px(at(pressed, c.title).width), c.title).toBe(px(c.width));
      checkSheet(sheet, await sheetState(page));
    });

  test("AC-1 · drag: few columns, the edge lands on the line and the left side stands", async ({
    page,
  }) => {
    await open(page, "/inventory", 1440);
    for (const title of TITLES.slice(4)) await tickDisplay(page, title);
    await page.keyboard.press("Escape");
    await page.mouse.move(5, 5);
    const four = await columns(page);
    expect(four.map((c) => c.title).slice(1)).toEqual(TITLES.slice(0, 4));
    let last: Held | null = null;
    for (const [title, by] of [
      ["Dự án", -40],
      ["Phân khu", -40],
      ["Toà", 30],
    ] as const) {
      last = await drag(page, title, by);
      const after = await columns(page);
      checkHeld(last);
      checkTook(last.before, after, title, by);
      console.log(`few ${title}: line ${px(last.line!)}, edge ${px(at(after, title).right)}`);
      checkLanded(last, after, title, "left");
    }
    // A drag that moves nothing would land on its own line as well: the column must have taken the new width.
    const now = await columns(page);
    expect(() => checkTook(now, now, "Toà", 30)).toThrow();
    await bend(page, "Căn", 12);
    const bent = await columns(page);
    const held = { ...last!, line: at(bent, "Toà").right };
    expect(() => checkLanded(held, bent, "Toà", "left")).toThrow(
      /^column left of the edge moved: Căn \S+ → \S+$/,
    );
  });

  test("AC-1 · drag: one column left to scroll, so Toà is drawn past its 35 %: the edge still lands on the line", async ({
    page,
  }) => {
    await open(page, "/inventory", 1440);
    const LEFT = ["Căn", "Toà", "Giá chào"];
    for (const title of TITLES.filter((t) => !LEFT.includes(t))) await tickDisplay(page, title);
    await page.keyboard.press("Escape");
    await page.mouse.move(5, 5);
    const three = await frozenNow(page);
    const drawn = at(three.frozen, "Toà").width;
    expect((await columns(page)).map((c) => c.title).slice(1)).toEqual(LEFT);
    expect(drawn, "Toà is drawn past 35 % of the grid").toBeGreaterThan(three.grid * 0.35 + 20);

    const toa = edgeOf(page, "Toà");
    const pressed = async (key: string) => {
      const before = await widthOf(page, "Toà");
      await toa.focus();
      await page.keyboard.press(key);
      return (await widthOf(page, "Toà")) - before;
    };
    const checkNotNarrower = (by: number) => {
      if (by < -1) throw new Error(`the key for wider narrowed the column by ${px(-by)} px`);
    };
    for (const key of ["ArrowRight", "End"]) checkNotNarrower(await pressed(key));
    checkStep("ArrowLeft", await pressed("ArrowLeft"), -16);
    expect(() => checkNotNarrower(-35.6)).toThrow(
      "the key for wider narrowed the column by 35.6 px",
    );
    await toa.focus();
    await page.keyboard.press("Enter");
    const held = await drag(page, "Toà", -20);
    const after = await columns(page);
    checkLanded(held, after, "Toà", "left");
    console.log(
      `past 35 %: drawn ${px(drawn)}, line ${px(held.line!)}, edge ${px(at(after, "Toà").right)}`,
    );
    expect(Math.abs(at(after, "Toà").width - (drawn - 20))).toBeLessThanOrEqual(2);
  });

  test("AC-1 · drag: a finger drags the edge and the grid does not scroll", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1024, height: 768 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto("/inventory");
    await settled(page);
    const cdp = await context.newCDPSession(page);
    const scrolled = () =>
      page
        .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
        .evaluate((el) => el.scrollLeft);
    const swipe = async (by: number) => {
      // Room on both sides, so a swipe the browser took for itself would show.
      await page
        .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
        .evaluate((el) => (el.scrollLeft = 40));
      await page.waitForTimeout(100);
      const before = await columns(page);
      const x = at(before, "Dự án").right - 4;
      const y = (await edgeOf(page, "Dự án").boundingBox())!.y + 12;
      const from = await scrolled();
      const touch = (type: string, to?: number) =>
        cdp.send("Input.dispatchTouchEvent", {
          type: type as "touchStart",
          touchPoints: to === undefined ? [] : [{ x: to, y }],
        });
      await touch("touchStart", x);
      for (let i = 1; i <= 8; i += 1) await touch("touchMove", x + (by * i) / 8);
      // The browser hands touch moves over once a frame: the line is read after the last one arrived.
      await page.waitForTimeout(100);
      const stopped = await line(page);
      await touch("touchEnd");
      await page.waitForTimeout(100);
      return { before, stopped, from, to: await scrolled(), after: await columns(page) };
    };
    const checkTouch = (s: Awaited<ReturnType<typeof swipe>>) => {
      if (s.from !== s.to) throw new Error("touch drag scrolled the grid");
      const edge = at(s.after, "Dự án").right;
      if (s.stopped === null || Math.abs(edge - s.stopped) > 2)
        throw new Error(`finger let go at ${s.stopped}, edge stands at ${px(edge)}`);
    };
    expect((await edgeOf(page, "Dự án").boundingBox())!.width).toBe(20);
    const s = await swipe(80);
    checkTouch(s);
    expect(() => checkTouch({ ...s, stopped: s.stopped! + 9 })).toThrow(
      /^finger let go at \S+, edge stands at \S+$/,
    );
    expect(Math.round(at(s.after, "Dự án").width - at(s.before, "Dự án").width)).toBe(80);

    await themKieu(page, {
      content: '[data-slot="column-resize-handle"]{touch-action:auto !important}',
    });
    const taken = await swipe(-60);
    expect(() => checkTouch(taken)).toThrow("touch drag scrolled the grid");
    await context.close();
  });

  test("AC-1 · red: a column that moves early, an edge off the line, a press that reaches the header", async ({
    page,
  }) => {
    await open(page, "/inventory", 1440);
    expect((await edgeOf(page, "Dự án").boundingBox())!.width).toBe(10);
    const held = await hold(page, "Dự án", 80);
    checkHeld(held);
    await bend(page, "Dự án", 30);
    const early = { ...held, during: await columns(page) };
    expect(() => checkHeld(early)).toThrow(/^column moved before release: Dự án \S+ → \S+$/);
    expect(() => checkHeld({ ...held, line: null })).toThrow("no line while the edge is held");
    expect(() => checkHeld({ ...held, line: held.line! + 9 })).toThrow(
      /^line at \S+, pointer at \S+$/,
    );
    const sheet = await sheetState(page);
    await page.mouse.up();
    await bend(page, "Dự án", 10);
    const off = await columns(page);
    expect(() => checkLanded(held, off, "Dự án", "all")).toThrow(
      /^edge at \S+, line stopped at \S+$/,
    );
    await bend(page, "Giá chào", 12);
    const other = await columns(page);
    expect(() =>
      checkLanded({ ...held, line: at(other, "Dự án").right }, other, "Dự án", "all"),
    ).toThrow(/^other column moved: Giá chào \S+ → \S+$/);
    await choose(page, "Listing.buildingName", 1);
    const chosen = await sheetState(page);
    expect(() => checkSheet(sheet, chosen)).toThrow("drag changed the selected cells");
    // The header under the edge, pressed as a click that went through would: it opens its menu and sorts.
    await page
      .locator('[data-slot="data-region-body"] thead th[data-col-id="Listing.listPrice"] button')
      .first()
      .click();
    await page.getByRole("menuitem", { name: SORT_UP }).waitFor();
    const menu = await sheetState(page);
    expect(() => checkSheet(sheet, menu)).toThrow("drag opened a menu");
    await page.getByRole("menuitem", { name: SORT_UP }).click();
    await page.getByRole("menu").waitFor({ state: "hidden" });
    const sorted = await sheetState(page);
    expect(() => checkSheet(sheet, sorted)).toThrow("drag sorted the grid");
    expect(() => assertCount(5, 6)).toThrow("measured 5 of 6 cases");
  });
});

/** The box the grid scrolls in. */
const portOf = (page: Page) =>
  page.locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]');
const scrollTo = async (page: Page, left: number) => {
  await portOf(page).evaluate((el, to) => (el.scrollLeft = to), left);
  await page.waitForTimeout(100);
};
/** Pins a column from its header's menu, or lets it go. */
async function pin(page: Page, title: string, side: "trái" | "phải"): Promise<void> {
  await bringEdge(page, title);
  const { id } = at(await columns(page), title);
  await page
    .locator(`[data-slot="data-region-body"] thead th[data-col-id="${id}"] button`)
    .first()
    .click();
  await page.getByRole("menuitem", { name: `Ghim bên ${side}` }).click();
  await page.getByRole("menu").waitFor({ state: "hidden" });
  await page.mouse.move(5, 5);
  await settled(page);
}

test.describe("AC-1 · drag where the grid moves", () => {
  for (const width of [1440, 1024])
    test(`AC-1 · drag: scrolled to the right end at ${width}, a column made narrower stays under the line`, async ({
      page,
    }) => {
      await open(page, "/inventory", width);
      await scrollTo(page, 9999);
      const far = await portOf(page).evaluate((el) => el.scrollLeft);
      expect(far, "the grid scrolls sideways").toBeGreaterThan(100);
      for (const title of ["Xác nhận lúc", "Tài chính"]) {
        const held = await drag(page, title, -60);
        checkHeld(held);
        const after = await columns(page);
        checkTook(held.before, after, title, -60);
        checkLanded(held, after, title, "all");
      }
      // The strip left after the last column goes as the person scrolls back, and does not come again.
      const strip = () =>
        portOf(page).evaluate(
          (el) => el.scrollWidth - el.querySelector("table")!.getBoundingClientRect().width,
        );
      const checkNoStrip = async () => {
        const left = await strip();
        if (left > 1.5) throw new Error(`an empty strip of ${px(left)} px after the last column`);
      };
      expect(Math.round(await strip())).toBe(120);
      await expect(checkNoStrip()).rejects.toThrow(
        /^an empty strip of \S+ px after the last column$/,
      );
      await scrollTo(page, far - 200);
      await scrollTo(page, 9999);
      await checkNoStrip();

      // Red: without the room kept, the browser pulls the grid back and the edge leaves the line.
      const held = await drag(page, "Xác nhận lúc", -20);
      checkLanded(held, await columns(page), "Xác nhận lúc", "all");
      await suaTrang(page.locator('[data-slot="data-region-scroll-content"]'), (el) => {
        el.style.minWidth = "";
      });
      const pulled = await columns(page);
      expect(() => checkLanded(held, pulled, "Xác nhận lúc", "all")).toThrow(
        /^edge at \S+, line stopped at \S+$/,
      );
    });

  test("AC-1 · drag: the grid scrolled sideways while the edge is held, the edge stands under the pointer", async ({
    page,
  }) => {
    await open(page, "/inventory", 1440);
    const held = await hold(page, "Dự án", 40);
    await scrollTo(page, 50 + (await portOf(page).evaluate((el) => el.scrollLeft)));
    await page.mouse.up();
    await page.mouse.move(5, 5);
    const after = await columns(page);
    checkTook(held.before, after, "Dự án", 90);
    checkLanded(held, after, "Dự án", "all");
  });

  test("AC-1 · drag: while the columns outgrow the grid there is no room to share, and no other column changes", async ({
    page,
  }) => {
    await open(page, "/inventory", 1440);
    const SHOWN = ["Căn", "Toà", "Dự án", "Phân khu", "Trạng thái", "Giá chào"];
    for (const title of TITLES.filter((t) => !SHOWN.includes(t))) await tickDisplay(page, title);
    await page.keyboard.press("Escape");
    // The last column stands at the side of the window, so a key takes it to its widest.
    await edgeOf(page, "Giá chào").focus();
    await page.keyboard.press("End");
    await settled(page);
    await scrollTo(page, 0);
    for (const [title, by] of [
      ["Dự án", 120],
      ["Dự án", -240],
    ] as const) {
      const held = await drag(page, title, by);
      checkHeld(held);
      const after = await columns(page);
      checkTook(held.before, after, title, by);
      checkLanded(held, after, title, "all");
      const far = await portOf(page).evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(far, "the columns outgrow the grid").toBeGreaterThan(50);
    }
  });

  test("AC-1 · drag: a column pinned right is taken by its left edge, one pinned left by its right edge", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await open(page, "/inventory", 1440);
    await pin(page, "Giá chào", "phải");
    expect(at(await columns(page), "Giá chào").atEnd).toBe(true);
    let measured = 0;
    const take = async (
      title: string,
      by: number,
      wider: number,
      others: "all" | "left" | "beside",
    ) => {
      const held = await drag(page, title, by);
      checkHeld(held);
      const after = await columns(page);
      checkTook(held.before, after, title, wider);
      checkLanded(held, after, title, others);
      measured += 1;
    };
    await take("Giá chào", -60, 60, "all");
    await take("Giá chào", 30, -30, "all");
    await pin(page, "Phân khu", "trái");
    expect((await columns(page)).slice(0, 4).map((c) => c.title)[3]).toBe("Phân khu");
    await take("Phân khu", 40, 40, "all");

    // The one after it dragged first: the pinned one, given back its own width, stands before it and may not move.
    await edgeOf(page, "Phân khu").focus();
    await page.keyboard.press("Enter");
    // Few columns: the table fills the grid, so the one pinned right keeps to its side.
    const LEFT = ["Căn", "Toà", "Phân khu", "Dự án", "Diện tích", "Giá chào"];
    for (const title of TITLES.filter((t) => !LEFT.includes(t))) await tickDisplay(page, title);
    await page.keyboard.press("Escape");
    await page.mouse.move(5, 5);
    expect((await columns(page)).map((c) => c.title).slice(1)).toEqual(LEFT);
    const sideOf = async () =>
      portOf(page).evaluate((el) => el.getBoundingClientRect().left + el.clientWidth);
    const checkSide = async () => {
      const gap = (await sideOf()) - at(await columns(page), "Giá chào").right;
      if (Math.abs(gap) > 1.5) throw new Error(`the column pinned right stands ${px(gap)} px off`);
    };
    // Pinned, it stands before Dự án on screen, so Dự án takes of the room it leaves.
    const unpulled = at(await columns(page), "Dự án").width;
    await take("Phân khu", -20, -20, "left");
    expect(at(await columns(page), "Dự án").width - unpulled).toBeGreaterThan(5);
    for (const [title, by, wider] of [
      ["Dự án", -40, -40],
      ["Phân khu", -40, -40],
      ["Giá chào", 20, -20],
      ["Giá chào", -40, 40],
    ] as const) {
      await take(title, by, wider, title === "Giá chào" ? "beside" : "left");
      await checkSide();
    }
    // The one beside it dragged too: nobody takes the room, so the table ends before the grid does. The pinned one then
    // stands after the others with its edge on the right, and no drag changes a column dragged before.
    const checkStands = async () => {
      const all = await columns(page);
      const gap = at(all, "Giá chào").left - at(all, "Diện tích").right;
      if (Math.abs(gap) > 1.5)
        throw new Error(`${px(gap)} px stand before the column pinned right`);
      expect(at(all, "Giá chào").atEnd).toBe(false);
    };
    for (const [title, by] of [
      ["Diện tích", -60],
      ["Giá chào", -20],
      ["Giá chào", 30],
      ["Dự án", 25],
    ] as const) {
      await take(title, by, by, "all");
      await checkStands();
    }
    await expect(checkSide()).rejects.toThrow(/^the column pinned right stands \S+ px off$/);
    // Dragged past the end of the grid it fills it again, and the edge is back on its left.
    await take("Dự án", 200, 200, "all");
    await checkSide();
    expect(at(await columns(page), "Giá chào").atEnd).toBe(true);
    await take("Giá chào", -30, 30, "all");
    assertCount(measured, 14);
    await suaTrang(portOf(page).locator('thead th[data-pinned="end"]'), (el) => {
      el.style.transform = "translateX(9px)";
    });
    await expect(checkStands()).rejects.toThrow(/^\S+ px stand before the column pinned right$/);
  });
});

// ─── AC-2 · keys ─────────────────────────────────────────────────────────────────────────────────────────────────────

interface Stop {
  column: string | null;
  edge: boolean;
  /** The column's filter: its box, or the button of a column filtered by a list. */
  filter: boolean;
  name: string;
  grid: boolean;
}
const focusNow = (page: Page): Promise<Stop | null> =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el?.closest('[data-slot="data-region"]')) return null;
    return {
      column:
        el
          .closest("th")
          ?.querySelector('[data-slot="sheet-header"]')
          ?.firstElementChild?.textContent?.trim() ?? null,
      edge: el.matches('[data-slot="column-resize-handle"]'),
      filter: el.closest('[data-slot="column-filter"]') !== null,
      name: el.getAttribute("aria-label") ?? "",
      grid: el.matches('table[data-slot="data-grid-table"]') || el.closest("tbody") !== null,
    };
  });

/** Tab from the first column's header to the grid: every stop, the grid's once. */
async function walkHeaders(page: Page): Promise<Stop[]> {
  await page
    .locator('[data-slot="data-region-body"] thead th[data-col-id="Listing.unitNumber"] button')
    .first()
    .focus();
  const stops = [(await focusNow(page))!];
  for (let i = 0; i < 80 && !stops.at(-1)!.grid; i += 1) {
    await page.keyboard.press("Tab");
    const stop = await focusNow(page);
    if (!stop) break;
    stops.push(stop);
  }
  return stops;
}
/** AC-2: the edge that has focus is seen: between the columns that stay put and the grid's right side. */
async function checkSeen(page: Page, title: string): Promise<void> {
  const all = await columns(page);
  const { edge, pinned } = at(all, title);
  if (pinned) return; // it stays put, so nothing slides over it
  const from = Math.max(...all.filter((c) => c.pinned && !c.end).map((c) => c.right));
  const side = await portOf(page).evaluate(
    (el) => el.getBoundingClientRect().left + el.clientWidth,
  );
  const to = Math.min(side, ...all.filter((c) => c.end && c.title !== title).map((c) => c.left));
  if (edge < from + 2 || edge > to + 1)
    throw new Error(
      `focused edge out of sight: ${px(edge)}, the grid shows ${px(from)} to ${px(to)}`,
    );
}
/** AC-2: each column's last stop is its own edge, under its own name, right after its filter; then the grid. */
function checkWalk(stops: readonly Stop[], titles: readonly string[]): void {
  for (const title of titles) {
    const mine = stops.filter((s) => s.column === title);
    const edges = mine.filter((s) => s.edge);
    if (edges.length !== 1 || !mine.at(-1)!.edge)
      throw new Error(`edge of ${title} not reached by Tab`);
    if (edges[0]!.name === "") throw new Error("edge has no name");
    expect(edges[0]!.name).toBe(GRID_COPY.sheet.resizeColumn(title));
    if (!mine.at(-2)?.filter) throw new Error(`edge of ${title} does not follow its filter`);
  }
  expect([...new Set(stops.filter((s) => s.edge).map((s) => s.column))]).toEqual(titles);
  if (!stops.at(-1)!.grid) throw new Error("grid not reached by Tab");
}
function checkStep(key: string, moved: number, want: number): void {
  if (Math.abs(moved - want) > 1)
    throw new Error(`${key} moved ${Math.round(moved)} px, expected ${want}`);
}
function checkFocusKept(stop: Stop | null, title: string, key: string): void {
  if (!stop?.edge || stop.column !== title) throw new Error(`focus left the edge after ${key}`);
}
const look = (edge: Locator) =>
  edge.evaluate((el) => {
    const s = getComputedStyle(el);
    return `${s.boxShadow}|${s.outlineStyle}|${s.backgroundColor}`;
  });

test("AC-2 · keys: Tab reaches the edge after the filter, arrows move it, Home and End go to the limits", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await open(page, "/inventory", 1440);
  const edge = edgeOf(page, "Dự án");
  const quiet = await look(edge);
  await page.getByLabel("Lọc cột Dự án").focus();
  await page.keyboard.press("Tab");
  await expect(edge).toBeFocused();
  expect(await look(edge), "the focused edge looks different").not.toBe(quiet);
  const value = async (name: "now" | "min" | "max") =>
    Number(await edge.getAttribute(`aria-value${name}`));
  expect(Math.abs((await value("now")) - (await widthOf(page, "Dự án")))).toBeLessThanOrEqual(1);
  expect(await value("min")).toBeLessThanOrEqual(await value("now"));
  expect(await value("now")).toBeLessThanOrEqual(await value("max"));
  // A cell was chosen before: the keys of the edge must not move it.
  const chosen = () =>
    page.evaluate(() => {
      const td = document.querySelector<HTMLElement>("td[data-cell-focused]");
      return td && `${td.closest("tr")!.dataset["rowId"]} ${td.dataset["colId"]}`;
    });
  await page
    .locator('[data-slot="data-region-body"] tbody td[data-col-id="Listing.listPrice"]')
    .first()
    .click({ position: { x: 6, y: 6 } });
  await edge.focus();
  const cell = await chosen();
  expect(cell).toContain("Listing.listPrice");
  let pressed = 0;
  const press = async (key: string) => {
    const before = await widthOf(page, "Dự án");
    await page.keyboard.press(key);
    checkFocusKept(await focusNow(page), "Dự án", key);
    pressed += 1;
    return (await widthOf(page, "Dự án")) - before;
  };
  let sum = 0;
  for (let i = 0; i < 3; i += 1) sum += await press("ArrowRight");
  checkStep("ArrowRight ×3", sum, 48);
  checkStep("ArrowLeft", await press("ArrowLeft"), -16);
  await press("Home");
  expect(Math.abs((await widthOf(page, "Dự án")) - (await value("min")))).toBeLessThanOrEqual(1);
  await press("End");
  expect(Math.abs((await widthOf(page, "Dự án")) - (await value("max")))).toBeLessThanOrEqual(1);
  assertCount(pressed, 6);
  expect(await chosen(), "the chosen cell stands").toBe(cell);

  await page.evaluate(() => localStorage.clear());
  await open(page, "/inventory", 1440);
  // With a cell chosen in the grid, Tab still goes from edge to header, not from cell to cell.
  await page
    .locator('[data-slot="data-region-body"] tbody td[data-col-id="Listing.unitNumber"]')
    .first()
    .click({ position: { x: 3, y: 3 } });
  const stops = await walkHeaders(page);
  checkWalk(stops, TITLES);

  // Red twins.
  expect(() => checkWalk(stops.slice(0, -1), TITLES)).toThrow("grid not reached by Tab");
  expect(() => checkStep("ArrowRight", 10, 16)).toThrow("ArrowRight moved 10 px, expected 16");
  await edge.focus();
  await suaTrang(edge, (el) => el.blur());
  const lost = await focusNow(page);
  expect(() => checkFocusKept(lost, "Dự án", "ArrowRight")).toThrow(
    "focus left the edge after ArrowRight",
  );
  await suaTrang(page.getByLabel("Lọc cột Diện tích"), (el) => el.setAttribute("tabindex", "-1"));
  const unfiltered = await walkHeaders(page);
  expect(() => checkWalk(unfiltered, TITLES)).toThrow(
    "edge of Diện tích does not follow its filter",
  );
  await suaTrang(page.getByLabel("Lọc cột Diện tích"), (el) => el.removeAttribute("tabindex"));
  await suaTrang(edgeOf(page, "Giá chào"), (el) => el.removeAttribute("aria-label"));
  const nameless = await walkHeaders(page);
  expect(() => checkWalk(nameless, TITLES)).toThrow("edge has no name");
  await suaTrang(edgeOf(page, "Dự án"), (el) => el.removeAttribute("tabindex"));
  const skipped = await walkHeaders(page);
  expect(() => checkWalk(skipped, TITLES)).toThrow("edge of Dự án not reached by Tab");
});

test("AC-2 · keys: an edge moved by keys stays in sight at 1024, wider and narrower", async ({
  page,
}) => {
  await open(page, "/inventory", 1024);
  const edge = edgeOf(page, "Phân khu");
  await edge.focus();
  for (const key of ["End", "Home", "End"]) {
    const was = await widthOf(page, "Phân khu");
    await page.keyboard.press(key);
    await page.waitForTimeout(150);
    expect(Math.abs((await widthOf(page, "Phân khu")) - was), key).toBeGreaterThan(50);
    await expect(edge).toBeFocused();
    await checkSeen(page, "Phân khu");
  }
  await scrollTo(page, 0);
  await expect(checkSeen(page, "Phân khu")).rejects.toThrow(/^focused edge out of sight: /);
});

test("AC-2 · keys: with a column pinned right, every edge Tab reaches is in sight", async ({
  page,
}) => {
  await open(page, "/inventory", 1440);
  await pin(page, "Giá chào", "phải");
  await page.getByLabel("Lọc cột Căn").focus();
  const names = (await columns(page)).slice(1).map((c) => c.title);
  let measured = 0;
  for (let press = 0; press < 4 * names.length && measured < names.length; press += 1) {
    await page.keyboard.press("Tab");
    const name = await page.evaluate(() =>
      document.activeElement?.getAttribute("role") === "separator"
        ? document.activeElement.getAttribute("aria-label")
        : null,
    );
    if (!name) continue;
    await page.waitForTimeout(100);
    const title = names.find((n) => name === GRID_COPY.sheet.resizeColumn(n))!;
    await checkSeen(page, title);
    measured += 1;
  }
  assertCount(measured, TITLES.length);
});

// ─── AC-3 · one back ─────────────────────────────────────────────────────────────────────────────────────────────────

test("AC-3 · one back: a double click or Enter gives one column its automatic width, the other keeps its own", async ({
  page,
}) => {
  await open(page, "/inventory", 1440);
  const own = await columns(page);
  const check = async (kept: number) => {
    const now = await columns(page);
    const [back, want] = [at(now, "Dự án").width, at(own, "Dự án").width];
    if (!same(back, want))
      throw new Error(`column kept ${px(back)}, automatic width is ${px(want)}`);
    const other = at(now, "Giá chào").width;
    if (!same(other, kept))
      throw new Error(`other column lost its width: ${px(kept)} → ${px(other)}`);
  };
  await drag(page, "Dự án", 90);
  await drag(page, "Giá chào", 40);
  const kept = await widthOf(page, "Giá chào");
  expect(Math.round(kept - at(own, "Giá chào").width)).toBe(40);
  await expect(check(kept)).rejects.toThrow(/^column kept \S+, automatic width is \S+$/);

  await bringEdge(page, "Dự án");
  await page.mouse.dblclick(
    at(await columns(page), "Dự án").right - GRAB,
    (await edgeOf(page, "Dự án").boundingBox())!.y + 10,
  );
  await check(kept);

  await drag(page, "Dự án", 90);
  await edgeOf(page, "Dự án").focus();
  await page.keyboard.press("Enter");
  await check(kept);
  await expect(edgeOf(page, "Dự án")).toBeFocused();

  // A cell that opens its record on Enter was chosen before: Enter on the edge is still the edge's.
  await drag(page, "Dự án", 90);
  const cell = page
    .locator('[data-slot="data-region-body"] tbody td[data-col-id="Listing.buildingName"]')
    .first();
  await cell.click({ position: { x: 6, y: 6 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
  await edgeOf(page, "Dự án").focus();
  await page.keyboard.press("Enter");
  await check(kept);
  const record = page.locator('[data-slot="record-panel"]');
  await expect(record).toHaveCount(0);
  // The same key on the cell itself does open it, so the line above had something to miss.
  await cell.click({ position: { x: 6, y: 6 } });
  await page.keyboard.press("Enter");
  await expect(record).toHaveCount(1);
  await closeRecord(page);

  // Red: every column given back at once.
  await openDisplay(page);
  await page.getByRole("menuitem", { name: RESET }).click();
  await expect(check(kept)).rejects.toThrow(/^other column lost its width: \S+ → \S+$/);
});

// ─── AC-4 · all back ─────────────────────────────────────────────────────────────────────────────────────────────────

const menuLines = async (page: Page): Promise<string[]> => {
  await openDisplay(page);
  return (await page.locator('[role^="menuitem"]').allInnerTexts()).map((t) => t.trim());
};
function checkOffer(lines: readonly string[], dragged: boolean): void {
  if (lines.includes(RESET) !== dragged)
    throw new Error(
      dragged ? "no reset entry with dragged columns" : "reset entry shown with no dragged column",
    );
}
function checkAllBack(own: readonly Column[], now: readonly Column[]): void {
  for (const c of own) {
    const width = at(now, c.title).width;
    if (!same(width, c.width))
      throw new Error(`column ${c.title} kept ${px(width)} after reset all`);
  }
}

test("AC-4 · all back: the line of «Hiển thị» gives every column its automatic width, by mouse and by keys", async ({
  page,
}) => {
  await open(page, "/inventory", 1440);
  const own = await columns(page);
  const quiet = await menuLines(page);
  checkOffer(quiet, false);
  expect(() => checkOffer(quiet, true)).toThrow("no reset entry with dragged columns");
  // Main's menu: the grouping tick, one tick per column but the first, and the column that starts hidden.
  expect(quiet).toEqual(["Nhóm theo Toà", ...TITLES.slice(1), "Điều kiện phí"]);
  await page.keyboard.press("Escape");

  for (const way of ["mouse", "keys"] as const) {
    await drag(page, "Dự án", 90);
    await drag(page, "Toà", -20);
    expect(() => checkOffer([...quiet, RESET], false)).toThrow(
      "reset entry shown with no dragged column",
    );
    const offered = await menuLines(page);
    checkOffer(offered, true);
    expect(offered).toEqual([quiet[0], RESET, ...quiet.slice(1)]);
    const item = page.getByRole("menuitem", { name: RESET });
    if (way === "mouse") await item.click();
    else {
      await page.keyboard.press("Escape");
      await page.locator('[role="menu"]').waitFor({ state: "hidden" });
      await page.locator('[data-slot="display-menu"]').filter({ visible: true }).focus();
      await page.keyboard.press("Enter");
      await item.waitFor();
      for (let i = 0; i < 4; i += 1) {
        if (await item.evaluate((el) => el === document.activeElement)) break;
        await page.keyboard.press("ArrowDown");
      }
      await expect(item).toBeFocused();
      await page.keyboard.press("Enter");
    }
    await item.waitFor({ state: "hidden" });
    checkAllBack(own, await columns(page));
    checkOffer(await menuLines(page), false);
    await page.keyboard.press("Escape");
  }
  // Red: one column still at its dragged width.
  await drag(page, "Dự án", 90);
  const one = await columns(page);
  expect(() => checkAllBack(own, one)).toThrow(/^column Dự án kept \S+ after reset all$/);
});

// ─── AC-5 · kept ─────────────────────────────────────────────────────────────────────────────────────────────────────

const TO = 260;
function checkKept(after: string, width: number, dragged: number): void {
  if (Math.abs(width - dragged) > 1)
    throw new Error(`width after ${after} ${px(width)}, dragged to ${px(dragged)}`);
}
/**
 * Everything this row keeps in the browser: one key, column names and numbers. After "=" stands what was on screen when
 * the last edge was let go (column-sizes.ts): the grid's width, a number made of the columns shown, a column's width.
 */
function checkStored(all: Record<string, string>, fields: readonly string[]): string[] {
  const mine = Object.keys(all).filter((key) => key.startsWith("onehub:column-widths"));
  expect(mine).toEqual([KEY]);
  const names: string[] = [];
  for (const [name, value] of Object.entries(JSON.parse(all[KEY]!) as Record<string, unknown>)) {
    if (typeof value !== "number") throw new Error(`stored value is not a number: ${name}`);
    if (name !== "=" && name !== "=#" && !fields.includes(name.replace(/^=/, "")))
      throw new Error(`stored name is no column: ${name}`);
    names.push(name);
  }
  return names;
}
const fieldsOf = async (page: Page) => (await columns(page)).map((c) => c.id);
const stored = (page: Page) => page.evaluate(() => ({ ...localStorage }) as Record<string, string>);
function checkNoError(errors: readonly string[]): void {
  if (errors.length > 0) throw new Error(`blocked storage broke the page: ${errors[0]}`);
}

test("AC-5 · kept: reload, a new tab, a place, a status; what the browser keeps is names and numbers", async ({
  page,
  context,
}) => {
  test.setTimeout(90_000);
  await open(page, "/inventory", 1440);
  const own = await widthOf(page, "Dự án");
  await drag(page, "Dự án", TO - own);
  const dragged = await widthOf(page, "Dự án");
  expect(Math.abs(dragged - TO)).toBeLessThanOrEqual(1);
  let measured = 0;
  const kept = async (after: string, on: Page) => {
    checkKept(after, await widthOf(on, "Dự án"), dragged);
    measured += 1;
  };
  await page.reload();
  await settled(page);
  await kept("reload", page);
  const tab = await context.newPage();
  await open(tab, "/inventory", 1440);
  await kept("a new tab", tab);
  // Each of the two did change the rows, or the width kept would say nothing.
  const all = { place: "Listing.subdivisionName", status: "Listing.standardStatus" };
  const values = async (field: string) => [...new Set(await cellsOf(tab, field, 30))];
  expect(await values(all.place)).not.toEqual([PLACE]);
  expect(await values(all.status)).not.toEqual([statusLabel("Active")]);
  await open(tab, `/inventory?place=${encodeURIComponent(PLACE)}`, 1440);
  expect(await values(all.place)).toEqual([PLACE]);
  await kept("a place", tab);
  await open(tab, "/inventory", 1440);
  await pickStatus(tab, statusLabel("Active"));
  await settled(tab);
  expect(await values(all.status)).toEqual([statusLabel("Active")]);
  await kept("a status", tab);
  // The fifth, a saved view, is in tests/column-resize-view.test.tsx: the sample company saves none.
  assertCount(measured, 4);
  const fields = await fieldsOf(page);
  expect(checkStored(await stored(page), fields)).toEqual([at(await columns(page), "Dự án").id]);
  // A width given back in one tab reaches the other.
  await edgeOf(tab, "Dự án").focus();
  await tab.keyboard.press("Enter");
  await expect.poll(async () => px(await widthOf(page, "Dự án"))).toBe(px(own));

  // Red: nothing kept, and a text among the numbers.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await settled(page);
  const fresh = await widthOf(page, "Dự án");
  expect(() => checkKept("reload", fresh, dragged)).toThrow(
    /^width after reload \S+, dragged to \S+$/,
  );
  const withText = {
    [KEY]: JSON.stringify({ "Listing.subdivisionName": 260, "Listing.note": "x" }),
  };
  expect(() => checkStored(withText, fields)).toThrow("stored value is not a number: Listing.note");
});

test("AC-5 · kept: once the room is shared out, the grid's width and one number for the columns shown, nothing else", async ({
  page,
}) => {
  await open(page, "/inventory", 1440);
  const fields = await fieldsOf(page);
  const SHOWN = ["Căn", "Toà", "Dự án", "Phân khu", "Giá chào"];
  for (const title of TITLES.filter((t) => !SHOWN.includes(t))) await tickDisplay(page, title);
  await page.keyboard.press("Escape");
  // The last one first: nobody takes the room it leaves, so the next drag shares out more than the dragged widths tell.
  await drag(page, "Giá chào", -40);
  await drag(page, "Dự án", -40);
  await page.reload();
  await settled(page);
  const all = await stored(page);
  const names = checkStored(all, fields);
  expect(names).toContain("=");
  expect(names).toContain("=#");
  const kept = JSON.parse(all[KEY]!) as Record<string, number>;
  expect(kept["="]).toBe(await portOf(page).evaluate((el) => el.clientWidth));
  expect(Number.isInteger(kept["=#"])).toBe(true);

  // Red: the code of a unit kept beside the widths.
  const unit = { [KEY]: JSON.stringify({ ...kept, "S1.01-0905": 1 }) };
  expect(() => checkStored(unit, fields)).toThrow("stored name is no column: S1.01-0905");
});

test("AC-5 · kept: a broken value and a browser that blocks storage open at the automatic widths", async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page, "/inventory", 1440);
  const own = await columns(page);
  const P = at(own, "Dự án").id;
  const BROKEN: [string, number][] = [
    ["không phải JSON", at(own, "Dự án").width],
    ["[200]", at(own, "Dự án").width],
    [JSON.stringify({ [P]: -40 }), at(own, "Dự án").width],
    [JSON.stringify({ [P]: 99999 }), 640],
    [JSON.stringify({ "Listing.khongCo": 300 }), at(own, "Dự án").width],
  ];
  let measured = 0;
  for (const [value, want] of BROKEN) {
    await page.evaluate(([key, v]) => localStorage.setItem(key!, v!), [KEY, value]);
    await page.reload();
    await settled(page);
    expect(px(await widthOf(page, "Dự án")), value).toBe(px(want));
    checkNoError(errors);
    measured += 1;
  }
  assertCount(measured, 5);

  // Reading alone, writing alone, and both, as a browser that blocks storage does.
  for (const blocked of [["getItem"], ["setItem"], ["getItem", "setItem"]]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(
      ({ names, prefix }) => {
        for (const name of names as "getItem"[]) {
          const real = Storage.prototype[name];
          Storage.prototype[name] = function (this: Storage, ...args: [string]) {
            if (args[0].startsWith(prefix)) throw new DOMException("blocked", "SecurityError");
            return real.apply(this, args);
          };
        }
      },
      { names: blocked, prefix: KEY },
    );
    const shut = await context.newPage();
    const broke: string[] = [];
    shut.on("pageerror", (e) => broke.push(e.message));
    await open(shut, "/inventory", 1440);
    const which = blocked.join(" and ");
    const was = at(own, "Dự án").width;
    expect(px(await widthOf(shut, "Dự án")), which).toBe(px(was));
    await drag(shut, "Dự án", 60);
    expect(Math.round((await widthOf(shut, "Dự án")) - was), which).toBe(60);
    checkNoError(broke);
    // Red: an error the page did not catch is seen by the same listener.
    await suaTrang(
      shut,
      () => void setTimeout(() => localStorage.getItem("onehub:column-widths:inventory")),
    );
    await suaTrang(
      shut,
      () => void setTimeout(() => localStorage.setItem("onehub:column-widths:inventory", "{}")),
    );
    await expect.poll(() => broke.length).toBeGreaterThan(0);
    expect(() => checkNoError(broke)).toThrow("blocked storage broke the page");
    await context.close();
  }
});

// ─── AC-6 · limits ───────────────────────────────────────────────────────────────────────────────────────────────────

interface Frozen {
  grid: number;
  right: number;
  frozen: Column[];
}
async function frozenNow(page: Page): Promise<Frozen> {
  const box = await page
    .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
    .evaluate((el) => {
      const b = el.getBoundingClientRect();
      return { grid: el.clientWidth, right: b.left + el.clientWidth };
    });
  return { ...box, frozen: (await columns(page)).filter((c) => c.pinned) };
}
/** AC-6: the limits of what stays put, against the automatic widths at the same size. */
function checkFrozen(now: Frozen, own: Frozen): void {
  const total = (f: Frozen) => f.frozen.reduce((s, c) => s + c.width, 0);
  const rest = Math.round(((now.grid - total(now)) / now.grid) * 100);
  if (total(now) > Math.max(total(own), now.grid * 0.8) + 1 || rest < 20)
    throw new Error(`frozen columns leave ${rest} % for the rest`);
  for (const c of now.frozen) {
    if (c.right > now.right + 1)
      throw new Error(`edge of ${c.title} out of view after the grid narrowed`);
    if (c.title !== "Căn" && c.title !== "Toà") continue;
    const most = Math.max(own.frozen.find((o) => o.title === c.title)?.width ?? 0, now.grid * 0.35);
    if (c.width > most + 1)
      throw new Error(`frozen ${c.title} took ${px(c.width)} px, most is ${px(most)}`);
  }
}
/** AC-6: a limit is proved only by a column that reached for it, so both dragged columns stand wider than their own. */
function checkPulled(now: Frozen, own: Frozen): void {
  for (const title of ["Căn", "Toà"]) {
    const [width, was] = [now, own].map((f) => f.frozen.find((c) => c.title === title)?.width ?? 0);
    if (!(width! > was! + 1))
      throw new Error(`the drag moved nothing: ${title} ${px(was!)} → ${px(width!)}`);
  }
}
const say = (name: string, f: Frozen) =>
  console.log(
    `${name}: grid ${f.grid}, ${f.frozen.map((c) => `${c.title || "…"} ${px(c.width)}`).join(", ")}`,
  );
const pinRecord = async (page: Page) => {
  await page.getByRole("button", { name: "Ghim thành cột", exact: true }).click();
  await expect(page.locator('[data-slot="record-panel"]')).toHaveAttribute(
    "data-record-layout",
    "pinned",
  );
  await settled(page);
};
const closeRecord = async (page: Page) => {
  const record = page.locator('[data-slot="record-panel"]');
  await record.getByRole("button", { name: "Đóng", exact: true }).click();
  await expect(record).toHaveCount(0);
  await settled(page);
};

test("AC-6 · limits: the frozen columns dragged to the end leave the rest room, in eight cases", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const resize = async (width: number) => {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 768 });
    await page.waitForTimeout(300);
    await settled(page);
  };
  const pull = async () => {
    await drag(page, "Căn", 2000);
    await drag(page, "Toà", 2000);
  };
  const own: Record<string, Frozen> = {};
  for (const width of [768, 1024, 1440]) {
    await open(page, "/inventory", width);
    own[width] = await frozenNow(page);
  }
  await open(page, `/inventory?record=${RECORD_ID}`, 1440);
  await pinRecord(page);
  own["pinned"] = await frozenNow(page);
  let measured = 0;
  const measure = async (name: string, of: Frozen) => {
    const now = await frozenNow(page);
    say(name, now);
    checkPulled(now, of);
    checkFrozen(now, of);
    measured += 1;
    return now;
  };
  // With the record pinned at 1440, then the record closed. The pin is remembered, so this case comes first.
  await pull();
  await measure("1440, record pinned", own["pinned"]);
  await closeRecord(page);
  for (const width of [768, 1024, 1440]) {
    await page.evaluate((key) => localStorage.removeItem(key), KEY);
    await open(page, "/inventory", width);
    await pull();
    await measure(String(width), own[width]!);
  }
  // Dragged at 1440 and left alone: the record pinned, then a smaller window.
  const wide = await frozenNow(page);
  await open(page, `/inventory?record=${RECORD_ID}`, 1440);
  if ((await page.locator('[data-record-layout="pinned"]').count()) === 0) await pinRecord(page);
  await measure("1440 dragged, then the record pinned", own["pinned"]);
  await closeRecord(page);
  await resize(1024);
  await measure("1440 dragged, then 1024", own[1024]!);
  await resize(768);
  const narrow = await measure("1440 dragged, then 768", own[768]!);
  await resize(1440);
  const checkWidened = (now: Frozen) => {
    for (const c of now.frozen) {
      const was = wide.frozen.find((w) => w.title === c.title)!.width;
      if (Math.abs(c.width - was) > 1)
        throw new Error(`width ${px(c.width)} after the grid widened, dragged to ${px(was)}`);
    }
  };
  checkWidened(await frozenNow(page));
  // The record floating over the grid at 1024: the grid behind it keeps its width, measured once the record is shut.
  await page.evaluate((key) => localStorage.removeItem(key), KEY);
  await open(page, "/inventory", 1024);
  await pull();
  await open(page, `/inventory?record=${RECORD_ID}`, 1024);
  await closeRecord(page);
  await measure("1024 after a floating record", own[1024]!);
  assertCount(measured, 8);

  // Red: automatic widths read as if they had been dragged; the widths of 1440 drawn in the grid of 768, and those of 768 kept once it is wide again.
  expect(() => checkPulled(own[768]!, own[768]!)).toThrow(/^the drag moved nothing: Căn /);
  const unheld: Frozen = { ...narrow, frozen: wide.frozen };
  expect(() => checkFrozen(unheld, own[768]!)).toThrow(
    /^frozen columns leave -?\d+ % for the rest$/,
  );
  const past = {
    ...narrow,
    frozen: narrow.frozen.map((c) => ({ ...c, right: narrow.right + 40 })),
  };
  const one = {
    ...narrow,
    frozen: narrow.frozen.map((c) =>
      c.title === "Căn"
        ? { ...c, width: c.width + 20 }
        : c.title === "Toà"
          ? { ...c, width: c.width - 20 }
          : c,
    ),
  };
  expect(() => checkFrozen(one, own[768]!)).toThrow(/^frozen Căn took \S+ px, most is \S+$/);
  expect(() => checkFrozen(past, own[768]!)).toThrow(
    /^edge of .+ out of view after the grid narrowed$/,
  );
  expect(() => checkWidened(narrow)).toThrow(/^width \S+ after the grid widened, dragged to \S+$/);
});

test("AC-6 · limits: a narrow grid holds two columns back; one given back there, the other stands and later comes back whole", async ({
  page,
}) => {
  const resize = async (width: number) => {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 768 });
    await page.waitForTimeout(300);
    await settled(page);
  };
  await open(page, "/inventory", 1440);
  await pin(page, "Giá chào", "trái");
  await drag(page, "Căn", 200);
  await drag(page, "Toà", 200);
  const wide = await columns(page);
  await resize(1024);
  const narrow = await columns(page);
  const toa = at(narrow, "Toà").width;
  expect(at(wide, "Toà").width - toa, "the narrow grid holds Toà back").toBeGreaterThan(50);
  await edgeOf(page, "Căn").focus();
  await page.keyboard.press("Enter");
  await settled(page);
  const back = await columns(page);
  expect(at(narrow, "Căn").width - at(back, "Căn").width).toBeGreaterThan(50);
  checkKept("Enter on Căn", at(back, "Toà").width, toa);
  await resize(1440);
  checkKept("the grid widened", at(await columns(page), "Toà").width, at(wide, "Toà").width);
});

test("AC-6 · limits: 640 px at most, and never under what the header needs", async ({ page }) => {
  test.setTimeout(180_000);
  const checkMost = (width: number) => {
    if (width > 641) throw new Error(`column took ${px(width)} px, most is 640`);
  };
  await open(page, "/inventory", 1440);
  await drag(page, "Dự án", 2000);
  const widest = await widthOf(page, "Dự án");
  checkMost(widest);
  expect(Math.round(widest)).toBe(640);
  expect(() => checkMost(900)).toThrow("column took 900 px, most is 640");
  await page.evaluate(() => localStorage.clear());
  await open(page, "/inventory", 1440);
  const ch = await page.evaluate(() => {
    const region = document.querySelector('[data-slot="data-region"]')!;
    const one = (size: string) =>
      region.querySelector(`span.invisible.absolute.${size}`)!.getBoundingClientRect().width;
    const dense =
      document.querySelector('[data-slot="data-region-body"]')!.getAttribute("data-density") ===
      "dense";
    return { text: one(dense ? "text-sm" : "text-base"), head: one("text-base") };
  });
  let measured = 0;
  const rowPx = await page
    .locator("tbody tr[data-row-id]")
    .first()
    .evaluate((row) => row.getBoundingClientRect().height);
  for (const [title, number] of COLUMNS) {
    await drag(page, title, -2000);
    const kind = (number ? FLOOR_CH.number : FLOOR_CH.other) * ch.text;
    const want = title === "Căn" ? Math.max(kind, title.length * ch.head + 48) : kind;
    const width = await widthOf(page, title);
    console.log(`${title}: narrowest ${px(width)}, written ${px(Math.floor(want))}`);
    expect(Math.abs(width - Math.floor(want)), title).toBeLessThanOrEqual(1);
    measured += 1;
  }
  assertCount(measured, TITLES.length);
  // At the narrowest, Căn still shows its whole title and its sort button, and every filter box can still be typed in.
  // The words are measured themselves: the button around them is as wide as its content however narrow the cell is. A
  // filter by a list is a button whose words may be cut, as on main at this width; what shows of it can be pressed.
  const parts = () =>
    page
      .locator('[data-slot="data-region-body"] thead tr:first-child th[data-col-id]')
      .evaluateAll((ths) =>
        ths.flatMap((th) => {
          const title = th.querySelector('[data-slot="sheet-header"]')?.firstElementChild;
          if (!title) return [];
          const cell = th.getBoundingClientRect();
          const read = (part: string, box: DOMRect, whole: boolean) => ({
            part: `${part} of ${title.textContent!.trim()}`,
            over: whole ? Math.max(box.right - cell.right, cell.left - box.left) : 0,
            width: Math.min(box.right, cell.right) - Math.max(box.left, cell.left),
          });
          const found = [];
          if ((th as HTMLElement).dataset["colId"] === "Listing.unitNumber") {
            const words = document.createRange();
            words.selectNodeContents(title.querySelector("button") ?? title);
            found.push(read("the title and its sort sign", words.getBoundingClientRect(), true));
          }
          const filter = th.querySelector('[data-slot="column-filter"] :is(input, button)');
          if (filter)
            found.push(read("the filter", filter.getBoundingClientRect(), filter.matches("input")));
          return found;
        }),
      );
  const checkWhole = (list: Awaited<ReturnType<typeof parts>>) => {
    for (const { part, over, width } of list) {
      if (over > 0.5) throw new Error(`${part} is cut by ${px(over)} px`);
      if (width < 24) throw new Error(`${part} is ${px(width)} px wide, least is 24`);
    }
    return list.length;
  };
  // What a narrow column cannot show is cut with a sign inside its cell: nothing is drawn over the column beside it,
  // and no row grows taller. The words are measured, held to every box around them that cuts.
  const drawn = () =>
    page
      .locator('[data-slot="data-region-body"] :is(thead tr:first-child th, tbody td)[data-col-id]')
      .evaluateAll((cells) =>
        cells.map((cell) => {
          const box = cell.getBoundingClientRect();
          let [from, to] = [box.left, box.right];
          const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
          for (let node = walk.nextNode(); node; node = walk.nextNode()) {
            if (!node.textContent!.trim() || node.parentElement!.closest(".sr-only")) continue;
            const words = document.createRange();
            words.selectNodeContents(node);
            let { left, right } = words.getBoundingClientRect();
            for (let el = node.parentElement!; el !== cell; el = el.parentElement!) {
              if (getComputedStyle(el).overflowX === "visible") continue;
              const held = el.getBoundingClientRect();
              [left, right] = [Math.max(left, held.left), Math.min(right, held.right)];
            }
            if (right > left) [from, to] = [Math.min(from, left), Math.max(to, right)];
          }
          const over = Math.max(box.left - from, to - box.right);
          return { name: `${cell.tagName} ${(cell as HTMLElement).dataset["colId"]}`, over };
        }),
      );
  const checkInside = (cells: Awaited<ReturnType<typeof drawn>>) => {
    for (const { name, over } of cells)
      if (over > 0.5) throw new Error(`${name} is drawn ${px(over)} px over the column beside it`);
    return cells.length;
  };
  const tallest = () =>
    page
      .locator("tbody tr[data-row-id]")
      .evaluateAll((rows) => Math.max(...rows.map((row) => row.getBoundingClientRect().height)));
  const checkTall = (height: number) => {
    if (Math.abs(height - rowPx) > 1)
      throw new Error(`a row is ${px(height)} px tall, was ${px(rowPx)}`);
  };
  expect(checkInside(await drawn())).toBeGreaterThan(5 * TITLES.length);
  checkTall(await tallest());
  expect(() => checkTall(rowPx + 20)).toThrow(/^a row is \S+ px tall, was \S+$/);

  const narrowest = await parts();
  assertCount(checkWhole(narrowest), TITLES.length + 1);
  expect(() => checkWhole([{ ...narrowest[1]!, width: 12 }])).toThrow(
    / is 12 px wide, least is 24$/,
  );
  await bend(page, "Căn", -30);
  const cut = await parts();
  expect(() => checkWhole(cut)).toThrow(/^the title and its sort sign of Căn is cut by \S+ px$/);
  await suaTrang(page.locator("tbody [data-status]").first(), (el) => {
    el.style.minWidth = "max-content";
  });
  const spilt = await drawn();
  expect(() => checkInside(spilt)).toThrow(
    /^TD Listing.standardStatus is drawn \S+ px over the column beside it$/,
  );
});

// ─── AC-7 · untouched ────────────────────────────────────────────────────────────────────────────────────────────────

/** Where the widths of main are: written by `BH5_GHI` on main's own checkout, read here (rang/chay.sh E7). */
const MAIN_FILE = process.env["BH5_MAIN"];
const WRITE_FILE = process.env["BH5_GHI"];
type Widths = Record<string, [title: string, width: number][]>;
/**
 * The seven tables of «Màn cùng khối» (contract.md) and where each stands. The last five open with a signed-in session
 * only: E7 measures them on `trang-do-bang.tsx.txt`, a page it lays into both checkouts, with one company's answer.
 */
const SAME_BLOCK: readonly [name: string, path: string][] = [
  ["Liên hệ", "/contacts"],
  ["Đã gửi", "/sent"],
  ["Nhãn riêng", "/proto/do-bang?part=labels"],
  ["Trường riêng", "/proto/do-bang?part=fields"],
  ["Từ điển giá trị", "/proto/do-bang?part=aliases"],
  ["Căn chờ khớp", "/proto/do-bang?part=pending-units"],
  ["Mẫu nhập", "/proto/do-bang?part=templates"],
];
const LAYER = {
  labels: [
    { id: "l1", concept: "Building", label: "Phân khu toà" },
    { id: "l2", concept: "ListPrice", label: "Giá" },
  ],
  fields: [
    {
      code: "view",
      name: "Hướng nhìn",
      kind: "single_select",
      options: ["Hồ", "Phố"],
      position: 1,
    },
    { code: "note", name: "Ghi chú nội bộ của sàn", kind: "text", options: [], position: 2 },
  ],
  aliases: [{ id: "a1", field: "view", raw: "view hồ", value: "Hồ" }],
  pendingUnits: [
    {
      id: "p1",
      rawCode: "S1.01-0203",
      unitKey: null,
      matchedAt: null,
      subdivisionKey: "du-an-mau",
      subdivisionName: "Dự án mẫu số một",
    },
  ],
  templates: [
    { id: "t1", name: "Bảng hàng tuần", signature: ["Mã căn", "Giá"], columns: [{ skip: true }] },
  ],
  projects: [{ slug: "du-an-mau", name: "Dự án mẫu số một" }],
};
const read = async (page: Page): Promise<Widths[string]> =>
  (await columns(page)).map((c) => [c.title, c.width]);
async function checkNoEdge(page: Page, path: string): Promise<void> {
  if ((await everyEdge(page).count()) > 0) throw new Error(`resize edge on ${path}`);
}
/** Numbers kept for Bảng hàng, under every column name the table on screen has as well. */
async function keepForInventory(page: Page): Promise<void> {
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key!, value!),
    [KEY, JSON.stringify(Object.fromEntries((await columns(page)).map((c) => [c.id, 400])))],
  );
}
async function untouched(page: Page): Promise<Widths> {
  const out: Widths = {};
  await page.route("**/api/v1/company-layer", (route) => route.fulfill({ json: LAYER }));
  for (const [name, path] of SAME_BLOCK)
    for (const width of [1024, 1440]) {
      await open(page, path, width);
      await keepForInventory(page);
      await open(page, path, width);
      out[`${name}, ${width}`] = await read(page);
    }
  await page.evaluate(() => localStorage.clear());
  for (const width of [1024, 1440])
    for (const column of ["1", "0"]) {
      await page
        .context()
        .addCookies([{ name: "app_shell_cot2", value: column, url: "http://127.0.0.1" }]);
      await open(page, "/inventory", width);
      out[`Bảng hàng, ${width}, left column ${column === "1" ? "open" : "folded"}`] =
        await read(page);
    }
  return out;
}
function checkUntouched(now: Widths, main: Widths): void {
  let measured = 0;
  const tables = new Map<string, string>();
  for (const [where, list] of Object.entries(main)) {
    if (list.length < 3) throw new Error(`${where}: ${list.length} columns read on main`);
    tables.set(where.split(",")[0]!, list.map(([title]) => title).join("|"));
    if (where.startsWith("Bảng hàng")) measured += list.length;
    list.forEach(([title, width], i) => {
      const [name, mine] = now[where]![i]!;
      if (name !== title || !same(mine, width))
        throw new Error(
          `untouched column ${name} is ${px(mine)}, main has ${px(width)} (${where})`,
        );
    });
  }
  // Every table of the list was read, and no two readings are the same table.
  expect([...tables.keys()]).toEqual([...SAME_BLOCK.map(([name]) => name), "Bảng hàng"]);
  expect(new Set(tables.values()).size).toBe(SAME_BLOCK.length + 1);
  expect(Object.keys(main)).toHaveLength(2 * SAME_BLOCK.length + 4);
  assertCount(measured, 4 * (TITLES.length + 1));
}

test("AC-7 · untouched: with nothing dragged every column of the eight tables is as wide as on main", async ({
  page,
}) => {
  test.skip(
    !WRITE_FILE && !(MAIN_FILE && existsSync(MAIN_FILE)),
    "needs main's widths, measured in the same run by rang/chay.sh E7",
  );
  test.setTimeout(180_000);
  const now = await untouched(page);
  if (WRITE_FILE) {
    writeFileSync(WRITE_FILE, JSON.stringify(now, null, 2));
    return;
  }
  const main = JSON.parse(readFileSync(MAIN_FILE!, "utf8")) as Widths;
  for (const [where, list] of Object.entries(main))
    console.log(`main ${where}: ${list.map(([t, w]) => `${t} ${px(w)}`).join(", ")}`);
  checkUntouched(now, main);
  const off = structuredClone(now);
  off["Bảng hàng, 1440, left column open"]![3]![1] += 1;
  expect(() => checkUntouched(off, main)).toThrow(/^untouched column Dự án is \S+, main has \S+/);
  for (const [name] of SAME_BLOCK) {
    const one = structuredClone(now);
    one[`${name}, 1440`]![1]![1] += 1;
    expect(() => checkUntouched(one, main), name).toThrow(`(${name}, 1440)`);
  }
  const { "Mẫu nhập, 1440": _, "Mẫu nhập, 1024": __, ...six } = main;
  expect(() => checkUntouched(now, six)).toThrow("Mẫu nhập");
  const thin = { ...main, "Đã gửi, 1024": main["Đã gửi, 1024"]!.slice(0, 2) };
  expect(() => checkUntouched(now, thin)).toThrow(/^Đã gửi, 1024: 2 columns read on main$/);
});

// Since row BH-7 every table names itself; one that names none is drawn in tests/column-resize-shared.test.tsx.
test("AC-7 · untouched: no edge on a phone, and widths kept for one table move no other", async ({
  page,
}) => {
  for (const path of ["/inventory", "/sent", "/contacts"]) {
    // Only Bảng hàng has cards on a phone; the others keep their table.
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    await regionReady(page);
    const rows = path === "/inventory" ? "phone-card" : "sheet-header";
    await page.locator(`[data-slot="${rows}"]`).filter({ visible: true }).first().waitFor();
    await checkNoEdge(page, path);
    await open(page, path, 1440);
    await expect(checkNoEdge(page, path)).rejects.toThrow(`resize edge on ${path}`);
  }
  for (const path of ["/sent", "/contacts"]) {
    await page.evaluate(() => localStorage.clear());
    await open(page, path, 1440);
    const own = await columns(page);
    expect(own.length).toBeGreaterThan(2);
    await keepForInventory(page);
    await open(page, path, 1440);
    expect((await columns(page)).map((c) => [c.title, px(c.width)])).toEqual(
      own.map((c) => [c.title, px(c.width)]),
    );
  }
  // The same kind of numbers do move the table they were kept for.
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key!, value!),
    [KEY, JSON.stringify({ "Listing.subdivisionName": 400 })],
  );
  await open(page, "/inventory", 1440);
  expect(Math.round(await widthOf(page, "Dự án"))).toBe(400);
});

// ─── AC-8 · still a sheet ────────────────────────────────────────────────────────────────────────────────────────────

const cellsOf = (page: Page, field: string, n: number) =>
  page
    .locator(`[data-slot="data-region-body"] tbody td[data-col-id="${field}"]`)
    .evaluateAll(
      (tds, take) => tds.slice(0, take).map((td) => (td as HTMLElement).innerText.trim()),
      n,
    );

test("AC-8 · still a sheet: eight things a person does after dragging, and the widths stay", async ({
  page,
  context,
}) => {
  test.setTimeout(240_000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "/inventory?role=ListAgent", 1440);
  const own = await columns(page);
  await drag(page, "Dự án", 80);
  await drag(page, "Giá chào", 40);
  const dragged = await columns(page);
  checkTook(own, dragged, "Dự án", 80);
  checkTook(own, dragged, "Giá chào", 40);
  expect(() => checkTook(own, own, "Dự án", 80)).toThrow(
    "the drag of Dự án took 0 px, expected 80",
  );
  let done = 0;
  const checkStay = (now: readonly Column[], after: string) => {
    for (const title of ["Dự án", "Giá chào"]) {
      const [was, is] = [at(dragged, title).width, at(now, title).width];
      if (!same(was, is))
        throw new Error(`${title} lost its width ${after}: ${px(was)} → ${px(is)}`);
    }
  };
  const widthsStay = async (after: string) => {
    checkStay(await columns(page), after);
    done += 1;
  };

  const box = page.getByLabel("Lọc cột Dự án");
  const checkTyping = async (words: string) => {
    if (!(await box.evaluate((el) => el === document.activeElement)))
      throw new Error("filter box lost focus while typing");
    await expect(box).toHaveValue(words);
  };
  await box.focus();
  await page.keyboard.type("Par", { delay: 60 });
  await checkTyping("Par");
  await widthsStay("a filter typed");
  await suaTrang(box, (el) => el.blur());
  await expect(checkTyping("Par")).rejects.toThrow("filter box lost focus while typing");
  await box.fill("");

  const prices = sampleInventory()
    .listings.map((l) => l.listPrice)
    .filter((p): p is number => typeof p === "number")
    .sort((a, b) => a - b)
    .slice(0, 5)
    .map(formatMoney);
  await page
    .locator('[data-slot="data-region-body"] thead th[data-col-id="Listing.listPrice"] button')
    .first()
    .click();
  await page.getByRole("menuitem", { name: SORT_UP }).click();
  await expect.poll(() => cellsOf(page, "Listing.listPrice", 5)).toEqual(prices);
  await widthsStay("sorting");

  // Hidden first, then shown: each tick is seen to have done its part.
  const priceHeader = page.locator(
    '[data-slot="data-region-body"] thead th[data-col-id="Listing.listPrice"]',
  );
  await expect(priceHeader).toHaveCount(1);
  await tickDisplay(page, "Giá chào");
  await expect(priceHeader).toHaveCount(0);
  await tickDisplay(page, "Giá chào");
  await expect(priceHeader).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.getByRole("menu").waitFor({ state: "hidden" });
  await widthsStay("a column hidden and shown");

  await toggleGrouping(page);
  const groups = new Set<string>();
  const port = page.locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]');
  for (let top = 0; top < 40; top += 1) {
    for (const id of await page
      .locator('tbody tr[data-row-id^="nhom:"]')
      .evaluateAll((trs) => trs.map((tr) => (tr as HTMLElement).dataset["rowId"]!)))
      groups.add(id);
    const end = await port.evaluate((el) => {
      const before = el.scrollTop;
      el.scrollTop += el.clientHeight - 80;
      return el.scrollTop === before;
    });
    if (end) break;
    await page.waitForTimeout(80);
  }
  expect(groups.size).toBe(new Set(sampleUnits().map((u) => u.buildingName)).size);
  await port.evaluate((el) => (el.scrollTop = 0));
  await widthsStay("grouping");
  await toggleGrouping(page);

  const cell = (row: number, field: string) =>
    page
      .locator('[data-slot="data-region-body"] tbody tr[data-row-id]')
      .nth(row)
      .locator(`td[data-col-id="${field}"]`);
  const [AREA, BEDS] = ["Unit.livingArea", "Unit.bedroomsTotal"];
  await cell(0, AREA).scrollIntoViewIfNeeded();
  await cell(1, BEDS).scrollIntoViewIfNeeded();
  const from = (await cell(0, AREA).boundingBox())!;
  const to = (await cell(1, BEDS).boundingBox())!;
  await page.mouse.move(from.x + 5, from.y + 5);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator("td[data-cell-selected]")).toHaveCount(4);
  // What each cell shows, without the line that tells a screen reader why a cell is locked.
  const four: string[] = [];
  for (const row of [0, 1])
    for (const field of [AREA, BEDS])
      four.push(
        await cell(row, field).evaluate((td) => {
          const copy = td.cloneNode(true) as HTMLElement;
          for (const unseen of copy.querySelectorAll(".sr-only")) unseen.remove();
          return (copy.textContent ?? "").trim();
        }),
      );
  expect(four.filter((value) => value === "")).toEqual([]);
  await page.keyboard.press("ControlOrMeta+c");
  await expect
    .poll(async () =>
      (await page.evaluate(() => navigator.clipboard.readText()))
        .split(/[\t\n]/)
        .map((value) => value.trim()),
    )
    .toEqual(four);
  await widthsStay("copying 2 × 2 cells");

  // The first row this session may edit, found by its pencil's column: an open listing of its own.
  const priced = await editableRow(page);
  const was = (await cellOfRow(page, priced, "Listing.listPrice").innerText()).trim();
  const editor = await moSuaO(page, { dong: priced, cot: "Giá chào" });
  await editor.getByRole("textbox").fill("9,9");
  await page.keyboard.press("Escape");
  await expect(editor).toHaveCount(0);
  expect((await cellOfRow(page, priced, "Listing.listPrice").innerText()).trim()).toBe(was);
  await widthsStay("an edit left with Esc");

  const opener = page.locator('[data-slot="data-region-body"] tbody [data-record-open]').first();
  const code = (await opener.innerText()).trim();
  await opener.click();
  const record = page.locator('[data-slot="record-panel"]');
  await expect(record).toContainText(code);
  await widthsStay("the record open");
  await closeRecord(page);

  await expect(page.locator('[data-slot="page-header"]')).toHaveCount(1);
  await page.locator('[data-slot="full-screen-toggle"]').click();
  await expect(page.locator('[data-slot="page-header"]')).toHaveCount(0);
  await settled(page);
  expect(await everyEdge(page).count()).toBe(TITLES.length);
  await widthsStay("full screen");
  await page.locator('[data-slot="full-screen-toggle"]').click();
  assertCount(done, 8);

  await settled(page);
  await bend(page, "Giá chào", 12);
  const bent = await columns(page);
  expect(() => checkStay(bent, "a bend")).toThrow(/^Giá chào lost its width a bend: \S+ → \S+$/);
});

/** The code of the first row whose price cell this session may edit. */
async function editableRow(page: Page): Promise<string> {
  const rows = page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]');
  for (let i = 0; i < Math.min(await rows.count(), 12); i += 1) {
    const code = (await rows.nth(i).locator("[data-record-open]").innerText()).trim();
    const opened = await moSuaO(page, { dong: code, cot: "Giá chào" }).catch(() => null);
    if (!opened) {
      await page.keyboard.press("Escape");
      continue;
    }
    await page.keyboard.press("Escape");
    await expect(opened).toHaveCount(0);
    return code;
  }
  throw new Error("no row with a price this session may edit");
}
const cellOfRow = (page: Page, code: string, field: string) =>
  page
    .locator('[data-slot="data-region-body"] tbody tr[data-row-id]')
    .filter({ has: page.locator("[data-record-open]", { hasText: code }) })
    .first()
    .locator(`td[data-col-id="${field}"]`);

async function axe(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

test("AC-8 · still a sheet: headers over their cells at three places, the page does not scroll, axe in both themes", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await open(page, "/inventory", 1440);
  const own = await columns(page);
  await drag(page, "Dự án", 80);
  await drag(page, "Giá chào", 40);
  checkTook(own, await columns(page), "Dự án", 80);
  checkTook(own, await columns(page), "Giá chào", 40);
  const port = page.locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]');
  const apart = () =>
    page.evaluate(() => {
      const grid = document.querySelector('[data-slot="data-region-body"]')!;
      const row = grid.querySelector("tbody tr[data-row-id]")!;
      return [...grid.querySelectorAll<HTMLElement>("thead tr:first-child th[data-col-id]")].map(
        (th) => {
          const td = row.querySelector(`td[data-col-id="${th.dataset["colId"]}"]`)!;
          return {
            id: th.dataset["colId"]!,
            by: td.getBoundingClientRect().left - th.getBoundingClientRect().left,
          };
        },
      );
    });
  const checkAligned = (list: Awaited<ReturnType<typeof apart>>) => {
    for (const { id, by } of list)
      if (Math.abs(by) > 1)
        throw new Error(`header and cell of ${id} apart by ${Math.round(Math.abs(by))} px`);
    return list.length;
  };
  let measured = 0;
  const places = new Set<number>();
  for (const share of [0, 0.5, 1]) {
    await port.evaluate((el, s) => {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) * s;
    }, share);
    await page.waitForTimeout(100);
    places.add(await port.evaluate((el) => Math.round(el.scrollLeft)));
    measured += checkAligned(await apart());
  }
  expect(places.size, "three places the grid really scrolled to").toBe(3);
  assertCount(measured, 3 * (TITLES.length + 1));
  const checkNoSideways = async () => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 0) throw new Error(`the page scrolls sideways by ${over} px`);
  };
  await checkNoSideways();

  const grounds = new Set<string>();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(200);
    grounds.add(await page.evaluate(() => getComputedStyle(document.body).backgroundColor));
    expect(await axe(page), colorScheme).toEqual([]);
  }
  expect(grounds.size, "two themes were scanned").toBe(2);
  await port.evaluate((el) => (el.scrollLeft = 0));
  await suaTrang(
    page.locator('[data-slot="data-region-body"] thead th[data-col-id="Listing.listPrice"]'),
    (th) => (th.style.transform = "translateX(9px)"),
  );
  const shifted = await apart();
  expect(() => checkAligned(shifted)).toThrow("header and cell of Listing.listPrice apart by 9 px");
  await suaTrang(edgeOf(page, "Dự án"), (el) => {
    el.removeAttribute("aria-label");
    el.removeAttribute("aria-valuenow");
  });
  expect(await axe(page)).toContain("aria-required-attr");
  await suaTrang(page.locator("body"), (body) => {
    const wide = document.createElement("div");
    wide.style.cssText = "width:3000px;height:1px";
    body.append(wide);
  });
  await expect(checkNoSideways()).rejects.toThrow(/^the page scrolls sideways by \d+ px$/);
});

// ─── pictures (E10), only with BH5_ANH naming a folder ───────────────────────────────────────────────────────────────

test("anh: the frames of the evidence, before and after a drag", async ({ page }) => {
  const dir = process.env["BH5_ANH"];
  test.skip(!dir, "pictures are taken once, by `chay.sh anh`");
  test.setTimeout(300_000);
  const shot = async (name: string) => {
    await page.waitForTimeout(250);
    await chupAnh(page, { path: `${dir}/${name}.png` });
  };
  const hover = async (title: string) => {
    const b = (await edgeOf(page, title).boundingBox())!;
    await page.mouse.move(at(await columns(page), title).right - GRAB, b.y + 18);
  };
  await open(page, "/inventory", 1440);
  await hover("Dự án");
  await shot("1440-re-mep");
  await hold(page, "Dự án", 110);
  await shot("1440-dang-keo");
  await page.mouse.up();
  await page.mouse.move(700, 600);
  await shot("1440-da-keo");
  await openDisplay(page);
  await shot("1440-hien-thi-mo");
  await page.keyboard.press("Escape");
  await page.emulateMedia({ colorScheme: "dark" });
  await hover("Dự án");
  await shot("1440-da-keo-toi");
  await page.emulateMedia({ colorScheme: "light" });
  await page.mouse.move(700, 600);
  await page.getByLabel("Lọc cột Dự án").focus();
  await page.keyboard.press("Tab");
  await shot("1440-tieu-diem-phim");
  await drag(page, "Căn", 2000);
  await drag(page, "Toà", 2000);
  await shot("1440-dung-yen-het-muc");
  await page.evaluate(() => localStorage.clear());
  await open(page, "/inventory", 1024);
  await drag(page, "Dự án", 110);
  await page.mouse.move(700, 600);
  await shot("1024-da-keo");
  // A column pinned right: its edge is on the left while the table fills the grid, on the right once it does not.
  await page.evaluate(() => localStorage.clear());
  await open(page, "/inventory", 1440);
  await pin(page, "Giá chào", "phải");
  await hold(page, "Giá chào", -40);
  expect(at(await columns(page), "Giá chào").atEnd).toBe(true);
  await shot("1440-ghim-phai-bang-day");
  await page.mouse.up();
  const KEPT = ["Căn", "Toà", "Dự án", "Phân khu", "Giá chào"];
  for (const title of TITLES.filter((t) => !KEPT.includes(t))) await tickDisplay(page, title);
  await page.keyboard.press("Escape");
  await drag(page, "Dự án", -60);
  await drag(page, "Phân khu", -60);
  expect(at(await columns(page), "Giá chào").atEnd).toBe(false);
  await hold(page, "Giá chào", 40);
  await shot("1440-ghim-phai-bang-khong-day");
  await page.mouse.up();
});
