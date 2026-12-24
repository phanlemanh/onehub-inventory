// Row VP11-3 (_acceptance/chuan-hoa-he-design-3): the active filters in plain words on the inventory grid of the sample
// company — the «Đang lọc» strip (AC-1), rent compared in millions (AC-3), «Xoá tất cả» (AC-4), the mark on a filtered
// header (AC-5), one height for every filter box (AC-6), the filters in the address (AC-7, AC-8) and the no-match
// sentence that names the filters (AC-9). Each check is a function that throws a pinned message (evals.yaml E1, E3–E9);
// each has its red twin on the same page, broken through suaTrang, or on the same rows.
// The widths are walked inside one test (the 1440 project), so a matrix is counted in one place.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { typedColumn, type TypedColumn } from "../../src/components/candidate/column-kind";
import {
  chipText,
  filterWords,
  type MoneyDeals,
} from "../../src/components/candidate/filter-words";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import {
  MONEY_FILTER_UNIT,
  filterRows,
  parseNumberRule,
  type ColumnFilter,
  type ViewRow,
} from "../../src/components/candidate/grid-view";
import { statusLabel } from "../../src/lib/format";
import { inventoryEdgeRowsFrom } from "../../src/modules/listings/ui/inventory-rows";
import {
  closePhoneSheet,
  isPhone,
  phoneFilterBox,
  phoneFilterSheet,
  regionHydrated,
  regionReady,
  rowsShown,
} from "./phone-list";
import { suaTrang } from "./sua-trang";
import { GROUP_TICK, groupingOn, tickDisplay } from "./bang-hang-mot-dong-cong-cu-buoc";

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(
    info.project.name !== "1440",
    "the widths are walked inside the test, from the 1440 project",
  );
});

const PRICE = typedColumn({ field: "Listing.listPrice", header: "Giá chào" });
const STATUS = typedColumn({ field: "Listing.standardStatus", header: "Trạng thái" });
const UNIT = typedColumn({ field: "Listing.unitNumber", header: "Căn" });
const ACTIVE = "Active";
/**
 * Row BH-4 (AC-5): one status is said by the status button, so its chip leaves the «Đang lọc» strip. The cases that read
 * the status chip tick two statuses, as the strip still names several.
 */
const TWO_STATUSES = [ACTIVE, "Pending"] as const;
async function chooseTwoStatuses(page: Page): Promise<void> {
  for (const status of TWO_STATUSES) await chooseValue(page, STATUS.field, statusLabel(status));
}
/** The sample company sells only: no row of it is a rent (the edge sample of AC-3 has one). */
const SAMPLE_DEALS: MoneyDeals = "sale";
const TOTAL = "60 dòng";
const NO_CODE = "zzz-khong-co";

/** A chip's words, from the repository's own words function: never a string written by hand here. */
const chip = (column: TypedColumn, filter: ColumnFilter): string =>
  chipText(column, filterWords(column, filter, { deals: SAMPLE_DEALS }));

const region = (page: Page) => page.locator('[data-slot="data-region"]');
const visibleStrip = (page: Page) =>
  page.locator('[data-slot="filter-strip"]').filter({ visible: true });
const footer = (page: Page) =>
  page.locator('[data-slot="region-footer-count"]').filter({ visible: true }).first();
const noMatch = (page: Page) =>
  page.locator('[data-slot="region-state"][data-kind="no-match"]').filter({ visible: true });

async function atWidth(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
  await page.goto("/inventory");
  await rowsShown(page);
  await regionHydrated(page);
}

/** Types a rule in one column's filter box: under the header from 768 px, in the «Lọc» sheet on a phone. */
async function typeFilter(page: Page, header: string, rule: string): Promise<void> {
  if (!isPhone(page)) {
    await page.getByLabel(`Lọc cột ${header}`).fill(rule);
    return;
  }
  await (await phoneFilterBox(page, header)).fill(rule);
  await closePhoneSheet(page);
}

/** Chooses one value of a values column («Chọn»), then closes the list. */
async function chooseValue(page: Page, field: string, label: string): Promise<void> {
  let trigger;
  if (isPhone(page)) {
    await phoneFilterBox(page, "Căn");
    trigger = phoneFilterSheet(page).locator(
      `[data-field="${field}"] [data-slot="column-filter"] button`,
    );
  } else {
    trigger = page.locator(`th[data-col-id="${field}"] [data-slot="column-filter"] button`).first();
  }
  await trigger.click();
  const option = page
    .locator('[data-slot="popover-content"]')
    .getByRole("button", { name: new RegExp(`^${label}`) });
  await option.click();
  await expect(option).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-slot="popover-content"]')).toHaveCount(0);
  if (isPhone(page) && (await phoneFilterSheet(page).isVisible())) await closePhoneSheet(page);
}

/** The chips the visible strip shows, in order. */
async function chipsShown(page: Page): Promise<string[]> {
  return visibleStrip(page)
    .locator('[data-slot="filter-chip"]')
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, " ").trim()));
}

/** E1: no strip when nothing is filtered. */
async function checkNoStrip(page: Page): Promise<void> {
  const n = await visibleStrip(page).count();
  if (n !== 0) throw new Error(`a «Đang lọc» strip shows with no filter on (${n})`);
}

