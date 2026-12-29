// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-4, eval E4), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: whom the drawer offers, a buyer looked up and invited without leaving it, and a buyer who goes to a colleague while it is open.
// Who is on the list for each role is measured in tests/db/gui-can-zalo-cua.db.test.ts.
import { expect, test, type Page } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import {
  choose,
  codesIn,
  drawer,
  openDrawer,
  pressSend,
  sendTo,
  unitsWorld,
  whom,
  wordsOf,
} from "./gui-can-zalo-san";
import {
  FRIEND,
  greeting,
  INVITE,
  LOOK,
  MARK,
  NOT_FRIEND,
  pressOnceRead,
  SEND,
  SOON,
} from "./ket-ban-san";
import { SEEN, TO_AGENT } from "./khach-san";
import { allOver } from "./nhan-chu-nha-san";

const world = unitsWorld();
const { at } = world;
const NOT_YET = "Chưa nhắn được cho khách này.";
const WORDS = "Chào anh, căn này hợp với anh.";

const offered = async (page: Page, words: string): Promise<string[]> => {
  // The question goes once typing rests; what stood there before is of the letters before.
  const answered = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/v1/messaging/buyers") && r.request().postDataJSON().words === words,
  );
  await whom(page).fill(words);
  const { buyers } = (await (await answered).json()) as { buyers: unknown[] };
  await expect(page.getByRole("option")).toHaveCount(buyers.length);
  return (await page.getByRole("option").allInnerTexts()).sort();
};

test("K is offered M and N and nobody else; N is looked up and invited inside the drawer, and the units and the words stay", async ({
  page,
}) => {
  const [first, second] = [await world.unit(), await world.unit()];
  const other = await world.secondAgent();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 31, world.K);
  const N = await world.buyer(32, world.K);
  await world.buyer(33, other);
  await world.buyer(34, world.K, at.w.D);
  await openDrawer(page, [first, second]);
  const [m, n] = [`${M.name} · số đuôi 031`, `${N.name} · số đuôi 032`];
  await whom(page).click();
  await expect(page.getByRole("option")).toHaveText([m, n]);
  expect(await offered(page, "khach")).toEqual([m, n]);
  expect(await offered(page, "032")).toEqual([n]);
  expect(await offered(page, "033"), "a colleague's buyer").toEqual([]);
  expect(await offered(page, "034"), "somebody who owns a unit now").toEqual([]);
  await expect(page.getByText(/^Không có khách nào khớp\./)).toBeVisible();

  await choose(page, N.name);
  await wordsOf(page).fill(WORDS);
  await expect(drawer(page).getByText(`Chưa tìm ${N.name} trên Zalo.`)).toBeVisible(SOON);
  await allOver(at.w);
  expect(at.asked("find-user").map((call) => call["phone"])).not.toContain(N.phone);
  await drawer(page).getByRole("button", { name: LOOK, exact: true }).first().click();
  await expect(drawer(page).getByText(NOT_FRIEND)).toBeVisible(SOON);
  await expect(drawer(page).getByText(NOT_YET)).toBeVisible();
  await expect(drawer(page).getByRole("button", { name: /^Gửi 2 căn cho/ })).toHaveCount(0);
  await drawer(page).getByRole("button", { name: INVITE, exact: true }).click();
  await expect(greeting(page)).not.toHaveValue("");
  await pressOnceRead(drawer(page).getByRole("button", { name: SEND, exact: true }));
  await expect(drawer(page).getByText(MARK).first()).toBeVisible(SOON);
  await allOver(at.w);
  expect(at.asked("ask-friend")).toHaveLength(1);
  expect(at.asked("find-user").filter((call) => call["phone"] === N.phone)).toHaveLength(1);
  expect(await codesIn(page)).toEqual([first.code, second.code]);
  await expect(wordsOf(page)).toHaveValue(WORDS);
  expect(world.texts(), "a message went by itself").toEqual([]);
});

test("M goes to K2 while K has the drawer open: the press sends nothing, and K may still choose somebody else", async ({
  page,
}) => {
  const unit = await world.unit();
  const other = await world.secondAgent();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 35, world.K);
  const M2 = await world.inTouch(page, 36, world.K);
  await openDrawer(page, [unit]);
  await choose(page, M.name);
  await expect(drawer(page).getByText(FRIEND)).toBeVisible(SEEN);
  await expect(sendTo(page, 1, M.name)).toBeVisible();
  await world.asLead(TO_AGENT, (lead) => [M.contact, other.id, lead]);
  await pressSend(page, 1, M.name);
  await expect(drawer(page).getByText("Bạn không còn gửi được cho khách này.")).toBeVisible(SOON);
  expect(await codesIn(page)).toEqual([unit.code]);
  await allOver(at.w);
  expect(world.texts()).toEqual([]);
  await choose(page, M2.name);
  await pressSend(page, 1, M2.name);
  await expect(drawer(page).getByText(`Đã chuyển 1 căn cho ${M2.name}.`)).toBeVisible(SOON);
  await allOver(at.w);
  expect(world.texts()).toHaveLength(1);
});
