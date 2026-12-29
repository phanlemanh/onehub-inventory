// Nothing is written until the person presses, and then the unit is as after a call (row ZL-6, E4), through the screen. That each
// result leaves the unit just as the same call by hand does is measured in tests/db/goi-y-tra-loi-ghi.db.test.ts.
import { expect, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { pressAnswer } from "../e2e/dung-yen";
import { callGone, panel, saveCall } from "../e2e/goi-y-tra-loi-cuoc-goi";
import { type Scenes, writes } from "./giao-san";
import { another, enter, entryOf, openInbox, send } from "./hop-thu-san";
import {
  type Desk,
  book,
  callsOf,
  desk,
  edit,
  LOOKED_MS,
  nothingOffered,
  offer,
  offered,
  press,
  RECORD,
  said,
  says,
  seller,
  ty,
  unitOf,
} from "./goi-y-tra-loi-san";
import { pressOnceRead } from "./ket-ban-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);
const ZALO = (outcome: string) => ({ outcome, source: "ZaloMessage", note: null });

scene(
  "E4 · mở mà không bấm thì sổ y nguyên, bấm thì như một cuộc gọi",
  420_000,
  async (page, w) => {
    const a = await seller(w, 1, "S1.01-0905");
    w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
    await said(w, a, "Để 4 tỷ 1 nhé em");
    const before = await book(w);
    await enter(page, w.D.email);
    await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing was suggested");
    await w.asked(2);
    expect(await book(w), "recorded without a press").toEqual(before);

    await pressAnswer(press(page, RECORD));
    await says(page, /Đã ghi cho S1\.01-0905: Hạ giá còn 4,1 tỷ · \[Tên\] D, \d\d:\d\d/);
    await expect(offer(page)).toHaveCount(0);
    expect(await callsOf(w, a.listing), "source lost").toEqual([ZALO("PriceLowered")]);
    expect(await unitOf(w, a.listing), "not confirmed like a call").toEqual({
      ...{ price: ty(4.1), status: "Active", version: 2, confirmed: true },
    });
    expect(w.calls("send-text"), "a message was sent").toEqual([]);
    // The fake Zalo does count what a person sends: none above is not one nobody would have seen.
    await send(page, "Dạ em cảm ơn chị");
    await until(() => w.calls("send-text").length === 1, "a line sent is not counted", LOOKED_MS);
  },
);

scene("E4 · giá lệch hơn 20% và đổi trạng thái thì xem lại trước", 420_000, async (page, w) => {
  // 4,2 tỷ: 3,36 is twenty percent less and 5,04 twenty more; 3,355 and 5,045 are 20,1 percent.
  const [near, far, sold, above] = [
    await seller(w, 1, "S1.01-0905"),
    await seller(w, 2, "S1.01-0906"),
    await seller(w, 3, "S1.01-0907"),
    await seller(w, 4, "S1.01-0908"),
  ];
  w.reads({
    "3,36 tỷ": ["PriceLowered", "3,36 tỷ"],
    "3 tỷ 355": ["PriceLowered", "3 tỷ 355"],
    "5 tỷ 045": ["PriceRaised", "5 tỷ 045"],
    "nhận cọc": ["Deposited"],
  });
  await said(w, near, "Để 3,36 tỷ nhé");
  await said(w, far, "Để 3 tỷ 355 nhé");
  await said(w, above, "Giờ lên 5 tỷ 045 nhé");
  await said(w, sold, "Chị nhận cọc rồi");
  await enter(page, w.D.email);
  await offered(page, near, "Hạ giá: 4,2 tỷ còn 3,36 tỷ", "nothing was suggested");
  await pressAnswer(press(page, RECORD));
  await says(page, /Đã ghi cho S1\.01-0905/);

  for (const [who, title, outcome, after] of [
    [far, "Hạ giá: 4,2 tỷ còn 3,355 tỷ", "PriceLowered", { price: ty(3.355), status: "Active" }],
    [above, "Tăng giá: 4,2 tỷ lên 5,045 tỷ", "PriceRaised", { price: ty(5.045), status: "Active" }],
    [sold, "Đã cọc", "Deposited", { price: ty(4.2), status: "Pending" }],
  ] as const) {
    await offered(page, who, title, "nothing was suggested");
    const before = await book(w);
    await edit(page, "Xem lại rồi ghi");
    await w.asked(1);
    expect(await book(w), "recorded without a press").toEqual(before);
    await saveCall(page).click();
    // A price this far off is asked about once more, as in a call.
    if (outcome !== "Deposited") await pressAnswer(button(page, "Đúng, lưu giá này"));
    await says(page, new RegExp(`Đã ghi cho ${who.code.replace(".", "\\.")}`));
    await callGone(page);
    expect(await callsOf(w, who.listing), "source lost").toEqual([ZALO(outcome)]);
    expect(await unitOf(w, who.listing)).toMatchObject({ ...after, confirmed: true });
  }
  expect(w.calls("send-text"), "a message was sent").toEqual([]);
});

scene("E4 · sửa rồi mới lưu, nguồn vẫn là tin Zalo", 420_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "4 tỷ 4": ["PriceRaised", "4 tỷ 4"] });
  await said(w, a, "Giờ chị lên 4 tỷ 4 nhé");
  await enter(page, w.D.email);
  await offered(page, a, "Tăng giá: 4,2 tỷ lên 4,4 tỷ", "nothing was suggested");
  await edit(page);
  const price = panel(page).getByRole("textbox", { name: "Giá mới" });
  await expect(price).toHaveValue(/4,4/);
  await price.fill("4,45 tỷ");
  await saveCall(page).click();
  await says(page, /Đã ghi cho S1\.01-0905: Tăng giá lên 4,45 tỷ/);
  await callGone(page);
  expect(await callsOf(w, a.listing), "source lost").toEqual([ZALO("PriceRaised")]);
  expect(await unitOf(w, a.listing)).toMatchObject({ price: ty(4.45) });
  expect(
    await w.rows("select edited from owner_reply_records where listing_id = $1", [a.listing]),
  ).toEqual([{ edited: true }]);

  // The door of an ordinary call knows no raised price.
  const byHand = await page.request.patch(`/api/v1/listings/${a.listing}`, {
    data: { version: 2, change: { field: "call", outcome: "PriceRaised", listPrice: ty(4.6) } },
  });
  expect(byHand.status(), await byHand.text()).toBeGreaterThanOrEqual(400);
  expect(byHand.status()).toBeLessThan(500);
  expect(await callsOf(w, a.listing)).toHaveLength(1);

  // The result itself changed: what stands in the panel at «Lưu» is what is recorded.
  const b = await seller(w, 2, "S1.01-0906");
  w.reads({ "giữ giá": ["PriceKept"] });
  await said(w, b, "Chị vẫn giữ giá nhé");
  await offered(page, b, "Giữ giá 4,2 tỷ", "nothing was suggested");
  await edit(page);
  await panel(page).locator("[data-call-choice=lower]").click();
  await panel(page).getByRole("textbox", { name: "Giá mới" }).fill("4,1 tỷ");
  await saveCall(page).click();
  await says(page, /Đã ghi cho S1\.01-0906: Hạ giá còn 4,1 tỷ/);
  await callGone(page);
  expect(await callsOf(w, b.listing), "source lost").toEqual([ZALO("PriceLowered")]);
  expect(await unitOf(w, b.listing)).toMatchObject({ price: ty(4.1), confirmed: true });
  expect(
    await w.rows("select edited from owner_reply_records where listing_id = $1", [b.listing]),
  ).toEqual([{ edited: true }]);
  expect(w.calls("send-text"), "a message was sent").toEqual([]);
});