/** E1: the strip starts «Đang lọc:», shows exactly these chips in this order, and «Xoá tất cả» last when asked. */
async function checkStrip(page: Page, want: readonly string[], clearAll: boolean): Promise<void> {
  if ((await visibleStrip(page).count()) !== 1)
    throw new Error(`no «Đang lọc» strip while ${want.length} filters are on`);
  const text = ((await visibleStrip(page).innerText()) ?? "").trim();
  if (!text.startsWith("Đang lọc:")) throw new Error(`the strip starts «${text.slice(0, 20)}»`);
  const got = await chipsShown(page);
  for (let i = 0; i < Math.max(got.length, want.length); i += 1)
    if (got[i] !== want[i])
      throw new Error(`chip reads «${got[i] ?? ""}», wanted «${want[i] ?? ""}»`);
  const last = await visibleStrip(page)
    .locator("button")
    .evaluateAll((els) => (els.at(-1) as HTMLElement | undefined)?.innerText.trim() ?? "");
  if (clearAll && last !== "Xoá tất cả")
    throw new Error(`the strip ends on «${last}», not «Xoá tất cả»`);
}

/** A counted matrix measured every one of its cases. */
function checkCount(measured: number, total: number): void {
  if (measured !== total) throw new Error(`measured ${measured} of ${total} cases`);
}

async function priceBoxValue(page: Page): Promise<string> {
  if (!isPhone(page)) return page.getByLabel("Lọc cột Giá chào").inputValue();
  const value = await (await phoneFilterBox(page, "Giá chào")).inputValue();
  await closePhoneSheet(page);
  return value;
}

