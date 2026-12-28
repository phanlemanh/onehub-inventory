// Row hom-nay-dung-khung-chung (AC-4): beside the record the whole app stays in reach, so every way out of the page asks before
// typed words are dropped: the rail, the top bar, the search box and its two keys, and the browser's Back. On Today and on the
// inventory alike, for the record frame is one. «Ở lại» keeps the page and every word; «Bỏ thay đổi» goes where the press
// meant to; with nothing typed no question comes; and a link opened in another tab leaves this one alone.
import { expect, test, type Page } from "@playwright/test";

import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { sampleKeeperOf } from "../../src/modules/listings/sample";
import { QUERY_WORD } from "../../src/modules/listings/ui/query-words";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { pageReady } from "./sua-trang";

const NOTE = "[Tên] hẹn gọi lại chiều mai";
/** Two units of the sample: the search takes the one that is not open. */
const CODES = ["0801", "0902"] as const;

const note = (page: Page) => page.locator('[data-call-field="note"]');
const question = (page: Page) => page.locator('[data-slot="record-leave"]');
const pathOf = (page: Page) => new URL(page.url()).pathname;

async function prepare(page: Page): Promise<void> {
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
}

const SCREENS = {
  "Hôm nay": {
    at: "/",
    other: "/inventory",
    async open(page: Page) {
      await page.goto("/?role=ListAgent");
      await pageReady(page);
      await page
        .getByRole("button", { name: /^Ghi cuộc gọi · / })
        .first()
        .click();
      await expect(note(page)).toBeVisible();
      await dungYen(page);
    },
  },
  "Bảng hàng": {
    at: "/inventory",
    other: "/",
    async open(page: Page) {
      await page.goto("/inventory?role=ListAgent");
      await regionReady(page);
      await pageReady(page);
      const ids = await page
        .locator("[data-record-open]:visible")
        .evaluateAll((all) => all.map((el) => el.getAttribute("data-record-open")!));
      const mine = ids.find((id) => sampleKeeperOf(id)?.kind === "viewer");
      expect(mine, "no unit of the viewer on the first page").toBeTruthy();
      await page.locator(`[data-record-open="${mine}"]:visible`).first().click();
      await page.locator('[data-slot="record-call-open"]').click();
      await expect(note(page)).toBeVisible();
      await dungYen(page);
    },
  },
} as const;

/** Types a code that is not the open unit's in the search box, and takes the first suggestion; the code. */
async function seek(page: Page): Promise<string> {
  const box = page.locator('[data-slot="command-input"]');
  await expect(box).toBeVisible();
  const title = await page.locator('[data-slot="record-panel"] h2').first().innerText();
  const code = CODES.find((one) => !title.includes(one))!;
  await box.fill(code);
  await expect(page.getByRole("option").first()).toBeVisible();
  await page.keyboard.press("Enter");
  return code;
}

/** Menus, lists and boxes that stand over the page, those a question hides from a screen reader too. */
const layers = (page: Page) =>
  page.locator(
    '[data-base-ui-portal] :is([role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"])',
  );
const outside = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

/** Where a way out ends: the page, the code its list is narrowed to, and whether a record is named. */
interface Place {
  path: string;
  code?: string;
  record?: null;
}
const WRONG_PLACE = "it went, and not to the place it was sent to";
async function arrivedAt(page: Page, { path, code, record }: Place): Promise<void> {
  await expect.poll(() => pathOf(page), { message: WRONG_PLACE }).toBe(path);
  const asked = (word: string) => new URL(page.url()).searchParams.get(word);
  if (code)
    await expect.poll(() => asked(QUERY_WORD.unit), { message: WRONG_PLACE }).toContain(code);
  if (record === null) {
    await expect.poll(() => asked(QUERY_WORD.record), { message: WRONG_PLACE }).toBeNull();
    await expect(page.locator('[data-slot="record-panel"]'), WRONG_PLACE).toHaveCount(0);
  }
}

