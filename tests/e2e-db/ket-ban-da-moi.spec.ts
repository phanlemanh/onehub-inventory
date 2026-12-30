// Row ZL-4 (so-co-zalo-va-ket-ban, eval E4), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// one invitation, read by everybody who keeps a unit of the owner, and tied to the person it went to.
import { expect, test } from "@playwright/test";

import { readFirst } from "../e2e/dung-yen";
import { signInWithCode } from "./dang-nhap-vai";
import { another, door } from "./hop-thu-san";
import {
  cell,
  FRIEND,
  greet,
  greeting,
  INVITE,
  inResult,
  look,
  lookUp,
  MARK,
  NOT_FRIEND,
  NUMBER_CHANGED,
  openContact,
  openContacts,
  openUnit,
  peopleWorld,
  result,
  SEND,
  SOON,
} from "./ket-ban-san";

const at = peopleWorld();

test("A invited: A and B read the same mark with the day and A's name, on both screens, and nobody looks up again", async ({
  page,
  browser,
}) => {
  const who = await at.person(51);
  const theirs = await at.w.unit(at.w.E, "MAU-0451", [who.contact]);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);

  const colleague = await another(browser, page, at.w.E.email);
  for (const [reader, unit] of [
    [page, who.listing],
    [colleague, theirs],
  ] as const) {
    await openUnit(reader, unit);
    await expect(result(reader)).toContainText(MARK);
    await expect(result(reader)).toContainText(at.w.D.name);
    await expect(result(reader).getByRole("button")).toHaveCount(0);
    await openContact(reader, who.name);
    await expect(cell(reader, "Đã mời")).toHaveCount(1);
    await expect(result(reader)).toContainText(MARK);
    await expect(result(reader)).toContainText(at.w.D.name);
    await expect(reader.locator("body")).not.toContainText(who.zalo);
  }
  expect(at.asked("find-user"), "looked up again by itself").toHaveLength(1);
  await colleague.context().close();
});

test("A and B send at the same moment, one on each screen: one invitation, and both read who sent it", async ({
  page,
  browser,
}) => {
  const who = await at.person(52);
  await at.w.unit(at.w.E, "MAU-0452", [who.contact]);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  const colleague = await another(browser, page, at.w.E.email);
  await openContact(colleague, who.name);
  await expect(result(colleague)).toContainText(NOT_FRIEND);
  for (const reader of [page, colleague]) {
    await inResult(reader, INVITE).click();
    await greeting(reader).fill("Chào chị, em xin kết bạn ạ.");
  }
  // «Gửi lời mời» may come up under the press on «Kết bạn»: any sooner is still that press. Then both press at once.
  await Promise.all([page, colleague].map(readFirst));
  await Promise.all([page, colleague].map((reader) => inResult(reader, SEND).click()));
  for (const reader of [page, colleague]) await expect(result(reader)).toContainText(MARK, SOON);
  expect(at.asked("ask-friend"), "two invitations").toHaveLength(1);
  await colleague.context().close();
});

test("the number changes: the mark goes, the old person cannot be invited, and the new number leads to the new person", async ({
  page,
}) => {
  const who = await at.person(53);
  at.w.zalo.addPerson({
    user: "nguoi-54",
    phone: "0900000054",
    name: "[Tên] Zalo 54",
    relation: "none",
  });
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);
  const [old] = await at.w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1",
    [who.contact],
  );

  await at.w.renumber(who.contact, "0900000054");
  await openUnit(page, who.listing);
  await expect(result(page)).toContainText(NUMBER_CHANGED);
  await expect(inResult(page, INVITE)).toHaveCount(0);
  const refused = await door(page, "POST", "/invitations", {
    requestId: crypto.randomUUID(),
    conversationId: old!.id,
    greeting: "Chào chị ạ.",
  });
  expect(refused, "sent to the old number").toMatchObject({
    ...{ status: 409, body: { why: "number-changed" } },
  });
  expect(at.asked("ask-friend")).toHaveLength(1);

  await openContacts(page);
  await expect(cell(page, "Chưa tìm")).toHaveCount(1);
  await openUnit(page, who.listing);
  await look(page);
  await expect(result(page)).toContainText("[Tên] Zalo 54", SOON);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);
  expect(at.asked("ask-friend").map((c) => c["to"])).toEqual(["nguoi-53", "nguoi-54"]);
});

test("the number was mistyped, looked up and invited, then put right and wrong again: the right person is found, and the mark comes back with the old number", async ({
  page,
}) => {
  const who = await at.person(56);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);
  await at.w.renumber(who.contact, "0900000057");
  await openUnit(page, who.listing);
  await expect(result(page)).toContainText(NUMBER_CHANGED);
  await at.w.renumber(who.contact, who.phone);
  await openUnit(page, who.listing);
  await look(page);
  await expect(result(page), "the mark did not come back").toContainText(MARK, SOON);
  await expect(inResult(page, INVITE)).toHaveCount(0);
  await openContacts(page);
  await expect(cell(page, "Đã mời")).toHaveCount(1);
  expect(at.asked("ask-friend"), "two invitations").toHaveLength(1);
});

test("A closes the page before the end is known, and B reads each of the three ends", async ({
  page,
  browser,
}) => {
  await signInWithCode(page, at.w.D.email);
  const colleague = await another(browser, page, at.w.E.email);
  for (const [n, how, says] of [
    [58, { lateMs: 3_000 }, MARK],
    [59, { refuse: 215 }, NOT_FRIEND],
    [60, "silence", "Chưa rõ lời mời đã đi chưa."],
  ] as const) {
    const who = await at.person(n);
    const theirs = await at.w.unit(at.w.E, `MAU-04${n}`, [who.contact]);
    await lookUp(page, who);
    at.w.zalo.answerNext(how);
    const pressed = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.url().endsWith("/invitations"),
    );
    await greet(page);
    expect((await pressed).status()).toBe(200);
    await page.goto("about:blank");
    await expect.poll(() => at.asked("ask-friend").at(-1)?.["to"], SOON).toBe(who.user);
    if (how === "silence") await at.w.pass(61);
    await openUnit(colleague, theirs);
    await expect(result(colleague), `${n}`).toContainText(says, { timeout: 20_000 });
    const marked = /Đã mời/.test(await result(colleague).innerText());
    expect(marked, `${n}: the mark`).toBe(n === 58);
    await expect(inResult(colleague, INVITE)).toHaveCount(n === 59 ? 1 : 0);
  }
  expect(at.asked("ask-friend"), "sent again by itself").toHaveLength(3);
  await colleague.context().close();
});

test("the brokerage's own number changes: the old mark locks nobody, and connecting the old number brings it back", async ({
  page,
}) => {
  const who = await at.person(55);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);

  /** The session ends, and the admin scans the code with this phone. */
  const scanWith = async (account: string) => {
    at.w.zalo.refuse();
    await at.w.reaches("expired", "the session never ended", 30_000);
    await at.w.connect(account);
  };
  await scanWith("own-2");
  // On the other account this person is somebody Zalo has been asked nothing about.
  await openUnit(page, who.listing);
  await expect(page.locator('[data-slot="record-owner"]')).not.toContainText("Đã mời kết bạn");
  await look(page);
  await expect(result(page)).toContainText(who.zalo, SOON);

  await scanWith("own-1");
  await openUnit(page, who.listing);
  await expect(result(page)).toContainText(MARK);
  await expect(page.locator("body")).not.toContainText(FRIEND);
  expect(at.asked("ask-friend")).toHaveLength(1);
});
