// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E3), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: a buyer is invited from their record, one press for one invitation, with the words on the screen. The days an invitation
// holds are measured in tests/db/khach-moi.db.test.ts.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another, door } from "./hop-thu-san";
import {
  greeting,
  inResult,
  INVITE,
  lookUp,
  MARK,
  NOT_FRIEND,
  openContact,
  pressOnceRead,
  result,
  SEND,
  sendAsItIs,
  SOON,
} from "./ket-ban-san";
import { buyersWorld, found, FROM } from "./khach-san";
import { allOver } from "./nhan-chu-nha-san";

const BUYERS_USED_UP = "Hôm nay đã hết lượt mời khách kết bạn.";
const LOOKS_USED_UP = "Hôm nay đã hết lượt tìm khách trên Zalo.";
const world = buyersWorld();
const { at } = world;
const asked = () => at.asked("ask-friend");

test("the greeting stands ready without a unit code or a name, Enter sends nothing, two quick presses send one, letter for letter", async ({
  page,
}) => {
  const who = await world.buyer(11, world.K);
  await signInWithCode(page, world.K.email);
  await found(page, who);
  await inResult(page, INVITE).click();
  const [company] = await at.w.rows<{ name: string }>("select name from companies where id = $1", [
    at.w.companyId,
  ]);
  const ready = await greeting(page).inputValue();
  expect(ready).toContain(company!.name);
  expect(ready).toContain("Em xin kết bạn để tiện gửi căn");
  for (const told of [world.K.name, "MAU-"]) expect(ready, "greeting tells").not.toContain(told);
  await expect(result(page)).toContainText(FROM);

  const words = "Chào chị,  em gửi chị căn hôm trước ạ.\nChị xem giúp em!";
  await greeting(page).fill(words);
  await greeting(page).press("End");
  await greeting(page).press("Enter");
  await allOver(at.w);
  expect(asked(), "Enter sent it").toHaveLength(0);
  await greeting(page).fill(words);
  await inResult(page, SEND).dblclick();
  await expect(result(page)).toContainText(MARK, SOON);
  await allOver(at.w);
  expect(asked().map((c) => [c["to"], c["greeting"]])).toEqual([[who.user, words]]);
  await expect(result(page)).toContainText(world.K.name);
});

test("K and the team lead press at the same moment: one invitation, and the other reads the mark; the admin reads nothing", async ({
  page,
  browser,
}) => {
  const who = await world.buyer(12, world.K);
  await signInWithCode(page, world.K.email);
  await found(page, who);
  const lead = await another(browser, page, world.lead.email);
  await openContact(lead, who.name);
  await expect(result(lead)).toContainText(NOT_FRIEND);
  for (const reader of [page, lead]) {
    await inResult(reader, INVITE).click();
    await greeting(reader).fill("Chào chị ạ.");
  }
  await Promise.all([page, lead].map((reader) => pressOnceRead(inResult(reader, SEND))));
  for (const reader of [page, lead]) await expect(result(reader)).toContainText(MARK, SOON);
  await allOver(at.w);
  expect(asked(), "two invitations").toHaveLength(1);
  await lead.context().close();

  const admin = await another(browser, page, at.w.people.CompanyAdmin.email);
  // The admin opens no contact at all, and the door behind the mark says no more than that.
  await admin.goto("/contacts");
  await expect(admin.getByRole("heading", { name: "Không đủ quyền" })).toBeVisible();
  const { status, text } = await door(admin, "GET", `/relations/${who.contact}`);
  expect([status, text]).toEqual([403, '{"error":"forbidden"}']);
  await admin.context().close();
});

test("the service is killed once the invitation has gone and starts again twice: still one", async ({
  page,
}) => {
  // Nobody can tell the end of the invitation, and the product gives it up only after a while.
  test.setTimeout(240_000);
  const who = await world.buyer(13, world.K);
  await signInWithCode(page, world.K.email);
  await found(page, who);
  await inResult(page, INVITE).click();
  await sendAsItIs(result(page));
  await expect.poll(() => asked().length, SOON).toBe(1);
  for (let turn = 0; turn < 2; turn += 1) {
    await at.w.kill(at.w.services.at(-1)!);
    at.w.startService();
    await at.w.asked(3);
  }
  await allOver(at.w);
  expect(asked(), "sent again by itself").toHaveLength(1);
});

test("the eighth invitation of a buyer goes and the ninth does not, while an owner is still invited", async ({
  page,
  browser,
}) => {
  const who = await world.buyer(14, world.K);
  const owner = await at.person(15);
  await signInWithCode(page, world.K.email);
  await found(page, who);
  await at.owner.query(
    `with placed as (
       insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, state, ended_at)
       select $1, c.id, 'x', 'ask-friend', $2, gen_random_uuid(), $3, 'done', now()
         from messaging_channels c, generate_series(1, 8) where c.company_id = $1 returning id)
     insert into messaging_buyer_tasks (task_id, company_id) select id, $1 from placed on conflict do nothing`,
    [at.w.companyId, world.lead.id, who.contact],
  );
  await openContact(page, who.name);
  await expect(result(page)).toContainText(BUYERS_USED_UP);
  await expect(result(page)).not.toContainText(LOOKS_USED_UP);
  await expect(inResult(page, INVITE)).toHaveCount(0);
  const [talk] = await at.w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1",
    [who.contact],
  );
  const refused = await door(page, "POST", "/invitations", {
    ...{ requestId: crypto.randomUUID(), conversationId: talk!.id, greeting: "Chào chị ạ." },
  });
  expect([refused.status, refused.body["why"]]).toEqual([409, "buyer-day-full"]);

  const keeper = await another(browser, page, at.w.D.email);
  await lookUp(keeper, owner);
  await inResult(keeper, INVITE).click();
  await sendAsItIs(result(keeper));
  await expect(result(keeper)).toContainText(MARK, SOON);
  await allOver(at.w);
  expect(asked().map((c) => c["to"])).toEqual([owner.user]);
  await keeper.context().close();
});