/** The screen a way out starts from: its own address, and the other entry of the rail. */
interface From {
  at: string;
  other: string;
}

/** Each way out: what the hand does, and the place it is sent to. */
const WAYS: Record<string, (page: Page, from: From) => Promise<Place>> = {
  "thanh trái": async (page, { other }) => {
    await page.locator(`a[href="${other}"]:visible`).first().click();
    return { path: other };
  },
  "thanh trên, ô tìm": async (page) => {
    await page
      .locator("header")
      .getByRole("button", { name: /Gõ mã căn/ })
      .click();
    return { path: "/inventory", code: await seek(page) };
  },
  "phím tắt Ctrl+K": async (page) => {
    await page.keyboard.press("ControlOrMeta+k");
    return { path: "/inventory", code: await seek(page) };
  },
  "phím tắt /": async (page) => {
    await outside(page);
    await page.keyboard.press("/");
    return { path: "/inventory", code: await seek(page) };
  },
  "menu tài khoản, Đăng nhập": async (page) => {
    await page.locator('[data-slot="account-sign-in"][data-ready]:visible').click();
    await page.getByRole("menuitem", { name: "Đăng nhập" }).click();
    return { path: "/login" };
  },
  // One step: the record closes, and its page stays.
  "Lùi của trình duyệt": async (page, { at }) => {
    await page.goBack();
    return { path: at, record: null };
  },
};

test.describe("every way out of the page asks before typed words are dropped (AC-4)", () => {
  test.skip(({ viewport }) => viewport?.width !== 1440, "beside a list, one width");

  for (const [screen, { at, other, open }] of Object.entries(SCREENS))
    for (const [way, go] of Object.entries(WAYS)) {
      test(`${screen} × ${way}: hỏi, «Ở lại» giữ chữ, «Bỏ thay đổi» thì đi`, async ({ page }) => {
        await prepare(page);
        await open(page);
        const before = page.url();
        await note(page).fill(NOTE);
        await go(page, { at, other });
        await expect(question(page), "no question came").toBeVisible();
        await dungYen(page);
        await page.locator('[data-slot="record-leave-stay"]').click();
        await expect(question(page)).toHaveCount(0);
        await expect(layers(page), "something still stands over the page").toHaveCount(0);
        await expect(page.locator("body"), "the keys go on from nowhere").not.toBeFocused();
        await expect(note(page)).toHaveValue(NOTE);
        expect(pathOf(page)).toBe(at);
        expect(new URL(page.url()).searchParams.get("record"), "the address lost the unit").toBe(
          new URL(before).searchParams.get("record"),
        );

        const place = await go(page, { at, other });
        await expect(question(page), "it does not ask a second time").toBeVisible();
        await dungYen(page);
        await page.locator('[data-slot="record-leave-drop"]').click();
        await expect(question(page)).toHaveCount(0);
        await expect(note(page), "the words are still there").toHaveCount(0);
        await arrivedAt(page, place);
      });

      test(`${screen} × ${way}: chưa gõ gì thì đi ngay, không hỏi`, async ({ page }) => {
        await prepare(page);
        await open(page);
        const place = await go(page, { at, other });
        await expect(note(page), "the way out does not work").toHaveCount(0);
        await expect(question(page)).toHaveCount(0);
        await arrivedAt(page, place);
      });
    }

  for (const [screen, { at, other, open }] of Object.entries(SCREENS))
    test(`${screen}: mở ở thẻ khác thì trang này giữ nguyên, không hỏi`, async ({ page }) => {
      await prepare(page);
      await open(page);
      await note(page).fill(NOTE);
      const tab = page.context().waitForEvent("page");
      await page
        .locator(`a[href="${other}"]:visible`)
        .first()
        .click({ modifiers: ["ControlOrMeta"] });
      await (await tab).close();
      await expect(question(page)).toHaveCount(0);
      await expect(note(page)).toHaveValue(NOTE);
      expect(pathOf(page)).toBe(at);
    });
});
