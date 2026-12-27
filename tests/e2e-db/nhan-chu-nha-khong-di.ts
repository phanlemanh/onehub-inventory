// A question that does not go (row ZL-5, E7): the row says what is known and never more, the words stay, and nothing is sent again
// until somebody presses. Then who may ask again, which is whoever keeps the unit now.
import { expect, type Page } from "@playwright/test";

import { give, into, pagesOf, type Scenes, talkOf } from "./giao-san";
import { door, entryOf, inboxReady } from "./hop-thu-san";
import { pressOnceRead } from "./ket-ban-san";
import {
  allOver,
  arrived,
  askBox,
  askDoor,
  askedOn,
  askFor,
  ASKS,
  drawer,
  enterToday,
  oneAsk,
  openAsk,
  openToday,
  ownerOf,
  questions,
  rowOn,
  SOON,
  wroteBefore,
} from "./nhan-chu-nha-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);
const UNSURE = "Chưa rõ đã lưu chưa. Chữ bạn viết còn nguyên, bấm lại vẫn chỉ tính một lần.";
const LOST = /Zalo của sàn mất kết nối từ \d\d:\d\d, đang tự nối lại\./;

scene("E7 · Zalo từ chối, không rõ, mất kết nối, hết phiên", 600_000, async (page, w) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const b = await ownerOf(w, "B", 2, "S2 03.11");
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  await wroteBefore(w, b);
  await enterToday(page, w.D.email);
  const sent = (text: string) =>
    w.calls("send-text").filter((call) => call["text"] === text).length;

  w.zalo.answerNext({ refuse: 221 });
  await askFor(page, a, "câu bị từ chối");
  await expect(askedOn(page, a), "marked as sent before the outcome").toHaveText("Chưa đi", SOON);
  await openAsk(page, a);
  await expect(drawer(page)).toContainText("Zalo từ chối tin này.");
  await expect(askBox(page)).toHaveValue("câu bị từ chối");
  await button(page, "Đóng").click();

  w.zalo.answerNext("silence");
  await askFor(page, b, "câu không rõ");
  await expect(askedOn(page, b)).toHaveText("Chưa rõ tin đã đi chưa", { timeout: 60_000 });
  await openAsk(page, b);
  await expect(drawer(page), "the drawer does not say that nobody knows").toContainText(
    "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.",
  );
  await expect(drawer(page), "the words are gone").toContainText("câu không rõ");
  await button(page, "Đóng").click();

  // The connection falls with a question half written: it waits in its box, and nothing leaves when the line is back.
  await openAsk(page, a);
  await askBox(page).fill("viết lúc mất nối");
  w.zalo.drop();
  await until(async () => (await w.row())?.state === "dropped", "the line never fell", 30_000);
  await expect(drawer(page)).toContainText(LOST, SOON);
  await expect(askBox(page), "half-written words lost").toHaveValue("viết lúc mất nối");
  await expect(button(page, "Gửi")).toHaveCount(0);
  const refused = await askDoor(page, a.listing, await oneAsk(w, a.contactId, "bấm lúc mất nối"));
  expect(refused.body.entry?.delivery, JSON.stringify(refused.body)).toBe("not-sent");
  await openToday(page);
  await expect(askedOn(page, a)).toHaveText("Chưa đi");
  await openAsk(page, a);
  await expect(drawer(page)).toContainText(LOST);
  await expect(button(page, "Gửi")).toHaveCount(0);
  w.zalo.restore();
  await w.ready(undefined, 90_000);
  // Whatever waited for the line has gone by now, before the minutes below make it too old to go.
  await allOver(w);
  // Five minutes later still nothing, and the box is open again.
  await w.pass(300);
  await allOver(w, 4);
  for (const text of ["câu bị từ chối", "câu không rõ"])
    expect(sent(text), `${text}: sent again by itself`).toBe(1);
  for (const text of ["bấm lúc mất nối", "viết lúc mất nối"])
    expect(sent(text), "sent when the line came back").toBe(0);
  // Nor was anything asked again that the five minutes then made too old to go.
  expect(
    (await questions(w, a.listing)).map(({ text }) => text),
    "asked again when the line came back",
  ).toEqual(["câu bị từ chối", "bấm lúc mất nối"]);
  await openToday(page);
  await openAsk(page, a);
  await expect(askBox(page)).toHaveValue("bấm lúc mất nối");
  await pressOnceRead(button(page, "Gửi lại"));
  await arrived(w, page, a);
  await allOver(w);
  expect(sent("bấm lúc mất nối")).toBe(1);

  // The session ends while the box is open and before the page hears of it: a press then goes nowhere.
  const LATE = "bấm lúc hết phiên";
  const reads = new RegExp(`${ASKS}/${a.listing}`);
  await openAsk(page, a);
  await askBox(page).fill(LATE);
  const before = await (await page.request.get(`${ASKS}/${a.listing}?owner=${a.contactId}`)).json();
  await page.route(reads, (route) =>
    route.request().method() === "GET" ? route.fulfill({ json: before }) : route.continue(),
  );
  w.zalo.refuse();
  await until(async () => (await w.row())?.state === "expired", "the session never ended", 60_000);
  await button(page, "Gửi").click();
  await expect(askedOn(page, a), "marked as sent before the outcome").toHaveText("Chưa đi", SOON);
  await page.unroute(reads);
  await openToday(page);
  // The question before it did arrive, and that is what the row says of the round; the drawer says what became of the last one.
  await arrived(w, page, a);
  await openAsk(page, a);
  await expect(askBox(page), "the words are gone").toHaveValue(LATE);
  await expect(button(page, "Gửi")).toHaveCount(0);
  await expect(drawer(page)).toContainText(
    `Zalo của sàn đã hết phiên. Nhờ Quản trị sàn ${w.people.CompanyAdmin.name} quét lại mã ở Cài đặt › Zalo của sàn.`,
  );
  await allOver(w);
  expect(sent(LATE), "sent after the session ended").toBe(0);
});

