// Record hop-da-ban-tranh-cho-vua-cham, AC-1 to AC-5, in a real browser on the sample company: the box that closes a sale stands
// clear of the press that opened it. Pressing again at the same place, however late, never sells the unit. The 600 ms in
// which the box hears nothing (own-press.ts) are measured in cham-hai-lan-khong-doi-gia.spec.ts; here the gaps go past them.
// Case titles start with «phone · », «grid · » or «box · », the filter of rang/pha.mjs; the message of each check is the one its
// breaks must turn red.
import { expect, test, type Locator, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { CELL_EDIT_COPY } from "../../src/modules/listings/ui/cell-edit-copy";

import { dungYen, readFirst } from "./dung-yen";
import { pacedFinger, pacedMouse, type Spot } from "./hai-cu";
import { regionHydrated } from "./phone-list";
import { chupAnh, pageReady } from "./sua-trang";

/** Unit 1101 of the sample company, on offer. */
const UNIT_ID = "4d415500-0001-4000-8000-000000000002";
/** Every height of a phone's window, 20 apart: the button is 32 high, so none is stepped over. */
const BANDS = [
  [480, 600],
  [620, 740],
  [760, 900],
] as const;
/** Where the button stood under the finger before this row. */
const LOW = [580, 616] as const;
/** Milliseconds between the two presses: inside the 600 ms of `useOwnPress`, just past it, and long past it. */
const GAPS = [100, 700, 1200, 3000] as const;
/** As low as a phone is with its keyboard up. */
const KEYBOARD_UP = 400;
/** Time for a save to leave, or for a box to close. */
const SETTLE = 700;
const UNDER = "nút «Đổi trạng thái» nằm dưới chỗ vừa chạm";
const SOLD_AGAIN = "chạm lại chỗ cũ đã đổi trạng thái";
const OUTSIDE = "hộp tràn khỏi màn";

const width = () => test.info().project.name;
const isPhone = () => ["360", "414"].includes(width());
const statusBox = (page: Page) => page.locator('[data-slot="status-dialog"]');
const sold = (page: Page) => page.locator('[data-status-option="Closed"]');
const change = (page: Page) =>
  statusBox(page).getByRole("button", { name: CELL_EDIT_COPY.changeStatus, exact: true });
const leave = (page: Page) =>
  statusBox(page).getByRole("button", { name: FRAME_COPY.confirm.cancel, exact: true });
const statusTap = (page: Page) => page.locator('[data-slot="quick-edit-status-tap"]');
const rows = (page: Page) =>
  page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]').filter({
    has: page.locator(
      'td[data-col-id="Listing.standardStatus"] :is([data-status="Active"], [data-status="Pending"])',
    ),
  });
const statusOf = (row: Locator) => row.locator('td[data-col-id="Listing.standardStatus"]').first();

/** Every change the sample save door received (outside production the page logs them, row 4). */
const saves = (page: Page) =>
  page.evaluate(
    () =>
      ((window as unknown as { __sampleSaves?: { change: unknown }[] }).__sampleSaves ?? []).length,
  );

interface Box {
  x: number;
  y: number;
  right: number;
  bottom: number;
}
async function boxOf(of: Locator): Promise<Box> {
  const b = (await of.boundingBox())!;
  return { x: b.x, y: b.y, right: b.x + b.width, bottom: b.y + b.height };
}
const covers = (b: Box, at: Spot) =>
  b.x <= at.x && at.x <= b.right && b.y <= at.y && at.y <= b.bottom;

/** The box is up and still: its button is not at `at`, and all of it, with both its buttons, is on the screen. */
async function standsClear(page: Page, at: Spot, where: string): Promise<void> {
  await expect(statusBox(page), `lần chạm đầu không mở hộp hỏi: ${where}`).toBeVisible();
  await dungYen(page);
  expect(covers(await boxOf(change(page)), at), `${UNDER}: ${where}`).toBe(false);
  await onScreen(page, where);
}
async function onScreen(page: Page, where: string): Promise<void> {
  await dungYen(page);
  const window = page.viewportSize()!;
  // The button that sends reads «Thử lại» once something is missing: it is found by what it does.
  const send = statusBox(page).locator('button[type="submit"]');
  for (const part of [statusBox(page), send, leave(page)]) {
    const b = await boxOf(part);
    const inside = b.x >= 0 && b.y >= 0 && b.right <= window.width && b.bottom <= window.height;
    expect(inside, `${OUTSIDE}: ${where}, ${JSON.stringify(b)}`).toBe(true);
  }
}
/** Leaves by «Thôi», once the box takes a press, and waits out the pause of what it uncovers. */
async function leaveBox(page: Page): Promise<void> {
  await readFirst(page);
  await leave(page).click();
  await expect(statusBox(page)).toHaveCount(0);
  await readFirst(page);
}

