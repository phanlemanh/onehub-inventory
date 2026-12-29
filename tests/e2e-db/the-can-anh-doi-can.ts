// A card that is not what the person saw never goes (row ZL-7, E3): the unit changes before the press, or after it and before the
// service takes the message, or before «Gửi lại». The words and the card on the box are the person's and stay.
import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";

import type { ServiceAnswer } from "../../src/modules/messaging/service-protocol";

import { into, type Crew, type Scenes } from "./giao-san";
import { box, door, entryOf, PHONE } from "./hop-thu-san";
import { pressOnceRead } from "./ket-ban-san";
import { allOver } from "./nhan-chu-nha-san";
import {
  attach,
  cardOnBox,
  cardText,
  lastOut,
  ONE,
  pressed,
  readCard,
  refused,
  SEEN,
  sentTo,
  told,
  TWO,
  type Told,
} from "./the-can-anh-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

type Event = {
  happens: (w: Crew, t: Told) => Promise<unknown>;
  undo: (w: Crew, t: Told) => Promise<unknown>;
  before: string;
  after: string;
  /** Kept with the message, out of the closed list of database function unit_card_listing_refusal. */
  why: string;
};
const set =
  (column: string, value: unknown) =>
  (w: Crew, { one }: Told) =>
    w.owner.query(`update listings set ${column} = $2 where id = $1`, [one, value]);
const GONE = "Căn này không gửi được nữa nên tin chưa đi.";
const STOPPED = "Chưa đi: căn không gửi được nữa.";
/** The five things that may happen to a unit, and what is said of each, written by hand from the approved table. */
const EVENTS: Record<string, Event> = {
  "giá đổi": {
    happens: set("list_price", 3_390_000_000),
    undo: set("list_price", 3_250_000_000),
    before: "Căn vừa đổi nên tin chưa đi. Xem lại thẻ rồi bấm «Gửi».",
    after: "Chưa đi: căn vừa đổi.",
    why: "unit-changed",
  },
  "thôi chào": {
    happens: set("standard_status", "Hold"),
    undo: set("standard_status", "Active"),
    before: `${GONE} Không còn đang chào.`,
    after: `${STOPPED} Không còn đang chào.`,
    why: "unit-not-active",
  },
  "thiếu điều kiện": {
    happens: set("legal_status", null),
    undo: set("legal_status", "Sổ hồng"),
    before: `${GONE} Chưa đủ điều kiện gửi.`,
    after: `${STOPPED} Chưa đủ điều kiện gửi.`,
    why: "unit-not-ready",
  },
  "đổi người giữ": {
    happens: (w, { one }) => w.handOver(one, w.E),
    undo: (w, { one }) => w.handOver(one, w.D),
    before: `${GONE} Bạn không còn giữ căn này.`,
    after: `${STOPPED} Bạn không còn giữ căn này.`,
    why: "unit-not-kept",
  },
  "gỡ chủ nhà": {
    happens: (w, { one, a }) => w.disown(one, a.contactId),
    undo: (w, { one, a }) => w.own(one, a.contactId),
    before: `${GONE} Căn không còn là của chủ nhà này.`,
    after: `${STOPPED} Căn không còn là của chủ nhà này.`,
    why: "unit-not-theirs",
  },
};
const PRICE = "giá đổi";

/**
 * A message that was pressed is handed to the service with the very words the person saw, and is asked about again when the service
 * takes it. Beside those words the service is told nothing of the unit, not even why it may not send.
 */
function toldNoMore(answers: string[], pressedWords: string, ofTheUnit: string[]): void {
  const rest = answers.map((text) => {
    const { offers = [], ...answer } = JSON.parse(text) as ServiceAnswer;
    const mine = offers.filter((offer) => "text" in offer && offer.text === pressedWords);
    const ids = mine.map(({ taskId }) => taskId);
    expect(
      (answer.granted ?? []).filter(({ taskId }) => ids.includes(taskId)),
      "sent a card nobody saw",
    ).toEqual([]);
    return JSON.stringify({
      ...answer,
      offers: offers.map((offer) => (mine.includes(offer) ? { ...offer, text: "" } : offer)),
    });
  });
  expect(answers.length, "the service never asked").toBeGreaterThan(0);
  for (const value of ofTheUnit)
    expect(rest.join("\n"), "a value of the unit went to the service").not.toContain(value);
}