scene("E4 · bỏ qua là của riêng người bỏ", 420_000, async (page, w, browser) => {
  const a = await seller(w, 1, "S1.01-0905");
  await w.unit(w.E, "S2.05-1508", [a.contactId], { price: ty(3) });
  w.reads({ "giữ giá": ["PriceKept"] });
  await said(w, a, "Vẫn giữ giá em nhé");
  await enter(page, w.D.email);
  await openInbox(page, a);
  await expect(offer(page)).toBeVisible({ timeout: LOOKED_MS });
  const before = await book(w);
  await pressAnswer(press(page, "Bỏ qua"));
  await expect(offer(page)).toHaveCount(0);
  // Left at once: what was pressed gets to the server without the page, and only then is it asked what it still offers.
  await openInbox(page, a);
  await until(
    async () =>
      (
        await w.rows(
          "select 1 from owner_reply_dismissals where company_id = $1 and user_id = $2",
          [w.companyId, w.D.id],
        )
      ).length === 1,
    "setting it aside was lost with the page",
    LOOKED_MS,
  );
  await openInbox(page, a);
  await expect(entryOf(page, "Vẫn giữ giá")).toBeVisible();
  await nothingOffered(page, w, "what was set aside came back");
  expect(await book(w), "recorded without a press").toEqual(before);

  const theirs = await another(browser, page, w.E.email);
  await openInbox(theirs, a);
  await expect(offer(theirs), "set aside for everybody").toBeVisible({ timeout: LOOKED_MS });
  expect(w.calls("send-text"), "a message was sent").toEqual([]);
});

