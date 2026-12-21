// Row BH-6 (_acceptance/bang-hang-loc-nguoi-giu, round 3's E10): a key pressed on a control of a column's head works that
// control, whatever cell was selected before. The grid's own rule (src/components/candidate/grid-keys.ts) took Enter and
// Space from every one of them: the filter button opened a record, and a space typed in a filter box was lost.
// Swept: every kind of control of a head × Enter, Space and the four arrows, at 1024 and 1440; phones have no head.
import { expect, test, type Page } from "@playwright/test";

import { isPhone, regionHydrated, rowsShown } from "./phone-list";

const KEYS = ["Enter", "Space", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"] as const;
type Key = (typeof KEYS)[number];
type Kind = "values" | "sort" | "box" | "option" | "search";

const FILTER = '[data-slot="column-filter"]';
/** One of each kind of control, the new column beside the one that had it before, and what a filter button opens. */
const CONTROLS: readonly { name: string; field: string; at: string; kind: Kind }[] = [
  {
    name: "nút lọc Trạng thái",
    field: "Listing.standardStatus",
    at: `${FILTER} button`,
    kind: "values",
  },
  {
    name: "nút lọc Đầu chủ",
    field: "Listing.listAgentKey",
    at: `${FILTER} button`,
    kind: "values",
  },
  {
    name: "nút sắp xếp Căn",
    field: "Listing.unitNumber",
    at: `button:not(${FILTER} button)`,
    kind: "sort",
  },
  { name: "ô chữ Căn", field: "Listing.unitNumber", at: `${FILTER} input`, kind: "box" },
  { name: "ô khoảng số Giá chào", field: "Listing.listPrice", at: `${FILTER} input`, kind: "box" },
  {
    name: "giá trị trong danh sách Đầu chủ",
    field: "Listing.listAgentKey",
    at: '[role="button"]',
    kind: "option",
  },
  {
    name: "ô tìm trong danh sách Đầu chủ",
    field: "Listing.listAgentKey",
    at: "input",
    kind: "search",
  },
];

const head = (page: Page, field: string) => page.locator(`th[data-col-id="${field}"]`).first();
const cell = (page: Page) =>
  page.locator('tbody tr[data-row-id] td[data-col-id="Listing.buildingName"]').first();
const lists = (page: Page) => page.locator('[data-slot="popover-content"]');
const openRecord = (page: Page) => new URL(page.url()).searchParams.get("record");
/** The selected cell: its row and its column. */
const selected = (page: Page) =>
  page.evaluate(() => {
    const td = document.querySelector("td[data-cell-focused]");
    return `${td?.closest("tr")?.getAttribute("data-row-id")} ${td?.getAttribute("data-col-id")}`;
  });

async function open(page: Page): Promise<void> {
  await page.goto("/inventory");
  await rowsShown(page);
  await regionHydrated(page);
}

/** What the key did wrong on this control, with a cell of the grid selected; empty when the control took it. */
async function pressed(page: Page, c: (typeof CONTROLS)[number], key: Key): Promise<string[]> {
  await cell(page).click({ position: { x: 3, y: 3 } });
  await expect(cell(page)).toHaveAttribute("data-cell-focused", /.*/);
  const before = await selected(page);
  const inList = c.kind === "option" || c.kind === "search";
  const control = (inList ? lists(page) : head(page, c.field)).locator(c.at).first();
  if (inList) {
    await head(page, c.field).locator(`${FILTER} button`).first().click();
    await expect(control).toBeVisible();
  }
  const sort = await head(page, c.field).getAttribute("aria-sort");
  await control.focus();
  await expect(control).toBeFocused();
  await page.keyboard.press(key);
  // The answer of a press that opens, sorts or types is waited for; a record that opens is in the address by then.
  const acts = key === "Enter" || key === "Space";
  const done = async () => {
    if (c.kind === "option") return (await control.getAttribute("aria-pressed")) === String(acts);
    if (c.kind === "box" || c.kind === "search")
      return (await control.inputValue()) === (key === "Space" ? " " : "");
    if (c.kind === "values") return (await lists(page).count()) === (acts ? 1 : 0);
    return ((await head(page, c.field).getAttribute("aria-sort")) !== sort) === acts;
  };
  let took = false;
  for (let i = 0; i < 15 && !(took = await done()); i += 1) await page.waitForTimeout(100);
  await page.waitForTimeout(200);
  const wrong = [
    ...(openRecord(page) ? ["mở hồ sơ căn"] : []),
    ...(took && (await done()) ? [] : ["nút hay ô không nhận phím"]),
    // A value picked filters the list, and the selected row may leave it.
    ...(c.kind === "option" || (await selected(page)) === before ? [] : ["ô đang chọn dời chỗ"]),
  ];
  return wrong.map((w) => `${c.name} · ${key}: ${w}`);
}

test.describe("keys on a column's head, with a cell selected", () => {
  test.skip(({ page }) => isPhone(page) || (page.viewportSize()?.width ?? 0) < 1024, "1024, 1440");

  for (const c of CONTROLS)
    test(`dau-cot-giu-phim: ${c.name}`, async ({ page }) => {
      const wrong: string[] = [];
      let measured = 0;
      for (const key of KEYS) {
        await open(page);
        wrong.push(...(await pressed(page, c, key)));
        measured += 1;
      }
      expect(wrong).toEqual([]);
      expect(measured).toBe(KEYS.length);
    });

  test("o-du-lieu-van-mo-ho-so: Enter and Space on a data cell open its record", async ({
    page,
  }) => {
    for (const key of ["Enter", "Space"] as const) {
      await open(page);
      const row = await cell(page).locator("xpath=..").getAttribute("data-row-id");
      await cell(page).click({ position: { x: 3, y: 3 } });
      await expect(cell(page)).toHaveAttribute("data-cell-focused", /.*/);
      await page.keyboard.press(key);
      await expect.poll(() => openRecord(page), key).toBe(row);
    }
  });
});
