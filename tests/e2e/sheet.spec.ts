// decision:focus-not-obscured
// Inventory used by hand like a sheet (roadmap row 2a, _acceptance/bang-hang-dung-tay-nhu-sheet), in a real browser
// at the four widths: keys, copy, frozen columns, status shortcuts, accessibility and full screen.
// E1, E2, E9, E11, E14, E18 of the contract.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { formatMoney, statusLabel } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import {
  closePhoneSheet,
  isPhone,
  phoneFilterBox,
  phoneFilterSheet,
  phoneStandIn,
  phoneStandInBreak,
  assertCardsNotTable,
  regionHydrated,
  rowsShown,
} from "./phone-list";
import { SAMPLE_STATUS_COUNTS } from "../../src/modules/listings/sample";
import { columnLuminance } from "./do-diem-anh";
import {
  DISPLAY,
  openDisplay,
  pickStatus,
  statusButton,
  tickDisplay,
  toggleGrouping,
} from "./bang-hang-mot-dong-cong-cu-buoc";
import { suaTrang, themKieu } from "./sua-trang";

const WIDE = new Set(["1024", "1440"]);
const width = () => test.info().project.name;
const table = (page: Page) =>
  page.locator('[data-slot="data-region-body"] table[data-slot="data-grid-table"]');
const bodyRows = (page: Page) =>
  page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]');

async function openInventory(page: Page, query = ""): Promise<void> {
  await page.goto(`/inventory${query}`);
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  // Below 768 px the inventory is a list of listing cards (row 2b); the table, and its focusable grid, from 768.
  if (isPhone(page)) {
    await rowsShown(page);
    await regionHydrated(page);
    return;
  }
  await expect(table(page)).toHaveAttribute("tabindex", "0");
}

/** Types a rule in one column's filter: in place from 768 px, in the filter sheet on a phone (row 2b), then closed. */
async function typeFilter(page: Page, header: string, rule: string): Promise<void> {
  if (!isPhone(page)) {
    await page.getByLabel(`Lọc cột ${header}`).fill(rule);
    return;
  }
  await (await phoneFilterBox(page, header)).fill(rule);
  await closePhoneSheet(page);
}

/** The element that scrolls the grid's run. */
const scroller = (page: Page) =>
  table(page).evaluateHandle((el) => {
    let node: HTMLElement | null = el as HTMLElement;
    while (node && node.scrollHeight <= node.clientHeight) node = node.parentElement;
    return node as HTMLElement;
  });

async function cellOf(page: Page, n: number, field: string) {
  return bodyRows(page)
    .filter({ has: page.locator(`[data-row-number="${n}"]`) })
    .locator(`td[data-col-id="${field}"]`);
}

/** Where the selected cell is, and whether it sits whole inside the view (below the header, right of frozen columns). */
async function focused(page: Page) {
  return page.evaluate(() => {
    const td = document.querySelector<HTMLElement>("td[data-cell-focused]");
    if (!td) return null;
    const tr = td.closest("tr") as HTMLElement;
    const viewport = td.closest('[data-slot="scroll-area-viewport"]') as HTMLElement;
    const v = viewport.getBoundingClientRect();
    const head = (viewport.querySelector("thead") as HTMLElement).getBoundingClientRect();
    const c = td.getBoundingClientRect();
    const pinned = td.hasAttribute("data-pinned");
    const frozenRight = Math.max(
      v.left,
      ...[...tr.querySelectorAll<HTMLElement>("td[data-pinned]")].map(
        (p) => p.getBoundingClientRect().right,
      ),
    );
    const left = pinned ? v.left : frozenRight;
    const right = Math.min(v.right, window.innerWidth);
    // A cell wider than the room right of the frozen columns cannot show whole: its start must then sit at that edge.
    const fitsWidth = c.width <= right - left + 1;
    const inView =
      c.top >= head.bottom - 1 &&
      c.bottom <= v.bottom + 1 &&
      c.left >= left - 1 &&
      (fitsWidth ? c.right <= right + 1 : c.left <= left + 1);
    return {
      row: Number(tr.querySelector("[data-row-number]")?.getAttribute("data-row-number")),
      col: td.getAttribute("data-col-id"),
      inView,
    };
  });
}

async function assertFocus(
  page: Page,
  key: string,
  row: number | "after-1",
  col: string,
): Promise<void> {
  const f = await focused(page);
  if (!f) throw new Error(`no selected cell after ${key}`);
  const rowOk = row === "after-1" ? f.row > 1 : f.row === row;
  if (!rowOk || f.col !== col) throw new Error(`${key}: at ${f.row} ${f.col}, want ${row} ${col}`);
  if (!f.inView) throw new Error(`focused cell out of view: ${key}`);
}

// Written ahead: 9 keys, each with the row and column the selected cell must reach.
const KEYS: [string, number | "after-1", string][] = [
  ["ArrowRight", 1, "Listing.buildingName"],
  ["ArrowDown", 2, "Listing.buildingName"],
  ["Tab", 2, "Listing.subdivisionName"],
  ["Shift+Tab", 2, "Listing.buildingName"],
  ["End", 2, "Listing.lastConfirmedAt"],
  ["Home", 2, "Listing.unitNumber"],
  ["Control+End", 60, "Listing.lastConfirmedAt"],
  ["Control+Home", 1, "Listing.unitNumber"],
  ["PageDown", "after-1", "Listing.unitNumber"],
];

test.describe("sheet keys", () => {
  test("sheet keys move the selected cell and the grid follows it", async ({ page }) => {
    expect(KEYS).toHaveLength(9);
    // Row 2b: sheet keys belong to the table, which exists from 768 px; a phone has the card list instead.
    if (isPhone(page)) return phoneStandIn(page, "sheet keys");
    await openInventory(page);
    await (await cellOf(page, 1, "Listing.unitNumber")).click({ position: { x: 3, y: 3 } });
    for (const [key, row, col] of KEYS) {
      await page.keyboard.press(key);
      await page.waitForTimeout(150);
      await assertFocus(page, key, row, col);
    }
    await page.keyboard.press("Shift+ArrowDown");
    await page.keyboard.press("Escape");
    await expect(page.locator("td[data-cell-selected]")).toHaveCount(0);
  });

  test("sheet keys: cell out of view fails the check", async ({ page }) => {
    if (isPhone(page)) return phoneStandInBreak(page, "sheet keys");
    await openInventory(page);
    await (await cellOf(page, 2, "Listing.unitNumber")).click({ position: { x: 3, y: 3 } });
    await page.keyboard.press("End");
    await page.waitForTimeout(150);
    // Slide row 2 under the sticky header, still mounted: the check must see it covered.
    const s = await scroller(page);
    await s.evaluate((el) => (el.scrollTop += 40));
    await page.waitForTimeout(150);
    await expect(assertFocus(page, "End", 2, "Listing.lastConfirmedAt")).rejects.toThrow(
      "focused cell out of view: End",
    );
  });
});

