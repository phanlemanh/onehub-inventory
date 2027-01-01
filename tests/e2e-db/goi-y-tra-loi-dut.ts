// One reply gives one record for each unit, whatever is pressed twice, lost on its way or changed meanwhile (row ZL-6, E5), through
// the screen. Presses at the very same moment are measured in the database, in tests/db/goi-y-tra-loi-{bang,ghi}.db.test.ts.
// What comes late to the drawer of Today is in goi-y-tra-loi-hom-nay.ts.
import { expect } from "@playwright/test";

import { answerable, dungYen, pressAnswer } from "../e2e/dung-yen";
import { type Scenes, writes } from "./giao-san";
import { callGone, panel, saveCall } from "../e2e/goi-y-tra-loi-cuoc-goi";
import { box, enter, entryOf, inboxReady, openInbox, rowOf } from "./hop-thu-san";
import {
  callsOf,
  cutPresses,
  desk,
  type Desk,
  edit,
  ended,
  late,
  legalTo,
  LOOKED_MS,
  offer,
  offered,
  onPress,
  press,
  priceTo,
  readAfter,
  READS,
  RECORD,
  RECORDS,
  said,
  says,
  seller,
  ty,
  unitOf,
  untold,
  wordsIn,
} from "./goi-y-tra-loi-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);
const UNSURE = "Chưa rõ đã ghi chưa vì mất mạng. Bấm lại không ghi thành hai lần.";
const RECORDED = (code: string) =>
  new RegExp(`Đã ghi cho ${code.replace(".", "\\.")}: Hạ giá còn 4,1 tỷ`);

/** One owner with one unit, who lowers the price to 4,1 tỷ and names the unit. */
async function lowering(w: Desk, n: number, code: string) {
  const a = await seller(w, n, code);
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, `Căn ${code} để 4 tỷ 1 nhé em`);
  return a;
}
const LOWERED = "Hạ giá: 4,2 tỷ còn 4,1 tỷ";

scene("E5 · bấm đúp và bấm ở hai thẻ", 420_000, async (page, w) => {
  const [a, b] = [await lowering(w, 1, "S1.01-0905"), await lowering(w, 2, "S1.01-0906")];
  await enter(page, w.D.email);
  await offered(page, a, LOWERED, "nothing was suggested");
  await answerable(press(page, RECORD));
  await press(page, RECORD).dblclick();
  await says(page, /Đã ghi cho S1\.01-0905: /);
  expect(await callsOf(w, a.listing), "recorded twice").toHaveLength(1);

  const second = await page.context().newPage();
  for (const tab of [page, second]) await offered(tab, b, LOWERED, "nothing was suggested");
  await Promise.all([page, second].map((tab) => pressAnswer(press(tab, RECORD))));
  for (const tab of [page, second]) await says(tab, /Đã ghi cho S1\.01-0906: /);
  expect(await callsOf(w, b.listing), "recorded twice").toHaveLength(1);
});

