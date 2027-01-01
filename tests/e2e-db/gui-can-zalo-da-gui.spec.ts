// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-7, eval E7), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: «Đã gửi» is what went to buyers. The table of who reads which row after each event is measured in
// tests/db/gui-can-zalo-da-gui.db.test.ts; here a person opens the screen, sorts it, opens a row and goes on from there.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import {
  buyersListed,
  listed,
  openSent,
  record,
  sortBy,
  unitsWorld,
  type Column,
} from "./gui-can-zalo-san";
import { another, entryOf } from "./hop-thu-san";
import { SOON } from "./ket-ban-san";
import { SEEN, TO_AGENT } from "./khach-san";
import { allOver } from "./nhan-chu-nha-san";

const world = unitsWorld();
const { at } = world;
const WORDS = "Em gửi chị mấy căn phù hợp:";

test("K opens «Đã gửi» from the menu: the two messages that went, newest first, sorted and filtered; no link and nothing of a colleague", async ({
  page,
  browser,
}) => {
  const K2 = await world.secondAgent();
  const units = [await world.unit(), await world.unit(4_100_000_000), await world.unit()];
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 31, world.K);
  const M2 = await world.inTouch(page, 32, world.K);
  const toM = await world.send(page, M, units);
  await world.ended(toM.entry, "delivered");
  await world.wrote(M, "[trả lời thứ nhất]");
  await world.wrote(M, "[trả lời thứ hai]");
  at.w.zalo.answerNext({ refuse: 221 });
  const toM2 = await world.send(page, M2, [units[1]!]);
  await world.ended(toM2.entry, "not-sent");
  const colleague = await another(browser, page, K2.email);
  const Q = await world.inTouch(colleague, 33, K2);
  await world.ended((await world.send(colleague, Q, [units[0]!])).entry, "delivered");
  await colleague.context().close();
  // A link of row 16, from before anything could be sent.
  await at.owner.query(
    `insert into share_link (company_id, sender_id, recipient_name, code) values ($1, $2, '[Tên] Link cũ', $3)`,
    [at.w.companyId, world.K.id, "LINKCU".padEnd(22, "x")],
  );

  await page.goto("/");
  await page.locator('[data-slot="sidebar"] a[href="/sent"]').first().click();
  await expect(page).toHaveURL(/\/sent$/);
  await expect(page.locator("h1")).toHaveText("Đã gửi");
  await expect(page.locator("[data-record-open]").first()).toBeVisible(SOON);
  const ofM = {
    ...{ Khách: M.name, "Kết quả": "Đã chuyển", "Khách trả lời": "có giờ", "Gửi lúc": "có giờ" },
    ...{ "Số căn": "3", "Người gửi": world.K.name },
  };
  const ofM2 = {
    ...{ Khách: M2.name, "Kết quả": "Chưa đi", "Khách trả lời": "—", "Gửi lúc": "có giờ" },
    ...{ "Số căn": "1", "Người gửi": world.K.name },
  };
  expect(await listed(page)).toEqual([ofM2, ofM]);
  for (const words of ["Link cũ", Q.name])
    await expect(page.locator("body"), `${words} is on the screen`).not.toContainText(words);

  const up: [Column, string[]][] = [
    ["Khách", [M.name, M2.name]],
    ["Gửi lúc", [M.name, M2.name]],
    ["Số căn", [M2.name, M.name]],
  ];
  for (const [header, order] of up) {
    await sortBy(page, header, "Tăng dần");
    expect(await buyersListed(page), `${header} up`).toEqual(order);
    await sortBy(page, header, "Giảm dần");
    expect(await buyersListed(page), `${header} down`).toEqual([...order].reverse());
  }
  await page
    .getByRole("columnheader", { name: /^Kết quả/ })
    .locator('[data-slot="column-filter"] button')
    .click();
  await page
    .locator('[data-slot="popover-content"]')
    .getByRole("button", { name: /^Chưa đi( ?\d+)?$/ })
    .click();
  await page.keyboard.press("Escape");
  await expect.poll(() => buyersListed(page)).toEqual([M2.name]);
});

test("a row opens the very words Zalo got, each unit by its number, and leads to that conversation; another price changes nothing", async ({
  page,
}) => {
  const units = [await world.unit(), await world.unit(4_100_000_000)];
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 34, world.K);
  // Not in the order they were made: the number is that of the press.
  const sent = await world.send(page, M, [units[1]!, units[0]!], WORDS);
  await world.ended(sent.entry, "delivered");
  await allOver(at.w);
  expect(world.texts()).toEqual([sent.text]);
  await at.owner.query("update listings set list_price = 9900000000 where id = $1", [units[0]!.id]);

  await openSent(page);
  await page.locator(`[data-record-open="${sent.entry}"]`).click();
  await expect(record(page).locator('[data-slot="sent-text"]')).toBeVisible(SOON);
  expect(
    await record(page).locator('[data-slot="sent-text"]').textContent(),
    "not the words Zalo got",
  ).toBe(world.texts()[0]);
  await expect(record(page)).not.toContainText("9,9");
  await expect(record(page).locator('[data-slot="sent-units"] li')).toHaveText([
    `Căn 1: ${units[1]!.code}`,
    `Căn 2: ${units[0]!.code}`,
  ]);
  for (const { code } of units) expect(sent.text, "the buyer was told a code").not.toContain(code);

  await record(page).getByRole("link", { name: "Mở cuộc trò chuyện", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/inbox/${M.contact}`));
  await expect(entryOf(page, WORDS)).toBeVisible(SEEN);
});

test("M goes to K2, then asks to be forgotten: the row goes along, and then there is none", async ({
  page,
  browser,
}) => {
  const K2 = await world.secondAgent();
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 35, world.K);
  const M2 = await world.inTouch(page, 36, world.K);
  for (const to of [M, M2])
    await world.ended((await world.send(page, to, [unit])).entry, "delivered");
  const [next, lead] = [
    await another(browser, page, K2.email),
    await another(browser, page, world.lead.email),
  ];
  await openSent(lead);
  expect(await buyersListed(lead)).toEqual([M2.name, M.name]);

  await world.asLead(TO_AGENT, (by) => [M.contact, K2.id, by]);
  await openSent(page);
  expect(await buyersListed(page), "a row stayed with who sent it").toEqual([M2.name]);
  await openSent(next);
  expect(await buyersListed(next)).toEqual([M.name]);
  expect((await listed(next))[0]!["Người gửi"], "not who pressed").toBe(world.K.name);

  const [contact] = await at.w.rows<{ version: number }>(
    "select version from contacts where id = $1",
    [M.contact],
  );
  const erased = await lead.request.post(`/api/v1/contacts/${M.contact}/erase`, {
    data: {
      version: contact!.version,
      requestedOn: new Date(Date.now() - 86_400_000).toISOString().slice(0, 10),
    },
  });
  expect(erased.status(), await erased.text()).toBe(200);
  await openSent(lead);
  expect(await buyersListed(lead)).toEqual([M2.name]);
  await expect(lead.locator("body")).not.toContainText(M.name);
  await next.goto("/sent");
  await expect(next.getByText("Chưa gửi căn nào qua Zalo của sàn.")).toBeVisible(SOON);
  await expect(next.getByRole("link", { name: "Mở Bảng hàng", exact: true })).toHaveAttribute(
    "href",
    "/inventory",
  );
  for (const other of [next, lead]) await other.context().close();
});
