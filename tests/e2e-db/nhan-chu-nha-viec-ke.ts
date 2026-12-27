// The next task beside the conversation, the filter by it, and the way from a record to the conversation (row ZL-5, E10). The tasks are
// those of Today, one by one; whoever reads a conversation without keeping its unit is told of none.
import { expect, type Locator, type Page } from "@playwright/test";

import { regionReady } from "../e2e/phone-list";
import { pageReady } from "../e2e/sua-trang";
import { give, into, openTalk, pagesOf, rowOfTalk, type Scenes, talkOf } from "./giao-san";
import { entryOf, inboxReady, openInbox, unitsOf } from "./hop-thu-san";
import { panel, pressOnceRead } from "./ket-ban-san";
import {
  call,
  inTime,
  enterToday,
  openToday,
  order,
  ownerOf,
  rowOn,
  SOON,
  wroteBefore,
} from "./nhan-chu-nha-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

const TASKS = "/api/v1/messaging/next-tasks";
const PRICE = "Gọi chỉnh giá";
const WAITING = "Hỏi lại hàng chờ";
const labels = (page: Page) => page.locator('[data-slot="next-task"]').filter({ visible: true });
const filter = (page: Page) => page.locator('[data-slot="task-filter"]').filter({ visible: true });
/** The name says whose conversation it is: two owners of one unit have two. */
const way = (page: Page) => panel(page).getByRole("link", { name: /^Mở Hộp thư · / });
/** Nothing is on its way to the page any more. The block of the owners is drawn after its own reading: before it, no link proves nothing. */
const settled = (page: Page) => page.waitForLoadState("networkidle");
const openUnit = async (page: Page, listing: string) => {
  await page.goto(`/inventory?record=${listing}`);
  await regionReady(page);
  await pageReady(page);
  await expect(panel(page)).toBeVisible();
};
const openContact = async (page: Page, contactId: string) => {
  await page.goto(`/contacts?record=${contactId}`);
  await regionReady(page);
  await pageReady(page);
  await expect(panel(page)).toBeVisible();
};

scene("E10 · việc kế ở Hộp thư là việc của Hôm nay", 600_000, async (page, w, browser) => {
  const { D, F, G, Q } = w;
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const b = await ownerOf(w, "B", 2, "S2 03.11", { status: "Hold" });
  // C keeps a unit nobody asks about today: its price was set a moment ago and confirmed.
  const c = await w.known("C", 3, "S3 07.02");
  await w.owner.query("update listings set last_confirmed_at = now() where id = $1", [c.listing]);
  w.startService();
  await w.connect();
  await wroteBefore(w, a, "chữ của A");
  await wroteBefore(w, b, "chữ của B");
  w.zalo.message({ from: c.user, text: "chữ của C" });
  await expect.poll(async () => (await w.entries(c.contactId)).length, SOON).toBe(1);
  const talk = {
    A: await talkOf(w, a.user),
    B: await talkOf(w, b.user),
    C: await talkOf(w, c.user),
  };
  const pages = await pagesOf(browser, page, { D, G, Q, F });
  Object.values(pages).forEach(inTime);

  await openToday(page);
  expect((await order(page)).sort()).toEqual([a.listing, b.listing].sort());
  const told = (await (await page.request.get(TASKS)).json()) as Record<string, unknown>;
  expect(JSON.stringify(told), "the inbox has another list than Today").toContain(a.listing);
  await openInbox(page);
  await expect(rowOfTalk(page, talk.A).locator('[data-slot="next-task"]')).toHaveText(
    `${PRICE} · SA5 12.08`,
    SOON,
  );
  await expect(rowOfTalk(page, talk.B).locator('[data-slot="next-task"]')).toHaveText(
    `${WAITING} · S2 03.11`,
  );
  await expect(rowOfTalk(page, talk.C).locator('[data-slot="next-task"]')).toHaveCount(0);
  await openInbox(page, a);
  // The name of the fact and its value stand side by side, without a colon.
  await expect(unitsOf(page)).toContainText(new RegExp(`Việc kế\\s*${PRICE}`));

  for (const [name, has, not] of [
    [PRICE, talk.A, [talk.B, talk.C]],
    [WAITING, talk.B, [talk.A, talk.C]],
  ] as const) {
    await openInbox(page);
    await filter(page).click();
    await page.getByRole("menuitemradio", { name, exact: true }).click();
    await expect(filter(page)).toHaveText(`Lọc: ${name}`);
    await expect(rowOfTalk(page, has)).toBeVisible();
    for (const other of not) await expect(rowOfTalk(page, other)).toHaveCount(0);
  }

  // The result of the call settles the task in both places.
  await openToday(page);
  await call(page, a, /Giữ giá/);
  await expect(rowOn(page, a)).toHaveCount(0);
  await openInbox(page);
  await expect(rowOfTalk(page, talk.B).locator('[data-slot="next-task"]')).toBeVisible(SOON);
  await expect(rowOfTalk(page, talk.A).locator('[data-slot="next-task"]')).toHaveCount(0);

  // Whoever reads the conversation without keeping its unit.
  await give(pages.G, w, talk.B, F.id);
  for (const [who, one] of [
    ["G", pages.G],
    ["Q", pages.Q],
    ["F", pages.F],
  ] as const) {
    await openTalk(one, talk.B);
    await expect(entryOf(one, "chữ của B"), `${who} reads it`).toBeVisible(SOON);
    await expect(labels(one), `next task shown to a non-holder: ${who}`).toHaveCount(0);
    await expect(filter(one), `${who}: a filter with nothing in it`).toHaveCount(0);
    await expect(one.getByText("Việc kế"), `next task shown to a non-holder: ${who}`).toHaveCount(
      0,
    );
    const answer = await one.request.get(TASKS);
    expect(answer.status(), `the next tasks do not answer: ${who}`).toBe(200);
    expect(
      (await answer.text()).includes(b.listing),
      `next task shown to a non-holder: ${who}`,
    ).toBe(false);
  }
  // A team lead who keeps a unit too is told of that one alone.
  await w.leads(D, true);
  await openTalk(page, talk.B);
  await expect(labels(page)).toHaveText(`${WAITING} · S2 03.11`, SOON);
});

