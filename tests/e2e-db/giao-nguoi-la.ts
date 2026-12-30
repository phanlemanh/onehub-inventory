// Somebody nobody knows writes, and somebody looks after them (row ZL-3, E6): seen, answered, given, and never named by what Zalo
// says. The thirty days are measured in the database (tests/db/giao-tin-cu.db.test.ts, giao-ai-thay.db.test.ts).
import { randomUUID } from "node:crypto";

import { expect } from "@playwright/test";

import {
  buyer,
  give,
  giveOnScreen,
  hidden,
  into,
  letGo,
  listOf,
  openTalk,
  pagesOf,
  rowOfTalk,
  type Scenes,
  SEEN_MS,
  UNKNOWN,
  writes,
} from "./giao-san";
import { door, entryOf, openInbox, PHONE, send } from "./hop-thu-san";
import { button, seenIn, until } from "./zalo-san";

const NO_SUCH = "Không có cuộc trò chuyện này";
const HELD = "Có tin từ người chưa nhận ra. Gõ tên chủ nhà rồi bấm «Tìm trên Zalo».";
export const SCENES: Scenes = {};
const scene = into(SCENES);

scene("E6 · người lạ hiện, được trả lời, được giao", 420_000, async (page, w, browser) => {
  const { D, F, G } = w;
  // A unit of D, so that D has an inbox of their own to read the banner in.
  await w.known("A", 1, "SA5 12.08");
  const x = hidden(w, "zalo-x", PHONE(9));
  const y = hidden(w, "zalo-y", PHONE(8), "https://zalo.test/chuoi-anh-zalo-y.jpg");
  w.startService();
  await w.connect();
  const pages = await pagesOf(browser, page, { D, F, G });
  await openInbox(page);
  await openInbox(pages.G);
  const held = (on: boolean, why: string) =>
    expect(async () => {
      expect((await door(page, "GET", "/inbox")).body["held"], why).toBe(on);
    }).toPass({ timeout: SEEN_MS });
  await held(false, "held with nobody");

  const wrote = Date.now();
  const id = await writes(w, x.user, "chuoi-cua-x-mot");
  await expect(rowOfTalk(pages.G, id), "not seen within 30 seconds").toBeVisible({
    timeout: SEEN_MS,
  });
  // From the message itself, the reading of their profile included.
  expect(Date.now() - wrote, "not seen within 30 seconds").toBeLessThanOrEqual(SEEN_MS);
  await expect(rowOfTalk(pages.G, id)).toContainText(UNKNOWN);
  await expect(rowOfTalk(pages.G, id)).toContainText("chuoi-cua-x-mot");
  await expect(page.getByText(HELD).first()).toBeVisible({ timeout: SEEN_MS });
  expect(
    (await door(page, "GET", "/inbox")).text,
    "a stranger's words read by an agent",
  ).not.toContain("chuoi-cua-x-mot");
  expect(await listOf(page)).not.toContain(id);
  expect((await door(page, "GET", `/conversations/${id}`)).status).toBe(404);

  await openTalk(pages.G, id);
  await expect(
    pages.G.getByText("Tin này bị xoá sau 30 ngày nếu chưa lưu thành liên hệ.").first(),
  ).toBeVisible();
  await send(pages.G, "tra-loi-nguoi-la");
  await expect(entryOf(pages.G, "tra-loi-nguoi-la")).toContainText("Đã chuyển", {
    timeout: SEEN_MS,
  });
  expect(w.calls("send-text").map(({ to, text }) => ({ to, text }))).toEqual([
    { to: x.user, text: "tra-loi-nguoi-la" },
  ]);

  await giveOnScreen(pages.G, F.name);
  await held(false, "banner stays on for a handled stranger");
  await openInbox(pages.F);
  await rowOfTalk(pages.F, id).click();
  await expect(entryOf(pages.F, "chuoi-cua-x-mot")).toBeVisible();
  expect(
    await writes(w, x.user, "chuoi-cua-x-hai"),
    "the next message made another conversation",
  ).toBe(id);
  await expect(entryOf(pages.F, "chuoi-cua-x-hai")).toBeVisible({ timeout: SEEN_MS });

  await writes(w, y.user, "chuoi-cua-y");
  await held(true, "banner off while a stranger waits");
  const other = (await listOf(pages.G)).find((talk) => talk !== id);
  expect(other).toBeDefined();
  await give(pages.G, w, other!, F.id);
  await held(false, "banner stays on for a handled stranger");
  await give(pages.G, w, id, null);
  await held(true, "banner off while a stranger waits");
  const kept = { requestId: randomUUID(), name: "[Tên] X", phone: PHONE(7), contactType: "Seller" };
  expect(await door(pages.G, "POST", `/conversations/${id}/contact`, kept)).toMatchObject({
    status: 200,
    body: { saved: true },
  });
  await held(false, "banner stays on for a saved stranger");

  // Zalo tells the name to whoever looks the number up, and the product keeps none of it.
  const them = { requestId: randomUUID(), name: "[Tên] Y", phone: y.phone, contactType: "Seller" };
  expect((await door(pages.G, "POST", `/conversations/${other!}/contact`, them)).status).toBe(200);
  const look = { requestId: randomUUID(), conversationId: other! };
  const looked = await door(pages.G, "POST", "/find", look);
  expect(looked.status, looked.text).toBe(200);
  // Searched only once the answer is stored: before that there is nothing to find.
  const stored =
    "select 1 from messaging_tasks where company_id = $1 and kind = 'find-user' and state = 'done'";
  await until(
    async () => (await w.rows(stored, [w.companyId])).length === 1,
    "nobody was looked up",
    SEEN_MS,
  );
  const told = JSON.stringify(w.zalo.answered.map((answer) => answer.said ?? null));
  for (const mark of [`chuoi-ten-zalo-${y.user}`, "chuoi-anh-zalo-y"])
    expect(told, "Zalo never said it, so nothing was measured").toContain(mark);
  for (const name of [`chuoi-ten-zalo-${x.user}`, `chuoi-ten-zalo-${y.user}`, "chuoi-anh-zalo-y"])
    expect(await seenIn(w, name), "a name of Zalo is kept").toEqual([]);
  for (const theirs of [pages.G, pages.F])
    for (const talk of [id, other!]) {
      await openTalk(theirs, talk);
      await expect(
        rowOfTalk(theirs, other!),
        "a page that is not drawn yet says nothing",
      ).toBeVisible();
      // G took it back from F: it leaves the list, and the address of it opens nothing.
      if (theirs === pages.F && talk === id) {
        await expect(rowOfTalk(theirs, id), "taken back and still listed").toHaveCount(0);
        await expect(theirs.getByText(NO_SUCH)).toBeVisible();
      } else await expect(rowOfTalk(theirs, talk)).toBeVisible();
      // The whole page and not its words: a picture is an address nobody reads.
      expect(await theirs.content(), "a name or a picture of Zalo is on the screen").not.toMatch(
        /chuoi-(ten|anh)-zalo/,
      );
    }
});

