// Row VP11-3 (_acceptance/chuan-hoa-he-design-3): the active filters in plain words on the inventory grid of the sample
// company — the «Đang lọc» strip (AC-1), «Xoá tất cả» (AC-4), the mark on a filtered header (AC-5), one height for every
// filter box (AC-6) and the no-match sentence that names the filters (AC-9). Each check is a function that throws a
// pinned message (evals.yaml E1, E4, E5, E6, E9); each has its red twin on the same page, broken through suaTrang.
// The widths are walked inside one test (the 1440 project), so a matrix is counted in one place.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { typedColumn, type TypedColumn } from "../../src/components/candidate/column-kind";
import {
  chipText,
  filterWords,
  type MoneyDeals,
} from "../../src/components/candidate/filter-words";
import type { ColumnFilter } from "../../src/components/candidate/grid-view";
import { statusLabel } from "../../src/lib/format";
import {
  closePhoneSheet,
  isPhone,
  phoneFilterBox,
  phoneFilterSheet,
  regionHydrated,
  rowsShown,
} from "./phone-list";
import { suaTrang } from "./sua-trang";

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
      // (b) a typed rule and a chosen status: two chips in column order, «Xoá tất cả» last.
      await typeFilter(page, "Giá chào", "<=5");
      await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
      await checkStrip(page, [chip(STATUS, [ACTIVE]), chip(PRICE, "<=5")], true);
      const before = await footer(page).innerText();
      measured += 1;
      // (c) the price chip removed: the status chip stays, the price box is empty, rows change, focus stays on the page.
      await visibleStrip(page).getByRole("button", { name: "Bỏ lọc Giá chào" }).click();
      await checkStrip(page, [chip(STATUS, [ACTIVE])], true);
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
      await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
      await checkStrip(page, [chip(STATUS, [ACTIVE]), chip(PRICE, "<=5")], true);
      const { violations } = await new AxeBuilder({ page })
        .include('[data-slot="filter-strip"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });

  test("AC-1 · red: the strip taken off the page", async ({ page }) => {
    await atWidth(page, 1440);
    await typeFilter(page, "Giá chào", "<=5");
    await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
    await suaTrang(page, () => document.querySelector('[data-slot="filter-strip"]')?.remove());
    await expect(
      checkStrip(page, [chip(STATUS, [ACTIVE]), chip(PRICE, "<=5")], true),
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
      await page.locator('[data-slot="group-toggle"]').click();
      await page.locator('[data-slot="columns-toggle"]').click();
      await page.getByRole("menuitemcheckbox", { name: HIDDEN.header }).click();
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
      await expect(page.locator('[data-slot="group-toggle"]')).toHaveAttribute(
        "aria-pressed",
        "true",
      );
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
      document.querySelector('[data-slot="sheet-tools"]')?.prepend(old);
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
  await chooseValue(page, STATUS.field, statusLabel(ACTIVE));
  await expect(noMatch(page)).toHaveCount(1);
}

test.describe("AC-9 · no match", () => {
  test("AC-9 · no match names the filters", async ({ page }) => {
    test.setTimeout(90_000);
    for (const width of [360, 1024, 1440]) {
      await atWidth(page, width);
      await noRowMatches(page);
      await checkStrip(page, [chip(UNIT, NO_CODE), chip(STATUS, [ACTIVE])], false);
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
