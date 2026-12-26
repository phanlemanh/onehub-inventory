// Trial of lane P for row NQ-C, 26/12, not evidence: a double tap and Enter held down on the button that saves a call, at
// the four widths. The sheet at 360, 414 and 1024, the call mode at 1440.
import { expect, test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";

import { dungYen } from "./dung-yen";
import { pageReady } from "./sua-trang";

const KEPT = "4d415500-0001-4000-8000-00000000001a";
const LONG = OWN_PRESS_MS + 400;

interface Scene {
  sheet: boolean;
  place: Locator;
  save: Locator;
  asked: Locator;
  sent: () => number;
}

async function open(page: Page, width: string, broken = false): Promise<Scene> {
  let sent = 0;
  await page.route(/\/api\/v1\/listings\/[^/?]+$/, async (route) => {
    if (route.request().method() !== "PATCH") return route.fallback();
    sent += 1;
    return broken ? route.fulfill({ status: 500, json: { error: "fault" } }) : route.fallback();
  });
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
  await pageReady(page);
  await page.locator('[data-slot="record-call-open"]').click();
  const sheet = width !== "1440";
  const place = page.locator(sheet ? '[data-slot="sheet-content"]' : '[data-slot="call-mode"]');
  await expect(place).toBeVisible();
  return {
    sheet,
    place,
    save: sheet
      ? page.locator('[data-slot="sheet-content"] [data-slot="sheet-footer"] button').last()
      : page.locator('[data-slot="call-foot"] [data-slot="call-save"]'),
    asked: page.getByRole("button", { name: CALL_COPY.confirmPrice }),
    sent: () => sent,
  };
}

const farPrice = async (page: Page) => {
  await page.getByRole("button", { name: /^Hạ giá/ }).click();
  await page.getByRole("textbox", { name: "Giá mới" }).fill("1 tỷ");
};
const middle = async (page: Page, save: Locator) => {
  await dungYen(page);
  const box = (await save.boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
};
/** The key goes down again and again while it is held, as a keyboard sends it. */
const holdEnter = async (page: Page, times = Math.ceil(LONG / 50)) => {
  for (let i = 0; i < times; i += 1) {
    await page.keyboard.down("Enter");
    await page.waitForTimeout(50);
  }
  await page.keyboard.up("Enter");
};

/** Nothing was sent, the question is there, and an answer of its own is taken. */
async function askedOnly(page: Page, s: Scene, way: string) {
  await page.waitForTimeout(300);
  expect(s.sent(), `${way}: the question was answered by the press that asked it`).toBe(0);
  await expect(s.place, `${way}: the call was saved and its place closed`).toBeVisible();
  await expect(s.asked, `${way}: nothing was asked`).toBeVisible();
  await page.waitForTimeout(OWN_PRESS_MS + 50);
  await s.asked.click();
  if (s.sheet)
    await expect.poll(s.sent, { message: `${way}: an answer of its own was held back` }).toBe(1);
  else await expect(s.place, `${way}: an answer of its own was held back`).toHaveCount(0);
}

test.describe("zz-nqc-hai-canh", () => {
  test.describe("ngón tay", () => {
    test.use({ hasTouch: true });
    test("chạm hai lần: câu hỏi giá", async ({ page }, info) => {
      const s = await open(page, info.project.name);
      await farPrice(page);
      const [x, y] = await middle(page, s.save);
      await page.touchscreen.tap(x, y);
      await page.touchscreen.tap(x, y);
      await askedOnly(page, s, "a double tap");
    });
    test("chạm hai lần: lưu hỏng ngay thì không gửi lần nữa", async ({ page }, info) => {
      test.skip(
        info.project.name === "1440",
        "the sample company saves in the page: nothing fails",
      );
      const s = await open(page, info.project.name, true);
      await page.locator('[data-call-choice="keep"]').click();
      const [x, y] = await middle(page, s.save);
      await page.touchscreen.tap(x, y);
      await expect(page.locator("[data-slot=call-problem]")).toBeVisible();
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(300);
      expect(s.sent(), "a second tap sent the call again").toBe(1);
      await page.waitForTimeout(OWN_PRESS_MS + 50);
      await s.save.tap();
      await expect.poll(s.sent, { message: "a tap of its own was held back" }).toBe(2);
    });
  });

  test("giữ Enter trên nút lưu: câu hỏi giá", async ({ page }, info) => {
    const s = await open(page, info.project.name);
    await farPrice(page);
    await s.save.focus();
    await holdEnter(page);
    await askedOnly(page, s, "Enter held on the button");
  });
  test("giữ Enter trong ô giá: câu hỏi giá", async ({ page }, info) => {
    const s = await open(page, info.project.name);
    await farPrice(page);
    await page.getByRole("textbox", { name: "Giá mới" }).focus();
    // In the call mode Enter alone does nothing in a box; Ctrl+Enter saves.
    if (!s.sheet) await page.keyboard.down("Control");
    await holdEnter(page);
    if (!s.sheet) await page.keyboard.up("Control");
    await askedOnly(page, s, "Enter held in the price");
  });
  test("giữ Enter: lưu hỏng ngay thì không gửi lần nữa", async ({ page }, info) => {
    test.skip(info.project.name === "1440", "the sample company saves in the page: nothing fails");
    const s = await open(page, info.project.name, true);
    await page.locator('[data-call-choice="keep"]').click();
    await s.save.focus();
    await holdEnter(page, 40);
    await expect(page.locator("[data-slot=call-problem]")).toBeVisible();
    expect(s.sent(), "the key held down sent the call again").toBe(1);
  });
});
