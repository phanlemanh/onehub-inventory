// The owner answers and Today says so (row ZL-5, E6), on a real clock and without a reload. What an answer says of the unit is for a
// person to read: nothing of the unit changes by itself.
import { expect, type Page } from "@playwright/test";

import { into, type Scenes } from "./giao-san";
import { box, door } from "./hop-thu-san";
import {
  allOver,
  arrived,
  ASKS,
  askedOn,
  askFor,
  drawer,
  dueToday,
  enterToday,
  openAsk,
  openToday,
  order,
  ownerOf,
  questions,
  said,
  SOON,
  writeOn,
  wroteBefore,
} from "./nhan-chu-nha-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);
/** What the criterion allows from the owner's press to the row. */
const MINUTE = { timeout: 60_000 };
const sameLoad = (page: Page) =>
  page.evaluate(() => (window as unknown as { sameLoad?: true }).sameLoad === true);

scene(
  "E6 · trả lời hiện trong một phút, không tải lại, căn không đổi",
  420_000,
  async (page, w) => {
    const a = await ownerOf(w, "A", 1, "SA5 12.08");
    const b = await ownerOf(w, "B", 2, "S2 03.11");
    w.startService();
    await w.connect();
    await wroteBefore(w, a, "tin có trước lúc hỏi");
    const unit = async () =>
      (
        await w.rows<{ all: string }>("select l::text as all from listings l where id = $1", [
          a.listing,
        ])
      )[0]!.all;
    await enterToday(page, w.D.email);
    await expect(askedOn(page, a), "old message counted as reply").toHaveCount(0);
    await askFor(page, a);
    await arrived(w, page, a);
    await expect(askedOn(page, a), "old message counted as reply").toContainText("chờ chủ nhà");
    // More than one round of asking (use-asks.ts, 15 s and the way there and back): the press is still on its way when the page plans
    // its next reading, and that one more reading would bring the answer to a page that has stopped asking.
    await page.waitForTimeout(20_000);
    await page.evaluate(() => void Object.assign(window, { sameLoad: true }));
    const before = await unit();

    const at = Date.now();
    w.zalo.message({ from: a.user, text: "Vẫn giá cũ em nhé." });
    await expect(askedOn(page, a), "no answer after a minute, without a reload").toHaveText(
      "Chủ nhà đã trả lời · Vẫn giá cũ em nhé.",
      MINUTE,
    );
    expect(Date.now() - at, "the answer took longer than a minute").toBeLessThanOrEqual(60_000);
    expect((await order(page))[0], "an answer stands first").toBe(a.listing);
    w.zalo.message({ from: a.user, text: "Mà chị bớt 50 triệu." });
    await expect(askedOn(page, a), "the newest answer is told").toHaveText(
      "Chủ nhà đã trả lời · Mà chị bớt 50 triệu.",
      MINUTE,
    );
    expect(await sameLoad(page), "the page was loaded again").toBe(true);
    expect(await unit(), "an answer changed the unit").toBe(before);

    // The drawer and the inbox hold the same messages.
    await openAsk(page, a);
    for (const text of ["tin có trước lúc hỏi", "Vẫn giá cũ em nhé.", "Mà chị bớt 50 triệu."])
      await expect(said(page)).toContainText(text);
    const inDrawer = (await (await page.request.get(`${ASKS}/${a.listing}`)).json()) as {
      talk: { conversationId: string; entries: { id: string }[] };
    };
    const inInbox = await door(page, "GET", `/conversations/${inDrawer.talk.conversationId}`);
    const ids = (of: unknown) => (of as { id: string }[]).map(({ id }) => id);
    expect(ids(inDrawer.talk.entries)).toEqual(ids(inInbox.body["entries"]));
    await page.goto(`/inbox/${a.contactId}`);
    await expect(box(page)).toBeVisible();
    await openToday(page);
    await expect(askedOn(page, b)).toHaveCount(0);
  },
);

scene(
  "E6 · ảnh, hai chủ nhà, lần hỏi sau bị từ chối, hai căn cùng hỏi",
  420_000,
  async (page, w) => {
    const a = await ownerOf(w, "A", 1, "SA5 12.08");
    const b = await ownerOf(w, "B", 2, "S2 03.11");
    await w.own(a.listing, b.contactId);
    const c = await ownerOf(w, "C", 3, "S3 07.02");
    const second = await w.unit(w.D, "S3 08.02", [c.contactId]);
    w.startService();
    await w.connect();
    for (const one of [a, b, c]) await wroteBefore(w, one);
    await enterToday(page, w.D.email);

    // A was asked first, then B; A answers.
    const ask = async (name: string, text: string) => {
      await writeOn(page, a).click();
      await drawer(page).getByRole("tab", { name, exact: true }).click();
      await drawer(page).getByRole("textbox", { name: "Tin nhắn", exact: true }).fill(text);
      await page.getByRole("button", { name: "Gửi", exact: true }).click();
      await expect(drawer(page)).toHaveCount(0);
      await arrived(w, page, a);
    };
    await ask(a.name, "hỏi A");
    await ask(b.name, "hỏi B");
    // The mark of A would hide a question to B that never went.
    await expect
      .poll(async () => (await questions(w, a.listing)).map((q) => [q.contact, q.delivery]), SOON)
      .toEqual([
        [a.contactId, "delivered"],
        [b.contactId, "delivered"],
      ]);
    w.zalo.message({ from: a.user, text: "Tôi A đây" });
    await expect(askedOn(page, a), "earlier owner reply hidden").toHaveText(
      `Chủ nhà đã trả lời · ${a.name}: Tôi A đây`,
      MINUTE,
    );

    // A later question that Zalo refuses does not hide it.
    w.zalo.answerNext({ refuse: 221 });
    await writeOn(page, a).click();
    await drawer(page).getByRole("tab", { name: b.name, exact: true }).click();
    await drawer(page)
      .getByRole("textbox", { name: "Tin nhắn", exact: true })
      .fill("hỏi B lần nữa");
    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect.poll(() => w.zalo.answered.at(-1)!.how, SOON).toEqual({ refuse: 221 });
    await allOver(w);
    await openToday(page);
    await expect(askedOn(page, a)).toContainText("Tôi A đây");

    // Two units asked of one owner: a picture comes, both rows tell it, and the drawer says that nobody knows which it is about.
    await dueToday(w, second);
    await openToday(page);
    await askFor(page, c, "hỏi căn thứ nhất");
    await askFor(page, { listing: second, name: c.name }, "hỏi căn thứ hai");
    await arrived(w, page, c);
    await arrived(w, page, { listing: second });
    w.zalo.message({ from: c.user, kind: "photo" });
    for (const listing of [c.listing, second])
      await expect(askedOn(page, { listing })).toHaveText(
        /^Chủ nhà đã trả lời · Chủ nhà gửi ảnh\.$/,
        MINUTE,
      );
    await openAsk(page, c);
    await expect(drawer(page)).toContainText(
      "Bạn còn hỏi người này về căn khác. Zalo không cho biết câu trả lời là về căn nào.",
    );
  },
);