test.describe("sheet copy", () => {
  test.skip(() => width() !== "1440", "copy is measured at 1440");

  const read = (page: Page) => page.evaluate(() => navigator.clipboard.readText());
  /** The clipboard is written after the key, asynchronously: wait for it to change, then compare. */
  async function copiedNow(page: Page, expected: string): Promise<string> {
    let last = "";
    for (let i = 0; i < 20; i += 1) {
      last = await read(page);
      if (last === expected) break;
      await page.waitForTimeout(100);
    }
    return last;
  }
  const texts = async (page: Page, rows: number[], fields: string[]) => {
    const grid: string[][] = [];
    for (const n of rows) {
      const line: string[] = [];
      for (const f of fields)
        line.push(((await (await cellOf(page, n, f)).textContent()) ?? "").trim());
      grid.push(line);
    }
    return grid.map((l) => l.join("\t")).join("\r\n");
  };
  function checkCopied(copied: string, expected: string): void {
    if (copied !== expected)
      throw new Error(
        `copied text differs from the selected cells: ${JSON.stringify(copied)} vs ${JSON.stringify(expected)}`,
      );
  }

  for (const copyKey of ["Control+c", "Meta+c"]) {
    test(`copies what the cells show, tab-separated, with ${copyKey}`, async ({
      page,
      context,
    }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await openInventory(page);
      // (a) unit codes and towers of rows 3..5
      await (await cellOf(page, 3, "Listing.unitNumber")).click({ position: { x: 3, y: 3 } });
      await page.keyboard.press("Shift+ArrowDown");
      await page.keyboard.press("Shift+ArrowDown");
      await page.keyboard.press("Shift+ArrowRight");
      await expect(page.locator('[data-slot="region-selection"]')).toContainText("6 ô đã chọn");
      await page.keyboard.press(copyKey);
      const a = await texts(page, [3, 4, 5], ["Listing.unitNumber", "Listing.buildingName"]);
      checkCopied(await copiedNow(page, a), a);
      expect(() => checkCopied(`#\tCăn\tToà\r\n${a}`, a)).toThrow(
        "copied text differs from the selected cells",
      );
      expect(() => checkCopied(`Căn\tToà\r\n${a}`, a)).toThrow(
        "copied text differs from the selected cells",
      );
      // (b) status label and price as shown, built from the status and the price of rows 1..2
      const statusOf = async (n: number) =>
        (await (
          await cellOf(page, n, "Listing.standardStatus")
        )
          .locator("[data-status]")
          .getAttribute("data-status")) as never;
      const priceOf = async (n: number) => {
        const shown = (
          (await (await cellOf(page, n, "Listing.listPrice")).textContent()) ?? ""
        ).trim();
        return shown;
      };
      await (await cellOf(page, 1, "Listing.standardStatus")).click();
      await page.keyboard.press("Shift+ArrowRight");
      await page.keyboard.press("Shift+ArrowDown");
      await page.keyboard.press(copyKey);
      const b = [1, 2]
        .map((n) => n)
        .map(async (n) => `${statusLabel(await statusOf(n))}\t${await priceOf(n)}`);
      const expectedB = (await Promise.all(b)).join("\r\n");
      expect(expectedB).toMatch(/tỷ/);
      checkCopied(await copiedNow(page, expectedB), expectedB);
      const rawB = (
        await Promise.all([1, 2].map(async (n) => `${await statusOf(n)}\t${await priceOf(n)}`))
      ).join("\r\n");
      expect(() => checkCopied(rawB, expectedB)).toThrow(
        "copied text differs from the selected cells",
      );
      expect(formatMoney(4_650_000_000)).toMatch(/tỷ/);
      // (c) with Toà hidden, a range from Căn to Dự án carries only the shown columns
      // Row BH-4: the column ticks are in «Hiển thị».
      await tickDisplay(page, "Toà");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("menu")).toBeHidden();
      await (await cellOf(page, 1, "Listing.unitNumber")).click({ position: { x: 3, y: 3 } });
      await page.keyboard.press("Shift+ArrowRight");
      await page.keyboard.press("Shift+ArrowDown");
      await page.keyboard.press(copyKey);
      const c = await texts(page, [1, 2], ["Listing.unitNumber", "Listing.subdivisionName"]);
      checkCopied(await copiedNow(page, c), c);
    });
  }
});

test.describe("sheet frozen columns", () => {
  test.skip(() => width() !== "360", "frozen columns are measured at 360");

  async function lefts(page: Page) {
    return page.evaluate(() =>
      ["row-number", "Listing.unitNumber", "Listing.buildingName"].map((id) => {
        const th = document.querySelector<HTMLElement>(
          `thead th[data-col-id="${id}"], thead th[data-column-id="${id}"]`,
        );
        const td = document.querySelector<HTMLElement>(`tbody td[data-col-id="${id}"]`);
        return (th ?? td)?.getBoundingClientRect().left ?? NaN;
      }),
    );
  }
  async function checkFrozen(page: Page): Promise<void> {
    const before = await lefts(page);
    const s = await scroller(page);
    await page.evaluate(() => {
      const t = document.querySelector('table[data-slot="data-grid-table"]') as HTMLElement;
      let n: HTMLElement | null = t;
      while (n && n.scrollWidth <= n.clientWidth) n = n.parentElement;
      if (n) n.scrollLeft = 10_000;
    });
    void s;
    await page.waitForTimeout(200);
    const after = await lefts(page);
    ["#", "Căn", "Toà"].forEach((name, i) => {
      if (Math.abs((after[i] as number) - (before[i] as number)) > 1)
        throw new Error(`frozen column moved: ${name}`);
    });
  }

  test("row number, Căn and Toà stay put when the grid scrolls sideways", async ({ page }) => {
    // Row 2b: frozen columns belong to the table; at 360 the inventory is the card list.
    if (isPhone(page)) return phoneStandIn(page, "frozen columns");
    await openInventory(page);
    await checkFrozen(page);
    await expect(
      page.locator('td[data-col-id="Listing.lastConfirmedAt"]').first(),
    ).toBeInViewport();
  });

  test("frozen-column check fails when the columns are not sticky", async ({ page }) => {
    if (isPhone(page)) return phoneStandInBreak(page, "frozen columns");
    await openInventory(page);
    await themKieu(page, {
      content: "td[data-pinned],th[data-pinned]{position:static!important}",
    });
    await expect(checkFrozen(page)).rejects.toThrow("frozen column moved");
  });
});

test.describe("status shortcuts", () => {
  test.skip(() => !["1440", "360"].includes(width()), "shortcuts are measured at 1440 and 360");

  // Row IA-3: the status shortcuts stand above the grid (on a phone, above the cards), not in the second column. Row BH-4:
  // they are one button with a list, at the head of the toolbar line.
  async function openShortcut(page: Page, title: string): Promise<void> {
    await pickStatus(page, title);
  }
  async function allStatuses(page: Page): Promise<string[]> {
    // Row 2b: on a phone every row is a card in the page (no virtual window), each with its status badge.
    if (isPhone(page))
      return page
        .locator('[data-slot="phone-card"] [data-status]')
        .evaluateAll((els) => els.map((e) => e.getAttribute("data-status") ?? ""));
    const s = await page
      .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
      .first();
    const seen = new Map<string, string>();
    for (let step = 0; step < 30; step += 1) {
      for (const tr of await bodyRows(page).all()) {
        const id = (await tr.getAttribute("data-row-id")) as string;
        const status = await tr.locator("[data-status]").first().getAttribute("data-status");
        if (status) seen.set(id, status);
      }
      const done = await s.evaluate((el) => {
        const end = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
        el.scrollTop += el.clientHeight;
        return end;
      });
      await page.waitForTimeout(80);
      if (done) break;
    }
    return [...seen.values()];
  }
  function checkStatuses(statuses: string[], want: string): void {
    if (statuses.length === 0 || statuses.some((s) => s !== want))
      throw new Error(`shortcut opens wrong status: ${want}`);
  }

  for (const status of Object.keys(SAMPLE_STATUS_COUNTS)) {
    test(`shortcut ${status} opens the grid filtered to it`, async ({ page }) => {
      await openInventory(page);
      await openShortcut(page, statusLabel(status as never));
      await expect(page).toHaveURL(new RegExp(`status=${status}$`));
      if (isPhone(page)) await rowsShown(page);
      else await expect(table(page)).toHaveAttribute("tabindex", "0");
      const statuses = await allStatuses(page);
      checkStatuses(statuses, status);
      expect(statuses).toHaveLength(
        SAMPLE_STATUS_COUNTS[status as keyof typeof SAMPLE_STATUS_COUNTS],
      );
      await expect(page.locator('[data-slot="region-footer-count"]')).toHaveText(
        `${statuses.length} / 60 dòng`,
      );
      // The status button says the chosen one.
      await expect(statusButton(page)).toHaveText(statusLabel(status as never));
      if (status === "Active") {
        await typeFilter(page, "Giá chào", "<=5");
        // Rows left: table rows from 768 px, cards on a phone (row 2b).
        const rowsLeft = isPhone(page) ? page.locator('[data-slot="phone-card"]') : bodyRows(page);
        const priced = await rowsLeft.count();
        expect(priced).toBeLessThan(statuses.length);
        for (const row of await rowsLeft.all())
          await expect(row.locator("[data-status]").first()).toHaveAttribute(
            "data-status",
            "Active",
          );
      }
    });
  }

  test("shortcut check fails when a shortcut opens another status", async ({ page }) => {
    await openInventory(page, "?status=Pending");
    const statuses = await allStatuses(page);
    expect(() => checkStatuses(statuses, "Active")).toThrow("shortcut opens wrong status: Active");
  });
});