async function openPhone(page: Page): Promise<void> {
  await page.goto(`/inventory?role=ListAgent&record=${UNIT_ID}`);
  await pageReady(page);
}
/** The sheet of the steps, still, and where «Đã bán» is in it. */
async function phoneSteps(page: Page): Promise<Box> {
  await statusTap(page).click();
  await expect(sold(page)).toBeVisible();
  await dungYen(page);
  return boxOf(sold(page));
}
async function openGrid(page: Page): Promise<void> {
  await page.goto("/inventory?role=ListAgent");
  await regionHydrated(page);
}
/** The list of the steps in the cell of a row, and where «Đã bán» is in it; null where the row may not be sold. */
async function gridSteps(page: Page, row: Locator): Promise<Box | null> {
  await statusOf(row).click({ position: { x: 3, y: 3 } });
  await page.keyboard.press("F2");
  await dungYen(page);
  if (!(await sold(page).isVisible())) return null;
  return boxOf(sold(page));
}
const middle = (b: Box): Spot => ({ x: (b.x + b.right) / 2, y: (b.y + b.bottom) / 2 });
/** The ends and the middle of a row a finger can reach. */
const spotsOf = (b: Box): Spot[] => [
  { x: b.x + 6, y: b.y + 6 },
  middle(b),
  { x: b.right - 6, y: b.bottom - 6 },
];

