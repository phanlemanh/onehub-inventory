// Only who keeps the unit is offered its result and may record it (row ZL-6, E8), through the screen and the doors. The rules by
// row are measured in tests/db/goi-y-tra-loi-{bang,doc,ghi,noi-zl3}.db.test.ts and in db/tests/cach-ly.sql.
import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";

import { pressAnswer } from "../e2e/dung-yen";
import { heldOn } from "../e2e/goi-y-tra-loi-doc-trang";
import { give, hidden, letGo, openTalk, pagesOf, type Scenes, writes } from "./giao-san";
import { door, enter, entryOf, openInbox, PHONE } from "./hop-thu-san";
import {
  askDoor,
  callsOf,
  desk,
  type Desk,
  due,
  LOOKED_MS,
  nothingOffered,
  offer,
  offeredToday,
  onPress,
  openAsk,
  openToday,
  press,
  pressBody,
  RECORD,
  recordDoor,
  said,
  says,
  seller,
  turn,
  ty,
  workOf,
} from "./goi-y-tra-loi-san";
import { button } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);

const lowers = (w: Desk) => w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });

/** The door turns away whoever does not keep the unit, whatever their role and their company: 403, and no word of the unit. */
async function refused(page: Page, talk: string, body: object, who: string) {
  const { status, text } = await recordDoor(page, talk, { ...body, requestId: randomUUID() });
  expect([status, text], `not refused at the door: ${who}`).toEqual([403, '{"error":"forbidden"}']);
}

scene("E8 · sáu loại người không giữ căn", 600_000, async (page, w, browser) => {
  const { D, E, F, G, Q, K } = w;
  const a = await seller(w, 1, "S1.01-0905");
  lowers(w);
  const id = await said(w, a, "Căn để 4 tỷ 1 nhé em");
  const { agent: N, companyId: beside } = await w.neighbour();
  const pages = await pagesOf(browser, page, { G, D, E, F, Q, K, N });
  // The other brokerage reads replies too: with reading off its door says «nothing» to everything, and proves nothing.
  const off = await askDoor(pages.N, id);
  expect(off.text, "the other brokerage learned something").toBe('{"suggestion":null}');
  await turn({ ...w, companyId: beside }, true);
  // Leading a team there as well, N reads every conversation there is: only the company stands between N and this one.
  await w.owner.query(
    "update company_members set roles = '{ListAgent,TeamLead}' where company_id = $1 and user_id = $2",
    [beside, N.id],
  );
  await give(page, w, id, F.id);
  // They look first, so that a call to the machine could only be theirs.
  const others = ["E", "F", "G", "Q", "K", "N"] as const;
  for (const who of ["F", "G", "Q"] as const) {
    await openTalk(pages[who], id);
    await expect(entryOf(pages[who], "để 4 tỷ 1"), who).toBeVisible({ timeout: LOOKED_MS });
    await nothingOffered(pages[who], w, `suggested to a non-keeper: ${who}`);
  }
  // Who may read the conversation is told that it is not theirs to record. A list agent who may not, here or in the other
  // brokerage, finds no such conversation: N answered 403 would mean that the row of this company was seen.
  const answer = { E: 404, F: 403, G: 403, Q: 403, K: 403, N: 404 } as const;
  for (const who of others) {
    const { status, text } = await askDoor(pages[who], id);
    expect(status, `suggested to a non-keeper: ${who} ${text}`).toBe(answer[who]);
  }
  expect(w.machine.requests, "read for somebody who keeps no unit").toEqual([]);

  const body = await pressBody(pages.D, id).catch(async () => {
    await openInbox(pages.D, a);
    await expect(offer(pages.D)).toBeVisible({ timeout: LOOKED_MS });
    return pressBody(pages.D, id);
  });
  for (const who of others) await refused(pages[who], id, body, who);
  // Now that there is something to be shown, nobody of them is shown it either.
  for (const who of others)
    expect((await askDoor(pages[who], id)).status, `suggested to a non-keeper: ${who}`).toBe(
      answer[who],
    );
  // Nor on the screen, by whatever way they come to it; F, G and Q have the conversation itself there.
  for (const who of others) {
    const theirs = pages[who];
    await theirs.goto(`/inbox/${a.contactId}`);
    await theirs.waitForLoadState("networkidle");
    if (answer[who] === 403 && who !== "K") {
      await openTalk(theirs, id);
      await expect(entryOf(theirs, "để 4 tỷ 1"), who).toBeVisible({ timeout: LOOKED_MS });
    }
    await nothingOffered(theirs, w, `suggested to a non-keeper: ${who}`);
    await expect(theirs.locator("body"), who).not.toContainText("Máy đoán");
  }
  expect(await callsOf(w, a.listing)).toEqual([]);
  expect(w.machine.requests).toHaveLength(1);

  await openInbox(pages.D, a);
  await expect(offer(pages.D)).toContainText("Máy đoán", { timeout: LOOKED_MS });
  await pressAnswer(press(pages.D, RECORD));
  await says(pages.D, /Đã ghi cho S1\.01-0905: /);
  expect(await callsOf(w, a.listing)).toHaveLength(1);
});

