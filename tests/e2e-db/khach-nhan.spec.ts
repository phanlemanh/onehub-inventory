// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E5), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: the first words to a buyer who is a friend and never wrote. One press is one call to that one person, without the name
// of who pressed; nobody else is written to first, and nothing goes by itself. The other ways past the button are measured in
// tests/db/khach-nhan.db.test.ts.
import { expect, test, type Page } from "@playwright/test";

import { INBOX_COPY } from "../../src/modules/messaging/ui/inbox/copy";

import { signInWithCode } from "./dang-nhap-vai";
import { box, door, entryOf, honest, openInbox, search, send } from "./hop-thu-san";
import {
  filterZalo,
  inResult,
  INVITE,
  MARK,
  openContacts,
  result,
  sendAsItIs,
  SOON,
} from "./ket-ban-san";
import { buyersWorld, found, FROM, known, SEEN } from "./khach-san";
import { allOver } from "./nhan-chu-nha-san";
import { button } from "./zalo-san";

const UNCLEAR = "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.";
const world = buyersWorld();
const { at } = world;
const sent = () => at.w.calls("send-text").map((call) => [call["to"], call["text"]]);
const written = (contact: string) =>
  at.w.entries(contact).then((lines) => lines.filter((line) => line.kind === "out"));

/** The conversation of a buyer nobody has written to yet: looking them up made it. */
async function talkOf(contact: string): Promise<string> {
  const [talk] = await at.w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1",
    [contact],
  );
  expect(talk, "a buyer who was looked up has no conversation").toBeDefined();
  return talk!.id;
}
const first = (page: Page, talk: string) =>
  door(page, "POST", `/conversations/${talk}/messages`, {
    ...{ requestId: crypto.randomUUID(), text: "[đặt thẳng]" },
  });

test("M is a friend and nothing was said: two quick presses are one message, to M alone, letter for letter, without the name of K", async ({
  page,
}) => {
  const M = await world.buyer(51, world.K, undefined, "friend");
  const other = await world.buyer(52, world.K, undefined, "friend");
  await signInWithCode(page, world.K.email);
  await known(page, M);
  await known(page, other);
  await openInbox(page, { contactId: M.contact });
  await expect(page.getByText(FROM)).toBeVisible(SEEN);
  const words = "Chào chị,  em gửi chị căn hôm trước ạ.\nChị xem giúp em!";
  await box(page).fill(words);
  await button(page, "Gửi").dblclick();
  await expect(entryOf(page, "Chị xem giúp em!")).toContainText("Đã chuyển", SEEN);
  await allOver(at.w);
  expect(sent(), "one press became two messages").toEqual([[M.user, words]]);
  expect(JSON.stringify(at.w.zalo.calls), "the name of who pressed").not.toContain(world.K.name);
  expect(await written(M.contact)).toHaveLength(1);
});

test("not a friend, invited, never looked up: no way to send, the door refuses, and Zalo is not called", async ({
  page,
}) => {
  const [stranger, invited, unknown] = [
    await world.buyer(53, world.K),
    await world.buyer(54, world.K),
    await world.buyer(55, world.K, undefined, "friend"),
  ];
  await signInWithCode(page, world.K.email);
  await known(page, stranger);
  await found(page, invited);
  await inResult(page, INVITE).click();
  await sendAsItIs(result(page));
  await expect(result(page)).toContainText(MARK, SOON);

  for (const who of [stranger, invited]) {
    await openInbox(page, { contactId: who.contact });
    await expect(page.getByText(who.name).first()).toBeVisible(SEEN);
    // What was typed stays in the box of a conversation nobody may write in (row ZL-2): it has no way to send.
    await box(page).fill("[chưa gửi được]");
    await box(page).press("Enter");
    await expect(page.getByText(INBOX_COPY.cannotSend), who.name).toBeVisible();
    await expect(button(page, "Gửi"), `a way to write to ${who.name}`).toHaveCount(0);
    const refused = await first(page, await talkOf(who.contact));
    expect([refused.status, refused.body["why"]], who.name).toEqual([409, "never-wrote"]);
  }
  // A friend of the brokerage, but nobody has asked Zalo: there is no conversation to write in.
  await openInbox(page);
  await search(page).fill(unknown.name);
  await expect(page.getByText(unknown.name).first()).toBeVisible(SEEN);
  await expect(box(page)).toHaveCount(0);
  expect((await first(page, unknown.contact)).status, "a contact taken for a conversation").toBe(
    403,
  );
  await allOver(at.w);
  expect(sent(), "a first message to a non-friend").toEqual([]);
});