scene(
  "E10 · từ hồ sơ tới đúng cuộc, theo mã chứ không theo tên",
  600_000,
  async (page, w, browser) => {
    const { D, F, G, Q } = w;
    const a = await ownerOf(w, "Trùng tên", 1, "SA5 12.08");
    const b = await ownerOf(w, "Trùng tên", 2, "S2 03.11");
    const silent = await ownerOf(w, "Chưa có cuộc", 3, "S3 07.02");
    // The two share a name and nothing else.
    Object.assign(b.zalo, { user: "zalo-b" });
    w.startService();
    await w.connect();
    await wroteBefore(w, { ...a, user: "zalo-trùng tên" }, "chữ của người thứ nhất");
    await wroteBefore(w, { ...b, user: "zalo-b" }, "chữ của người thứ hai");
    const pages = await pagesOf(browser, page, { D, G, Q, F });
    Object.values(pages).forEach(inTime);

    for (const one of [pages.D, pages.G])
      for (const [of, words, others] of [
        [a, "chữ của người thứ nhất", "chữ của người thứ hai"],
        [b, "chữ của người thứ hai", "chữ của người thứ nhất"],
      ] as const)
        for (const open of [
          () => openUnit(one, of.listing),
          () => openContact(one, of.contactId),
        ]) {
          await open();
          await way(one).click();
          await inboxReady(one);
          await expect(entryOf(one, words)).toBeVisible(SOON);
          await expect(entryOf(one, others)).toHaveCount(0);
        }

    await openUnit(page, silent.listing);
    await expect(panel(page)).toContainText(silent.name, SOON);
    await settled(page);
    await expect(way(page), "a way to nothing").toHaveCount(0);
    await give(
      pages.G,
      w,
      (
        await w.rows<{ id: string }>("select id from conversations where contact_id = $1", [
          a.contactId,
        ])
      )[0]!.id,
      F.id,
    );
    for (const one of [pages.Q, pages.F]) {
      await openUnit(one, a.listing);
      await settled(one);
      await expect(way(one), "a record leads whoever keeps nothing to a conversation").toHaveCount(
        0,
      );
    }
    // By its own door: the conversations stay, so the channel cannot be laid down anew.
    const off = await pages.Q.request.post("/api/v1/messaging/channel/disconnect", { data: {} });
    expect(off.ok(), await off.text()).toBe(true);
    await w.reaches("disconnected", "the account never disconnected", 30_000);
    await openUnit(page, a.listing);
    await expect(panel(page)).toContainText(a.name, SOON);
    await settled(page);
    await expect(way(page), "a way to an inbox the brokerage has not connected").toHaveCount(0);
  },
);

/** What is typed in a record is never dropped without asking: beside the button in the owners' part, and in the unit's own part. */
scene("E10 · đang gõ dở trong hồ sơ: hỏi trước khi sang Hộp thư", 420_000, async (page, w) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  w.startService();
  await w.connect();
  await wroteBefore(w, a, "chữ của A");
  await enterToday(page, w.D.email);
  const asks = page.getByRole("alertdialog", { name: "Bỏ thay đổi?" });
  const ways: Record<string, () => Promise<Locator>> = {
    "a new owner": async () => {
      await panel(page).getByRole("button", { name: "Ghi chủ nhà", exact: true }).click();
      return panel(page).locator('[data-slot="owner-form"]').getByRole("textbox").first();
    },
    "the unit": async () => {
      await panel(page).locator('[data-slot="record-edit"]').click();
      return page.locator("#record-edit-legalStatus");
    },
  };
  for (const [what, begin] of Object.entries(ways)) {
    await openUnit(page, a.listing);
    await expect(way(page)).toBeVisible(SOON);
    const at = page.url();
    const field = await begin();
    await field.fill("chữ gõ dở");
    await way(page).click();
    await expect(asks, `${what}: left the record unasked`).toBeVisible();
    await asks.getByRole("button", { name: "Ở lại", exact: true }).click();
    await expect(asks).toHaveCount(0);
    await expect(field, `${what}: the words are gone`).toHaveValue("chữ gõ dở");
    expect(page.url()).toBe(at);
    await way(page).click();
    await pressOnceRead(asks.getByRole("button", { name: "Bỏ thay đổi", exact: true }));
    await inboxReady(page);
    await expect(entryOf(page, "chữ của A")).toBeVisible(SOON);
  }
});