scene("E5 · mất mạng sau khi đã ghi rồi «Ghi lại»", 600_000, async (page, w) => {
  const between: [string, string, (a: Awaited<ReturnType<typeof lowering>>) => Promise<unknown>][] =
    [
      ["S1.01-0905", "nothing in between", async () => {}],
      ["S1.01-0906", "the owner wrote again", (a) => writes(w, a.user, "Em xem giúp chị nhé")],
      ["S1.01-0907", "the price moved", (a) => priceTo(page, a.listing, 2, ty(4))],
    ];
  // Each of them twice: «Ghi lại» pressed while the page knows nothing yet of what was recorded, which is when a second line
  // would come easiest, and pressed once the page has read that by itself.
  const cases = between.flatMap(([code, what, meanwhile], n) => [
    { code, what: `${what}, not read again yet`, meanwhile, isRead: false },
    { code: `S1.01-091${n}`, what: `${what}, read again`, meanwhile, isRead: true },
  ]);
  const owners = [];
  for (const [n, { code }] of cases.entries()) owners.push(await lowering(w, n + 1, code));
  await enter(page, w.D.email);
  for (const [n, { code, what, meanwhile, isRead }] of cases.entries()) {
    const a = owners[n]!;
    await offered(page, a, LOWERED, "nothing was suggested");
    const line = await cutPresses(page, true);
    const held = isRead ? null : await untold(page);
    await pressAnswer(press(page, RECORD));
    await says(page, UNSURE);
    expect(await callsOf(w, a.listing), `the server never heard of it: ${what}`).toHaveLength(1);
    await meanwhile(a);
    const calls = (await callsOf(w, a.listing)).length;
    await line.back();
    // The line «Đã ghi» comes by itself, read with the conversation, and a press within the pause after it is dropped, as any press
    // on what has just moved (src/components/candidate/own-press.ts). So it is there first, or cannot come before the press; then
    // what this very press is answered.
    if (held) {
      await held.asked();
      await expect(page.getByRole("log").getByText(RECORDED(code)), what).toHaveCount(0);
    } else await says(page, RECORDED(code), `what was recorded is not read back: ${what}`);
    const [answer] = await Promise.all([
      page.waitForResponse(RECORDS, { timeout: LOOKED_MS }),
      pressAnswer(press(page, "Ghi lại")),
    ]);
    expect(await answer.json(), `said not recorded after recording: ${what}`).toHaveProperty(
      "recorded",
    );
    await expect(press(page, "Ghi lại"), what).toHaveCount(0);
    await says(page, RECORDED(code), `said not recorded after recording: ${what}`);
    await expect(
      page.getByRole("log").getByText("Chưa ghi:"),
      `said not recorded after recording: ${what}`,
    ).toHaveCount(0);
    // Said by the answer to the press alone; read again, it is still one line.
    await held?.tells();
    await expect(
      page.getByRole("log").getByText(RECORDED(code)),
      `said twice: ${what}`,
    ).toHaveCount(1);
    expect(await callsOf(w, a.listing), `recorded twice: ${what}`).toHaveLength(calls);
  }
});

scene("E5 · mất câu trả lời của lần lưu rồi tải lại trang", 420_000, async (page, w) => {
  const stored = await lowering(w, 1, "S1.01-0905");
  const unheard = await lowering(w, 2, "S1.01-0906");
  await enter(page, w.D.email);
  for (const [a, reaches] of [
    [stored, true],
    [unheard, false],
  ] as const) {
    await offered(page, a, LOWERED, "nothing was suggested");
    await edit(page);
    await panel(page).getByRole("textbox", { name: "Giá mới" }).fill("4,15 tỷ");
    const line = await cutPresses(page, reaches);
    await saveCall(page).click();
    await says(page, UNSURE);
    expect(await callsOf(w, a.listing), a.code).toHaveLength(reaches ? 1 : 0);
    await line.back();
    // Until the page has heard what there is to suggest, no button there says nothing.
    const read = page.waitForResponse(READS, { timeout: LOOKED_MS });
    await page.reload();
    await inboxReady(page);
    const { suggestion } = (await (await read).json()) as { suggestion: object | null };
    expect(suggestion !== null, `suggested again: ${a.code}`).toBe(!reaches);
    await dungYen(page);
    if (reaches) {
      await says(page, /Đã ghi cho S1\.01-0905: Hạ giá còn 4,15 tỷ/, "stored, and not said after");
      await expect(press(page, RECORD), "invited to record it again").toHaveCount(0);
    } else {
      await expect(offer(page), "not stored, and not offered again").toContainText(LOWERED, {
        timeout: LOOKED_MS,
      });
      await pressAnswer(press(page, RECORD));
      await says(page, /Đã ghi cho S1\.01-0906: Hạ giá còn 4,1 tỷ/);
    }
    expect(await callsOf(w, a.listing), `recorded twice: ${a.code}`).toHaveLength(1);
  }
});