scene("E6 · khách mua nhắn tới, và ba ca không gửi được", 420_000, async (page, w, browser) => {
  const { G } = w;
  await buyer(w, "Mua", PHONE(6));
  w.zalo.addPerson({ user: "zalo-mua", phone: PHONE(6), shows: PHONE(6) });
  const silent = await w.contact("Im", [PHONE(5)]);
  const listing = await w.unit(w.D, "S3 05.05", [silent]);
  hidden(w, "zalo-im", PHONE(5));
  const moved = await w.known("Doi", 2, "S2 03.11");
  const old = await w.known("Cu", 3, "SA5 12.08");
  for (const unit of [listing, moved.listing, old.listing]) await letGo(w, unit);
  w.startService();
  await w.connect();
  const pages = await pagesOf(browser, page, { G });

  const bought = await writes(w, "zalo-mua", "chuoi-khach-mua");
  await openInbox(page);
  // Row ZL-8a (AC-6): a buyer is recognised by the number they show, like an owner.
  await expect(rowOfTalk(page, bought), "a buyer who wrote is nowhere").toContainText("[Tên] Mua");
  await openTalk(page, bought);
  await send(page, "tra-loi-khach-mua");
  await expect(entryOf(page, "tra-loi-khach-mua")).toContainText("Đã chuyển", { timeout: SEEN_MS });

  const shut = async (id: string, says: string, why: string) => {
    await openTalk(page, id);
    await expect(page.getByText(says).first(), why).toBeVisible({ timeout: SEEN_MS });
    await expect(button(page, "Gửi"), why).toHaveCount(0);
    const calls = w.calls("send-text").length;
    const body = { requestId: randomUUID(), text: `thu-${why}` };
    expect((await door(page, "POST", `/conversations/${id}/messages`, body)).status, why).toBe(409);
    expect(w.calls("send-text"), why).toHaveLength(calls);
  };
  const looked = { requestId: randomUUID(), contactId: silent, phone: 0 };
  expect((await door(page, "POST", "/find", looked)).status).toBe(200);
  await until(
    async () =>
      (await w.rows("select 1 from conversations where contact_id = $1", [silent])).length === 1,
    "the owner was not found",
    SEEN_MS,
  );
  const [never] = await w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1",
    [silent],
  );
  await shut(
    never!.id,
    "Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.",
    "first message to a stranger accepted",
  );

  const second = await writes(w, moved.user, "chuoi-truoc-khi-doi-so");
  await w.renumber(moved.contactId, PHONE(42));
  await shut(second, "Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi.", "number changed");

  const third = await writes(w, old.user, "chuoi-tai-khoan-truoc");
  // Another number is connected only once the session of this one is over: until then nobody is given a code.
  w.zalo.refuse();
  await w.reaches("expired", "the session never ended", SEEN_MS);
  await w.connect("own-2");
  await shut(
    third,
    "Cuộc này thuộc số Zalo trước của sàn. Gọi chủ nhà, hoặc tìm lại trên Zalo.",
    "old account",
  );
  await pages.G.context().close();
});