scene(
  "E7 · mất mạng trước và sau khi tới máy chủ: một lần bấm vẫn một tin",
  420_000,
  async (page, w) => {
    const a = await ownerOf(w, "A", 1, "SA5 12.08");
    const b = await ownerOf(w, "B", 2, "S2 03.11");
    w.startService();
    await w.connect();
    await wroteBefore(w, a);
    await wroteBefore(w, b);
    const quiet = w.zalo.calls.length;
    await enterToday(page, w.D.email);
    const door = (listing: string) => `**${ASKS}/${listing}`;

    // Never reaches the server.
    await page.route(door(a.listing), (route) =>
      route.request().method() === "POST" ? route.abort() : route.continue(),
    );
    await openAsk(page, a);
    await askBox(page).fill("câu lúc mất mạng");
    await button(page, "Gửi").click();
    // The page calls for the same press a few times by itself; only then is it for the person to press again.
    await expect(drawer(page)).toContainText(UNSURE, SOON);
    await w.asked(2);
    expect(await questions(w, a.listing), "stored without reaching the server").toEqual([]);
    await expect(askBox(page), "the words are gone").toHaveValue("câu lúc mất mạng");
    await page.unroute(door(a.listing));
    await pressOnceRead(button(page, "Gửi"));
    await arrived(w, page, a);

    // Reaches it, and the answer is lost on the way back; nothing else comes back either, until the network does.
    await openToday(page);
    await openAsk(page, b);
    await askBox(page).fill("câu tới mà không có lời đáp");
    const presses: string[] = [];
    await page.route(`**${ASKS}**`, async (route) => {
      if (route.request().method() === "POST") {
        presses.push((route.request().postDataJSON() as { requestId: string }).requestId);
        await route.fetch();
      }
      await route.abort();
    });
    for (const time of ["first", "again"]) {
      const before = presses.length;
      await pressOnceRead(button(page, "Gửi"));
      await expect.poll(() => presses.length, SOON).toBeGreaterThan(before);
      await expect(drawer(page), `${time}: nobody knows`).toContainText(UNSURE, SOON);
      await expect(askBox(page), "the words are gone").toHaveValue("câu tới mà không có lời đáp");
      await expect(askedOn(page, b)).toHaveText("Chưa rõ tin đã đi chưa");
    }
    expect(new Set(presses).size, "second send for one press").toBe(1);
    // The press gets through before any reading does: the open drawer reads by itself every few seconds, and a reading that finds
    // the message takes the words out of the box, so that there is nothing left to press for.
    await page.route(`**${ASKS}**`, (route) =>
      route.request().method() === "POST" ? route.continue() : route.abort(),
    );
    await pressOnceRead(button(page, "Gửi"));
    await expect(drawer(page)).toHaveCount(0, SOON);
    await page.unroute(`**${ASKS}**`);
    await arrived(w, page, b);
    await allOver(w);
    expect(
      w.zalo.calls.slice(quiet).map((call) => call["text"]),
      "second send for one press",
    ).toEqual(["câu lúc mất mạng", "câu tới mà không có lời đáp"]);
    expect(await questions(w, b.listing)).toHaveLength(1);
  },
);