/** Under the owner's message stands an answer that did not go: what is suggested for that message comes up above it. */
async function failedUnder(page: Page, w: Desk): Promise<Locator> {
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, "Em ơi");
  await enter(page, w.D.email, a);
  await expect(entryOf(page, "Em ơi")).toBeVisible();
  // The answer to it stands under the owner's message: what is suggested there comes up above, and moves it down.
  await writes(w, a.user, "Để 4 tỷ 1 nhé em");
  await expect(entryOf(page, "Để 4 tỷ 1")).toBeVisible({ timeout: LOOKED_MS });
  w.zalo.answerNext({ refuse: 221 });
  await send(page, "Dạ em nghe");
  const resend = entryOf(page, "Dạ em nghe").getByRole("button", { name: "Gửi lại" });
  await expect(resend).toBeVisible({ timeout: LOOKED_MS });
  return resend;
}

scene(
  "E4 · gợi ý hiện ra lúc đang bấm «Gửi lại»: không tin nào đi nhầm",
  420_000,
  async (page, w) => {
    const resend = await failedUnder(page, w);
    const sent = () => w.calls("send-text").length;
    expect(sent()).toBe(1);
    // What the message itself moved is long past: from here on only the suggestion moves anything.
    await page.waitForTimeout(2 * OWN_PRESS_MS);
    await expect(offer(page), "the scene: it was suggested too soon").toHaveCount(0);
    const top = async () => (await resend.boundingBox())!.y;
    const before = await top();
    // A finger comes down in the second frame that has the suggestion: from outside the page nobody is as quick every time.
    await resend.evaluate((on) => {
      const frame = () => new Promise<void>((drawn) => requestAnimationFrame(() => drawn()));
      const watch = new MutationObserver(async () => {
        if (!document.querySelector('[data-slot="reply-suggestion"]')) return;
        watch.disconnect();
        await frame();
        await frame();
        on.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
        on.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
        document.documentElement.dataset["pressed"] = "";
      });
      watch.observe(document.body, { subtree: true, childList: true });
    });
    await w.pass(25);
    await expect(offer(page), "nothing was suggested").toBeVisible({ timeout: LOOKED_MS });
    await expect(page.locator("html[data-pressed]"), "nothing was pressed").toBeAttached();
    await w.asked(2);
    // A press let through shows its message at once, long before it reaches Zalo: the list is asked first.
    const again = "sent again by a press on its way to what stood there";
    await expect(entryOf(page, "Dạ em nghe"), again).toHaveCount(1);
    expect(sent(), again).toBe(1);
    expect(await top(), "the scene: the button stays where it was").toBeGreaterThan(before + 20);

    await pressOnceRead(resend);
    await until(() => sent() === 2, "the next press was lost too", LOOKED_MS);
  },
);
scene(
  "E4 · gợi ý hiện ra đã lâu, nút «Gửi lại» đứng yên: bấm một lần là đi",
  420_000,
  async (page, w) => {
    const resend = await failedUnder(page, w);
    const top = async () => (await resend.boundingBox())!.y;
    const before = await top();
    await w.pass(25);
    await expect(offer(page), "nothing was suggested").toBeVisible({ timeout: LOOKED_MS });
    expect(await top(), "the scene: the button stays where it was").toBeGreaterThan(before + 20);
    await page.waitForTimeout(2 * OWN_PRESS_MS);
    await resend.click();
    await until(() => w.calls("send-text").length === 2, "held long after it moved", LOOKED_MS);
  },
);
