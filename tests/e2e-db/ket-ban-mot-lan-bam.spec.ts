// Row ZL-4 (so-co-zalo-va-ket-ban, eval E3), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// one press sends one invitation, to the person the writer is looking at, whatever happens meanwhile.
import { randomUUID } from "node:crypto";

import { expect, test, type Page } from "@playwright/test";

import { CODE_IMAGE } from "../support/fake-zalo-server";
import { signInWithCode } from "./dang-nhap-vai";
import { another, door } from "./hop-thu-san";
import {
  greet,
  greeting,
  inResult,
  INVITE,
  look,
  lookUp,
  MARK,
  NOT_FRIEND,
  openContact,
  openContacts,
  openUnit,
  panel,
  part,
  peopleWorld,
  pressOnceRead,
  result,
  SEND,
  sendAsItIs,
  SOON,
} from "./ket-ban-san";

const DAY_FULL = "Hôm nay sàn đã hết lượt mời kết bạn.";
const WORDS = "Chào chị, em xin kết bạn ạ.";
const PICTURE = "https://chuoi-anh.zdn.vn/a.png";
const at = peopleWorld();

for (const place of ["the unit", "the contacts"] as const)
  test(`an owner with two numbers: a colleague finds the other person while one writes in ${place}, and the invitation still goes to the one on the screen`, async ({
    page,
    browser,
  }) => {
    const [first, second] = place === "the unit" ? ["81", "82"] : ["86", "87"];
    const who = await at.person(Number(first), at.w.D, [`09000000${second}`]);
    const theirs = await at.w.unit(at.w.E, `MAU-04${second}`, [who.contact]);
    at.w.zalo.addPerson({
      ...{ user: `nguoi-${second}`, phone: `09000000${second}` },
      ...{ name: `[Tên] Zalo ${second}`, relation: "none" },
    });
    await signInWithCode(page, at.w.D.email);
    await lookUp(page, who);
    if (place === "the contacts") await openContact(page, who.name);
    await inResult(page, INVITE).click();
    await greeting(page).fill(WORDS);

    const colleague = await another(browser, page, at.w.E.email);
    await findOther(colleague, theirs, second!);
    await colleague.context().close();
    // The list of the contacts reads itself again when the page comes back in front.
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await at.w.asked(1);

    await expect(greeting(page), "receiver changed while writing").toHaveValue(WORDS);
    await expect(result(page)).toContainText(NOT_FRIEND);
    if (place === "the unit") await expect(result(page)).toContainText(who.zalo);
    await pressOnceRead(inResult(page, SEND));
    await expect(result(page)).toContainText(MARK, SOON);
    expect(
      at.asked("ask-friend").map((c) => c["to"]),
      "sent to the other person",
    ).toEqual([who.user]);
  });

/** E types the second number of the owner on a unit of theirs, and finds the other person. */
async function findOther(page: Page, listing: string, n: string): Promise<void> {
  await openUnit(page, listing);
  await part(page).getByRole("button", { name: "Ghi chủ nhà", exact: true }).click();
  await part(page).getByLabel("Số chủ nhà", { exact: true }).fill(`09000000${n}`);
  const typed = part(page).locator('[data-slot="zalo-typed"]');
  await typed.getByRole("button", { name: "Tìm trên Zalo", exact: true }).click();
  await expect(typed).toContainText(`[Tên] Zalo ${n}`, SOON);
}

test("the other person of the owner was invited today: the one found now has their picture and the mark of the other number, no button, and the door refuses", async ({
  page,
  browser,
}) => {
  await page.route("https://*.zdn.vn/**", (route) =>
    route.fulfill({ contentType: "image/png", body: Buffer.from(CODE_IMAGE, "base64") }),
  );
  const who = await at.person(88, at.w.D, ["0900000089"]);
  at.w.zalo.addPerson({
    ...{ user: who.user, phone: who.phone, name: who.zalo },
    ...{ avatarUrl: PICTURE, relation: "none" },
  });
  at.w.zalo.addPerson({
    ...{ user: "nguoi-89", phone: "0900000089" },
    ...{ name: "[Tên] Zalo 89", relation: "none" },
  });
  const theirs = await at.w.unit(at.w.E, "MAU-0489", [who.contact]);
  await signInWithCode(page, at.w.D.email);
  const colleague = await another(browser, page, at.w.E.email);
  await findOther(colleague, theirs, "89");
  await openUnit(colleague, theirs);
  await greet(colleague, WORDS);
  await expect(result(colleague)).toContainText(MARK, SOON);
  await colleague.context().close();

  await openUnit(page, who.listing);
  await look(page);
  await expect(result(page)).toContainText(who.zalo, SOON);
  await expect(result(page).locator("img")).toHaveAttribute("src", PICTURE);
  await expect(result(page)).toContainText(MARK);
  await expect(result(page)).toContainText(`${at.w.E.name}, ở số khác của chủ nhà này.`);
  await expect(inResult(page, INVITE)).toHaveCount(0);
  const [found] = await at.w.rows<{ id: string }>(
    "select id from conversations where company_id = $1 and zalo_user = $2",
    [at.w.companyId, who.user],
  );
  const refused = await door(page, "POST", "/invitations", {
    ...{ requestId: randomUUID(), conversationId: found!.id, greeting: WORDS },
  });
  expect(refused, "invited beside the other person").toMatchObject({
    ...{ status: 409, body: { why: "asked" } },
  });
  expect(at.asked("ask-friend").map((c) => c["to"])).toEqual(["nguoi-89"]);
});

test("the service is killed once the invitation has gone and starts again: still one", async ({
  page,
}) => {
  const who = await at.person(83);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await inResult(page, INVITE).click();
  await greeting(page).fill(WORDS);
  await pressOnceRead(inResult(page, SEND));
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
  await pressOnceRead(inResult(page, SEND));
  await expect(result(page)).toContainText("Chưa rõ lời mời đã đi chưa.", { timeout: 60_000 });
  await expect(greeting(page)).toHaveValue(WORDS);
  expect(lost).toBeGreaterThan(0);
  await page.unroute("**/api/v1/messaging/invitations");
  await sendAsItIs(result(page));
  await expect(result(page)).toContainText(MARK, SOON);
  expect(at.asked("ask-friend"), "two invitations").toHaveLength(1);
  // Another page, and back: the mark is there, and nothing more goes out.
  await openContacts(page);
  await openUnit(page, who.listing);
  await expect(result(page)).toContainText(MARK);
  await expect(inResult(page, INVITE)).toHaveCount(0);
  await at.w.asked(1);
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
  await pressOnceRead(inResult(page, SEND));
  await expect(result(page)).toContainText(DAY_FULL, SOON);
  await expect(greeting(page)).toHaveValue(WORDS);
  await expect(inResult(page, SEND)).toHaveCount(0);
  await openContact(page, who.name);
  await expect(panel(page)).toContainText(DAY_FULL);
  await expect(inResult(page, INVITE)).toHaveCount(0);
  expect(at.asked("ask-friend"), "21st invitation placed").toEqual([]);
});