async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

test.describe("sheet axe", () => {
  // Written ahead: 2 schemes × 3 states per width; × 4 widths = 24 cells.
  const STATES: [string, (page: Page) => Promise<void>][] = [
    ["mặc định", async () => {}],
    [
      "lọc mở",
      async (page) => {
        // Row 2e: the filter row is always there; the state is a rule typed in it (on a phone, in the sheet — row 2b).
        await typeFilter(page, "Giá chào", "<=5");
      },
    ],
    // Row BH-4: grouping is the first tick of «Hiển thị»; the menu shuts so the check reads the grid, as before.
    ["nhóm", async (page) => toggleGrouping(page)],
  ];
  for (const scheme of ["light", "dark"] as const)
    for (const [name, act] of STATES)
      test(`no serious violations: ${scheme}, ${name}`, async ({ page }) => {
        expect(STATES.length * 2).toBe(6);
        await page.emulateMedia({ colorScheme: scheme });
        await openInventory(page);
        await act(page);
        await page.waitForTimeout(200);
        expect(await seriousViolations(page)).toEqual([]);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          ),
        ).toBe(true);
      });

  test("axe catches a filter box without a name", async ({ page }) => {
    await openInventory(page);
    // On a phone the filter boxes are in the open filter sheet (row 2b).
    const box = isPhone(page)
      ? await phoneFilterBox(page, "Giá chào")
      : page.getByLabel("Lọc cột Giá chào");
    await suaTrang(box, (el) => {
      el.removeAttribute("aria-label");
      el.removeAttribute("placeholder");
    });
    expect(await seriousViolations(page)).toContain("label");
  });
});

test.describe("sheet tab stops", () => {
  /** Row BH-5: the name of each shown column's edge, read off the header words, not off the edges themselves. */
  async function columnEdges(page: Page): Promise<string[]> {
    const titles = await page
      .locator('[data-slot="data-region"] thead th[data-col-id*="."]')
      .evaluateAll((ths) => ths.map((th) => th.querySelector("button")?.textContent?.trim() ?? ""));
    return titles.map((title) => GRID_COPY.sheet.resizeColumn(title));
  }
  /**
   * Tab from the region's first toolbar button through the grid region, naming each stop until the stop leaves the
   * region. Row 2e: the region has no search box, so the walk starts on the toolbar's first button, named first.
   */
  async function tabStops(page: Page): Promise<string[]> {
    const first = page.locator('[data-slot="region-toolbar"] button').first();
    await first.focus();
    const names: string[] = [
      ((await first.getAttribute("aria-label")) || (await first.textContent()) || "").trim(),
    ];
    // Every column shown has three stops: its header, its filter box and, since row BH-5, its edge (74 presses for 14
    // columns, 83 for the 17 of row 3i).
    const presses = 32 + 3 * (await columnEdges(page)).length;
    for (let i = 0; i < presses; i += 1) {
      await page.keyboard.press("Tab");
      const name = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || !el.closest('[data-slot="data-region"]')) return null;
        if (el.matches('table[data-slot="data-grid-table"]')) return "grid";
        if (el.closest("tbody"))
          return el.getAttribute("data-slot") === "truncated-text" ? "cut-text" : "body";
        return el.getAttribute("aria-label") || el.textContent?.trim() || el.tagName;
      });
      if (name === null) break;
      // Tab inside the grid moves the selected cell along the row, as on a sheet: one stop, many presses.
      if (name === "grid" && names.at(-1) === "grid") continue;
      names.push(name);
    }
    return names;
  }
  /**
   * Row 2b: on a phone the walk starts on the toolbar's filter button and runs through the toolbar, the filter chips and
   * every card; a card is one stop named «card».
   */
  async function phoneTabStops(page: Page): Promise<string[]> {
    const first = page.locator('[data-slot="phone-filter-button"]');
    await first.focus();
    const names: string[] = [((await first.getAttribute("aria-label")) ?? "").trim()];
    for (let i = 0; i < 80; i += 1) {
      await page.keyboard.press("Tab");
      const name = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || !el.closest('[data-slot="data-region"]')) return null;
        if (el.matches('[data-slot="phone-card"]')) return "card";
        return el.getAttribute("aria-label") || el.textContent?.trim() || el.tagName;
      });
      if (name === null) break;
      names.push(name);
    }
    return names;
  }
  function checkPhoneStops(stops: string[], expected: string[], cards: number): void {
    for (const want of expected)
      if (!stops.includes(want))
        throw new Error(`tab stop missing: ${want} (stops: ${stops.join(" | ")})`);
    const reached = stops.filter((s) => s === "card").length;
    if (reached !== cards) throw new Error(`cards reached by Tab: ${reached} of ${cards}`);
  }
  function checkStops(stops: string[], expected: string[]): void {
    for (const want of expected)
      if (!stops.includes(want))
        throw new Error(`tab stop missing: ${want} (stops: ${stops.join(" | ")})`);
    if (stops.filter((s) => s === "body").length > 0)
      throw new Error("body takes a tab stop of its own");
    if (stops.filter((s) => s === "grid").length !== 1) throw new Error("grid not reached by Tab");
  }
  /** Row BH-5: header, filter, edge, column by column, so no edge waits behind the rows. */
  function checkEdgePlaces(stops: string[], edges: string[]): void {
    const title = (edge: string) => edge.slice(GRID_COPY.sheet.resizeColumn("").length);
    let from = 0; // «Trạng thái» names a tool above the grid too: a header is looked for after the edge before it
    for (const [i, edge] of edges.entries()) {
      const at = stops.indexOf(edge);
      const next = i + 1 < edges.length ? title(edges[i + 1]!) : "cut-text";
      if (at !== stops.indexOf(title(edge), from) + 2 || (stops[at + 1] ?? "cut-text") !== next)
        throw new Error(`out of its place in the Tab order: ${edge}`);
      from = at + 1;
    }
  }
  const HEADERS = [
    "Căn",
    "Toà",
    "Dự án",
    "Trạng thái",
    "Giá chào",
    "Diện tích",
    "Phòng ngủ",
    "Xác nhận lúc",
  ];
  // Row BH-4: the toolbar's one line — the status button, then «Hiển thị» (grouping and columns), then full screen.
  const tools = () => [
    label("StandardStatus"),
    DISPLAY,
    ...(WIDE.has(width()) ? ["Toàn màn hình"] : []),
  ];

  // Row 2e: the filter row is always there, so both ways of opening reach the filter boxes; «Lọc» is gone.
  for (const [name, typed] of [
    ["mặc định", false],
    ["đang lọc", true],
  ] as const)
    test(`tab reaches the tools, headers, filter boxes and the grid: ${name}`, async ({ page }) => {
      await openInventory(page);
      if (typed) await typeFilter(page, "Giá chào", "<=5");
      if (isPhone(page)) {
        // Row 2b: a phone has the toolbar's buttons, the filter chips when filtering, and one stop per card. This viewer
        // may not save a view, so no region action stands there; the «…» named «Thêm» that opened an empty sheet is
        // gone (owner, BH session 2026-11-27, L1).
        const stops = await phoneTabStops(page);
        expect(stops).not.toContain("Thêm");
        expect(stops).not.toContain(label("AddSavedView"));
        const cards = await page.locator('[data-slot="phone-card"]').count();
        checkPhoneStops(
          stops,
          typed
            ? // Row VP11-3 (AC-1, AC-4): the chip row is the «Đang lọc» strip, cleared by its «Xoá tất cả».
              ["Lọc (1)", "Nhóm theo Toà", "Bỏ lọc Giá chào", "Xoá tất cả"]
            : ["Lọc", "Nhóm theo Toà"],
          cards,
        );
        return;
      }
      const stops = await tabStops(page);
      expect(stops).not.toContain("Lọc");
      const expected = [
        ...tools(),
        ...HEADERS,
        ...HEADERS.filter((h) => h !== "Trạng thái").map((h) => `Lọc cột ${h}`),
        // Row BH-5: the edge of every column shown, the last one too, before the grid's body.
        ...(await columnEdges(page)),
        "grid",
      ];
      checkStops(
        stops.map((s) => s.replace(/\s+/g, " ")),
        expected.map((s) => s.replace(/\s+/g, " ")),
      );
      checkEdgePlaces(stops, await columnEdges(page));
    });

  test("tab-stop check fails when a filter box leaves the order", async ({ page }) => {
    await openInventory(page);
    if (isPhone(page)) {
      // Row 2b: a card taken out of the Tab order is caught.
      await suaTrang(page.locator('[data-slot="phone-card"]').first(), (el) =>
        el.setAttribute("tabindex", "-1"),
      );
      const stops = await phoneTabStops(page);
      const cards = await page.locator('[data-slot="phone-card"]').count();
      expect(() => checkPhoneStops(stops, ["Lọc"], cards)).toThrow("cards reached by Tab");
      return;
    }
    await suaTrang(page.getByLabel("Lọc cột Giá chào"), (el) => el.setAttribute("tabindex", "-1"));
    const stops = await tabStops(page);
    expect(() => checkStops(stops, ["Lọc cột Giá chào", "grid"])).toThrow(
      "tab stop missing: Lọc cột Giá chào",
    );
  });

  test("tab-stop check fails when the last column's edge leaves the order (row BH-5)", async ({
    page,
  }) => {
    test.skip(isPhone(page), "a phone has no column edges");
    await openInventory(page);
    const edges = await columnEdges(page);
    await suaTrang(page.getByRole("separator", { name: edges.at(-1)! }), (el) =>
      el.setAttribute("tabindex", "-1"),
    );
    const stops = await tabStops(page);
    expect(() => checkStops(stops, [...edges, "grid"])).toThrow(
      `tab stop missing: ${edges.at(-1)}`,
    );
    const late = [...stops.filter((s) => s !== edges[0]), edges[0]!];
    expect(() => checkEdgePlaces(late, edges)).toThrow(
      `out of its place in the Tab order: ${edges[0]}`,
    );
    // The last one behind the grid, with no cut text to stand before.
    const [last, rest] = [edges.at(-1)!, stops.filter((s) => s !== "cut-text" && s !== "grid")];
    const behind = [...rest.filter((s) => s !== last), "grid", last];
    expect(() => checkEdgePlaces(behind, edges)).toThrow(
      `out of its place in the Tab order: ${last}`,
    );
  });
});