test("M wrote first and is not a friend: K answers", async ({ page }) => {
  const M = await world.buyer(56, world.K);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  await world.wrote(M, "[lời của M]");
  await openInbox(page, { contactId: M.contact });
  await send(page, "[lời K trả lời]");
  await expect.poll(sent, SEEN).toEqual([[M.user, "[lời K trả lời]"]]);
});

test("Zalo refuses, stays silent, the service dies after the call: each message says so, and none goes twice", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const M = await world.buyer(57, world.K, undefined, "friend");
  await signInWithCode(page, world.K.email);
  await known(page, M);
  await openInbox(page, { contactId: M.contact });
  // An unclear end is told once the service gives up waiting, which takes longer than a look at the screen.
  const ended = { timeout: 90_000 };

  at.w.zalo.answerNext({ refuse: 221 });
  await send(page, "[bị từ chối]");
  await expect(entryOf(page, "[bị từ chối]")).toContainText(
    "Chưa đi: Zalo từ chối tin này.",
    ended,
  );
  at.w.zalo.answerNext("silence");
  await send(page, "[Zalo im]");
  await expect(entryOf(page, "[Zalo im]")).toContainText(UNCLEAR, ended);

  at.w.zalo.answerNext("silence");
  await send(page, "[chết sau khi gọi]");
  await expect.poll(() => sent().length, SEEN).toBe(3);
  for (let turn = 0; turn < 2; turn += 1) {
    await at.w.kill(at.w.services.at(-1)!);
    at.w.startService();
    await at.w.asked(3);
  }
  await expect(entryOf(page, "[chết sau khi gọi]")).toContainText(UNCLEAR, ended);
  await allOver(at.w);
  expect(
    sent().map(([, text]) => text),
    "sent again by itself",
  ).toEqual(["[bị từ chối]", "[Zalo im]", "[chết sau khi gọi]"]);
  await honest(at.w, M.contact);
});

test("ten quiet minutes, and opening, filtering and sorting the contacts: no task, no call, and no way to write to many", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const M = await world.buyer(58, world.K, undefined, "friend");
  await world.buyer(59, world.K);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  const before = [at.w.zalo.calls.length, (await at.w.tasks()).length];
  await page.clock.install();
  await openInbox(page, { contactId: M.contact });
  await box(page).fill("[viết dở]");
  // Ten minutes of the page's own clock, a minute at a time, while the service goes on asking.
  for (let minute = 0; minute < 10; minute += 1) await page.clock.runFor(60_000);
  await expect(box(page)).toHaveValue("[viết dở]");

  await openContacts(page);
  const head = page.getByRole("columnheader", { name: /Zalo/ });
  await expect(head).toBeVisible();
  await expect(page.getByRole("checkbox"), "contacts to choose several of").toHaveCount(0);
  await filterZalo(page, "Chưa tìm");
  await page.goto("/contacts");
  await head.getByRole("button", { name: /Zalo/ }).first().click();
  await page.getByRole("menuitem", { name: "Tăng dần" }).click();
  await expect(head).toHaveAttribute("aria-sort", "ascending");
  await allOver(at.w);
  expect(
    [at.w.zalo.calls.length, (await at.w.tasks()).length],
    "something went while nobody pressed",
  ).toEqual(before);
});
