// Only who keeps the unit is offered its result and may record it (row ZL-6, E8), through the screen and the doors. The rules by
// row are measured in tests/db/goi-y-tra-loi-{bang,doc,ghi,noi-zl3}.db.test.ts and in db/tests/cach-ly.sql.
import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";

import { give, hidden, letGo, openTalk, pagesOf, type Scenes, writes } from "./giao-san";
import { another, door, enter, entryOf, openInbox, PHONE } from "./hop-thu-san";
import {
  askDoor,
  callsOf,
  desk,
  type Desk,
  LOOKED_MS,
  nothingOffered,
  offer,
  onPress,
  press,
  pressBody,
  RECORD,
  recordDoor,
  said,
  says,
  seller,
  turnedAway,
  ty,
} from "./goi-y-tra-loi-san";
import { button } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);

const lowers = (w: Desk) => w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });

/** The door records nothing for them, in whatever way it says so. */
async function refused(page: Page, talk: string, body: object, who: string) {
  const said = await recordDoor(page, talk, { ...body, requestId: randomUUID() });
  const no = turnedAway(said.status) || said.body["notRecorded"] === "not-keeper";
  expect(no, `recorded on another listing by ${who}: ${said.status} ${said.text}`).toBe(true);
}

scene("E8 · sáu loại người không giữ căn", 600_000, async (page, w, browser) => {
  const { D, E, F, G, Q, K } = w;
  const a = await seller(w, 1, "S1.01-0905");
  lowers(w);
  const id = await said(w, a, "Căn để 4 tỷ 1 nhé em");
  const { agent: N } = await w.neighbour();
  const pages = await pagesOf(browser, page, { G, D, E, F, Q, K, N });
  await give(page, w, id, F.id);
  // They look first, so that a call to the machine could only be theirs.
  const others = ["E", "F", "G", "Q", "K", "N"] as const;
  for (const who of ["F", "G", "Q"] as const) {
    await openTalk(pages[who], id);
    await expect(entryOf(pages[who], "để 4 tỷ 1"), who).toBeVisible({ timeout: LOOKED_MS });
    await nothingOffered(pages[who], w, `suggested to a non-keeper: ${who}`);
  }
  for (const who of others) {
    const { status, text } = await askDoor(pages[who], id);
    expect([403, 404], `suggested to a non-keeper: ${who} ${text}`).toContain(status);
  }
  expect(w.machine.requests, "read for somebody who keeps no unit").toEqual([]);

  const body = await pressBody(pages.D, id).catch(async () => {
    await openInbox(pages.D, a);
    await expect(offer(pages.D)).toBeVisible({ timeout: LOOKED_MS });
    return pressBody(pages.D, id);
  });
  for (const who of others) await refused(pages[who], id, body, who);
  expect(await callsOf(w, a.listing)).toEqual([]);
  expect(w.machine.requests).toHaveLength(1);

  await openInbox(pages.D, a);
  await press(pages.D, RECORD).click();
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
  await press(pages.F, "Ghi cho S1.01-1507 · 6 tỷ").click();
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
  await press(page, RECORD).click();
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
  await w.unit(D, "S1.01-1203", [a.contactId], { price: ty(9) });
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
    const press = {
      ...{ suggestionId: randomUUID(), listingId: a.listing, version: 1 },
      ...{ as: "offered", outcome: "PriceLowered", price: ty(4.1) },
    };
    const { status, body, text } = await recordDoor(theirs, id, {
      ...press,
      requestId: randomUUID(),
    });
    expect(turnedAway(status) || "notRecorded" in body, `${who}: ${text}`).toBe(true);
  }
  expect(w.machine.requests, "read for a unit nobody keeps").toEqual([]);
  // D keeps another unit of the owner and was not given the conversation.
  const told = await door(pages.D, "GET", `/conversations/${id}`);
  expect(told.status, told.text).toBe(200);
  expect(told.text, "other keeper's listing leaked").not.toContain("S1.01-0905");

  await button(pages.F, "Nhận căn").click();
  await expect(offer(pages.F), "nothing suggested after the claim").toBeVisible({
    timeout: LOOKED_MS,
  });
  await offer(pages.F).getByRole("button").first().click();
  await says(pages.F, /Đã ghi cho S1\.01-0905: /);
  expect(await callsOf(w, a.listing)).toHaveLength(1);
});

scene("E8 · người lạ và cuộc đang khoá gửi", 600_000, async (page, w, browser) => {
  const { D, G } = w;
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
  const lead = await another(browser, page, G.email);
  await openTalk(lead, unknown);
  await expect(entryOf(lead, "để 4 tỷ 1")).toBeVisible();
  await nothingOffered(lead, w, "suggested for a stranger");
  const asked = await askDoor(lead, unknown);
  expect(turnedAway(asked.status), `${asked.status} ${asked.text}`).toBe(true);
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
  await press(page, RECORD).click();
  await says(page, "Chưa ghi: cuộc này đang khoá gửi, chưa chắc người nhắn là chủ nhà.");
  expect(await callsOf(w, a.listing), "recorded while locked").toEqual([]);
});
