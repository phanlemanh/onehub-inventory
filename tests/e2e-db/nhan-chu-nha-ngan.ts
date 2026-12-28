// The drawer for an owner nobody can write to yet, the whole way through the service and the fake Zalo (row ZL-5, E2). What each state
// says is held by tests/nhan-chu-nha-chua-nhan.test.tsx; what the door answers in each by tests/db/nhan-chu-nha-*.db.test.ts.
import { expect, type Page } from "@playwright/test";

import { type Crew, into, pagesOf, type Scenes } from "./giao-san";
import {
  allOver,
  arrived,
  askBox,
  askDoor,
  askedOn,
  askFor,
  drawer,
  enterToday,
  kinds,
  LOOK,
  oneAsk,
  openAsk,
  openToday,
  ownerOf,
  questions,
  SOON,
  wroteBefore,
} from "./nhan-chu-nha-san";
import { button } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

const NOT_FRIEND = "Chưa kết bạn với Zalo của sàn.";
const MERGED = "Liên hệ này đã được gộp. Tìm lại trên Zalo bằng số của chủ nhà trước khi gửi.";
const REMINDER = "Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà.";
const look = (page: Page) => drawer(page).getByRole("button", { name: LOOK, exact: true }).click();
const talks = (w: Crew, contactId: string) =>
  w.rows<{ id: string }>("select id from conversations where contact_id = $1", [contactId]);

scene("E2 · mời, họ nhận lời, tìm lại rồi mới nhắn được", 420_000, async (page, w) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  w.startService();
  await w.connect();
  const quiet = w.zalo.calls.length;
  await enterToday(page, w.D.email);
  await openAsk(page, a);
  await allOver(w);
  expect(kinds(w, quiet), "lookup without a press").toEqual([]);
  await expect(askBox(page)).toHaveCount(0);

  await look(page);
  await expect(drawer(page)).toContainText(NOT_FRIEND, SOON);
  await expect(askBox(page)).toHaveCount(0);
  await button(page, "Kết bạn").click();
  await page.getByRole("textbox", { name: "Lời chào" }).fill("Chào chị, em xin kết bạn ạ.");
  await button(page, "Gửi lời mời").click();
  await expect(drawer(page)).toContainText(/Đã mời kết bạn \d\d\/\d\d/, SOON);
  await expect(drawer(page)).toContainText("Họ đồng ý rồi thì tìm lại để nhắn.");
  expect(kinds(w, quiet)).toEqual(["find-user", "ask-friend"]);

  // They accept on their phone. Zalo tells nobody, so nothing changes until somebody looks again.
  a.zalo.relation = "friend";
  await openToday(page);
  await openAsk(page, a);
  await expect(drawer(page)).toContainText("Họ đồng ý rồi thì tìm lại để nhắn.");
  await expect(askBox(page)).toHaveCount(0);
  const early = await askDoor(page, a.listing, await oneAsk(w, a.contactId));
  expect([early.status, early.body.why], "first message to a non-friend accepted").toEqual([
    409,
    "never-wrote",
  ]);

  await look(page);
  await expect(askBox(page), "accepted invite never opens the composer").toBeVisible(SOON);
  await expect(drawer(page).getByRole("button", { name: LOOK, exact: true })).toHaveCount(0);
  await askBox(page).fill("tin đầu tiên");
  await button(page, "Gửi").click();
  await arrived(w, page, a);
  await allOver(w);
  expect(kinds(w, quiet)).toEqual(["find-user", "ask-friend", "find-user", "send-text"]);
  expect(w.calls("send-text").at(-1)).toMatchObject({ to: a.user, text: "tin đầu tiên" });
  expect(await talks(w, a.contactId), "one owner, one conversation").toHaveLength(1);
});

scene(
  "E2 · họ huỷ kết bạn: chưa đi, chữ còn, có lối tìm lại, không tự gửi lại",
  420_000,
  async (page, w) => {
    const a = await ownerOf(w, "A", 1, "SA5 12.08", { relation: "friend" });
    w.startService();
    await w.connect();
    await enterToday(page, w.D.email);
    await openAsk(page, a);
    await look(page);
    await expect(askBox(page)).toBeVisible(SOON);
    a.zalo.relation = "none";
    w.zalo.answerNext({ refuse: 221 });
    await askBox(page).fill("câu bị từ chối");
    await button(page, "Gửi").click();
    await expect(askedOn(page, a)).toContainText("Chưa đi", SOON);
    await openAsk(page, a);
    await expect(askBox(page)).toHaveValue("câu bị từ chối");
    await expect(
      drawer(page).getByRole("button", { name: LOOK, exact: true }),
      "friend without a way on",
    ).toBeVisible();
    await allOver(w, 3);
    expect(w.calls("send-text"), "sent again by itself").toHaveLength(1);
    await look(page);
    await expect(drawer(page)).toContainText(NOT_FRIEND, SOON);
    await expect(askBox(page)).toHaveCount(0);
    await expect(drawer(page), "the words that were written are gone").toContainText(
      "câu bị từ chối",
    );
  },
);