scene("E8 · ở Hôm nay chỉ người giữ căn thấy gợi ý", 600_000, async (page, w, browser) => {
  const { D, E, F, G, Q, K } = w;
  const a = await seller(w, 1, "S1.01-0905");
  // E keeps another unit of the same owner: the row is theirs, and the words are about a unit of D.
  const ofE = await w.unit(E, "S2.05-1508", [a.contactId], { price: ty(5) });
  await due(w);
  lowers(w);
  const id = await said(w, a, "Căn S1.01-0905 để 4 tỷ 1 nhé em");
  const pages = await pagesOf(browser, page, { D, E, F, G, Q, K });
  await give(pages.G, w, id, F.id);
  // Read first, so that there is something to be shown to whoever should not see it.
  await openToday(pages.D);
  await offeredToday(pages.D, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "keeper is shown nothing on Today");

  for (const who of ["E", "F", "G", "Q", "K"] as const) {
    const theirs = pages[who];
    await openToday(theirs);
    await expect(workOf(theirs, a), `the row of another keeper: ${who}`).toHaveCount(0);
    if (who === "E") {
      await openAsk(theirs, { listing: ofE });
      await expect(entryOf(theirs, "để 4 tỷ 1")).toBeVisible({ timeout: LOOKED_MS });
    }
    await nothingOffered(theirs, w, `suggested to a non-keeper: ${who}`);
    await expect(theirs.locator("body"), who).not.toContainText("Máy đoán");
    const { text } = await door(theirs, "GET", `/asks/${a.listing}?owner=${a.contactId}`);
    expect(text, `another keeper's listing leaked to ${who}`).not.toContain(a.code);
  }
  expect(await callsOf(w, a.listing), "recorded without a press").toEqual([]);
  await pressAnswer(press(pages.D, RECORD));
  await says(pages.D, /Đã ghi cho S1\.01-0905: /);
  expect(await callsOf(w, a.listing)).toHaveLength(1);
});

scene("E8 · được giao cuộc và giữ một trong ba căn", 420_000, async (page, w, browser) => {
  const { D, F, G } = w;
  const a = await seller(w, 1, "S1.01-0905");
  const second = await w.unit(D, "S1.01-1203", [a.contactId], { price: ty(5) });
  const theirs = await w.unit(F, "S1.01-1507", [a.contactId], { price: ty(6) });
  w.reads({ "giữ giá": ["PriceKept"] });
  const id = await said(w, a, "Vẫn giữ giá em nhé");
  const pages = await pagesOf(browser, page, { G, F, D });
  await give(page, w, id, F.id);
  await openTalk(pages.F, id);
  await expect(offer(pages.F)).toBeVisible({ timeout: LOOKED_MS });
  // The owner has units somewhere else, so even the only one of F is chosen by hand.
  expect(await offer(pages.F).getByRole("button").allInnerTexts()).toEqual([
    "Ghi cho S1.01-1507 · 6 tỷ",
    "Bỏ qua",
  ]);
  const ofD = await pressBody(pages.D, id, second);
  await refused(pages.F, id, ofD, "F");
  await refused(pages.F, id, { ...ofD, listingId: a.listing }, "F");
  await pressAnswer(press(pages.F, "Ghi cho S1.01-1507 · 6 tỷ"));
  await says(pages.F, /Đã ghi cho S1\.01-1507: /);
  expect(await callsOf(w, theirs)).toHaveLength(1);
  for (const listing of [a.listing, second])
    expect(await callsOf(w, listing), "recorded on another listing").toEqual([]);
});

