// Row ZL-4 (so-co-zalo-va-ket-ban, eval E3), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// one press sends one invitation, to the person the writer is looking at, whatever happens meanwhile.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another } from "./hop-thu-san";
import {
  greeting,
  inResult,
  INVITE,
  lookUp,
  MARK,
  openContact,
  openUnit,
  panel,
  part,
  peopleWorld,
  result,
  SEND,
  SOON,
} from "./ket-ban-san";

const DAY_FULL = "Hôm nay sàn đã hết lượt mời kết bạn.";
const WORDS = "Chào chị, em xin kết bạn ạ.";
const at = peopleWorld();

test("an owner with two numbers: a colleague finds the other person while one writes, and the invitation still goes to the one on the screen", async ({
  page,
  browser,
}) => {
  const who = await at.person(81, at.w.D, ["0900000082"]);
  const theirs = await at.w.unit(at.w.E, "MAU-0482", [who.contact]);
  at.w.zalo.addPerson({
    user: "nguoi-82",
    phone: "0900000082",
    name: "[Tên] Zalo 82",
    relation: "none",
  });
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await inResult(page, INVITE).click();
  await greeting(page).fill(WORDS);

  // E types the second number on a unit of theirs and finds the other person.
  const colleague = await another(browser, page, at.w.E.email);
  await openUnit(colleague, theirs);
  await part(colleague).getByRole("button", { name: "Ghi chủ nhà", exact: true }).click();
  await part(colleague).getByLabel("Số chủ nhà", { exact: true }).fill("0900000082");
  const typed = part(colleague).locator('[data-slot="zalo-typed"]');
  await typed.getByRole("button", { name: "Tìm trên Zalo", exact: true }).click();
  await expect(typed).toContainText("[Tên] Zalo 82", SOON);
  await colleague.context().close();

  await expect(greeting(page), "receiver changed while writing").toHaveValue(WORDS);
  await expect(result(page)).toContainText(who.zalo);
  await inResult(page, SEND).click();
  await expect(result(page)).toContainText(MARK, SOON);
  expect(
    at.asked("ask-friend").map((c) => c["to"]),
    "sent to the other person",
  ).toEqual([who.user]);
});

test("the service is killed once the invitation has gone and starts again: still one", async ({
  page,
}) => {
  const who = await at.person(83);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await inResult(page, INVITE).click();
  await greeting(page).fill(WORDS);
  await inResult(page, SEND).click();
  await expect.poll(() => at.asked("ask-friend").length, SOON).toBe(1);
  await at.w.kill(at.w.services[0]!);
  at.w.startService();
  await at.w.asked(3);
  expect(at.asked("ask-friend"), "two invitations").toHaveLength(1);
});

test("the answer to the press is lost: pressed again with the same words, one invitation", async ({
  page,
}) => {
  const who = await at.person(84);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await inResult(page, INVITE).click();
  await greeting(page).fill(WORDS);
  let lost = 0;
  await page.route("**/api/v1/messaging/invitations", async (route) => {
    // The server has the invitation; what it answered never arrives, nor does any of the next tries of this press.
    await route.fetch();
    lost += 1;
    await route.abort();
  });
  await inResult(page, SEND).click();
  await expect(result(page)).toContainText("Chưa rõ lời mời đã đi chưa.", { timeout: 60_000 });
  await expect(greeting(page)).toHaveValue(WORDS);
  expect(lost).toBeGreaterThan(0);
  await page.unroute("**/api/v1/messaging/invitations");
  await inResult(page, SEND).click();
  await expect(result(page)).toContainText(MARK, SOON);
  expect(at.asked("ask-friend"), "two invitations").toHaveLength(1);
});

test("twenty invitations today: a locked line in place of the button; the twentieth taken while one writes keeps the words", async ({
  page,
}) => {
  const who = await at.person(85);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await inResult(page, INVITE).click();
  await greeting(page).fill(WORDS);
  await at.owner.query(
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
     select $1, c.id, 'x', 'ask-friend', $2, gen_random_uuid(), 'done', now()
       from messaging_channels c, generate_series(1, 20) where c.company_id = $1`,
    [at.w.companyId, at.w.E.id],
  );
  await inResult(page, SEND).click();
  await expect(result(page)).toContainText(DAY_FULL, SOON);
  await expect(greeting(page)).toHaveValue(WORDS);
  await expect(inResult(page, SEND)).toHaveCount(0);
  await openContact(page, who.name);
  await expect(panel(page)).toContainText(DAY_FULL);
  await expect(inResult(page, INVITE)).toHaveCount(0);
  expect(at.asked("ask-friend"), "21st invitation placed").toEqual([]);
});
