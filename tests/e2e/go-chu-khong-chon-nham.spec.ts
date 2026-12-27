// Row go-chu-khong-chon-nham in a real browser, on the sample company: letters typed in a list that a cell of the inventory
// opens choose nothing. The keys are the keys of a keyboard, so a space on a button is the press a browser makes of it. The
// same rules on all five lists: tests/go-chu-khong-chon-nham.test.tsx; the fee and the spelling, which need a database:
// tests/e2e-db/go-chu-khong-chon-nham.spec.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";

import { statusLabel } from "../../src/lib/format";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady } from "./sua-trang";
import { oCua } from "./support/mo-sua-o";

const WIDE = new Set(["1024", "1440"]);
test.skip(() => !WIDE.has(test.info().project.name), "cells are edited from 768 px");

const UNIT = "1101";
const options = (page: Page) => page.locator('[data-slot="cell-editor"]').getByRole("option");
const saves = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { __sampleSaves?: { change: unknown }[] }).__sampleSaves ?? []).map(
      (r) => r.change,
    ),
  );
/** Where the page and the grid stand: an arrow or a space must not scroll them. */
const scrolled = (page: Page) =>
  page.evaluate(() => [
    window.scrollY,
    document.querySelector('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
      ?.scrollTop,
  ]);

/** The pictures of the ui-check, only when the run asks for them (rang/chay.sh anh). */
async function picture(page: Page, name: string, when: string): Promise<void> {
  const folder = process.env.GO_CHU_ANH;
  if (folder) await chupAnh(page, { path: `${folder}/e6-${name}-${when}.png` });
}

/** The two lists a sample company has: the status, and the direction, whose first row is not the value it holds. */
const CELLS = { status: "Listing.standardStatus", direction: "Unit.directionFaces" } as const;
const OPENS: Record<string, (page: Page, cell: Locator) => Promise<void>> = {
  Enter: (page) => page.keyboard.press("Enter"),
  F2: (page) => page.keyboard.press("F2"),
  "a double click": (_page, cell) => cell.dblclick({ position: { x: 3, y: 3 } }),
};

async function select(page: Page, cot: string): Promise<Locator> {
  await page.goto("/inventory?role=ListAgent");
  await regionReady(page);
  await pageReady(page);
  const cell = await oCua(page, { dong: UNIT, cot });
  await cell.scrollIntoViewIfNeeded();
  await cell.click({ position: { x: 3, y: 3 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
  return cell;
}
async function open(page: Page, cot: string, by: keyof typeof OPENS = "Enter"): Promise<Locator> {
  const cell = await select(page, cot);
  await OPENS[by]!(page, cell);
  await expect(options(page).first(), "the keyboard is not in the list").toBeFocused();
  return cell;
}

/** Nothing was written or asked, the place and the page are as before, and the list still waits on its first row. */
async function untouched(
  page: Page,
  place: Locator,
  was: string,
  at: unknown,
  what: string,
  { first = options(page).first(), stands = "" } = {},
) {
  // A write shows at once in the cell; a moment more for one that would come late.
  await page.waitForTimeout(400);
  expect(await saves(page), what).toEqual([]);
  await expect(place, what).toHaveText(was);
  await expect(first, `${what}: the list lost the keyboard`).toBeFocused();
  // On a phone the list stands in the record: that one is open, and no other.
  const others = ["status-dialog", "record-panel"].filter((slot) => slot !== stands);
  await expect(page.locator(others.map((slot) => `[data-slot="${slot}"]`).join())).toHaveCount(0);
  await expect(page.locator("[data-sonner-toast]")).toHaveCount(0);
  expect(await scrolled(page), `${what}: the page moved`).toEqual(at);
}

for (const [name, cot] of Object.entries(CELLS)) {
  for (const by of Object.keys(OPENS))
    test(`${name}, opened by ${by}: words with spaces, then Enter, choose nothing`, async ({
      page,
    }) => {
      const cell = await open(page, cot, by);
      const was = (await cell.innerText()).trim();
      const at = await scrolled(page);
      await page.keyboard.type("Tam ngung ban", { delay: 30 });
      await untouched(page, cell, was, at, "typing chose a value");
      await picture(page, name, "da-go");
      await page.keyboard.press("Enter");
      await untouched(page, cell, was, at, "Enter after letters chose the first row");
      await page.keyboard.press("Escape");
      await expect(options(page)).toHaveCount(0);
      await expect(cell).toHaveText(was);
      await picture(page, name, "da-dong");
      expect(await saves(page)).toEqual([]);
    });

  test(`${name}, opened by typing over the cell: words with spaces, then Enter, choose nothing`, async ({
    page,
  }) => {
    const cell = await select(page, cot);
    const was = (await cell.innerText()).trim();
    const at = await scrolled(page);
    await page.keyboard.type("Tam ngung ban", { delay: 30 });
    await untouched(page, cell, was, at, "typing over the cell chose a value");
    await page.keyboard.press("Enter");
    await untouched(page, cell, was, at, "Enter after letters chose the first row");
  });
}

for (const [name, cot] of Object.entries(CELLS))
  test(`${name}: pressing the cell of another row closes the list and writes nothing`, async ({
    page,
  }) => {
    const cell = await open(page, cot);
    const was = (await cell.innerText()).trim();
    // The list hangs over the rows under its cell: the row above is free of it.
    const other = await oCua(page, { dong: "0905", cot });
    const there = (await other.innerText()).trim();
    await other.click({ position: { x: 3, y: 3 } });
    await expect(options(page), "the list stayed open over another cell").toHaveCount(0);
    await expect(other).toHaveAttribute("data-cell-focused", /.*/);
    await page.waitForTimeout(400);
    expect(await saves(page), "a press on another row wrote a value").toEqual([]);
    await expect(cell).toHaveText(was);
    await expect(other).toHaveText(there);
  });

test("words pasted into the open list, then Enter, choose nothing", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const cell = await open(page, CELLS.status);
  const was = (await cell.innerText()).trim();
  const at = await scrolled(page);
  await page.evaluate(() => {
    document.addEventListener("paste", () => (document.title = "pasted"), {
      capture: true,
      once: true,
    });
    return navigator.clipboard.writeText("Tạm ngưng");
  });
  await page.keyboard.press("ControlOrMeta+v");
  await expect(page, "the browser told the page of no paste").toHaveTitle("pasted");
  await page.keyboard.press("Enter");
  await untouched(page, cell, was, at, "a paste, then Enter, chose the first row");
});

test("the wheel over the list, then the arrows and Enter: the row they went to, not the one under the mouse", async ({
  page,
}) => {
  const cell = await open(page, CELLS.status);
  await options(page).last().hover();
  await page.mouse.wheel(0, 200);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.mouse.wheel(0, -200);
  await page.waitForTimeout(200);
  await expect(options(page).nth(2), "the arrows do not walk the list").toBeFocused();
  await page.keyboard.press("Enter");
  await expect(cell, "Enter took another row").toHaveText(statusLabel("Hold"));
  expect(await saves(page)).toEqual([{ field: "standardStatus", standardStatus: "Hold" }]);
});

test("a space at once, and the Enter that opened the list still held, choose nothing", async ({
  page,
}) => {
  const cell = await select(page, CELLS.status);
  const was = (await cell.innerText()).trim();
  const at = await scrolled(page);
  await page.keyboard.down("Enter");
  await expect(options(page).first()).toBeFocused();
  for (let n = 0; n < 5; n += 1) await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await untouched(page, cell, was, at, "the held key that opened the list chose the first row");
  await page.keyboard.press(" ");
  await untouched(page, cell, was, at, "a space chose the first row");
});

for (const [name, key] of [
  ["Enter", "Enter"],
  ["Space", " "],
] as const)
  test(`the arrows go to a row and ${name} takes it, the page standing still`, async ({ page }) => {
    const cell = await open(page, CELLS.status);
    const at = await scrolled(page);
    const third = options(page).nth(2);
    await expect(third).toHaveText(statusLabel("Hold"));
    for (const step of ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp"])
      await page.keyboard.press(step);
    await expect(third, "the arrows do not walk the list").toBeFocused();
    expect(await scrolled(page), "an arrow scrolled the page").toEqual(at);
    await page.keyboard.press(key);
    await expect(cell, `${name} took another row`).toHaveText(statusLabel("Hold"));
    expect(await saves(page)).toEqual([{ field: "standardStatus", standardStatus: "Hold" }]);
    await expect(options(page), "the list stayed open").toHaveCount(0);
  });

test.describe("on a phone with a keyboard", () => {
  test.use({ viewport: { width: 360, height: 780 } });
  test("the status sheet: words with spaces, then Enter, choose nothing; an arrow and Enter do", async ({
    page,
  }) => {
    await page.goto("/inventory?role=ListAgent");
    await regionReady(page);
    await pageReady(page);
    await page.locator("[data-record-open]").filter({ hasText: UNIT }).first().click();
    await page.getByRole("button", { name: /^Đổi trạng thái/ }).click();
    const steps = page.locator('[data-slot="quick-edit-status"] [data-status-option]');
    const first = steps.first();
    await expect(first).toBeFocused();
    const status = page.locator('[data-slot="record-panel"] [data-slot="quick-edit-status-tap"]');
    const was = (await status.innerText()).trim();
    const at = await scrolled(page);
    const sheet = { first, stands: "record-panel" };
    await page.keyboard.type("Tam ngung ban", { delay: 30 });
    await untouched(page, status, was, at, "typing chose a value", sheet);
    await page.keyboard.press("Enter");
    await untouched(page, status, was, at, "Enter after letters chose the first row", sheet);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect
      .poll(() => saves(page), { message: "Enter took another row" })
      .toEqual([expect.objectContaining({ standardStatus: "Hold" })]);
  });
});

test("Enter at once takes the first row, and the pointer takes any, whatever was typed", async ({
  page,
}) => {
  const cell = await open(page, CELLS.status);
  await page.keyboard.press("Enter");
  await expect(cell).toHaveText(statusLabel("Pending"));
  const again = await open(page, CELLS.status);
  const was = (await again.innerText()).trim();
  const at = await scrolled(page);
  await page.keyboard.type("Tam ngung", { delay: 30 });
  await untouched(page, again, was, at, "typing chose a value");
  await options(page).nth(2).click();
  await expect(again).toHaveText(statusLabel("Hold"));
});