test.describe("hop-da-ban-tranh-cho-vua-cham", () => {
  for (const [from, to] of BANDS)
    test(`phone · the button is never where the step was picked, windows ${from} to ${to} high`, async ({
      page,
    }) => {
      test.skip(!isPhone(), "a phone's finger");
      test.setTimeout(150_000);
      await openPhone(page);
      for (let height = from as number; height <= to; height += 20) {
        await page.setViewportSize({ width: Number(width()), height });
        for (const [i, name] of ["mép trên trái", "giữa", "mép dưới phải"].entries()) {
          const at = spotsOf(await phoneSteps(page))[i]!;
          await page.mouse.click(at.x, at.y);
          await standsClear(page, at, `cao ${height}, ${name} dòng «Đã bán»`);
          await leaveBox(page);
        }
      }
      expect(await saves(page)).toBe(0);
    });

  test.describe("by finger", () => {
    test.use({ hasTouch: true });
    for (const height of LOW)
      for (const gap of GAPS)
        test(`phone · tapped again at the same place after ${gap} ms, window ${height} high`, async ({
          page,
        }) => {
          test.skip(!isPhone(), "a phone's finger");
          await openPhone(page);
          await page.setViewportSize({ width: Number(width()), height });
          const at = middle(await phoneSteps(page));
          const tap = await pacedFinger(page);
          await tap(at);
          await expect(statusBox(page), "lần chạm đầu không mở hộp hỏi").toBeVisible();
          await page.waitForTimeout(gap);
          await tap(at, gap);
          await page.waitForTimeout(SETTLE);
          expect(await saves(page), SOLD_AGAIN).toBe(0);
          await expect(
            statusTap(page).locator("[data-status]").first(),
            SOLD_AGAIN,
          ).toHaveAttribute("data-status", "Active");
        });
  });

  for (const window of [null, { width: 1700, height: 642 }])
    test(`grid · every row on offer clicked, then clicked again at the same place, ${window ? "a low wide window" : "the window of the width"}`, async ({
      page,
    }) => {
      test.skip(isPhone() || (window !== null && width() !== "1440"), "a computer's grid");
      test.setTimeout(150_000);
      if (window) await page.setViewportSize(window);
      await openGrid(page);
      const high = page.viewportSize()!.height;
      let measured = 0;
      const ids = await rows(page).evaluateAll((all) =>
        all.map((row) => (row as HTMLElement).dataset["rowId"]!),
      );
      for (const id of ids) {
        const row = page.locator(`[data-slot="data-region-body"] tbody tr[data-row-id="${id}"]`);
        const cell = await statusOf(row).boundingBox();
        if (!cell || cell.y < 0 || cell.y + cell.height > high) continue;
        const step = await gridSteps(page, row);
        if (!step) {
          await page.keyboard.press("Escape");
          continue;
        }
        const at = middle(step);
        await page.mouse.click(at.x, at.y);
        await standsClear(page, at, `dòng ${id}`);
        // Past the 600 ms, the same place again: whatever is there now, the unit is not sold.
        await readFirst(page);
        await page.mouse.click(at.x, at.y);
        await expect(async () => {
          if ((await statusBox(page).count()) > 0) await page.keyboard.press("Escape");
          await expect(statusBox(page)).toHaveCount(0, { timeout: 500 });
        }).toPass();
        expect(await saves(page), `${SOLD_AGAIN}: dòng ${id}`).toBe(0);
        await readFirst(page);
        measured += 1;
      }
      expect(measured, "không đo được dòng nào").toBeGreaterThan(3);
      expect(await saves(page)).toBe(0);
    });

  for (const gap of GAPS)
    test(`grid · clicked again at the same place after ${gap} ms`, async ({ page }) => {
      test.skip(width() !== "1440", "a window of its own");
      await page.setViewportSize({ width: 1700, height: 642 });
      await openGrid(page);
      const row = page.locator(
        '[data-slot="data-region-body"] tbody tr[data-row-id="4d415500-0001-4000-8000-000000000005"]',
      );
      const at = middle((await gridSteps(page, row))!);
      const press = await pacedMouse(page);
      await press(at);
      await expect(statusBox(page), "lần bấm đầu không mở hộp hỏi").toBeVisible();
      await page.waitForTimeout(gap);
      await press(at, gap);
      await page.waitForTimeout(SETTLE);
      expect(await saves(page), SOLD_AGAIN).toBe(0);
    });

  test("box · stays on the screen as the window gets lower and as a sentence comes in", async ({
    page,
  }) => {
    test.skip(!isPhone(), "a phone's keyboard");
    await openPhone(page);
    await page.setViewportSize({ width: Number(width()), height: 616 });
    const at = middle(await phoneSteps(page));
    await page.mouse.click(at.x, at.y);
    await standsClear(page, at, "cao 616");
    await readFirst(page);
    await statusBox(page).getByLabel(label("ClosePrice")).fill("");
    await page.setViewportSize({ width: Number(width()), height: KEYBOARD_UP });
    await onScreen(page, "bàn phím mở");
    await change(page).click();
    await expect(statusBox(page).locator('[data-slot="form-error"]')).toBeVisible();
    await onScreen(page, "bàn phím mở và có câu còn thiếu");
    expect(await saves(page)).toBe(0);
  });

  test("box · by the keys it stands in the middle, on the way out", async ({ page }) => {
    if (isPhone()) {
      await openPhone(page);
      await page.setViewportSize({ width: Number(width()), height: 616 });
      await phoneSteps(page);
    } else {
      await openGrid(page);
      await gridSteps(page, rows(page).first());
    }
    await sold(page).focus();
    await page.keyboard.press("Enter");
    await expect(leave(page), "tiêu điểm không ở «Thôi»").toBeFocused();
    await dungYen(page);
    const b = await boxOf(statusBox(page));
    const high = page.viewportSize()!.height;
    expect(Math.abs((b.y + b.bottom) / 2 - high / 2), "mở bằng phím mà hộp lệch").toBeLessThan(1.5);
  });

  test("box · control: read, then its button sells the unit once, at the price filled in", async ({
    page,
  }) => {
    if (isPhone()) {
      await openPhone(page);
      await page.setViewportSize({ width: Number(width()), height: 616 });
      const at = middle(await phoneSteps(page));
      await page.mouse.click(at.x, at.y);
    } else {
      await openGrid(page);
      const at = middle((await gridSteps(page, rows(page).first()))!);
      await page.mouse.click(at.x, at.y);
    }
    await expect(statusBox(page)).toBeVisible();
    await expect(statusBox(page).getByLabel(label("ClosePrice"))).not.toHaveValue("");
    await expect(statusBox(page).getByLabel(label("CloseDate"))).not.toHaveValue("");
    await readFirst(page);
    await change(page).click();
    await expect.poll(() => saves(page), { message: "bộ đếm không thấy lần ghi thật" }).toBe(1);
    await page.waitForTimeout(SETTLE);
    expect(await saves(page), "ghi hơn một lần").toBe(1);
  });

  // The pictures of the record, only with HDB_ANH naming the folder: <where>-<light or dark>.png for the box opened by a press,
  // <where>-phim-<light or dark>.png for the one opened by the keys: a browser draws the focus ring for the keys alone.
  test("pictures", async ({ page }) => {
    const to = process.env["HDB_ANH"];
    test.skip(!to || !["360", "1440"].includes(width()), "taken for the record alone");
    for (const [by, open] of [
      ["", (at: Spot) => page.mouse.click(at.x, at.y)],
      ["phim-", () => sold(page).press("Enter")],
    ] as const) {
      await page.emulateMedia({ colorScheme: "light" });
      if (isPhone()) {
        await openPhone(page);
        await page.setViewportSize({ width: 360, height: 616 });
        await open(middle(await phoneSteps(page)));
      } else {
        await page.setViewportSize({ width: 1700, height: 642 });
        await openGrid(page);
        const row =
          '[data-slot="data-region-body"] tbody tr[data-row-id="4d415500-0001-4000-8000-000000000005"]';
        await open(middle((await gridSteps(page, page.locator(row)))!));
      }
      await expect(statusBox(page)).toBeVisible();
      for (const [colorScheme, word] of [
        ["light", "sang"],
        ["dark", "toi"],
      ] as const) {
        await page.emulateMedia({ colorScheme });
        await dungYen(page);
        await chupAnh(page, { path: `${to}/hop-${width()}-${by}${word}.png` });
      }
    }
  });
});