scene("E8 · Trưởng nhóm kiêm Đầu chủ giữ căn", 300_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  await w.leads(w.D, true);
  lowers(w);
  await said(w, a, "Căn để 4 tỷ 1 nhé em");
  await enter(page, w.D.email, a);
  await expect(offer(page), "keeper refused by role").toBeVisible({ timeout: LOOKED_MS });
  await pressAnswer(press(page, RECORD));
  await says(page, /Đã ghi cho S1\.01-0905: /, "keeper refused by role");
  expect(await callsOf(w, a.listing), "keeper refused by role").toHaveLength(1);
});

scene("E8 · dòng «Đã ghi» không mang ghi chú hay giá đáy", 600_000, async (page, w, browser) => {
  const { D, E, F, G, Q } = w;
  const NOTE = "chuoi-ghi-chu-cuoc-goi";
  const FLOOR = 3_987_654_321;
  const a = await seller(w, 1, "S1.01-0905");
  await w.unit(E, "S2.05-1508", [a.contactId], { price: ty(5) });
  const [call] = await w.rows<{ id: string }>(
    `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles, called_at)
     values ($1, $2, 'Talked', $3, '{ListAgent}', now() - interval '3 days') returning id`,
    [w.companyId, a.listing, D.id],
  );
  await w.owner.query(
    `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
     values ($1, $2, $3, $4, current_date - 3, $5)`,
    [w.companyId, a.listing, call!.id, FLOOR, D.id],
  );
  lowers(w);
  const id = await said(w, a, "Căn S1.01-0905 để 4 tỷ 1 nhé em");
  const pages = await pagesOf(browser, page, { G, D, E, F, Q });
  await give(page, w, id, F.id);
  await openInbox(pages.D, a);
  await expect(offer(pages.D)).toBeVisible({ timeout: LOOKED_MS });
  const { outcome, price, as: _as, ...of } = await pressBody(pages.D, id, a.listing);
  const change = { field: "call", outcome, listPrice: price, note: NOTE };
  const done = await recordDoor(pages.D, id, { ...of, as: "edited", change });
  expect(done.body, done.text).toHaveProperty("recorded");

  const kept = await Promise.all(
    ["events", "floor-prices"].map(async (what) =>
      (await pages.D.request.get(`/api/v1/listings/${a.listing}/${what}`)).text(),
    ),
  );
  expect(kept.join("\n"), "the note is nowhere to be read").toContain(NOTE);
  expect(kept.join("\n"), "the floor price is nowhere to be read").toContain(String(FLOOR));

  for (const who of ["D", "F", "G", "Q", "E"] as const) {
    await openTalk(pages[who], id);
    await expect(entryOf(pages[who], "để 4 tỷ 1"), who).toBeVisible({ timeout: LOOKED_MS });
    const line = pages[who].getByRole("log").getByText(/Đã ghi cho S1\.01-0905: Hạ giá còn 4,1 tỷ/);
    if (who === "E") await w.asked(1);
    await expect(line, `the line of ${who}`).toHaveCount(who === "E" ? 0 : 1, {
      timeout: LOOKED_MS,
    });
    const told = await door(pages[who], "GET", `/conversations/${id}`);
    const shown = await pages[who].evaluate(() => document.body.innerText);
    for (const text of [told.text, done.text, shown]) {
      expect(text, `call note leaked to ${who}`).not.toContain(NOTE);
      expect(text, `floor price leaked to ${who}`).not.toMatch(/3987654321|3,98|3,99/);
    }
    // Nor in a part of the page that is not drawn; the owner's words say that the page was read at all.
    const held = (await heldOn(pages[who])).join("\n");
    expect(held, `the page of ${who} was not read`).toContain("để 4 tỷ 1");
    expect(held, `call note held on the page of ${who}`).not.toContain(NOTE);
    expect(held, `floor price held on the page of ${who}`).not.toMatch(/3987654321|3,98|3,99/);
    // What the owner wrote names the unit; the answer itself must not.
    if (who === "E") {
      const { entries: _entries, ...rest } = told.body;
      expect(JSON.stringify(rest), "other keeper's listing leaked").not.toContain(a.listing);
      expect(JSON.stringify(rest), "other keeper's listing leaked").not.toContain(a.code);
    }
  }
});