test.describe("sheet full screen", () => {
  async function visibleRows(page: Page): Promise<number> {
    return page.evaluate(() => {
      const v = document.querySelector(
        '[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]',
      ) as HTMLElement;
      const box = v.getBoundingClientRect();
      return [...document.querySelectorAll("tbody tr[data-row-id]")].filter((r) => {
        const b = r.getBoundingClientRect();
        return b.top >= box.top - 1 && b.bottom <= box.bottom + 1 && b.bottom <= innerHeight;
      }).length;
    });
  }
  async function checkFullScreen(page: Page): Promise<void> {
    const state = await page.evaluate(() => {
      const menu = document.querySelector('[role="menu"]');
      let menuOnTop = false;
      if (menu) {
        const r = menu.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        menuOnTop = !!el && menu.contains(el);
      }
      return {
        full: !!document.fullscreenElement,
        topBar: !!document.querySelector('[data-slot="app-shell-top-bar"]'),
        header: !!document.querySelector('[data-slot="page-header"]'),
        // Room left under the grid's footer: in full screen the grid reaches the bottom of the screen (the region keeps its own
        // bottom padding, about 15px; the normal-page height would leave some 200px).
        gapBelow:
          innerHeight -
          (document.querySelector('[data-slot="region-footer"]')?.getBoundingClientRect().bottom ??
            0),
        menuOnTop,
      };
    });
    if (!state.full) throw new Error("not full screen");
    if (state.header) throw new Error("page header shown in full screen");
    if (state.topBar) throw new Error("top bar shown in full screen");
    if (state.gapBelow > 32)
      throw new Error(`grid short in full screen: ${Math.round(state.gapBelow)}px left`);
    if (!state.menuOnTop) throw new Error(`menu hidden in full screen: ${DISPLAY}`);
  }

  test("full screen shows only the grid, more rows, menus on top, and gives the App Shell back", async ({
    page,
  }) => {
    if (!WIDE.has(width())) {
      await openInventory(page);
      await expect(page.locator('[data-slot="full-screen-toggle"]')).toBeHidden();
      // Row 2b: below 768 px the region is the card list, which has no full screen of its own.
      if (isPhone(page)) await phoneStandIn(page, "full screen");
      return;
    }
    await openInventory(page);
    const before = await visibleRows(page);
    await page.getByRole("button", { name: "Toàn màn hình" }).click();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    await page.waitForTimeout(300);
    expect(
      await page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight),
    ).toBeLessThanOrEqual(0);
    expect(await visibleRows(page)).toBeGreaterThan(before);
    await expect(page.locator('[data-slot="data-region-body"]')).toHaveAttribute(
      "data-density",
      "dense",
    );
    await openDisplay(page);
    await expect(page.getByRole("menu")).toBeVisible();
    await checkFullScreen(page);
    await page.keyboard.press("Escape");
    await (await cellOf(page, 1, "Listing.unitNumber")).click({ position: { x: 3, y: 3 } });
    await page.keyboard.press("Control+End");
    await page.waitForTimeout(200);
    expect((await focused(page))?.row).toBe(60);
    await page.getByRole("button", { name: "Thoát toàn màn hình" }).click();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
    await expect(page.locator('[data-slot="page-header"]')).toBeVisible();
    await expect(page.locator('[data-slot="full-screen-toggle"]')).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  test("full-screen check fails when only the grid goes full screen, or the page header stays", async ({
    page,
  }) => {
    test.skip(!WIDE.has(width()), "no full screen below 768px");
    await openInventory(page);
    await page.locator('[data-slot="data-region"]').evaluate((el) => el.requestFullscreen());
    await openDisplay(page);
    await expect(checkFullScreen(page)).rejects.toThrow(
      new RegExp(`page header shown in full screen|menu hidden in full screen: ${DISPLAY}`),
    );
    await page.evaluate(() => document.exitFullscreen());
    await page.keyboard.press("Escape");
    await page.evaluate(() => document.documentElement.requestFullscreen());
    await openDisplay(page);
    await expect(checkFullScreen(page)).rejects.toThrow("page header shown in full screen");
  });

  test("full-screen check fails when the grid keeps the normal page height", async ({ page }) => {
    test.skip(!WIDE.has(width()), "no full screen below 768px");
    await openInventory(page);
    await page.getByRole("button", { name: "Toàn màn hình" }).click();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    // Break: the scroll box keeps the normal page's height in full screen (the bug of round 2).
    await suaTrang(page, () => {
      let box = document.querySelector<HTMLElement>(
        '[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]',
      );
      while (box && !box.className.includes("--region-height")) box = box.parentElement;
      box!.style.setProperty("height", "var(--region-height)", "important");
    });
    await openDisplay(page);
    await expect(checkFullScreen(page)).rejects.toThrow(/^grid short in full screen: \d+px left$/);
  });
});

test.describe("sheet footer in view", () => {
  test.skip(
    () => !WIDE.has(width()),
    "the page fits the screen from 1024; narrower screens scroll the page",
  );

  /** Why the page fails to fit, or null: the page scrolls, or the footer's hint falls below the screen. */
  async function fitProblem(page: Page): Promise<string | null> {
    const r = await page.evaluate(() => {
      const foot = document.querySelector('[data-slot="region-footer"]') as HTMLElement | null;
      return {
        overflow: document.scrollingElement!.scrollHeight - innerHeight,
        footBottom: foot ? foot.getBoundingClientRect().bottom : Infinity,
      };
    });
    if (r.overflow > 1) return `page scrolls by ${r.overflow}px`;
    if (r.footBottom > (await page.evaluate(() => innerHeight)) + 1) return "footer below the fold";
    return null;
  }

  test("the page does not scroll and the selection hint in the footer is on screen", async ({
    page,
  }) => {
    await openInventory(page);
    // Row 2e: the filter row is always there; the second pass has a rule typed in it.
    for (const filters of [false, true]) {
      if (filters) await page.getByLabel("Lọc cột Giá chào").fill("<=9");
      await (await cellOf(page, 3, "Listing.unitNumber")).click({ position: { x: 3, y: 3 } });
      await page.keyboard.press("Shift+ArrowDown");
      await expect(page.locator('[data-slot="region-footer"]')).toContainText("2 ô đã chọn");
      expect(await fitProblem(page), filters ? "filters open" : "default").toBeNull();
    }
  });

  test("footer check fails when the grid is as tall as the screen", async ({ page }) => {
    await openInventory(page);
    // Break the fit: the grid's scroll box grows to the screen's height, as before row 2a.
    await suaTrang(page, () => {
      let box = document.querySelector<HTMLElement>(
        '[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]',
      );
      while (box && !box.className.includes("--region-height")) box = box.parentElement;
      box!.style.setProperty("height", "100vh", "important");
    });
    expect(await fitProblem(page)).toMatch(/^page scrolls by \d+px$/);
  });
});

// Row 2c (luu-goc-nhin-cot-hai), E13 — Ngoài-4 of 2a: a filter that leaves no row keeps the box typed in, its focus and
// the other filter boxes; one rule mended brings the rows back. Row 2e: the box typed in is the Căn filter, at every width.
test.describe("no match keeps filters", () => {
  /** The filter boxes are still there to mend, at every width (row 2e: the filter row is always shown). */
  async function checkFilters(page: Page): Promise<void> {
    // On a phone the boxes are in the open filter sheet, outside the region (row 2b). The sheet lists every column, the
    // fee condition kept hidden in the table among them (row 19): fourteen boxes there, thirteen in the table's filter row
    // since row 3g added the four detail columns (sửa sau ký, owner's option C, 2026-11-17). Row NT-G (Hỏi-4) adds
    // Phân khu: fifteen and fourteen. Row BH-6 adds the keeper: sixteen and fifteen. Row 3i adds the property type, the
    // floor and the direction: nineteen and eighteen.
    const phone = isPhone(page);
    const boxes = phone
      ? phoneFilterSheet(page).locator('[data-slot="column-filter"]')
      : page.locator('[data-slot="data-region"] [data-slot="column-filter"]');
    const ok = (await boxes.count()) === (phone ? 19 : 18) && (await boxes.first().isVisible());
    if (!ok) throw new Error("filters gone on no match");
  }

  test("Căn «zzz» letter by letter, then mend the tower filter", async ({ page }) => {
    await openInventory(page);
    if (WIDE.has(width())) await page.getByLabel("Lọc cột Toà").fill("S1.0");
    const box = isPhone(page) ? await phoneFilterBox(page, "Căn") : page.getByLabel("Lọc cột Căn");
    await box.click();
    await page.keyboard.type("zzz", { delay: 30 });
    await expect(page.getByText("Không có dòng nào khớp")).toBeVisible();
    await expect(box).toBeFocused();
    await expect(box).toHaveValue("zzz");
    await checkFilters(page);
    await box.fill("");
    if (WIDE.has(width())) {
      // Typed letter by letter: the box keeps its focus when its rule leaves no row, and mending it brings rows back.
      const tower = page.getByLabel("Lọc cột Toà");
      await tower.fill("");
      await tower.click();
      await page.keyboard.type("khong-co", { delay: 30 });
      await expect(page.getByText("Không có dòng nào khớp")).toBeVisible();
      await expect(tower).toBeFocused();
      await checkFilters(page);
      for (let i = 0; i < "khong-co".length; i += 1) await page.keyboard.press("Backspace");
      await expect(tower).toHaveValue("");
      await expect(bodyRows(page).first()).toBeVisible();
    }
    // Break: the filter boxes removed while nothing matches.
    await box.fill("zzz");
    await suaTrang(page, () =>
      document.querySelectorAll('[data-slot="column-filter"]').forEach((el) => el.remove()),
    );
    await expect(checkFilters(page)).rejects.toThrow("filters gone on no match");
  });
});

// Row 2c, E14 — Ngoài-5 of 2a: leaving the inventory while it holds the whole screen gives the next screen the whole
// App Shell, without a reload; back on the inventory it is in the normal mode.
test.describe("leaving full screen restores the shell", () => {
  test.skip(() => width() !== "1440", "measured at 1440");

  /**
   * Whether a screen has a second column: one with no places has none (owner, row VP13 Hỏi-1, lối A). Row 16 d-76: a
   * page with no session holds no listShareLinks, so Đã gửi's entry, and the column it brings, is not in its App Shell;
   * Đã gửi's column for a role that lists share links: tests/e2e-db/mot-cho-cai-dat.spec.ts («Row 16 · Sent …»).
   */
  const HAS_COLUMN: Record<string, boolean> = { "/": false, "/sent": false, "/inventory": true };

  async function checkShell(page: Page, withColumn: boolean): Promise<void> {
    const parts = await page.evaluate(
      (sels) =>
        sels.map((sel) => {
          const el = document.querySelector<HTMLElement>(sel);
          return !!el && el.getClientRects().length > 0;
        }),
      [
        '[data-sidebar="sidebar"]',
        '[data-slot="app-shell-top-bar"]',
        '[data-slot="page-header"]',
        ...(withColumn ? ['[data-slot="app-shell-second-column"]'] : []),
      ],
    );
    if (parts.some((p) => !p)) throw new Error("shell still hidden after leaving full screen");
  }

  const WAYS: [string, (page: Page) => Promise<void>][] = [
    [
      "Back",
      async (page) => {
        await page.goBack();
      },
    ],
    [
      "a link through the router",
      async (page) =>
        page.evaluate(() =>
          (
            window as unknown as { next: { router: { push: (h: string) => void } } }
          ).next.router.push("/sent"),
        ),
    ],
  ];

  for (const [name, leave] of WAYS)
    test(`by ${name}`, async ({ page }) => {
      expect(WAYS).toHaveLength(2);
      let loads = 0;
      page.on("load", () => (loads += 1));
      await page.goto("/");
      await page.getByRole("link", { name: "Bảng hàng" }).first().click();
      await page.waitForURL("**/inventory");
      await expect(table(page)).toHaveAttribute("tabindex", "0");
      const loadsBefore = loads;
      await page.getByRole("button", { name: "Toàn màn hình" }).click();
      await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
      await expect(page.locator('[data-slot="app-shell-top-bar"]')).toHaveCount(0);
      await expect(checkShell(page, true)).rejects.toThrow(
        "shell still hidden after leaving full screen",
      );
      await leave(page);
      await page.waitForURL((u) => u.pathname !== "/inventory");
      await expect(page.locator('[data-slot="page-header"]')).toBeVisible();
      await checkShell(page, HAS_COLUMN[new URL(page.url()).pathname] ?? true);
      expect(loads).toBe(loadsBefore);
      await page.goto("/inventory");
      await expect(table(page)).toHaveAttribute("tabindex", "0");
      await expect(page.locator('[data-slot="data-region"]')).not.toHaveAttribute(
        "data-full-screen",
      );
      await expect(page.locator('[data-slot="app-shell-top-bar"]')).toBeVisible();
    });
});

// Row 2e (bo-o-tim-cua-vung), E8 — AC-5: on a phone the filter row sits under the headers and scrolls with the grid;
// typing in a box filters as at 1440, and no box is covered or cut.
test.describe("phone filter row", () => {
  test.skip(() => WIDE.has(width()), "measured at 360 and 414");

  const PHONES = ["360", "414"];
  const filterBox = (page: Page, header: string) => page.getByLabel(`Lọc cột ${header}`);
  const headerCell = (page: Page, field: string) =>
    page.locator(`[data-slot="data-region-body"] thead th[data-col-id="${field}"]`).first();

  /** The filter row scrolls with the grid: the price box comes into view beside its header, whole and wide enough. */
  async function checkScrollsWithGrid(page: Page): Promise<void> {
    const viewport = page
      .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
      .first();
    const before = await filterBox(page, "Giá chào").boundingBox();
    // Scroll the grid's own box (the nearest one that scrolls sideways) until the price column sits in its middle.
    await headerCell(page, "Listing.listPrice").evaluate((th) => {
      let box = th.parentElement;
      while (box && box.scrollWidth <= box.clientWidth) box = box.parentElement;
      if (!box) return;
      const b = box.getBoundingClientRect();
      const r = th.getBoundingClientRect();
      box.scrollLeft += r.left + r.width / 2 - (b.left + b.width / 2);
    });
    const after = await filterBox(page, "Giá chào").boundingBox();
    const head = await headerCell(page, "Listing.listPrice").boundingBox();
    const view = await viewport.boundingBox();
    if (!before || !after || !head || !view)
      throw new Error("filter row does not scroll with the grid");
    const moved = Math.abs(after.x - before.x) > 1 || after.x >= view.x;
    const underHead = after.y >= head.y && after.x >= head.x - 1 && after.x < head.x + head.width;
    const inside = after.x >= view.x - 1 && after.x + after.width <= view.x + view.width + 1;
    if (!moved || !underHead || !inside)
      throw new Error(
        `filter row does not scroll with the grid (${JSON.stringify({ moved, underHead, inside, before, after, head, view })})`,
      );
    // The price column, filter box included, is at least 11 ch of the grid's own text (a rule like «<=5, 2-5»).
    const ch = await suaTrang(headerCell(page, "Listing.listPrice"), (th) => {
      const cell = document.querySelector('tbody td[data-col-id="Listing.listPrice"]') ?? th;
      const probe = document.createElement("span");
      probe.textContent = "0";
      probe.style.font = getComputedStyle(cell).font;
      document.body.append(probe);
      const one = probe.getBoundingClientRect().width;
      probe.remove();
      return th.getBoundingClientRect().width / one;
    });
    if (Math.round(ch * 10) / 10 < 11) throw new Error(`filter box too narrow: ${ch.toFixed(1)}ch`);
  }

  /**
   * Row 2b (owner, scope gate 2026-11-14: «Nút»): on a phone the filter row is replaced by the filter sheet behind the
   * toolbar's «Lọc» button. Typing in a box there filters as at 1440, the button counts the rule, the rule shows as a
   * chip on the list, and the page never scrolls sideways.
   */
  async function checkPhoneFilter(page: Page): Promise<void> {
    const footer = page.locator('[data-slot="region-footer-count"]');
    await expect(footer).toHaveText("60 dòng");
    await typeFilter(page, "Căn", "02");
    const text = (await footer.textContent()) ?? "";
    const left = Number(text.split(" ")[0]);
    if (!/^\d+ \/ 60 dòng$/.test(text) || left <= 0 || left >= 60)
      throw new Error(`phone filter did not filter: ${text}`);
    const codes = await page
      .locator('[data-slot="phone-card"] [data-slot="listing-card-unit"]')
      .allTextContents();
    if (codes.length !== left || codes.some((c) => !c.includes("02")))
      throw new Error(`phone filter shows rows that do not match: ${codes.join(",")}`);
    if (!(await page.getByRole("button", { name: "Bỏ lọc Căn" }).isVisible()))
      throw new Error("phone filter not shown as a chip");
    if ((await page.getByRole("button", { name: "Lọc (1)" }).count()) !== 1)
      throw new Error("filter button does not count the rule");
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    if (sideways) throw new Error("page scrolls sideways with a filter");
  }

  test("the filter row is under the headers, scrolls with the grid and filters as on a computer", async ({
    page,
  }) => {
    expect(PHONES).toHaveLength(2);
    expect(PHONES).toContain(width());
    await openInventory(page);
    if (isPhone(page)) {
      await assertCardsNotTable(page, "phone filter row");
      await checkPhoneFilter(page);
      return;
    }
    const codeBox = await filterBox(page, "Căn").boundingBox();
    const codeHead = await headerCell(page, "Listing.unitNumber").boundingBox();
    expect(codeBox && codeHead).toBeTruthy();
    expect(codeBox!.y).toBeGreaterThanOrEqual(codeHead!.y);
    await expect(checkScrollsWithGrid(page)).resolves.toBeUndefined();
    const footer = page.locator('[data-slot="region-footer-count"]');
    await expect(footer).toHaveText("60 dòng");
    await filterBox(page, "Căn").fill("02");
    await expect(footer).toHaveText(/^\d+ \/ 60 dòng$/);
    const left = Number((await footer.textContent())?.split(" ")[0]);
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(60);
  });

  test("the check fails when the filter row is pinned outside the scrolling grid", async ({
    page,
  }) => {
    await openInventory(page);
    if (isPhone(page)) {
      // Break (row 2b): the chip row hidden — the filter no longer shows on the list.
      await themKieu(page, {
        content: '[data-slot="phone-filter-chips"] { display: none !important; }',
      });
      await expect(checkPhoneFilter(page)).rejects.toThrow("phone filter not shown as a chip");
      return;
    }
    await themKieu(page, {
      content:
        '[data-slot="column-filter"] { position: fixed !important; left: 0 !important; top: 0 !important; }',
    });
    await expect(checkScrollsWithGrid(page)).rejects.toThrow(
      "filter row does not scroll with the grid",
    );
  });
});

// Row 2e (bo-o-tim-cua-vung), ruling K-1411-1 (4): with the eight standard columns of the inventory the unit code shows
// whole at every width — no «0…» — now that a text column is at least 8.3 ch under the always-shown filter row.
test.describe("unit code shows whole", () => {
  /** Every unit code cell mounted now shows its whole text: nothing cut, no ellipsis. */
  async function checkCodesWhole(page: Page): Promise<void> {
    // Row 2b: on a phone each code is the head of its card; it must show whole there too.
    if (isPhone(page)) {
      const cutOnCard = await page
        .locator('[data-slot="phone-card"] [data-slot="listing-card-unit"]')
        .evaluateAll((els) =>
          els
            .map((el) => {
              const e = el as HTMLElement;
              const text = (e.textContent ?? "").trim();
              return e.scrollWidth > e.clientWidth + 1 || text.endsWith("…") ? text : null;
            })
            .filter((t) => t !== null),
        );
      if (cutOnCard.length > 0) throw new Error(`unit code cut: ${cutOnCard[0]}`);
      return;
    }
    const cut = await page
      .locator('[data-slot="data-region-body"] tbody td[data-col-id="Listing.unitNumber"]')
      .evaluateAll((tds) =>
        tds
          .map((td) => {
            const inner = (td.querySelector('[data-slot="truncated-text"]') ??
              td.querySelector("button") ??
              td) as HTMLElement;
            const text = (inner.textContent ?? "").trim();
            return inner.scrollWidth > inner.clientWidth + 1 || text.endsWith("…") ? text : null;
          })
          .filter((t) => t !== null),
      );
    if (cut.length > 0) throw new Error(`unit code cut: ${cut[0]}`);
  }

  // Twelve columns of the model since row 3g (the four details, owner's option C, 2026-11-17; sửa sau ký); thirteen with
  // Phân khu of row NT-G (Hỏi-4); fourteen with the keeper of row BH-6; seventeen with the type, the floor and the
  // direction of row 3i.
  test("every unit code cell shows the whole code, seventeen columns", async ({ page }) => {
    await openInventory(page);
    if (isPhone(page)) {
      await assertCardsNotTable(page, "unit code shows whole");
      await expect(page.locator('[data-slot="phone-card"]')).toHaveCount(60);
      await expect(checkCodesWhole(page)).resolves.toBeUndefined();
      return;
    }
    await expect(
      page.locator(
        '[data-slot="data-region-body"] thead th[data-col-id^="Listing."], [data-slot="data-region-body"] thead th[data-col-id^="Unit."]',
      ),
    ).toHaveCount(17);
    await expect(bodyRows(page).first()).toBeVisible();
    await expect(checkCodesWhole(page)).resolves.toBeUndefined();
  });

  test("the check fails when the unit code column is squeezed", async ({ page }) => {
    await openInventory(page);
    if (isPhone(page)) {
      await themKieu(page, {
        content:
          '[data-slot="listing-card-unit"] { max-width: 1.2ch !important; overflow: hidden !important; display: inline-block !important; word-break: normal !important; white-space: nowrap !important; }',
      });
      await expect(checkCodesWhole(page)).rejects.toThrow("unit code cut: ");
      return;
    }
    await themKieu(page, {
      content:
        'td[data-col-id="Listing.unitNumber"] button, td[data-col-id="Listing.unitNumber"] [data-slot="truncated-text"] { max-width: 1.2ch !important; overflow: hidden !important; display: inline-block !important; }',
    });
    await expect(checkCodesWhole(page)).rejects.toThrow("unit code cut: ");
  });
});

// Row 2e (bo-o-tim-cua-vung), rulings K-1411-2 (3) and K-1411-7: every button in a frozen header is really pressable at
// every width, with the App Shell's sidebar open as it opens — axe passes a button hidden whole under the next header,
// so this looks at what is on top. The first column, always frozen, shows no «Bỏ ghim» button.
test.describe("header buttons in view", () => {
  /** Each button of a frozen header is on top at its left edge, middle and right edge, and takes a click. */
  async function checkHeaderButtons(page: Page): Promise<string[]> {
    const buttons = page.locator(
      '[data-slot="data-region-body"] thead th[data-pinned="start"] button',
    );
    const names: string[] = [];
    for (const button of await buttons.all()) {
      if (!(await button.isVisible())) continue;
      const name =
        (await button.getAttribute("aria-label")) ?? ((await button.textContent()) ?? "").trim();
      const covered = await button.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const y = r.top + r.height / 2;
        return [r.left + 2, r.left + r.width / 2, r.right - 2].some((x) => {
          const top = document.elementFromPoint(x, y);
          return !top || (top !== el && !el.contains(top));
        });
      });
      if (covered) throw new Error(`header button covered: ${name}`);
      await button.click({ trial: true, timeout: 2_000 });
      names.push(name);
    }
    if (names.length === 0) throw new Error("no frozen header button");
    return names;
  }

  test("every frozen header button is on top and pressable; pinning lives in the header menu", async ({
    page,
  }) => {
    // Row 2b: header buttons belong to the table; a phone has the card list.
    if (isPhone(page)) return phoneStandIn(page, "header buttons");
    await openInventory(page);
    const names = await checkHeaderButtons(page);
    expect(names.some((n) => n.startsWith("Căn"))).toBe(true);
    // Owner, BH session 2026-11-27, «Duyệt cả sáu điểm», L4 (replaces the «Bỏ ghim Toà» button of row 2e): no header
    // carries a «Bỏ ghim» button; a pinned column's menu ticks «Ghim bên trái» and a press lets it go.
    expect(names.filter((n) => n.startsWith("Bỏ ghim"))).toEqual([]);
    await expect(page.getByRole("button", { name: /^Bỏ ghim / })).toHaveCount(0);
    if (WIDE.has(width())) {
      const toa = page.locator(
        '[data-slot="data-region-body"] thead th[data-col-id="Listing.buildingName"]',
      );
      await toa.getByRole("button").first().click();
      const pin = page.getByRole("menuitem", { name: "Ghim bên trái" });
      await expect(pin.locator("svg.lucide-check")).toHaveCount(1);
      await pin.click();
      await expect(toa).not.toHaveAttribute("data-pinned", /.+/);
    }
  });

  /**
   * L4: no header shows a «Bỏ ghim» button; the last column pinned at the start casts the pinned-edge shadow on its
   * header and on its body cells — measured on pixels (VP10 rounds 2 and 3): the strip just right of the cell, with the
   * shadows on against the shadows off. A shadow on an inner pinned column cannot show: the next pinned cell covers it
   * (a forced one measured 0 at 1024 and 1440), so no check is made for it.
   */
  async function assertPinnedEdge(page: Page): Promise<void> {
    const g = await page.evaluate(() => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { right: r.right, top: r.top, height: r.height };
      };
      const row = document.querySelector(
        '[data-slot="data-region-body"] tbody tr:has(td[data-pinned="start"])',
      );
      const pinned = row ? [...row.querySelectorAll('td[data-pinned="start"]')] : [];
      const last = pinned.find((el) => el.getAttribute("data-last-col") === "start");
      const head = document.querySelector(
        '[data-slot="data-region-body"] thead th[data-pinned="start"][data-last-col="start"]',
      );
      const unpinButtons = [
        ...document.querySelectorAll('[data-slot="data-region-body"] thead button'),
      ].filter(
        (b) =>
          (b as HTMLElement).offsetParent !== null &&
          /^Bỏ ghim /.test(b.getAttribute("aria-label") ?? ""),
      ).length;
      return {
        unpinButtons,
        last: last ? box(last) : null,
        head: head ? box(head) : null,
      };
    });
    if (g.unpinButtons > 0) throw new Error(`header shows «Bỏ ghim» buttons: ${g.unpinButtons}`);
    if (!g.last || !g.head) throw new Error("no pinned edge shadow");
    const stripOf = (b: { right: number; top: number; height: number }, height: number) => ({
      x: Math.round(b.right) + 1,
      y: Math.round(b.top),
      width: 4,
      height: Math.max(8, Math.round(height)),
    });
    const strips = [
      { name: "body", clip: stripOf(g.last, 160) },
      { name: "header", clip: stripOf(g.head, g.head.height) },
    ];
    const withShadow = [];
    for (const s of strips) withShadow.push(await columnLuminance(page, s.clip));
    await suaTrang(page, () => {
      const style = document.createElement("style");
      style.id = "khong-bong-ghim";
      style.textContent =
        '[data-slot="data-region-body"] :is(th, td)[data-pinned] { box-shadow: none !important; }';
      document.head.append(style);
    });
    await page.waitForTimeout(100);
    const shade: Record<string, number> = {};
    for (const [n, s] of strips.entries()) {
      const without = await columnLuminance(page, s.clip);
      shade[s.name] = Math.max(...withShadow[n]!.map((c, k) => (without[k] ?? c) - c));
    }
    await suaTrang(page, () => document.getElementById("khong-bong-ghim")?.remove());
    for (const name of ["body", "header"])
      if (shade[name]! < 3)
        throw new Error(
          `no pinned edge shadow on the ${name} (darker by ${shade[name]!.toFixed(1)})`,
        );
  }

  test("a column pins from its menu and casts a shadow over the columns scrolling under it", async ({
    page,
  }) => {
    if (isPhone(page)) return phoneStandIn(page, "header buttons");
    await openInventory(page);
    await assertPinnedEdge(page);
    const price = page
      .locator('[data-slot="data-region-body"] thead th[data-col-id="Listing.listPrice"]')
      .first();
    await price.getByRole("button").first().click();
    await page.getByRole("menuitem", { name: "Ghim bên trái" }).click();
    await page.keyboard.press("Escape");
    await expect(price).toHaveAttribute("data-pinned", "start");
    await assertPinnedEdge(page);
  });

  test("break: a «Bỏ ghim» button back on a header is caught", async ({ page }) => {
    if (isPhone(page)) return phoneStandInBreak(page, "header buttons");
    await openInventory(page);
    await themKieu(page, {
      content: "thead span:has(>button>svg.lucide-pin-off) { display: flex !important; }",
    });
    await expect(assertPinnedEdge(page)).rejects.toThrow("header shows «Bỏ ghim» buttons");
  });

  test("break: a pinned edge without its shadow is caught", async ({ page }) => {
    if (isPhone(page)) return phoneStandInBreak(page, "header buttons");
    await openInventory(page);
    await themKieu(page, {
      content:
        '[data-slot="data-region-body"] :is(th, td)[data-pinned] { box-shadow: none !important; }',
    });
    await expect(assertPinnedEdge(page)).rejects.toThrow("no pinned edge shadow");
  });

  test("break: a pinned header without its shadow is caught", async ({ page }) => {
    if (isPhone(page)) return phoneStandInBreak(page, "header buttons");
    await openInventory(page);
    await themKieu(page, {
      content: '[data-slot="data-region-body"] th[data-pinned] { box-shadow: none !important; }',
    });
    await expect(assertPinnedEdge(page)).rejects.toThrow("no pinned edge shadow on the header");
  });

  test("the check fails when the next header covers the first column's buttons", async ({
    page,
  }) => {
    if (isPhone(page)) return phoneStandInBreak(page, "header buttons");
    await openInventory(page);
    // What a first column narrower than its header does: the next header lies over its sort button.
    await themKieu(page, {
      content:
        'thead th[data-col-id="Listing.buildingName"], thead th[data-col-id="Listing.subdivisionName"] { transform: translateX(-60px) !important; z-index: 50 !important; position: relative; }',
    });
    await expect(checkHeaderButtons(page)).rejects.toThrow("header button covered: Căn");
  });
});