scene("E5 · mất mạng khi chưa tới máy chủ, rồi có mạng lại", 240_000, async (page, w) => {
  const a = await lowering(w, 1, "S1.01-0905");
  await enter(page, w.D.email);
  await offered(page, a, LOWERED, "nothing was suggested");
  const line = await cutPresses(page, false);
  await pressAnswer(press(page, RECORD));
  await says(page, UNSURE);
  expect(await callsOf(w, a.listing)).toEqual([]);
  await line.back();
  await pressAnswer(press(page, "Ghi lại"));
  await says(page, /Đã ghi cho S1\.01-0905: /);
  expect(await callsOf(w, a.listing), "recorded twice").toHaveLength(1);
});

scene("E5 · đã ghi giữ giá thì bản sửa sau đó không lưu", 300_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "giữ giá": ["PriceKept"] });
  await said(w, a, "Chị vẫn giữ giá nhé");
  await enter(page, w.D.email);
  // The panel stands open on one screen while the other one records, and the answer to that press is lost.
  const second = await page.context().newPage();
  for (const tab of [page, second])
    await offered(tab, a, "Giữ giá 4,2 tỷ", "nothing was suggested");
  await edit(second);
  await cutPresses(page, true);
  await pressAnswer(press(page, RECORD));
  await says(page, UNSURE);

  await panel(second).locator("[data-call-choice=lower]").click();
  await panel(second).getByRole("textbox", { name: "Giá mới" }).fill("4,1 tỷ");
  await saveCall(second).click();
  await says(second, "Đã ghi trước đó: Giữ giá 4,2 tỷ. Bản sửa chưa lưu.");
  await callGone(second);
  expect(await callsOf(w, a.listing), "recorded twice").toEqual([
    { outcome: "PriceKept", source: "ZaloMessage", note: null },
  ]);
  expect(await unitOf(w, a.listing)).toMatchObject({ price: ty(4.2) });
});

scene("E5 · bốn việc xảy ra giữa lúc thấy và lúc ghi", 900_000, async (page, w) => {
  type Told = Awaited<ReturnType<typeof lowering>>;
  const between: [string, string, string, (a: Told) => Promise<unknown>][] = [
    [
      "S1.01-0905",
      "a new message",
      "Chưa ghi: chủ nhà vừa nhắn thêm. Xem tin mới rồi ghi.",
      (a) => writes(w, a.user, "Thôi để chị nghĩ lại"),
    ],
    [
      "S1.01-0906",
      "the price moved",
      "Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.",
      (a) => priceTo(page, a.listing, 1, ty(4.15)),
    ],
    [
      "S1.01-0907",
      "another keeper",
      "Chưa ghi: bạn không còn giữ căn này.",
      (a) => w.handOver(a.listing, w.E),
    ],
    [
      "S1.01-0908",
      "the owner taken off",
      "Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.",
      (a) => w.disown(a.listing, a.contactId),
    ],
  ];
  const owners: Told[] = [];
  for (const [n, [code]] of between.entries()) {
    const a = await lowering(w, n + 1, code);
    // Another unit of the owner stays with D, so that the conversation stays theirs to read.
    await w.unit(w.D, `S9.0${n + 1}-0101`, [a.contactId], { price: ty(9) });
    owners.push(a);
  }
  await enter(page, w.D.email);
  for (const [n, [, what, sentence, meanwhile]] of between.entries()) {
    const a = owners[n]!;
    await offered(page, a, LOWERED, "nothing was suggested");
    // It happens while the press is on its way: the screen cannot have heard of it.
    let calls = -1;
    await onPress(page, async (route) => {
      await meanwhile(a);
      calls = (await callsOf(w, a.listing)).length;
      await route.continue();
    });
    await pressAnswer(press(page, RECORD));
    await says(page, sentence, `recorded on a changed listing: ${what}`);
    expect(await callsOf(w, a.listing), `recorded on a changed listing: ${what}`).toHaveLength(
      calls,
    );
    expect(
      await w.rows("select 1 from owner_reply_records where listing_id = $1", [a.listing]),
      what,
    ).toEqual([]);
  }
});

