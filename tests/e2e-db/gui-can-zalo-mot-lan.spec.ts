// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-6, eval E6), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: whatever happens around the press, it is one message, and it ends in one of three ways that the drawer says. The limits are
// measured in tests/gui-can-zalo-gui.test.ts and tests/db/gui-can-zalo-cua.db.test.ts, a brokerage that is not connected in
// tests/gui-can-zalo-ngan.test.tsx.
import { expect, test, type Page } from "@playwright/test";

import { pressAnswer } from "../e2e/dung-yen";
import { tickShown } from "../e2e/gui-link-chon";
import { regionReady } from "../e2e/phone-list";
import { signInWithCode } from "./dang-nhap-vai";
import {
  choose,
  drawer,
  openAgain,
  openDrawer,
  pressSend,
  sendTo,
  unitsWorld,
  willGet,
  wordsOf,
} from "./gui-can-zalo-san";
import { SOON } from "./ket-ban-san";
import { allOver } from "./nhan-chu-nha-san";

const world = unitsWorld();
const { at } = world;
const UNSURE = "Chưa rõ đã gửi chưa. Bấm lại vẫn chỉ tính một lần.";
const presses = (page: Page) =>
  page.route.bind(page, "**/api/v1/messaging/conversations/*/listings");
/** The service dies and comes back, twice; what was sent by then is still all there is. */
async function backTwice(sent: readonly unknown[]): Promise<void> {
  for (const back of [1, 2]) {
    await at.w.kill(at.w.services.at(-1)!);
    at.w.startService();
    // It is there before it may do anything: what the dead one held is looked at once it is let into the account again.
    await allOver(at.w);
    expect(world.texts(), `it went again when the service was back, time ${back}`).toEqual(sent);
  }
}

test("our server has the press and its answer is lost; the drawer is closed, a price changes, and the same press again is the same message", async ({
  page,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 51, world.K);
  await openDrawer(page, [unit]);
  await choose(page, M.name);
  await wordsOf(page).fill("Chào chị, căn này mới ra:");
  const shown = await willGet(page);
  let lost = 0;
  await presses(page)(async (route) => {
    await route.fetch();
    lost += 1;
    await route.abort();
  });
  await pressSend(page, 1, M.name);
  await expect(drawer(page).getByText(UNSURE)).toBeVisible({ timeout: 20_000 });
  expect(lost, "no answer was lost").toBeGreaterThan(0);
  await page.unroute("**/api/v1/messaging/conversations/*/listings");
  await page.goBack();
  // Words were typed, so the drawer asks before it goes (row NQ-B). What nobody knows the end of brings them back below.
  await pressAnswer(page.locator('[data-slot="record-leave-drop"]'));
  await expect(drawer(page)).toHaveCount(0);
  await at.w.rows("update listings set list_price = 4500000000 where id = $1", [unit.id]);
  await openAgain(page);
  await expect(drawer(page).getByText(UNSURE)).toBeVisible();
  await expect(wordsOf(page)).toHaveValue("Chào chị, căn này mới ra:");
  await pressSend(page, 1, M.name);
  await expect(drawer(page).getByText(`Đã chuyển 1 căn cho ${M.name}.`)).toBeVisible(SOON);
  await allOver(at.w);
  expect(world.texts(), "one press became two messages").toEqual([shown]);
});

test("the drawer is closed as soon as it was pressed: the message goes on its way, once", async ({
  page,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 52, world.K);
  await openDrawer(page, [unit]);
  await choose(page, M.name);
  const shown = await willGet(page);
  const left = page.waitForRequest("**/api/v1/messaging/conversations/*/listings");
  await pressSend(page, 1, M.name);
  await left;
  await page.goBack();
  await expect.poll(() => world.texts(), SOON).toEqual([shown]);
  await allOver(at.w);
  expect(world.texts()).toEqual([shown]);
  await backTwice([shown]);
});