// Row 2e, ruling K-1411-14: when the floors push the columns past the room, the column that cuts its text (Dự án) gives
// the difference back — never below its own floor — and only when that makes them fit; a narrow screen keeps
// scrolling sideways with the project column as wide as before.
test.describe("project column gives room, never below its floor", () => {
  /** The project column against the grid's own ch, and whether the grid scrolls sideways. */
  async function project(page: Page): Promise<{ ch: number; scrolls: boolean }> {
    return suaTrang(page, () => {
      const th = document.querySelector<HTMLElement>(
        '[data-slot="data-region-body"] thead th[data-col-id="Listing.subdivisionName"]',
      )!;
      const cell = document.querySelector('tbody td[data-col-id="Listing.subdivisionName"]') ?? th;
      const probe = document.createElement("span");
      probe.textContent = "0";
      probe.style.font = getComputedStyle(cell).font;
      document.body.append(probe);
      const one = probe.getBoundingClientRect().width;
      probe.remove();
      const v = document.querySelector<HTMLElement>(
        '[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]',
      )!;
      return {
        ch: th.getBoundingClientRect().width / one,
        scrolls: v.scrollWidth > v.clientWidth + 1,
      };
    });
  }
  function checkProject(m: { ch: number; scrolls: boolean }, narrow: boolean): void {
    if (Math.round(m.ch * 10) / 10 < 8.3)
      throw new Error(`project column below its floor: ${m.ch.toFixed(1)}ch`);
    if (narrow && !m.scrolls) throw new Error("narrow grid stopped scrolling sideways");
    if (narrow && m.ch < 15)
      throw new Error(`project column squeezed on a narrow screen: ${m.ch.toFixed(1)}ch`);
  }

  test("the project column keeps its floor; a narrow screen still scrolls sideways", async ({
    page,
  }) => {
    // Row 2b: column widths belong to the table; a phone has the card list.
    if (isPhone(page)) return phoneStandIn(page, "project column");
    await openInventory(page);
    await expect(bodyRows(page).first()).toBeVisible();
    const m = await project(page);
    expect(() => checkProject(m, !WIDE.has(width()))).not.toThrow();
  });

  test("the check fails when the project column is squeezed below its floor", async ({ page }) => {
    if (isPhone(page)) return phoneStandInBreak(page, "project column");
    await openInventory(page);
    await expect(bodyRows(page).first()).toBeVisible();
    const nth = await page
      .locator('thead th[data-col-id="Listing.subdivisionName"]')
      .first()
      .evaluate((th) => [...th.parentElement!.children].indexOf(th) + 1);
    await themKieu(page, {
      content: `table[data-slot="data-grid-table"] colgroup col:nth-child(${nth}) { width: 40px !important; } [data-col-id="Listing.subdivisionName"] { width: 40px !important; min-width: 40px !important; max-width: 40px !important; }`,
    });
    const m = await project(page);
    expect(() => checkProject(m, false)).toThrow("project column below its floor");
  });
});