scene(
  "E5 · căn vừa đổi: giá đổi thì hết gợi ý, sửa chỗ khác thì bấm lại được",
  420_000,
  async (page, w) => {
    const [moved, edited] = [
      await lowering(w, 1, "S1.01-0905"),
      await lowering(w, 2, "S1.01-0906"),
    ];
    await enter(page, w.D.email);
    const records = (listing: string) =>
      w.rows("select 1 from owner_reply_records where listing_id = $1", [listing]);
    /** The unit changes while the press is on its way; gives what the page is told there is to suggest after that. */
    const refusedAfter = async (a: typeof moved, change: () => Promise<void>) => {
      await offered(page, a, LOWERED, "nothing was suggested");
      const told = readAfter(page, change);
      await pressAnswer(press(page, RECORD));
      await says(page, "Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.");
      expect(await records(a.listing), `recorded on a changed listing: ${a.code}`).toEqual([]);
      return (await told).suggestion;
    };

    const gone = await refusedAfter(moved, () => priceTo(page, moved.listing, 1, ty(4.15)));
    expect(gone, "suggested on a price that moved").toBeNull();
    await dungYen(page);
    await expect(offer(page), "suggested on a price that moved").toHaveCount(0);
    expect(await unitOf(w, moved.listing)).toMatchObject({ price: ty(4.15) });

    const back = await refusedAfter(edited, () => legalTo(page, edited.listing, 1));
    expect(back, "not offered again").not.toBeNull();
    await expect(offer(page), "not offered again").toContainText(LOWERED, { timeout: LOOKED_MS });
    await says(page, "Chưa ghi: căn vừa đổi. Xem lại căn rồi ghi.", "the reason went with it");
    await pressAnswer(press(page, RECORD));
    await says(page, /Đã ghi cho S1\.01-0906: Hạ giá còn 4,1 tỷ/);
    await expect(page.getByRole("log").getByText("Chưa ghi:")).toHaveCount(0);
    await expect(offer(page)).toHaveCount(0);
    expect(await callsOf(w, edited.listing), "recorded twice").toHaveLength(1);
    expect(await records(edited.listing), "recorded twice").toHaveLength(1);
    expect(await unitOf(w, edited.listing)).toMatchObject({ price: ty(4.1), version: 3 });
  },
);

scene("E5 · đã ghi rồi chủ nhà đổi ý", 420_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "giữ giá": ["PriceKept"], "bớt còn 4 tỷ": ["PriceLowered", "4 tỷ"] });
  await said(w, a, "Chị vẫn giữ giá nhé");
  await enter(page, w.D.email);
  await offered(page, a, "Giữ giá 4,2 tỷ", "nothing was suggested");
  await pressAnswer(press(page, RECORD));
  await says(page, /Đã ghi cho S1\.01-0905: Giữ giá/);
  // No time is skipped here: the unit has just changed, and an older message would say nothing new of it.
  await writes(w, a.user, "Thôi bớt còn 4 tỷ em nhé");
  await expect(offer(page), "the new reply was not read").toContainText("Hạ giá: 4,2 tỷ còn 4 tỷ", {
    timeout: LOOKED_MS,
  });
  const [first, last] = w.machine.requests.map((request) => wordsIn(request).said);
  expect(first).toEqual(["Chị vẫn giữ giá nhé"]);
  expect(last, "what was recorded is sent again").toEqual(["Thôi bớt còn 4 tỷ em nhé"]);
  expect(w.machine.requests, "read more than once for each reply").toHaveLength(2);
  const talk = JSON.stringify(w.machine.requests[1]!.body.messages);
  expect(talk, "what was recorded is sent again").not.toContain("giữ giá");
});