test("the service dies once the message has gone, and dies again after it is back: one message, and the drawer says nobody knows", async ({
  page,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 54, world.K);
  await openDrawer(page, [unit]);
  await choose(page, M.name);
  const shown = await willGet(page);
  // Zalo has it and has not answered yet, so the service dies in the middle of it.
  at.w.zalo.answerNext("silence");
  await pressSend(page, 1, M.name);
  await expect.poll(() => world.texts(), SOON).toEqual([shown]);
  await backTwice([shown]);
  await at.w.pass(61);
  await expect(
    drawer(page).getByText(
      "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.",
    ),
  ).toBeVisible({ timeout: 20_000 });
  await allOver(at.w);
  expect(world.texts(), "one press became two messages").toEqual([shown]);
});

test("Zalo refuses, then says nothing: «Chưa đi» with why, then «Chưa rõ», and nothing goes again by itself", async ({
  page,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 53, world.K);
  await openDrawer(page, [unit]);
  await choose(page, M.name);
  at.w.zalo.answerNext({ refuse: 221 });
  await pressSend(page, 1, M.name);
  await expect(drawer(page).getByText("Chưa đi: Zalo từ chối tin này.")).toBeVisible(SOON);
  await expect(
    drawer(page).getByRole("link", { name: "Mở cuộc trò chuyện", exact: true }),
  ).toBeVisible();
  await allOver(at.w);
  expect(world.texts(), "a refused message went again").toHaveLength(1);
  await backTwice(world.texts());

  // Other words are another message.
  await wordsOf(page).fill("Em gửi lại chị căn này:");
  at.w.zalo.answerNext("silence");
  await pressSend(page, 1, M.name);
  await expect(
    drawer(page).getByText(
      "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.",
    ),
  ).toBeVisible({ timeout: 60_000 });
  await expect(sendTo(page, 1, M.name)).toHaveCount(0);
  await allOver(at.w);
  expect(world.texts()).toHaveLength(2);
  await backTwice(world.texts());
});

/** The door has the press, and its answer is lost each time it is asked again. */
async function answersLost(page: Page): Promise<void> {
  await presses(page)(async (route) => {
    await route.fetch();
    await route.abort();
  });
}
const MAYBE = "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.";

test("half an hour after a press nobody knows the end of, the drawer takes back that it counts once, and warns", async ({
  page,
}) => {
  const unit = await world.unit();
  await page.clock.install();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 55, world.K);
  await openDrawer(page, [unit]);
  await choose(page, M.name);
  await answersLost(page);
  await pressSend(page, 1, M.name);
  await expect(drawer(page).getByText(UNSURE)).toBeVisible({ timeout: 20_000 });
  await page.clock.fastForward("31:00");
  await expect(
    drawer(page).getByText(UNSURE),
    "it promises what the page no longer keeps",
  ).toHaveCount(0);
  await expect(drawer(page).getByText(MAYBE)).toBeVisible();
  await expect(sendTo(page, 1, M.name)).toBeVisible();
});

test("away from the page and back with one unit fewer: the message nobody knows the end of is still warned of", async ({
  page,
}) => {
  const [one, two] = [await world.unit(), await world.unit()];
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 56, world.K);
  await openDrawer(page, [one, two]);
  await choose(page, M.name);
  await answersLost(page);
  await pressSend(page, 2, M.name);
  await expect(drawer(page).getByText(UNSURE)).toBeVisible({ timeout: 20_000 });
  // By the links of the app, as a person goes: the page is not loaded again.
  await page.locator('a[href="/contacts"]').first().click();
  await expect(page).toHaveURL(/\/contacts/);
  await page.locator('a[href="/inventory"]').first().click();
  await expect(page).toHaveURL(/\/inventory/);
  await regionReady(page);
  await tickShown(page, one.code);
  await openAgain(page);
  await choose(page, M.name);
  await expect(sendTo(page, 1, M.name)).toBeVisible(SOON);
  await expect(
    drawer(page).getByText(MAYBE),
    "a unit may come twice, and nobody says so",
  ).toBeVisible();
});
