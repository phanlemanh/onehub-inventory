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
import { door } from "./hop-thu-san";
import {
  FRIEND,
  greeting,
  INVITE,
  LOOK,
  MARK,
  NOT_FRIEND,
  openContact,
  panel,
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

test("the last look-up of the buyers' share is made in the drawer: the record of another buyer says none is left, and so does the door", async ({
  page,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const [N, next] = [await world.buyer(37, world.K), await world.buyer(38, world.K)];
  // Forty a day for all buyers: thirty-nine were made elsewhere.
  await at.owner.query(
    `with placed as (
       insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, state, ended_at)
       select $1, c.id, 'x', 'find-user', $2, gen_random_uuid(), $3, 'done', now()
         from messaging_channels c, generate_series(1, 39) where c.company_id = $1 returning id)
     insert into messaging_buyer_tasks (task_id, company_id) select id, $1 from placed on conflict do nothing`,
    [at.w.companyId, world.lead.id, next.contact],
  );
  await openContact(page, next.name);
  // Somebody never looked up has it beside the number: the block of the result is for what Zalo said of them.
  const look = panel(page).getByRole("button", { name: LOOK, exact: true });
  await expect(look, "none was left before the drawer").toBeVisible(SOON);
  await openDrawer(page, [unit]);
  await choose(page, N.name);
  await drawer(page).getByRole("button", { name: LOOK, exact: true }).first().click();
  await expect(drawer(page).getByText(NOT_FRIEND)).toBeVisible(SOON);
  await allOver(at.w);

  await openContact(page, next.name);
  await expect(panel(page), "the look-up made in the drawer was not counted").toContainText(
    "Hôm nay đã hết lượt tìm khách trên Zalo.",
    SOON,
  );
  await expect(look).toHaveCount(0);
  const refused = await door(page, "POST", "/lookups/contact", {
    ...{ contactId: next.contact, requestId: crypto.randomUUID() },
  });
  expect([refused.status, refused.body["why"]]).toEqual([409, "buyer-day-full"]);
  await allOver(at.w);
  expect(at.asked("find-user").map((call) => call["phone"])).toEqual([N.phone]);
});

test("the last invitation of the buyers' share is sent from the drawer: the record of another buyer says none is left, and so does the door", async ({
  page,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const [N, next] = [await world.buyer(41, world.K), await world.buyer(42, world.K)];
  // Eight a day for all buyers: seven were sent elsewhere.
  await at.owner.query(
    `with placed as (
       insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, state, ended_at)
       select $1, c.id, 'x', 'ask-friend', $2, gen_random_uuid(), $3, 'done', now()
         from messaging_channels c, generate_series(1, 7) where c.company_id = $1 returning id)
     insert into messaging_buyer_tasks (task_id, company_id) select id, $1 from placed on conflict do nothing`,
    [at.w.companyId, world.lead.id, N.contact],
  );
  await openContact(page, next.name);
  await panel(page).getByRole("button", { name: LOOK, exact: true }).click();
  await expect(panel(page).getByText(NOT_FRIEND)).toBeVisible(SOON);
  const invite = panel(page).getByRole("button", { name: INVITE, exact: true });
  await expect(invite, "none was left before the drawer").toBeVisible();
  await allOver(at.w);

  await openDrawer(page, [unit]);
  await choose(page, N.name);
  await drawer(page).getByRole("button", { name: LOOK, exact: true }).first().click();
  await expect(drawer(page).getByText(NOT_FRIEND)).toBeVisible(SOON);
  await drawer(page).getByRole("button", { name: INVITE, exact: true }).click();
  await expect(greeting(page)).not.toHaveValue("");
  await pressOnceRead(drawer(page).getByRole("button", { name: SEND, exact: true }));
  await expect(drawer(page).getByText(MARK).first()).toBeVisible(SOON);
  await allOver(at.w);

  await openContact(page, next.name);
  await expect(panel(page), "the invitation sent from the drawer was not counted").toContainText(
    "Hôm nay đã hết lượt mời khách kết bạn.",
    SOON,
  );
  await expect(invite).toHaveCount(0);
  const [talk] = await at.w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1",
    [next.contact],
  );
  const refused = await door(page, "POST", "/invitations", {
    ...{ requestId: crypto.randomUUID(), conversationId: talk!.id, greeting: "Chào chị ạ." },
  });
  expect([refused.status, refused.body["why"]]).toEqual([409, "buyer-day-full"]);
  await allOver(at.w);
  expect(at.asked("ask-friend")).toHaveLength(1);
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