test.describe("AC-1 · filter strip", () => {
  test("AC-1 · filter strip in plain words", async ({ page }) => {
    test.setTimeout(120_000);
    const WIDTHS = [360, 1024, 1440];
    let measured = 0;
    for (const width of WIDTHS) {
      await atWidth(page, width);
      // (a) nothing filtered: no strip.
      await checkNoStrip(page);
      measured += 1;
      // (b) a typed rule and two chosen statuses: two chips in column order, «Xoá tất cả» last.
      await typeFilter(page, "Giá chào", "<=5");
      await chooseTwoStatuses(page);
      await checkStrip(page, [chip(STATUS, [...TWO_STATUSES]), chip(PRICE, "<=5")], true);
      const before = await footer(page).innerText();
      measured += 1;
      // (c) the price chip removed: the status chip stays, the price box is empty, rows change, focus stays on the page.
      await visibleStrip(page).getByRole("button", { name: "Bỏ lọc Giá chào" }).click();
      await checkStrip(page, [chip(STATUS, [...TWO_STATUSES])], true);
      await expect(footer(page)).not.toHaveText(before);
      const focusOnBody = await page.evaluate(() => document.activeElement === document.body);
      expect(focusOnBody, `focus fell to the page body at ${width}`).toBe(false);
      expect(await priceBoxValue(page)).toBe("");
      measured += 1;
    }
    checkCount(measured, WIDTHS.length * 3);
  });

  for (const scheme of ["light", "dark"] as const)
    test(`AC-1 · the strip has no accessibility fault: ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await atWidth(page, 1440);
      await typeFilter(page, "Giá chào", "<=5");
      await chooseTwoStatuses(page);
      await checkStrip(page, [chip(STATUS, [...TWO_STATUSES]), chip(PRICE, "<=5")], true);
      const { violations } = await new AxeBuilder({ page })
        .include('[data-slot="filter-strip"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });

  test("AC-1 · red: the strip taken off the page", async ({ page }) => {
    await atWidth(page, 1440);
    await typeFilter(page, "Giá chào", "<=5");
    await chooseTwoStatuses(page);
    await suaTrang(page, () => document.querySelector('[data-slot="filter-strip"]')?.remove());
    await expect(
      checkStrip(page, [chip(STATUS, [...TWO_STATUSES]), chip(PRICE, "<=5")], true),
    ).rejects.toThrow("no «Đang lọc» strip while 2 filters are on");
  });

  test("AC-1 · red: a chip that reads only its column", async ({ page }) => {
    await atWidth(page, 1440);
    await typeFilter(page, "Giá chào", "<=5");
    await suaTrang(page, () => {
      const words = document.querySelector('[data-slot="filter-chip"] > span');
      if (words) words.textContent = "Giá chào";
    });
    await expect(checkStrip(page, [chip(PRICE, "<=5")], true)).rejects.toThrow(
      "chip reads «Giá chào», wanted «Giá chào: đến 5 tỷ»",
    );
  });

  test("AC-1 · red: a matrix that skipped a case", () => {
    expect(() => checkCount(8, 9)).toThrow("measured 8 of 9 cases");
  });
});

/** E4: the one way to clear while rows show is the strip's «Xoá tất cả»; no «Xoá lọc» anywhere. */
async function checkOneClear(page: Page): Promise<void> {
  const old = await region(page)
    .getByRole("button", { name: "Xoá lọc" })
    .filter({ visible: true })
    .count();
  if (old > 0)
    throw new Error("a second clear button «Xoá lọc» is on the page while rows are shown");
  const all = await region(page)
    .getByRole("button", { name: "Xoá tất cả" })
    .filter({ visible: true })
    .count();
  if (all !== 1) throw new Error(`clear buttons «Xoá tất cả»: ${all}, wanted 1`);
}

const HIDDEN = { field: "Listing.lastConfirmedAt", header: "Xác nhận lúc" };

test.describe("AC-4 · clear all", () => {
  test("AC-4 · clear all", async ({ page }) => {
    test.setTimeout(90_000);
    for (const width of [1024, 1440]) {
      await atWidth(page, width);
      // Sort by price, group by tower, hide a column, then filter.
      await page
        .locator('th[data-col-id="Listing.listPrice"] [data-slot="sheet-header"] button')
        .first()
        .click();
      await page.getByRole("menuitem", { name: "Tăng dần" }).click();
      // Row BH-4: grouping and the column ticks are in «Hiển thị», which stays open between ticks.
      await tickDisplay(page, GROUP_TICK);
      await tickDisplay(page, HIDDEN.header);
      await page.keyboard.press("Escape");
      await typeFilter(page, "Giá chào", "<=5");
      await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
      const sortBefore = await page
        .locator('th[data-col-id="Listing.listPrice"]')
        .first()
        .getAttribute("aria-sort");
      await checkOneClear(page);
      await visibleStrip(page).getByRole("button", { name: "Xoá tất cả" }).click();
      await checkNoStrip(page);
      for (const box of await page.locator('[data-slot="column-filter"] input').all())
        expect(await box.inputValue()).toBe("");
      await expect(
        page
          .locator('th[data-col-id="Listing.standardStatus"] [data-slot="column-filter"] button')
          .first(),
      ).not.toContainText(statusLabel(ACTIVE));
      await expect(footer(page)).toHaveText(TOTAL);
      expect(await groupingOn(page)).toBe(true);
      await expect(page.locator(`th[data-col-id="${HIDDEN.field}"]`)).toHaveCount(0);
      expect(
        await page.locator('th[data-col-id="Listing.listPrice"]').first().getAttribute("aria-sort"),
      ).toBe(sortBefore);
      expect(sortBefore).toBe("ascending");
    }
  });

  test("AC-4 · red: the toolbar's «Xoá lọc» left beside the strip", async ({ page }) => {
    await atWidth(page, 1440);
    await typeFilter(page, "Giá chào", "<=5");
    await suaTrang(page, () => {
      const old = document.createElement("button");
      old.textContent = "Xoá lọc";
      document.querySelector('[data-slot="region-toolbar"]')?.prepend(old);
    });
    await expect(checkOneClear(page)).rejects.toThrow(
      "a second clear button «Xoá lọc» is on the page while rows are shown",
    );
  });
});

/** The headers that carry the mark, by column field; each mark is seen and at least 6 px both ways. */
async function marked(page: Page): Promise<string[]> {
  const marks = await page
    .locator('[data-slot="data-region-body"] thead th[data-col-id]')
    .evaluateAll((ths) =>
      ths.flatMap((th) => {
        const mark = th.querySelector<HTMLElement>('[data-slot="filter-mark"]');
        if (!mark) return [];
        const box = mark.getBoundingClientRect();
        const seen = mark.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        return [{ field: th.getAttribute("data-col-id") ?? "", w: box.width, h: box.height, seen }];
      }),
    );
  for (const m of marks)
    if (!m.seen || m.w < 6 || m.h < 6)
      throw new Error(`the mark of ${m.field} is not seen (${m.w}×${m.h}, seen ${m.seen})`);
  return [...new Set(marks.map((m) => m.field))];
}

/** E5: the filtered columns (by header) carry a mark read «đang lọc», the others none. */
async function checkMarks(
  page: Page,
  filtered: readonly TypedColumn[],
  others: readonly TypedColumn[],
): Promise<void> {
  const fields = await marked(page);
  for (const column of filtered) {
    if (!fields.includes(column.field))
      throw new Error(`column «${column.header}» is filtered but its header carries no mark`);
    const named = page.getByRole("columnheader", {
      name: new RegExp(`${column.header}.*đang lọc`),
    });
    if ((await named.count()) === 0)
      throw new Error(`the header of «${column.header}» does not read «đang lọc»`);
    // The text of the header's first child stays the column's name with the mark on: the shared cell finders read a
    // column's name there (tests/e2e/support/mo-sua-o.ts, tests/e2e-db/column-headers.ts). S4 round 1 found the mark's
    // hidden words in that text.
    const first = await page
      .locator(`th[data-col-id="${column.field}"] [data-slot="sheet-header"]`)
      .first()
      .evaluate((header) => header.firstElementChild?.textContent?.trim() ?? "");
    if (first !== column.header)
      throw new Error(
        `the header of «${column.header}» no longer reads its name alone («${first}»)`,
      );
  }
  for (const column of others)
    if (fields.includes(column.field))
      throw new Error(`column «${column.header}» carries a mark with no filter`);
}

/** The box typed in still holds the focus and every key typed (the header renderer was not drawn anew). */
async function checkTypingFocus(page: Page, name: string, typed: string): Promise<void> {
  const focused = await page.evaluate(() => {
    const el = document.activeElement as HTMLInputElement | null;
    return { name: el?.getAttribute("aria-label") ?? "", value: el?.value ?? "" };
  });
  if (focused.name !== name) throw new Error(`focus left «${name}» while typing`);
  if (focused.value !== typed)
    throw new Error(`«${name}» holds «${focused.value}», typed «${typed}»`);
}

const TOWER = typedColumn({ field: "Listing.buildingName", header: "Toà" });

test.describe("AC-5 · header mark", () => {
  const WAYS: [string, (page: Page) => Promise<void>, TypedColumn[]][] = [
    ["xoá chữ ở ô", (page) => page.getByLabel("Lọc cột Giá chào").fill(""), [STATUS]],
    [
      "nút bỏ của chip",
      (page) => visibleStrip(page).getByRole("button", { name: "Bỏ lọc Giá chào" }).click(),
      [STATUS],
    ],
    [
      "«Xoá tất cả»",
      (page) => visibleStrip(page).getByRole("button", { name: "Xoá tất cả" }).click(),
      [],
    ],
  ];

  test("AC-5 · header mark", async ({ page }) => {
    test.setTimeout(120_000);
    const WIDTHS = [1024, 1440];
    let measured = 0;
    for (const width of WIDTHS)
      for (const [, remove, left] of WAYS) {
        await atWidth(page, width);
        await checkMarks(page, [], [PRICE, STATUS, TOWER]);
        await typeFilter(page, "Giá chào", "<=5");
        await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
        await checkMarks(page, [PRICE, STATUS], [TOWER]);
        await remove(page);
        await expect
          .poll(async () => (await marked(page)).includes(PRICE.field), { timeout: 5_000 })
          .toBe(false);
        await checkMarks(page, left, [PRICE, TOWER]);
        measured += 1;
      }
    checkCount(measured, WIDTHS.length * WAYS.length);
  });

  test("AC-5 · the mark comes while typing and the box keeps its focus", async ({ page }) => {
    await atWidth(page, 1440);
    const box = page.getByLabel("Lọc cột Giá chào");
    await box.click();
    await page.keyboard.type("<=5", { delay: 60 });
    await checkMarks(page, [PRICE], [TOWER]);
    await checkTypingFocus(page, "Lọc cột Giá chào", "<=5");
  });

  test("AC-5 · red: focus taken from the box", async ({ page }) => {
    await atWidth(page, 1440);
    await page.getByLabel("Lọc cột Giá chào").click();
    await page.keyboard.type("<=5", { delay: 60 });
    await suaTrang(page, () => (document.activeElement as HTMLElement | null)?.blur());
    await expect(checkTypingFocus(page, "Lọc cột Giá chào", "<=5")).rejects.toThrow(
      "focus left «Lọc cột Giá chào» while typing",
    );
  });

  test("AC-5 · red: a filtered column without its mark", async ({ page }) => {
    await atWidth(page, 1440);
    await typeFilter(page, "Giá chào", "<=5");
    await suaTrang(page, () =>
      document
        .querySelector('th[data-col-id="Listing.listPrice"] [data-slot="filter-mark"]')
        ?.remove(),
    );
    await expect(checkMarks(page, [PRICE], [TOWER])).rejects.toThrow(
      "column «Giá chào» is filtered but its header carries no mark",
    );
  });

  test("AC-5 · red: the mark's words in the title's text", async ({ page }) => {
    await atWidth(page, 1440);
    await typeFilter(page, "Giá chào", "<=5");
    await suaTrang(page, () => {
      const mark = document.querySelector(
        'th[data-col-id="Listing.listPrice"] [data-slot="filter-mark"]',
      );
      const words = document.createElement("span");
      words.className = "sr-only";
      words.textContent = mark?.getAttribute("aria-label") ?? "";
      mark?.append(words);
    });
    await expect(checkMarks(page, [PRICE], [TOWER])).rejects.toThrow(
      "the header of «Giá chào» no longer reads its name alone",
    );
  });

  test("AC-5 · red: a mark on a column with no filter", async ({ page }) => {
    await atWidth(page, 1440);
    await typeFilter(page, "Giá chào", "<=5");
    await suaTrang(page, () => {
      const mark = document.querySelector(
        'th[data-col-id="Listing.listPrice"] [data-slot="filter-mark"]',
      );
      const tower = document.querySelector(
        'th[data-col-id="Listing.buildingName"] [data-slot="sheet-header"]',
      );
      if (mark && tower) tower.append(mark.cloneNode(true));
    });
    await expect(checkMarks(page, [PRICE], [TOWER])).rejects.toThrow(
      "column «Toà» carries a mark with no filter",
    );
  });
});

/** Every filter control in `scope`, with its column, mode and height. */
async function filterBoxes(page: Page, scope: string) {
  return page.locator(scope).evaluateAll((roots) =>
    roots.flatMap((root) =>
      [...root.querySelectorAll<HTMLElement>('[data-slot="column-filter"]')]
        .filter((cell) => cell.checkVisibility())
        .flatMap((cell) =>
          [...cell.querySelectorAll<HTMLElement>("input, button")].map((control) => ({
            field:
              cell.closest("th")?.getAttribute("data-col-id") ??
              cell.closest("[data-field]")?.getAttribute("data-field") ??
              "",
            mode: cell.getAttribute("data-filter-mode") ?? "",
            h: Math.round(control.getBoundingClientRect().height * 100) / 100,
          })),
        ),
    ),
  );
}

/** E6: every filter box one height (≤ 1 px apart), at least one of each mode, one per column shown. */
function checkHeights(
  boxes: readonly { field: string; mode: string; h: number }[],
  columns: number,
): void {
  if (boxes.length === 0) throw new Error("measured 0 filter boxes");
  for (const mode of ["text", "number", "values"])
    if (!boxes.some((b) => b.mode === mode)) throw new Error(`no ${mode} filter box measured`);
  if (boxes.length !== columns)
    throw new Error(`measured ${boxes.length} filter boxes for ${columns} columns`);
  const low = Math.min(...boxes.map((b) => b.h));
  const high = boxes.reduce((a, b) => (b.h > a.h ? b : a));
  if (high.h - low > 1)
    throw new Error(
      `filter boxes differ by ${Math.round(high.h - low)} px: ${high.field} is ${high.h} px`,
    );
}

const HEAD = '[data-slot="data-region-body"]:visible thead';

async function headerCount(page: Page): Promise<number> {
  return page
    .locator(`${HEAD} th[data-col-id]`)
    .evaluateAll(
      (ths) =>
        ths.filter((th) => th.querySelector('[data-slot="sheet-header"]') && th.checkVisibility())
          .length,
    );
}

test.describe("AC-6 · one height", () => {
  test("AC-6 · one height", async ({ page }) => {
    test.setTimeout(90_000);
    for (const width of [768, 1024, 1440]) {
      await atWidth(page, width);
      // A status chosen, so the «Chọn» button carries its chosen value, as it does while filtering.
      await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
      checkHeights(await filterBoxes(page, HEAD), await headerCount(page));
    }
    await atWidth(page, 360);
    await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
    await phoneFilterBox(page, "Căn");
    const inSheet = '[role="dialog"] [data-slot="phone-filters"]';
    const columns = await page.locator(`${inSheet} > [data-field]`).count();
    checkHeights(await filterBoxes(page, inSheet), columns);
  });

  test("AC-6 · red: one box 4 px taller", async ({ page }) => {
    await atWidth(page, 1440);
    await suaTrang(page.getByLabel("Lọc cột Giá chào"), (el) => {
      el.style.setProperty("height", `${el.getBoundingClientRect().height + 4}px`, "important");
    });
    const boxes = await filterBoxes(page, HEAD);
    const tall = boxes.find((b) => b.field === PRICE.field)!;
    expect(() => checkHeights(boxes, boxes.length)).toThrow(
      `filter boxes differ by 4 px: ${PRICE.field} is ${tall.h} px`,
    );
  });

  test("AC-6 · red: no box found", () => {
    expect(() => checkHeights([], 8)).toThrow("measured 0 filter boxes");
  });
});

/**
 * E9: no row matches — the strip keeps its chips, the no-match block says so and names every chip in its words, and its
 * «Xoá lọc» is the one clear button on the page.
 */
async function checkNoMatch(page: Page): Promise<void> {
  await expect(noMatch(page)).toHaveCount(1);
  const text = (await noMatch(page).innerText()).replace(/\s+/g, " ");
  if (!text.includes("Không có dòng nào khớp"))
    throw new Error("the no-match block does not say so");
  const chips = await chipsShown(page);
  if (chips.length === 0) throw new Error("the strip lost its chips while no row matches");
  for (const words of chips)
    if (!text.includes(words)) throw new Error(`the no-match sentence does not name «${words}»`);
  if ((await noMatch(page).getByRole("button", { name: "Xoá lọc" }).count()) !== 1)
    throw new Error("no «Xoá lọc» way out in the no-match block");
  if (
    (await page.getByRole("button", { name: "Xoá tất cả" }).filter({ visible: true }).count()) > 0
  )
    throw new Error("two clear buttons while no row matches");
}

async function noRowMatches(page: Page): Promise<void> {
  await typeFilter(page, "Căn", NO_CODE);
  await chooseTwoStatuses(page);
  await expect(noMatch(page)).toHaveCount(1);
}

test.describe("AC-9 · no match", () => {
  test("AC-9 · no match names the filters", async ({ page }) => {
    test.setTimeout(90_000);
    for (const width of [360, 1024, 1440]) {
      await atWidth(page, width);
      await noRowMatches(page);
      await checkStrip(page, [chip(UNIT, NO_CODE), chip(STATUS, [...TWO_STATUSES])], false);
      if (!isPhone(page))
        await expect(page.locator(`${HEAD} [data-slot="column-filter"]`).first()).toBeVisible();
      await checkNoMatch(page);
      await noMatch(page).getByRole("button", { name: "Xoá lọc" }).click();
      await checkNoStrip(page);
      await expect(footer(page)).toHaveText(TOTAL);
    }
  });

  test("AC-9 · red: the old fixed sentence", async ({ page }) => {
    await atWidth(page, 1440);
    await noRowMatches(page);
    await suaTrang(page, () => {
      const why = document.querySelector(
        '[data-slot="region-state"][data-kind="no-match"] [data-slot="empty-description"]',
      );
      if (why) why.textContent = "Chữ bạn gõ ở ô lọc đầu cột không có trong dòng nào của vùng này.";
    });
    await expect(checkNoMatch(page)).rejects.toThrow(
      /^the no-match sentence does not name «Căn: chứa “/,
    );
  });

  test("AC-9 · red: the way out taken away", async ({ page }) => {
    await atWidth(page, 1440);
    await noRowMatches(page);
    await suaTrang(page, () =>
      document.querySelector('[data-slot="region-state"][data-kind="no-match"] button')?.remove(),
    );
    await expect(checkNoMatch(page)).rejects.toThrow("no «Xoá lọc» way out in the no-match block");
  });

  test("AC-9 · red: two clear buttons", async ({ page }) => {
    await atWidth(page, 1440);
    await noRowMatches(page);
    await suaTrang(page, () => {
      const extra = document.createElement("button");
      extra.textContent = "Xoá tất cả";
      document.querySelector('[data-slot="filter-strip"]')?.append(extra);
    });
    await expect(checkNoMatch(page)).rejects.toThrow("two clear buttons while no row matches");
  });
});

// ---- AC-3 · rent in millions -------------------------------------------------------------------------------------------

/** The edge rows of `?sample=edge` (row 2b): sales in tỷ, BIEN-03 a rent of 25 triệu a month. */
const EDGE_ROWS: readonly ViewRow[] = inventoryEdgeRowsFrom("edge", "development");
const RENT_CODE = "BIEN-03";
const EDGE_WORD = "BIEN";

type MoneyFilter = (rows: readonly ViewRow[], rule: string) => readonly ViewRow[];
/** The repository's own rule on the code and price columns. */
const REPO_FILTER: MoneyFilter = (rows, rule) =>
  filterRows(rows, [UNIT, PRICE], { [UNIT.field]: EDGE_WORD, [PRICE.field]: rule });

const codesOf = (rows: readonly ViewRow[]): string[] =>
  rows.map((r) => String(r[UNIT.field])).sort();

/** E3: the rent row stays under «<=30» (its 25 triệu is at most 30 triệu); throws the pinned message otherwise. */
function checkRentKept(shown: readonly string[], rule: string): void {
  if (!shown.includes(RENT_CODE)) throw new Error(`the 25 triệu rent is filtered out by «${rule}»`);
}

async function openAt(page: Page, query: string, width = 1440): Promise<void> {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`/inventory${query}`);
  await regionReady(page);
  await regionHydrated(page);
}

/** The unit codes of the rows the table draws now. */
async function shownCodes(page: Page): Promise<string[]> {
  const cells = await region(page)
    .locator('tbody tr td[data-col-id="Listing.unitNumber"]')
    .allInnerTexts();
  return cells.map((c) => c.trim()).sort();
}

test.describe("AC-3 · rent in millions", () => {
  test("AC-3 · rent filters in millions", async ({ page }) => {
    await openAt(page, "?sample=edge");
    await typeFilter(page, "Căn", EDGE_WORD);
    await typeFilter(page, "Giá chào", "<=30");
    const want = codesOf(REPO_FILTER(EDGE_ROWS, "<=30"));
    expect(want).toContain(RENT_CODE);
    await expect.poll(() => shownCodes(page)).toEqual(want);
    checkRentKept(await shownCodes(page), "<=30");
    // The region holds sales and a rent: the chip names both units.
    const chips = await chipsShown(page);
    expect(chips).toContain(chipText(PRICE, filterWords(PRICE, "<=30", { deals: "both" })));
    expect(chips).toContain("Giá chào: đến 30 tỷ (tin thuê: triệu)");
    await typeFilter(page, "Giá chào", "<=20");
    await expect.poll(() => shownCodes(page)).toEqual(codesOf(REPO_FILTER(EDGE_ROWS, "<=20")));
    expect(await shownCodes(page)).not.toContain(RENT_CODE);
  });

  test("AC-3 · red: a rent compared in đồng", () => {
    // The break on the same rows: a sale in tỷ, a rent as its raw amount in đồng (25 000 000 is above 30).
    const inDong: MoneyFilter = (rows, rule) => {
      const test = parseNumberRule(rule)!;
      return rows.filter((row) => {
        const code = String(row[UNIT.field]);
        const price = row[PRICE.field];
        if (!code.includes(EDGE_WORD) || typeof price !== "number") return false;
        return test(row.transaction === "lease" ? price : price / MONEY_FILTER_UNIT);
      });
    };
    expect(() => checkRentKept(codesOf(inDong(EDGE_ROWS, "<=30")), "<=30")).toThrow(
      "the 25 triệu rent is filtered out by «<=30»",
    );
  });
});

// ---- AC-7 · filters in the address -------------------------------------------------------------------------------------

const TOWER_TEXT = "S1.0";
const SHARED_CODE = "0601";
const OTHER_CODE = "0606";

const params = (page: Page) => new URL(page.url()).searchParams;
const filterValues = (page: Page) => params(page).getAll("filter");

/** E7: the address carries the price, the tower and the statuses typed and chosen; throws the pinned message otherwise. */
function checkAddress(href: string, statuses: readonly string[]): void {
  const search = new URL(href).searchParams;
  const filters = search.getAll("filter");
  if (!filters.includes(`${PRICE.field}:<=5`))
    throw new Error("the address carries no filter= after typing in «Giá chào»");
  if (!filters.includes(`${TOWER.field}:${TOWER_TEXT}`))
    throw new Error("the address carries no filter= after typing in «Toà»");
  if (search.get("status") !== statuses.join(","))
    throw new Error(`the address says status=${search.get("status") ?? ""}`);
}

/** E7: filtering replaced the address in place; throws the pinned message when history grew. */
function checkHistory(before: number, after: number): void {
  if (after !== before) throw new Error(`history grew by ${after - before} while filtering`);
}

/** E7: each column has one source in the address; the ⌘K code word is gone once a filter changed. */
function checkOneSource(href: string): void {
  const search = new URL(href).searchParams;
  const unitFilters = search.getAll("filter").filter((f) => f.startsWith(`${UNIT.field}:`));
  if (search.has("unit") && unitFilters.length > 0)
    throw new Error("column «Căn» has two sources in the address: unit= and filter=");
  if (search.has("unit")) throw new Error("the address kept unit= after the first write");
}

/** What a reload or another tab must show again: the chips, the boxes' words and the row count. */
async function gridState(page: Page): Promise<{ chips: string[]; boxes: string[]; rows: string }> {
  const boxes = await page
    .locator(`${HEAD} [data-slot="column-filter"] input`)
    .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
  return { chips: await chipsShown(page), boxes, rows: await footer(page).innerText() };
}

const historyLength = (page: Page) => page.evaluate(() => window.history.length);

/** Picks a unit code in the top bar's ⌘K box: the address the product itself opens, never written by hand. */
async function searchCode(page: Page, code: string): Promise<void> {
  await page
    .locator('[data-slot="app-shell-top-bar"]')
    .getByRole("button", { name: "Gõ mã căn" })
    .click();
  const box = page.locator('[data-slot="unit-jump-palette"]');
  await box.getByRole("combobox").fill(code);
  await box
    .getByRole("option")
    .filter({ hasText: code })
    .filter({ hasText: "Căn" })
    .first()
    .click();
  await page.waitForURL((u) => u.searchParams.get("unit") === code);
  await regionReady(page);
  await regionHydrated(page);
  await expect(page.getByLabel("Lọc cột Căn")).toHaveValue(code);
}

test.describe("AC-7 · filters in the address", () => {
  test("AC-7 · filters live in the address", async ({ page, context }) => {
    test.setTimeout(90_000);
    await atWidth(page, 1440);
    const before = await historyLength(page);
    const statuses = ["Active", "Pending"] as const;
    await typeFilter(page, "Giá chào", "<=5");
    for (const status of statuses) await chooseValue(page, STATUS.field, statusLabel(status));
    await typeFilter(page, "Toà", TOWER_TEXT);
    await expect.poll(() => filterValues(page).length).toBe(2);
    checkAddress(page.url(), statuses);
    checkHistory(before, await historyLength(page));
    const shown = await gridState(page);
    expect(shown.chips).toHaveLength(3);
    const link = page.url();

    await page.reload();
    await rowsShown(page);
    await regionHydrated(page);
    expect(await gridState(page)).toEqual(shown);

    const other = await context.newPage();
    await other.setViewportSize({ width: 1440, height: 900 });
    await other.goto(link);
    await rowsShown(other);
    await regionHydrated(other);
    expect(await gridState(other)).toEqual(shown);
    await other.close();

    await visibleStrip(page).getByRole("button", { name: "Bỏ lọc Toà" }).click();
    await expect.poll(() => filterValues(page)).toEqual([`${PRICE.field}:<=5`]);
    await visibleStrip(page).getByRole("button", { name: "Xoá tất cả" }).click();
    await expect.poll(() => [...params(page).keys()]).toEqual([]);
  });

  test("AC-7 · red: the writer off", async ({ page }) => {
    await atWidth(page, 1440);
    await typeFilter(page, "Giá chào", "<=5");
    await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
    await typeFilter(page, "Toà", TOWER_TEXT);
    await expect.poll(() => filterValues(page).length).toBe(2);
    // The break: the address as it was before any write.
    await suaTrang(page, () => window.history.replaceState(null, "", "/inventory"));
    expect(() => checkAddress(page.url(), [ACTIVE])).toThrow(
      "the address carries no filter= after typing in «Giá chào»",
    );
  });

  test("AC-7 · red: written with pushState", async ({ page }) => {
    await atWidth(page, 1440);
    const before = await historyLength(page);
    await typeFilter(page, "Giá chào", "<=5");
    await expect.poll(() => filterValues(page).length).toBe(1);
    // The break: one write pushed instead of replaced.
    await suaTrang(page, () => window.history.pushState(null, "", window.location.href));
    let after = 0;
    await expect
      .poll(async () => {
        after = await historyLength(page);
        return after;
      })
      .toBe(before + 1);
    expect(() => checkHistory(before, after)).toThrow("history grew by 1 while filtering");
  });

  test("AC-7 · the search words leave at the first write: a code changed", async ({ page }) => {
    await atWidth(page, 1440);
    await searchCode(page, SHARED_CODE);
    const opened = await footer(page).innerText();
    // Opened, not yet changed: the ⌘K word stays as it came.
    expect(params(page).get("unit")).toBe(SHARED_CODE);
    expect(filterValues(page)).toEqual([]);
    await page.getByLabel("Lọc cột Căn").fill(OTHER_CODE);
    await expect.poll(() => params(page).has("unit")).toBe(false);
    checkOneSource(page.url());
    expect(filterValues(page)).toEqual([`${UNIT.field}:${OTHER_CODE}`]);
    const rows = await footer(page).innerText();
    expect(rows).not.toBe(opened);
    await page.reload();
    await rowsShown(page);
    await regionHydrated(page);
    await expect(page.getByLabel("Lọc cột Căn")).toHaveValue(OTHER_CODE);
    await expect(footer(page)).toHaveText(rows);
  });

  test("AC-7 · the search words leave at the first write: a code cleared", async ({ page }) => {
    await atWidth(page, 1440);
    await searchCode(page, SHARED_CODE);
    await page.getByLabel("Lọc cột Căn").fill("");
    await expect.poll(() => params(page).has("unit")).toBe(false);
    checkOneSource(page.url());
    expect(filterValues(page)).toEqual([]);
    await page.reload();
    await rowsShown(page);
    await regionHydrated(page);
    await expect(page.getByLabel("Lọc cột Căn")).toHaveValue("");
    await expect(footer(page)).toHaveText(TOTAL);
    await checkNoStrip(page);
  });

  test("AC-7 · red: unit= left after the first write", async ({ page }) => {
    await atWidth(page, 1440);
    await searchCode(page, SHARED_CODE);
    await page.getByLabel("Lọc cột Căn").fill(OTHER_CODE);
    await expect.poll(() => params(page).has("unit")).toBe(false);
    // The break: the ⌘K word put back beside the written filter.
    await suaTrang(page, () => {
      const url = new URL(window.location.href);
      url.searchParams.append("unit", "0601");
      window.history.replaceState(null, "", url);
    });
    expect(() => checkOneSource(page.url())).toThrow(
      "column «Căn» has two sources in the address: unit= and filter=",
    );
  });

  test("AC-7 · a rule not read yet survives a reload", async ({ page }) => {
    await atWidth(page, 1440);
    const unfiltered = await footer(page).innerText();
    const typed = "5 tỷ";
    await typeFilter(page, "Giá chào", typed);
    await expect.poll(() => filterValues(page)).toEqual([`${PRICE.field}:${typed}`]);
    const notRead = chip(PRICE, typed);
    expect(notRead).toContain("chưa đọc được");
    expect(await chipsShown(page)).toEqual([notRead]);
    await page.reload();
    await rowsShown(page);
    await regionHydrated(page);
    expect(await page.getByLabel("Lọc cột Giá chào").inputValue()).toBe(typed);
    expect(await chipsShown(page)).toEqual([notRead]);
    // As many rows as with no filter: a rule not read yet filters nothing.
    const count = (text: string) => text.match(/^\d+/)?.[0];
    expect(count(await footer(page).innerText())).toBe(count(unfiltered));
    expect((await chipsShown(page)).some((c) => c.includes("không áp được"))).toBe(false);
  });
});

// ---- AC-8 · a filter that cannot apply ----------------------------------------------------------------------------------

const UNAPPLIED = GRID_COPY.strip.unapplied(1);
const STRANGE = "Khong.co:x";
const FLOOR = "Unit.floor";
/** A column of another company's own (row 7e): the product draws such columns, this viewer's grid has none of it. */
const NOT_MINE = "custom.cot_cua_san_khac";

/** E8: a dropped filter is told in the strip; throws the pinned message when the note is missing. */
async function checkTold(page: Page): Promise<void> {
  if (!(await chipsShown(page)).includes(UNAPPLIED))
    throw new Error("a dropped filter is not told");
}

/** E8: a filter on a column the viewer does not have leaves the rows as they are unfiltered. */
function checkNotNarrowed(rows: string, unfiltered: string): void {
  if (rows !== unfiltered)
    throw new Error("a filter on a column this viewer does not have narrowed the grid");
}

/** A floor value the grid shows: the first non-empty floor cell. */
async function aFloor(page: Page): Promise<string> {
  const cells = await region(page).locator(`tbody tr td[data-col-id="${FLOOR}"]`).allInnerTexts();
  const floor = cells.map((c) => c.trim()).find((c) => c !== "");
  if (floor === undefined) throw new Error("no floor value on the grid");
  return floor;
}

test.describe("AC-8 · a filter that cannot apply", () => {
  test("AC-8 · a filter that cannot apply: a field nobody has", async ({ page }) => {
    const price = `filter=${encodeURIComponent(`${PRICE.field}:<=5`)}`;
    await openAt(page, `?${price}`);
    const priced = await footer(page).innerText();
    await openAt(page, `?${price}&filter=${encodeURIComponent(STRANGE)}`);
    await checkTold(page);
    expect(await chipsShown(page)).toEqual([chip(PRICE, "<=5"), UNAPPLIED]);
    await expect(footer(page)).toHaveText(priced);
    await visibleStrip(page)
      .getByRole("button", { name: GRID_COPY.strip.removeUnapplied(1) })
      .click();
    expect(await chipsShown(page)).toEqual([chip(PRICE, "<=5")]);
    await expect.poll(() => filterValues(page)).toEqual([`${PRICE.field}:<=5`]);
  });

  test("AC-8 · a filter that cannot apply: a column this viewer does not have", async ({
    page,
  }) => {
    // Row 3i drew the floor for everyone, so the column a viewer lacks is one of another company's own; the same column
    // with and without it is held in tests/loc-loi-thuong.test.ts.
    await openAt(page, "");
    const floor = await aFloor(page);
    const all = await footer(page).innerText();
    const asked = (field: string) => `?filter=${encodeURIComponent(`${field}:${floor}`)}`;
    // A column this viewer has: the filter applies, the rows narrow, no note.
    await openAt(page, asked(FLOOR));
    const narrowed = await footer(page).innerText();
    expect(narrowed).not.toBe(all);
    expect(await chipsShown(page)).not.toContain(UNAPPLIED);
    // One it has not: the note, and every row.
    await openAt(page, asked(NOT_MINE));
    await checkTold(page);
    checkNotNarrowed(await footer(page).innerText(), TOTAL);
  });

  test("AC-8 · red: the dropped filter not told", async ({ page }) => {
    await openAt(page, `?filter=${encodeURIComponent(STRANGE)}`);
    await checkTold(page);
    await suaTrang(page, () =>
      document
        .querySelectorAll('[data-slot="filter-strip"] [role="listitem"]')
        .forEach((li) => li.remove()),
    );
    await expect(checkTold(page)).rejects.toThrow("a dropped filter is not told");
  });

  test("AC-8 · red: the reader takes the product's columns", async ({ page }) => {
    // The break: a reader that knows the floor column although this viewer's grid has it — what the grid with it shows.
    await openAt(page, "");
    const floor = await aFloor(page);
    await openAt(page, `?filter=${encodeURIComponent(`${FLOOR}:${floor}`)}`);
    const rows = await footer(page).innerText();
    expect(() => checkNotNarrowed(rows, TOTAL)).toThrow(
      "a filter on a column this viewer does not have narrowed the grid",
    );
  });
});