/** The menu has this unit to press again. */
async function offered(page: Page): Promise<void> {
  await page.reload();
  await expect(box(page)).toBeVisible();
}

scene("E3 · căn đổi trước lúc bấm: tin không đi, chữ còn nguyên", 420_000, async (page, w) => {
  const t = await told(page, w);
  for (const [what, { happens, undo, before }] of Object.entries(EVENTS)) {
    await attach(page, ONE);
    const seen = await cardText(page).innerText();
    await box(page).fill(`chữ lúc ${what}`);
    await happens(w, t);
    await button(page, "Gửi").click();
    await until(
      async () =>
        sentTo(w, t.a.user).length > 0 ||
        (await page.getByText(before).filter({ visible: true }).count()) > 0,
      `«${before}» was never said`,
    );
    await allOver(w);
    expect(sentTo(w, t.a.user), "sent a card nobody saw").toHaveLength(0);
    await expect(page.getByText(before), what).toBeVisible();
    await expect(box(page), what).toHaveValue(`chữ lúc ${what}`);
    if (what === PRICE) {
      await expect(cardText(page)).toContainText("3,39 tỷ");
      expect(await cardText(page).innerText(), "the old card is still there").not.toBe(seen);
      await button(page, "Bỏ thẻ").click();
    } else await expect(cardOnBox(page), what).toHaveCount(0);
    expect(await lastOut(w, t.a), what).toBeUndefined();
    await undo(w, t);
    await offered(page);
  }

  // Nothing happens to it: what they saw goes, once.
  await attach(page, ONE);
  const seen = await cardText(page).innerText();
  await box(page).fill("không việc nào");
  await button(page, "Gửi").click();
  await until(() => sentTo(w, t.a.user).length === 1, "nothing was sent", SEEN.timeout);
  await allOver(w);
  expect(
    sentTo(w, t.a.user).map((call) => call["text"]),
    "what they saw went more than once",
  ).toEqual([`không việc nào\n\n${seen}`]);

  // What went stays as it went, whatever the unit costs later.
  await set("list_price", 4_100_000_000)(w, t);
  await page.reload();
  await expect(entryOf(page, "không việc nào")).toContainText("3,25 tỷ");
  await expect(entryOf(page, "không việc nào")).not.toContainText("4,1 tỷ");
});

scene(
  "E3 · căn đổi sau lúc bấm mà chưa tới dịch vụ: «Chưa đi», không lời gọi",
  420_000,
  async (page, w) => {
    const t = await told(page, w);
    for (const [what, { happens, undo, after, why }] of Object.entries(EVENTS)) {
      await attach(page, ONE);
      const seen = await cardText(page).innerText();
      const words = `sau lúc bấm ${what}`;
      await box(page).fill(words);
      w.line.cut();
      const heard = w.line.answers.length;
      await button(page, "Gửi").click();
      await expect(entryOf(page, words)).toBeVisible();
      await happens(w, t);
      w.line.restore();
      await until(
        async () => !["sending", undefined, null].includes((await lastOut(w, t.a))?.delivery),
        "the message never came to an end",
        70_000,
      );
      await allOver(w);
      expect(sentTo(w, t.a.user), "sent a card nobody saw").toHaveLength(0);
      await expect(entryOf(page, words), what).toContainText(after, SEEN);
      expect((await lastOut(w, t.a))?.why, what).toBe(why);
      toldNoMore(w.line.answers.slice(heard), `${words}\n\n${seen}`, [
        ...[t.one, ONE, "Sổ hồng", "tỷ", "3,25", "3250000000", "3.250.000.000", "3,39"],
        ...["3390000000", "3.390.000.000", w.D.name, w.E.name, t.a.name, t.a.phone, why],
      ]);
      await undo(w, t);
      await offered(page);
    }
    await attach(page, ONE);
    await box(page).fill("đợi rồi đi");
    w.line.cut();
    await button(page, "Gửi").click();
    await expect(entryOf(page, "đợi rồi đi")).toBeVisible();
    w.line.restore();
    await until(() => sentTo(w, t.a.user).length === 1, "nothing was sent", 70_000);
  },
);

