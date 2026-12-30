// What an owner answers is read once and stands under their message (row ZL-6, E1), through the screen, the real service, the
// fake Zalo and a stand-in for Claude. All ninety cells of the table are asked of the rule in tests/goi-y-tra-loi-chan.test.ts;
// here every one that is offered is seen, and for each status one that is not. The same on Today is in goi-y-tra-loi-hom-nay.ts.
import { expect } from "@playwright/test";

import { type Scenes, talkOf } from "./giao-san";
import { another, enter, entryOf, openInbox, send } from "./hop-thu-san";
import {
  askDoor,
  desk,
  ended,
  LOOKED_MS,
  nothingOffered,
  offer,
  offered,
  offerUnder,
  press,
  RECORD,
  said,
  seller,
} from "./goi-y-tra-loi-san";
import { button, sleep, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);

/** Status, what the owner writes, what the machine reads in it, and what stands there; null: nothing does. */
export const CELLS: [
  status: string,
  words: string,
  reads: [string, string?],
  title: string | null,
  button?: string,
][] = [
  ["Active", "Vẫn giữ giá em nhé", ["PriceKept"], "Giữ giá 4,2 tỷ"],
  ["Active", "Để 4 tỷ 1 nhé em", ["PriceLowered", "4 tỷ 1"], "Hạ giá: 4,2 tỷ còn 4,1 tỷ"],
  ["Active", "Giờ lên 4 tỷ 4 nhé", ["PriceRaised", "4 tỷ 4"], "Tăng giá: 4,2 tỷ lên 4,4 tỷ"],
  ["Active", "Đăng giá 4 tỷ 3 nhé", ["PriceNew", "4 tỷ 3"], "Tăng giá: 4,2 tỷ lên 4,3 tỷ"],
  ["Active", "Nhận cọc hôm qua rồi", ["Deposited"], "Đã cọc", "Xem lại rồi ghi"],
  ["Active", "Bán xong bên khác rồi", ["SoldElsewhere"], "Chủ bán nơi khác", "Xem lại rồi ghi"],
  ["Active", "Tạm dừng qua Tết đã", ["OwnerPaused"], "Chủ tạm ngừng", "Xem lại rồi ghi"],
  ["Active", "Thôi không bán nữa", ["OwnerChangedMind"], "Chủ đổi ý", "Xem lại rồi ghi"],
  ["Active", "Khách bỏ cọc rồi đó", ["DepositFell"], null],
  ["Pending", "Khách họ bỏ cọc rồi", ["DepositFell"], "Cọc bể, bán lại", "Xem lại rồi ghi"],
  ["Pending", "Bán luôn bên khác rồi", ["SoldElsewhere"], "Chủ bán nơi khác", "Xem lại rồi ghi"],
  ["Pending", "Trả cọc, khỏi bán nữa", ["OwnerChangedMind"], "Chủ đổi ý", "Xem lại rồi ghi"],
  ["Pending", "Giá vẫn vậy em", ["PriceKept"], null],
  ["Hold", "Chào bán lại giúp chị", ["OwnerResumed"], "Chủ bán lại", "Xem lại rồi ghi"],
  ["Hold", "Vẫn chưa bán lại đâu", ["StillPaused"], "Vẫn ngừng"],
  ["Hold", "Hẳn thôi không bán", ["OwnerChangedMind"], "Chủ đổi ý", "Xem lại rồi ghi"],
  ["Hold", "Nhận cọc rồi nha em", ["Deposited"], null],
  ["Incomplete", "Còn giữ giá đó em", ["PriceKept"], null],
  ["Closed", "Giá thì vẫn thế em", ["PriceKept"], null],
  ["Withdrawn", "Cho bán lại nha em", ["OwnerResumed"], null],
];

scene("E1 · mỗi kết quả ở đúng trạng thái căn", 900_000, async (page, w) => {
  const rows: {
    who: Awaited<ReturnType<typeof seller>>;
    talk: string;
    cell: (typeof CELLS)[number];
  }[] = [];
  for (const [n, cell] of CELLS.entries()) {
    const [status, words, reads] = cell;
    w.reads({ [words]: reads });
    const who = await seller(w, n + 1, `S1.01-${1001 + n}`, { status });
    w.zalo.message({ from: who.user, text: words });
    rows.push({ who, talk: "", cell });
  }
  await until(
    async () =>
      (await w.rows("select 1 from conversation_entries where company_id = $1", [w.companyId]))
        .length === CELLS.length,
    "message lost",
    LOOKED_MS,
  );
  await w.pass(25);
  await enter(page, w.D.email);
  let shown = 0;
  for (const {
    who,
    cell: [status, words, , title, what = RECORD],
  } of rows) {
    await openInbox(page, who);
    await expect(entryOf(page, words)).toBeVisible({ timeout: LOOKED_MS });
    const before = `${status}: «${words}»`;
    if (title === null) {
      await nothingOffered(page, w, `outcome not allowed for status: ${before}`);
      continue;
    }
    await expect(offer(page), before).toContainText(`Máy đoán từ tin này · ${who.code}`, {
      timeout: LOOKED_MS,
    });
    await expect(offer(page), before).toContainText(title);
    await expect(press(page, what), before).toBeVisible();
    shown += 1;
  }
  expect(shown).toBe(CELLS.filter(([, , , title]) => title !== null).length);
  // A unit that is incomplete, sold or taken off takes no result from a reply, so its reply is not even read.
  const read = CELLS.filter(([status]) => ["Active", "Pending", "Hold"].includes(status));
  expect(w.machine.requests, "read twice").toHaveLength(read.length);
});