scene("E8 · căn chưa ai giữ", 600_000, async (page, w, browser) => {
  const { D, F, G, Q } = w;
  const a = await seller(w, 1, "S1.01-0905");
  await w.unit(D, "S1.01-1203", [a.contactId], { price: ty(5) });
  await letGo(w, a.listing);
  lowers(w);
  const id = await said(w, a, "Căn để 4 tỷ 1 nhé em");
  const pages = await pagesOf(browser, page, { G, F, Q, D });
  await give(page, w, id, F.id);
  const NOBODY = "Căn S1.01-0905 chưa ai giữ, nên chưa ghi được kết quả từ tin này.";
  const ways = { F: "Nhận căn", G: "Đổi người giữ", Q: null } as const;
  for (const who of ["F", "G", "Q"] as const) {
    const theirs = pages[who];
    await openTalk(theirs, id);
    await says(theirs, NOBODY, `${who} is not told`);
    const log = theirs.getByRole("log");
    for (const way of ["Nhận căn", "Đổi người giữ"])
      await expect(log.getByRole("button", { name: way }), `${who}: ${way}`).toHaveCount(
        ways[who] === way ? 1 : 0,
      );
    await expect(log.getByText("Nhờ Trưởng nhóm chọn người giữ."), who).toHaveCount(
      who === "Q" ? 1 : 0,
    );
    await expect(log.locator("button:disabled, [aria-disabled=true]"), who).toHaveCount(0);
    await expect(offer(theirs), who).toHaveCount(0);
  }
  expect(w.machine.requests, "read for a unit nobody keeps").toEqual([]);
  // D has it read for the unit they keep: with a suggestion that is there, the unit nobody keeps is still nobody's to record.
  const ofD = await pressBody(pages.D, id);
  for (const who of ["D", "F", "G", "Q"] as const)
    await refused(pages[who], id, { ...ofD, listingId: a.listing, price: ty(4.1) }, who);
  expect(await callsOf(w, a.listing), "recorded on a unit nobody keeps").toEqual([]);
  // D keeps another unit of the owner and was not given the conversation.
  const told = await door(pages.D, "GET", `/conversations/${id}`);
  expect(told.status, told.text).toBe(200);
  expect(told.text, "other keeper's listing leaked").not.toContain("S1.01-0905");

  await pressAnswer(button(pages.F, "Nhận căn"));
  await expect(offer(pages.F), "nothing suggested after the claim").toBeVisible({
    timeout: LOOKED_MS,
  });
  await pressAnswer(offer(pages.F).getByRole("button").first());
  await says(pages.F, /Đã ghi cho S1\.01-0905: /);
  expect(await callsOf(w, a.listing)).toHaveLength(1);
});

scene("E8 · người lạ và cuộc đang khoá gửi", 600_000, async (page, w) => {
  const { D } = w;
  const a = await seller(w, 1, "S1.01-0905");
  lowers(w);
  const stranger = hidden(w, "zalo-la", PHONE(9));
  const unknown = await writes(w, stranger.user, "Anh để 4 tỷ 1 nhé");
  const id = await said(w, a, "Căn để 4 tỷ 1 nhé em");
  const lock = (on: boolean) =>
    w.owner.query("update conversations set phone_changed_at = $2 where id = $1", [
      id,
      on ? new Date() : null,
    ]);
  await lock(true);
  await enter(page, D.email, a);
  await expect(entryOf(page, "để 4 tỷ 1")).toBeVisible();
  await nothingOffered(page, w, "suggested in a locked conversation");
  // Leading a team too, D reads the stranger's conversation, and is still one for whom a reply is read.
  await w.leads(D, true);
  await openTalk(page, unknown);
  await expect(entryOf(page, "để 4 tỷ 1")).toBeVisible();
  await nothingOffered(page, w, "suggested for a stranger");
  const asked = await askDoor(page, unknown);
  expect(asked.status, `suggested for a stranger: ${asked.text}`).toBe(404);
  expect(w.machine.requests, "suggested in a locked conversation").toEqual([]);

  await lock(false);
  await openInbox(page, a);
  await expect(offer(page), "nothing suggested once it is open").toBeVisible({
    timeout: LOOKED_MS,
  });
  await onPress(page, async (route) => {
    await lock(true);
    await route.continue();
  });
  await pressAnswer(press(page, RECORD));
  await says(page, "Chưa ghi: cuộc này đang khoá gửi, chưa chắc người nhắn là chủ nhà.");
  expect(await callsOf(w, a.listing), "recorded while locked").toEqual([]);
});