scene(
  "E2 · bạn vừa gộp: khoá, tìm bằng số có từ trước thì mở",
  420_000,
  async (page, w, browser) => {
    const { D, G } = w;
    // Two contacts for one person: A stands on Today with a number nobody looked up, B was found by another and is a friend.
    const a = await ownerOf(w, "A", 1, "SA5 12.08", { relation: "friend" });
    const b = await ownerOf(w, "B", 2, "S2 03.11", { relation: "friend" });
    w.zalo.addPerson({ user: b.user, phone: a.phone, name: "[Tên] Zalo B", relation: "friend" });
    w.startService();
    await w.connect();
    const pages = await pagesOf(browser, page, { D, G });
    await openToday(page);
    await openAsk(page, b);
    await look(page);
    await expect(askBox(page)).toBeVisible(SOON);

    const [{ version }] = (await w.rows<{ version: number }>(
      "select version from contacts where id = $1",
      [a.contactId],
    )) as [{ version: number }];
    const merged = await pages.G.request.post(`/api/v1/contacts/${a.contactId}/merge`, {
      data: { from: b.contactId, version },
    });
    expect(merged.status(), await merged.text()).toBe(200);

    await openToday(page);
    await openAsk(page, a);
    // The drawer has been read by now (openAsk): no box first, then the reason that stands in its place.
    await expect(askBox(page), "merged friend mark opened the composer").toHaveCount(0);
    await expect(drawer(page)).toContainText(MERGED);
    const refused = await askDoor(page, a.listing, await oneAsk(w, a.contactId));
    expect([refused.status, refused.body.why], "drawer and door disagree").toEqual([409, "locked"]);
    expect(w.calls("send-text")).toHaveLength(0);

    await look(page);
    await expect(askBox(page)).toBeVisible(SOON);
    await askBox(page).fill("tin sau khi gộp");
    await button(page, "Gửi").click();
    await arrived(w, page, a);
    await allOver(w);
    expect(w.calls("send-text").map((call) => call["to"])).toEqual([b.user]);
  },
);

scene(
  "E2 · số vào sổ sau tin đầu tiên: câu nhắc tắt ở cả hai nơi",
  420_000,
  async (page, w, browser) => {
    const { D, G } = w;
    w.startService();
    await w.connect();
    w.zalo.message({ from: "zalo-a", text: "Chào sàn, tôi có căn cần bán" });
    await expect
      .poll(
        async () =>
          (await w.rows("select 1 from conversations where company_id = $1", [w.companyId])).length,
        SOON,
      )
      .toBe(1);
    const a = await ownerOf(w, "A", 1, "SA5 12.08");
    const pages = await pagesOf(browser, page, { D, G });
    await openToday(page);
    await openAsk(page, a);
    await look(page);
    await expect(drawer(page), "Today sent without the reminder").toContainText(REMINDER, SOON);
    await expect(askBox(page)).toBeVisible();
    await pages.G.goto(`/inbox/${a.contactId}?place=all`);
    await expect(pages.G.getByText(REMINDER).first()).toBeVisible(SOON);

    await askBox(page).fill("câu đầu của sàn");
    await button(page, "Gửi").click();
    await arrived(w, page, a);
    await openAsk(page, a);
    await expect(drawer(page)).not.toContainText(REMINDER);
    await expect(pages.G.getByText(REMINDER)).toHaveCount(0, SOON);
  },
);

scene("E2 · hai chủ nhà: chữ và tin đổi theo người đang chọn", 300_000, async (page, w) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const b = await ownerOf(w, "B", 2, "S2 03.11");
  await w.own(a.listing, b.contactId);
  w.startService();
  await w.connect();
  await wroteBefore(w, a, "chữ của A");
  await wroteBefore(w, b, "chữ của B");
  const quiet = w.zalo.calls.length;
  await enterToday(page, w.D.email);
  await openAsk(page, a);
  const of = (name: string) => drawer(page).getByRole("tab", { name, exact: true });
  await of(a.name).click();
  await expect(drawer(page)).toContainText("chữ của A");
  // The number was in the book before the first message: nothing to be reminded of.
  await expect(drawer(page), "a reminder about a number of old").not.toContainText(REMINDER);
  await askBox(page).fill("viết cho A");
  await of(b.name).click();
  await expect(drawer(page)).toContainText("chữ của B");
  await expect(drawer(page)).not.toContainText("chữ của A");
  await expect(askBox(page), "draft crossed owners").not.toHaveValue("viết cho A");
  await askBox(page).fill("viết cho B");
  await button(page, "Gửi").click();
  await arrived(w, page, a);
  await allOver(w);
  expect(w.zalo.calls.slice(quiet).map((call) => [call["to"], call["text"]])).toEqual([
    [b.user, "viết cho B"],
  ]);
  expect((await questions(w, a.listing)).map(({ contact }) => contact)).toEqual([b.contactId]);
});

scene(
  "E2 · mở ngăn không tra ai, mời ai, gửi ai; bấm thật thì đếm ra một",
  300_000,
  async (page, w) => {
    const all = [
      await ownerOf(w, "A", 1, "SA5 12.08"),
      await ownerOf(w, "B", 2, "S2 03.11", { relation: "friend" }),
      await ownerOf(w, "C", 3, "S3 07.02", { status: "Hold" }),
    ];
    w.startService();
    await w.connect();
    await wroteBefore(w, all[2]!);
    const quiet = w.zalo.calls.length;
    await enterToday(page, w.D.email);
    for (const of of all) {
      await openAsk(page, of);
      await button(page, "Đóng").click();
      await expect(drawer(page)).toHaveCount(0);
    }
    await allOver(w);
    expect(kinds(w, quiet), "lookup without a press").toEqual([]);
    await askFor(page, all[2]!);
    await arrived(w, page, all[2]!);
    await allOver(w);
    expect(kinds(w, quiet)).toEqual(["send-text"]);
    // The day is counted in lookups: none was taken by opening or by sending.
    expect((await w.tasks("find-user")).length).toBe(0);
  },
);