scene("E5 · lần ghi về muộn không đụng khung đang mở của căn khác", 420_000, async (page, w) => {
  const [a, b] = [await lowering(w, 1, "S1.01-0905"), await lowering(w, 2, "S1.01-0906")];
  await enter(page, w.D.email);
  // Read once before, so that nothing but the press of A is still on its way later.
  await offered(page, b, LOWERED, "nothing was suggested");
  await rowOf(page, a).click();
  // The suggestion of A, not the one of the conversation left a moment ago.
  await expect(offer(page)).toContainText("S1.01-0905", { timeout: LOOKED_MS });
  const recorded = late(page, RECORDS);
  await pressAnswer(press(page, RECORD));
  await expect(press(page, "Đang ghi…")).toBeVisible();
  await rowOf(page, b).click();
  await expect(offer(page)).toContainText("S1.01-0906", { timeout: LOOKED_MS });
  await edit(page);
  const price = panel(page).getByRole("textbox", { name: "Giá mới" });
  await price.fill("4,1");
  await recorded;
  await price.pressSequentially("5 tỷ");
  await w.asked(1);
  await expect(panel(page), "the panel changed with an answer of another unit").toContainText(
    "S1.01-0906",
  );
  await expect(price, "typed words lost").toHaveValue("4,15 tỷ");
  await expect(price, "focus stolen").toBeFocused();
  await saveCall(page).click();
  await says(page, /Đã ghi cho S1\.01-0906: Hạ giá còn 4,15 tỷ/);
  for (const [who, at] of [
    [a, 4.1],
    [b, 4.15],
  ] as const) {
    expect(await callsOf(w, who.listing), who.code).toHaveLength(1);
    expect(await unitOf(w, who.listing), who.code).toMatchObject({ price: ty(at) });
  }
});

scene("E5 · lần đọc và lần ghi về muộn không đụng cuộc đang mở", 420_000, async (page, w) => {
  const a = await lowering(w, 1, "S1.01-0905");
  const b = await seller(w, 2, "S1.01-0906");
  const other = await said(w, b, "Mai chị về tới nhà");
  await enter(page, w.D.email, b);
  await expect(entryOf(page, "Mai chị về")).toBeVisible();
  // B is read to its end first: the answer that is held up below is one of A.
  await ended(w, other, "none", "never read");

  /** Leaves for B while an answer of A is on its way, writes there, and sees nothing of it move. */
  const undisturbed = async (what: string, arrived: Promise<unknown>) => {
    await rowOf(page, b).click();
    await expect(entryOf(page, "Mai chị về")).toBeVisible();
    await box(page).fill("Dạ em");
    await arrived;
    await box(page).pressSequentially(" chờ chị");
    await w.asked(1);
    await expect(box(page), what).toHaveValue("Dạ em chờ chị");
    await expect(box(page), `focus stolen: ${what}`).toBeFocused();
    await expect(entryOf(page, "Mai chị về"), what).toBeVisible();
    await expect(page.locator('[data-slot="reply-block"]'), what).toHaveCount(0);
    await box(page).fill("");
  };

  const read = late(page, READS);
  await rowOf(page, a).click();
  await expect(entryOf(page, "để 4 tỷ 1")).toBeVisible();
  await undisturbed("a late reading", read);

  await rowOf(page, a).click();
  // The suggestion of A, not the one of the conversation left a moment ago.
  await expect(offer(page)).toContainText("S1.01-0905", { timeout: LOOKED_MS });
  const recorded = late(page, RECORDS);
  await pressAnswer(press(page, RECORD));
  await expect(press(page, "Đang ghi…")).toBeVisible();
  await undisturbed("a late press", recorded);
  expect(await callsOf(w, a.listing)).toHaveLength(1);
  await openInbox(page, a);
  await says(page, /Đã ghi cho S1\.01-0905: /);
});