scene(
  "E7 · mất căn trước lúc tin đi: không gửi, người mới như chưa ai nhắn",
  420_000,
  async (page, w, browser) => {
    const { D, E } = w;
    const a = await ownerOf(w, "A", 1, "SA5 12.08");
    w.startService();
    await w.connect();
    await wroteBefore(w, a);
    const quiet = w.zalo.calls.length;
    const pages = await pagesOf(browser, page, { D, E });
    await openToday(page);
    // The service hears nothing while the unit changes hands.
    w.line.cut();
    await askFor(page, a, "câu của căn vừa chuyển");
    await expect(askedOn(page, a)).toHaveText("Đang gửi");
    await w.handOver(a.listing, E);
    w.line.restore();
    await until(
      async () => (await questions(w, a.listing))[0]?.delivery === "not-sent",
      "the task was never settled",
      90_000,
    );
    expect((await questions(w, a.listing))[0]!.why).toBe("unit-moved");
    await expect(page.getByText(/^Tin chưa đi: bạn không còn giữ căn .+\.$/)).toBeVisible(SOON);
    await expect(rowOn(page, a)).toHaveCount(0, SOON);
    await openToday(pages.E);
    await expect(rowOn(pages.E, a)).toBeVisible();
    await expect(askedOn(pages.E, a)).toHaveCount(0);
    await allOver(w);
    expect(w.zalo.calls.slice(quiet)).toEqual([]);
  },
);

scene("E7 · gửi lại ở Hộp thư: chỉ người đang giữ căn", 600_000, async (page, w, browser) => {
  const { D, E, F, G } = w;
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  await w.unit(D, "S2 03.11", [a.contactId]);
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  const id = await talkOf(w, a.user);
  const pages = await pagesOf(browser, page, { D, E, F, G });
  await give(pages.G, w, id, F.id);
  await openToday(page);
  w.zalo.answerNext({ refuse: 221 });
  await askFor(page, a, "câu chưa đi");
  await expect(askedOn(page, a)).toHaveText("Chưa đi", SOON);
  const [first] = await questions(w, a.listing);
  const calls = () => w.calls("send-text").length;

  const line = (one: Page) => entryOf(one, "câu chưa đi").first();
  const resend = (one: Page) => line(one).getByRole("button", { name: "Gửi lại", exact: true });
  const openTalk = async (one: Page) => {
    await one.goto(`/inbox?conversation=${id}&place=all`);
    await inboxReady(one);
    await expect(line(one)).toBeVisible(SOON);
  };
  /** Whoever reads it and may not ask again: no button, why, and the door says no as well. */
  const cannot = async (one: Page, why: string) => {
    await openTalk(one);
    await expect(resend(one)).toHaveCount(0);
    await expect(line(one)).toContainText(why);
    const before = calls();
    const body = { requestId: crypto.randomUUID(), text: "câu chưa đi", again: first!.id };
    const refused = await door(one, "POST", `/conversations/${id}/messages`, body);
    expect([403, 404, 409], refused.text).toContain(refused.status);
    await allOver(w);
    expect(calls(), "somebody else asked again").toBe(before);
  };
  for (const one of [pages.G, pages.F])
    await cannot(one, `Tin này hỏi về căn của ${D.name}. Để ${D.name} gửi lại.`);

  await w.handOver(a.listing, E);
  await cannot(page, `Tin này hỏi về căn của ${E.name}. Để ${E.name} gửi lại.`);
  await w.owner.query(
    "update listings set list_agent_user_id = null, list_agent_full_name = null where id = $1",
    [a.listing],
  );
  for (const one of [page, pages.G])
    await cannot(one, "Căn này chưa có ai giữ. Nhận căn rồi gửi lại.");

  await w.handOver(a.listing, E);
  await openTalk(pages.E);
  // The line of who else is here moves the button as it comes up, and its pause begins again: it is there before the press.
  await expect(pages.E.getByText(/cũng đang mở cuộc trò chuyện này/)).toBeVisible(SOON);
  await pressOnceRead(resend(pages.E));
  await until(
    async () => (await questions(w, a.listing)).at(-1)?.delivery === "delivered",
    "the unit was lost on the way",
    60_000,
  );
  expect(await questions(w, a.listing), "the new message is not about the unit").toHaveLength(2);
  await openToday(pages.E);
  await expect(askedOn(pages.E, a)).toContainText("chờ chủ nhà");
});
