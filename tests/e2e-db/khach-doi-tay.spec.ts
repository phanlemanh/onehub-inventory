// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E7), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: a buyer goes to another agent, is taken out of the book, or is made one with another contact while somebody
// writes to them. The twelve ways at four moments are measured in tests/db/khach-doi-tay.db.test.ts.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another, box, door, entryOf, openInbox, send } from "./hop-thu-san";
import { buyersWorld, known, MERGED, REMOVED, SEEN, TO_AGENT } from "./khach-san";
import { allOver } from "./nhan-chu-nha-san";
import { button } from "./zalo-san";

const NO_LONGER_READ = "Bạn không còn xem được cuộc trò chuyện này.";
const world = buyersWorld();
const { at } = world;
const sent = () => at.w.calls("send-text").map((call) => call["text"]);

test("K writes to M when M goes to K2: K reads nothing any more and can copy the words, K2 reads every line", async ({
  page,
  browser,
}) => {
  const K2 = await world.secondAgent();
  const M = await world.buyer(41, world.K);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  const talk = await world.wrote(M, "[lời đầu của M]");
  await openInbox(page, { contactId: M.contact });
  await send(page, "[lời K trả lời]");
  await expect.poll(sent, SEEN).toEqual(["[lời K trả lời]"]);
  await box(page).fill("[lời K viết dở]");

  await world.asLead(TO_AGENT, (lead) => [M.contact, K2.id, lead]);
  await expect(page.getByText(NO_LONGER_READ)).toBeVisible(SEEN);
  await expect(page.getByText("[lời đầu của M]")).toHaveCount(0);
  await expect(page.getByText("chủ nhà")).toHaveCount(0);
  await expect(page.locator("textarea[readonly]")).toHaveValue("[lời K viết dở]");
  const late = async (id: string) => {
    const answer = await door(page, "POST", `/conversations/${id}/messages`, {
      ...{ requestId: crypto.randomUUID(), text: "[lời K gửi muộn]" },
    });
    return `${answer.status} ${answer.text}`;
  };
  expect(await late(talk)).toBe('403 {"error":"forbidden"}');
  expect(await late(crypto.randomUUID()), "K is told that there is a conversation").toBe(
    await late(talk),
  );

  const next = await another(browser, page, K2.email);
  await openInbox(next, { contactId: M.contact });
  for (const line of ["[lời đầu của M]", "[lời K trả lời]"])
    await expect(entryOf(next, line)).toBeVisible(SEEN);
  await allOver(at.w);
  expect(sent(), "something went after the change").toEqual(["[lời K trả lời]"]);
  await next.context().close();
});

test("a message is stopped by a merge while K keeps M: «Chưa đi.», no other reason, and «Gửi lại» sends it once", async ({
  page,
}) => {
  const M = await world.buyer(42, world.K);
  const twin = await world.buyer(43, world.K);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  await world.wrote(M, "[lời của M]");
  await openInbox(page, { contactId: M.contact });
  // Nobody takes the task while the service is gone, so that it still waits when the contact changes.
  await at.w.kill(at.w.services.at(-1)!);
  await send(page, "[lời chưa đi]");
  await world.asLead(MERGED, (lead) => [twin.contact, M.contact, lead]);
  const line = entryOf(page, "[lời chưa đi]");
  // The merge stops the task at once; it is said when the service is back and asks for what waits.
  at.w.startService();
  await expect(line).toContainText("Chưa đi.", SEEN);
  await expect(line).not.toContainText("chủ nhà");
  await allOver(at.w, 3);
  expect(sent(), "it went by itself").toEqual([]);
  await line.getByRole("button", { name: "Gửi lại", exact: true }).click();
  await expect.poll(sent, SEEN).toEqual(["[lời chưa đi]"]);
  await allOver(at.w);
  expect(sent(), "«Gửi lại» sent it twice").toEqual(["[lời chưa đi]"]);
});

test("M is taken out of the book: K, the team lead and the admin read no line", async ({
  page,
  browser,
}) => {
  const M = await world.buyer(44, world.K);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  const talk = await world.wrote(M, "[lời của M đã gỡ]");
  await openInbox(page, { contactId: M.contact });
  await expect(entryOf(page, "[lời của M đã gỡ]")).toBeVisible(SEEN);
  await world.asLead(REMOVED, (lead) => [M.contact, lead]);
  await expect(page.getByText(NO_LONGER_READ)).toBeVisible(SEEN);
  await expect(button(page, "Gửi")).toHaveCount(0);
  const readers = [page];
  for (const { email } of [world.lead, at.w.people.CompanyAdmin])
    readers.push(await another(browser, page, email));
  for (const reader of readers)
    for (const path of [`/inbox/${M.contact}`, `/inbox?conversation=${talk}`, "/inbox"])
      expect((await door(reader, "GET", path)).text, `${path} tells`).not.toContain("đã gỡ");
  const [{ kept }] = (await at.w.rows<{ kept: number }>(
    "select count(*)::int as kept from conversation_entries where conversation_id = $1",
    [talk],
  )) as [{ kept: number }];
  expect(kept, "the lines were thrown away").toBeGreaterThan(0);
  for (const reader of readers.slice(1)) await reader.context().close();
});