scene("E3 · «Gửi lại» một tin có thẻ", 420_000, async (page, w) => {
  const t = await told(page, w);
  const refused = async (words: string) => {
    w.zalo.answerNext({ refuse: 221 });
    await attach(page, ONE);
    await box(page).fill(words);
    const n = sentTo(w, t.a.user).length;
    await button(page, "Gửi").click();
    await until(() => sentTo(w, t.a.user).length === n + 1, "nothing was sent", SEEN.timeout);
    await expect(entryOf(page, words).getByRole("button", { name: "Gửi lại" })).toBeVisible(SEEN);
  };
  await refused("lần một");
  const first = sentTo(w, t.a.user)[0]!["text"];
  await pressOnceRead(entryOf(page, "lần một").getByRole("button", { name: "Gửi lại" }));
  await until(() => sentTo(w, t.a.user).length === 2, "it was not sent again", SEEN.timeout);
  await allOver(w, 3);
  expect(sentTo(w, t.a.user).map((call) => call["text"])).toEqual([first, first]);

  for (const what of [PRICE, "thôi chào"]) {
    const { happens, undo } = EVENTS[what]!;
    const words = `gửi lại khi ${what}`;
    await refused(words);
    const n = sentTo(w, t.a.user).length;
    await attach(page, TWO);
    const other = await cardText(page).innerText();
    await box(page).fill("đang viết dở");
    await happens(w, t);
    await pressOnceRead(entryOf(page, words).getByRole("button", { name: "Gửi lại" }));
    await until(
      async () =>
        sentTo(w, t.a.user).length > n ||
        (await page.getByText("Căn đã khác lúc soạn tin này. Kèm lại căn rồi gửi.").count()) > 0,
      "nothing was said of the unit",
    );
    await allOver(w);
    expect(sentTo(w, t.a.user), "sent a card nobody saw").toHaveLength(n);
    await expect(entryOf(page, words)).toContainText(
      "Căn đã khác lúc soạn tin này. Kèm lại căn rồi gửi.",
    );
    await expect(box(page)).toHaveValue("đang viết dở");
    await expect(cardText(page)).toHaveText(other);
    await button(page, "Bỏ thẻ").click();
    await box(page).fill("");
    await undo(w, t);
    await offered(page);
  }
});

scene("E3 · căn của đồng nghiệp và của sàn khác như căn không có", 240_000, async (page, w) => {
  const t = await told(page, w);
  const next = await w.neighbour();
  // Written down by somebody of that company: who keeps a contact is a member of its own company.
  const [theirs] = await w.rows<{ id: string }>(
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
     values ($1, '[Tên] chủ nhà bên cạnh', '{Seller}', $2, $2, $3, 'Referral') returning id`,
    [next.companyId, PHONE(31), next.admin.id],
  );
  const beside = await w.unit(next.agent, "SX 01.01", [theirs!.id], { companyId: next.companyId });
  const { digest } = await readCard(page, t.id, t.one);
  const answers = async (listingId: string) => {
    const seen = await door(page, "GET", `/conversations/${t.id}/cards/${listingId}`);
    const sent = await door(
      page,
      "POST",
      `/conversations/${t.id}/messages`,
      pressed({ listingId, digest }, "chữ"),
    );
    return [seen, sent].map(({ status, text }) => ({ status, text }));
  };
  const none = await answers(randomUUID());
  for (const { status } of none) refused(status);
  expect(await answers(t.three), "a colleague's unit is known").toEqual(none);
  expect(await answers(beside), "another company's unit is known").toEqual(none);
  await allOver(w);
  expect(w.calls("send-text")).toHaveLength(0);
});