scene("E1 · một lần đọc cho mọi người và mọi màn", 420_000, async (page, w, browser) => {
  const a = await seller(w, 1, "S1.01-0905");
  const theirs = await w.unit(w.E, "S2.05-1508", [a.contactId], { price: 4_200_000_000 });
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  const id = await said(w, a, "Căn S1.01-0905 để 4 tỷ 1 nhé em");
  await enter(page, w.D.email);
  await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing was suggested");
  await expect(offer(page)).toContainText("Máy đoán từ tin này · S1.01-0905");
  // Under the very message it was read from.
  await expect(offerUnder(page, "để 4 tỷ 1"), "under another message").toBeVisible();

  const second = await page.context().newPage();
  await offered(second, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "the second screen shows nothing");
  const theirPage = await another(browser, page, w.E.email);
  await openInbox(theirPage, a);
  await expect(entryOf(theirPage, "để 4 tỷ 1")).toBeVisible();
  await nothingOffered(theirPage, w, "other keeper's listing leaked");
  const toE = await askDoor(theirPage, id);
  expect(toE.status, toE.text).toBe(200);
  expect(toE.text, "other keeper's listing leaked").not.toContain(a.listing);
  expect(theirs).toBeTruthy();
  await page.reload();
  await expect(offer(page)).toBeVisible({ timeout: LOOKED_MS });
  expect(w.machine.requests, "read twice").toHaveLength(1);
});

scene("E1 · năm tin rời một lần đọc, và lời lịch sự không đổi gì", 420_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"], "vậy 4 tỷ": ["PriceLowered", "4 tỷ"] });
  const first = "Chào em";
  w.zalo.message({ from: a.user, text: first });
  await until(async () => (await w.entries(a.contactId)).length === 1, "message lost", LOOKED_MS);
  await enter(page, w.D.email, a);
  await expect(entryOf(page, first)).toBeVisible();
  // Read to its end before: what comes now, five lines with the conversation open, is one reading of its own.
  await ended(w, await talkOf(w, a.user), "none", "never read");
  expect(w.machine.requests).toHaveLength(1);
  const from = performance.now();
  for (const line of ["Chị nghĩ rồi", "em ạ", "căn này", "để 4 tỷ 1", "nhé"]) {
    if (line !== "Chị nghĩ rồi") await sleep(2_500);
    w.zalo.message({ from: a.user, text: line });
  }
  expect(performance.now() - from, "not five lines within fifteen seconds").toBeLessThan(15_000);
  await expect(offer(page), "nothing was suggested").toContainText("Hạ giá: 4,2 tỷ còn 4,1 tỷ", {
    timeout: LOOKED_MS,
  });
  expect(w.machine.requests, "read twice").toHaveLength(2);

  await send(page, "Dạ em cảm ơn");
  w.zalo.message({ from: a.user, text: "ok em" });
  await expect(entryOf(page, "ok em")).toBeVisible({ timeout: LOOKED_MS });
  await sleep(22_000);
  await w.asked(2);
  await expect(offer(page), "a courtesy took the suggestion away").toBeVisible();
  await expect(offerUnder(page, "nhé"), "under another message").toBeVisible();
  expect(w.machine.requests, "read twice").toHaveLength(2);

  // Second thoughts take the price back: the suggestion on the screen goes, and none takes its place.
  w.zalo.message({ from: a.user, text: "để chị nghĩ lại" });
  await expect(offer(page), "an old suggestion stayed").toHaveCount(0, { timeout: LOOKED_MS });
  await expect(entryOf(page, "để chị nghĩ lại")).toBeVisible({ timeout: LOOKED_MS });
  await ended(w, await talkOf(w, a.user), "none", "never read");
  await expect(offer(page), "an old suggestion stayed").toHaveCount(0);

  // «ok» to a price the brokerage named is not the owner's own price: the old suggestion goes, and none takes its place.
  await send(page, "Dạ vâng");
  w.zalo.message({ from: a.user, text: "Thôi vẫn để 4 tỷ 1" });
  await expect(offerUnder(page, "Thôi vẫn để 4 tỷ 1"), "nothing was suggested").toBeVisible({
    timeout: LOOKED_MS,
  });
  await send(page, "Vậy 4 tỷ nhé chị?");
  w.zalo.message({ from: a.user, text: "ok" });
  await expect(offer(page), "an old suggestion stayed").toHaveCount(0, { timeout: LOOKED_MS });
  await sleep(22_000);
  await w.asked(2);
  await expect(offer(page), "suggested from a bare «ok»").toHaveCount(0);
  await expect(button(page, RECORD)).toHaveCount(0);
});
