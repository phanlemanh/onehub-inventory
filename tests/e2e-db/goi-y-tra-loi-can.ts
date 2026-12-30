// Which unit the owner means is chosen by the person, never guessed (row ZL-6, E3). The ways people name a unit are asked of the
// rule in tests/goi-y-tra-loi-can.test.ts; here two keepers of one owner go through the screen with one reply.
import { expect } from "@playwright/test";

import { pressAnswer } from "../e2e/dung-yen";
import type { Scenes } from "./giao-san";
import { another, enter, openInbox } from "./hop-thu-san";
import {
  askDoor,
  callsOf,
  desk,
  LOOKED_MS,
  offer,
  press,
  RECORD,
  said,
  says,
  seller,
  ty,
} from "./goi-y-tra-loi-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);

scene("E3 · người chọn căn, mỗi người chỉ thấy căn mình giữ", 420_000, async (page, w, browser) => {
  const a = await seller(w, 1, "S1.01-0905");
  const mine = [a.listing];
  for (const [code, price] of [
    ["S1.01-1203", ty(5)],
    ["S1.01-1507", ty(6)],
    ["S1.01-2011", ty(7)],
  ] as const)
    mine.push(await w.unit(w.D, code, [a.contactId], { price }));
  const theirs = await w.unit(w.E, "S2.05-1508", [a.contactId], { price: ty(3) });
  w.reads({ "giữ giá": ["PriceKept"] });
  const id = await said(w, a, "Chị vẫn giữ giá nhé em");

  await enter(page, w.D.email);
  await openInbox(page, a);
  await expect(offer(page)).toBeVisible({ timeout: LOOKED_MS });
  await expect(offer(page), "listing guessed").toContainText("Máy đoán từ tin này. Căn nào?");
  const names = () => offer(page).getByRole("button").allInnerTexts();
  expect(await names()).toEqual([
    "Ghi cho S1.01-0905 · 4,2 tỷ",
    "Ghi cho S1.01-1203 · 5 tỷ",
    "Ghi cho S1.01-1507 · 6 tỷ",
    "Căn khác",
    "Bỏ qua",
  ]);
  // No unit stands chosen: there is no button that records without naming one, and the keyboard is on none.
  await expect(press(page, RECORD), "listing guessed").toHaveCount(0);
  await expect(offer(page).locator(":focus"), "listing guessed").toHaveCount(0);
  await pressAnswer(press(page, "Căn khác"));
  await expect(press(page, "Ghi cho S1.01-2011 · 7 tỷ")).toBeFocused();

  const theirPage = await another(browser, page, w.E.email);
  await openInbox(theirPage, a);
  await expect(offer(theirPage)).toBeVisible({ timeout: LOOKED_MS });
  await expect(offer(theirPage), "listing guessed").toContainText("Căn nào?");
  /** What each is told by the door: their own units, and no word of the other's. */
  const apart = async (when: string) => {
    const [toD, toE] = [(await askDoor(page, id)).text, (await askDoor(theirPage, id)).text];
    expect(toD, `other keeper's listing leaked, ${when}`).not.toMatch(/S2\.05-1508/);
    expect(toE, `other keeper's listing leaked, ${when}`).not.toMatch(/S1\.01-/);
    for (const [text, listing] of [
      [toD, theirs],
      [toE, mine[0]!],
    ] as const)
      expect(text, `other keeper's listing leaked, ${when}`).not.toContain(listing);
    return { toD, toE };
  };
  const before = await apart("before anything is recorded");
  expect(before.toD, "D is told of none of their own").toContain("S1.01-2011");
  expect(before.toE, "E is told of none of their own").toContain("S2.05-1508");

  await pressAnswer(press(page, "Ghi cho S1.01-0905 · 4,2 tỷ"));
  await says(page, /Đã ghi cho S1\.01-0905: Giữ giá 4,2 tỷ · \[Tên\] D, /);
  // A courtesy in between takes nothing of the rest away.
  await said(w, a, "ok em");
  await expect(press(page, "Ghi cho S1.01-1203 · 5 tỷ")).toBeVisible({ timeout: LOOKED_MS });
  await pressAnswer(press(page, "Ghi cho S1.01-1203 · 5 tỷ"));
  await says(page, /Đã ghi cho S1\.01-1203: /);
  for (const [n, listing] of mine.entries())
    expect(await callsOf(w, listing), `unit ${n}`).toHaveLength(n < 2 ? 1 : 0);
  await apart("after D recorded two");

  await pressAnswer(press(theirPage, "Ghi cho S2.05-1508 · 3 tỷ"));
  await says(theirPage, /Đã ghi cho S2\.05-1508: /);
  expect(await callsOf(w, theirs)).toHaveLength(1);
  await apart("after both recorded");
  expect(w.machine.requests, "read twice").toHaveLength(1);
});

scene("E3 · hai căn trùng đuôi mã", 240_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  await w.unit(w.D, "S1.02-0905", [a.contactId], { price: ty(4.2) });
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, "căn 0905 để 4 tỷ 1 nhé");
  await enter(page, w.D.email, a);
  await expect(offer(page)).toBeVisible({ timeout: LOOKED_MS });
  await expect(offer(page), "listing guessed").toContainText("Căn nào?");
  expect(await offer(page).getByRole("button").allInnerTexts()).toEqual([
    "Hạ S1.01-0905 · 4,2 tỷ còn 4,1 tỷ",
    "Hạ S1.02-0905 · 4,2 tỷ còn 4,1 tỷ",
    "Bỏ qua",
  ]);
});
