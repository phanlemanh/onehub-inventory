// The card of a unit in a message to its owner (row ZL-7, E1 and E2, SP-3, SP-4): what goes to Zalo is what the person saw and what
// «Gửi cho khách» of the inventory says, one press is one message to that owner alone, and a note never carries a card.
import { randomUUID } from "node:crypto";

import { expect } from "@playwright/test";

import { into, type Scenes } from "./giao-san";
import { box, door, entryOf, noteBox, openInbox, tab } from "./hop-thu-san";
import { allOver } from "./nhan-chu-nha-san";
import {
  attach,
  cardOnBox,
  cardRead,
  cardText,
  codeOf,
  customerText,
  fillIn,
  lastOut,
  ONE,
  pressed,
  productLogs,
  readCard,
  SEEN,
  sentTo,
  told,
  TWO,
} from "./the-can-anh-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

scene(
  "E1 · thẻ trùng chữ «Gửi cho khách», không trường nội bộ nào đi",
  300_000,
  async (page, w) => {
    const { a, id, one, two } = await told(page, w);
    const internal = await fillIn(w, one, a);
    await openInbox(page, a);
    const code = await codeOf(page, id, one);
    const forCustomer = await customerText(page, one);
    expect(forCustomer, "no text for a customer").toBeTruthy();

    await attach(page, code);
    await box(page).fill("Em gửi chị căn này ạ");
    await button(page, "Gửi").click();
    await until(() => sentTo(w, a.user).length === 1, "nothing was sent", SEEN.timeout);
    const text = String(sentTo(w, a.user)[0]!["text"]);
    const [words, card] = [
      text.slice(0, text.indexOf("\n\n")),
      text.slice(text.indexOf("\n\n") + 2),
    ];
    expect(words).toBe("Em gửi chị căn này ạ");

    // The internal words first: a card with one of them is not merely another text.
    const answers = w.line.answers.join("\n");
    expect(answers, "the message was never handed over").toContain("Em gửi chị căn này ạ");
    // The inbox and the inventory each have a name of their own for the unit; both end in its number.
    const number = code.split(/[\s.-]/).at(-1)!;
    expect(number, "a unit without a number").toMatch(/^\d{3,}$/);
    expect(text, "internal field in card").not.toContain(number);
    for (const word of [code, ...internal]) {
      expect(text, "internal field in card").not.toContain(word);
      expect(answers, "internal field in what the service hears").not.toContain(word);
    }
    const logs = [w.output(), ...productLogs()];
    for (const word of [...internal.filter((of) => of.startsWith("chuoi-")), a.phone, card])
      for (const log of logs) expect(log, "a word in the log").not.toContain(word);
    expect(card, "not the text of «Gửi cho khách»").toBe(forCustomer);
    for (const field of [
      "Căn hộ",
      "2 phòng ngủ",
      "68,5",
      "Đông Nam",
      "Một phần nội thất",
      "Tầng trung",
      "3,25 tỷ",
    ])
      expect(card.split(field).length - 1, `«${field}» once`).toBe(1);
    expect(card, "building and project").toMatch(/^Toà \S.* · Dự án \S/m);
    const stored = await w.rows<{ listing_id: string; text: string }>(
      "select listing_id, text from conversation_cards where company_id = $1",
      [w.companyId],
    );
    expect(stored).toEqual([{ listing_id: one, text: card }]);

    // A unit without direction, furnishing, floor or size: what is missing is not there at all.
    await attach(page, TWO);
    await button(page, "Gửi").click();
    await until(() => sentTo(w, a.user).length === 2, "nothing was sent", SEEN.timeout);
    const bare = String(sentTo(w, a.user)[1]!["text"]);
    expect(bare).toBe(await customerText(page, two));
    expect(
      bare.split("\n").every((line) => line.trim() !== ""),
      "an empty line",
    ).toBe(true);
    expect(bare, "a dash for what is missing").not.toMatch(/[—–]|: *$|- *$/m);
  },
);

scene("E2 · thấy trước, bỏ được, một bấm một tin", 420_000, async (page, w) => {
  const { a, id, one } = await told(page, w);
  await button(page, "Kèm căn").click();
  const items = page.getByRole("menuitem");
  await expect(items).toHaveCount(2);
  for (const code of [ONE, TWO]) await expect(items.filter({ hasText: code })).toHaveCount(1);
  await page.keyboard.press("Escape");

  // Chosen, then dropped: the words go alone.
  await attach(page, ONE);
  await expect(cardOnBox(page)).toContainText("Mã căn không gửi đi");
  await button(page, "Bỏ thẻ").click();
  await expect(cardOnBox(page)).toHaveCount(0);
  await box(page).fill("chỉ có chữ");
  await button(page, "Gửi").click();
  await until(() => sentTo(w, a.user).length === 1, "nothing was sent", SEEN.timeout);
  expect(sentTo(w, a.user)[0]!["text"]).toBe("chỉ có chữ");

  // Chosen again: words first, then the card as it stood in front of the person. Pressed twice, it goes once.
  await attach(page, ONE);
  const seen = await cardText(page).innerText();
  await box(page).fill("chữ và thẻ");
  await button(page, "Gửi").dblclick();
  await expect(cardOnBox(page)).toHaveCount(0);
  await expect(entryOf(page, "chữ và thẻ")).toContainText("Đã chuyển", SEEN);
  await allOver(w, 3);
  expect(
    sentTo(w, a.user)
      .slice(1)
      .map((call) => call["text"]),
    "sent twice",
  ).toEqual([`chữ và thẻ\n\n${seen}`]);
  await expect(entryOf(page, "chữ và thẻ")).toHaveCount(1);

  await attach(page, ONE);
  await button(page, "Gửi").click();
  await until(() => sentTo(w, a.user).length === 3, "a card alone never went", SEEN.timeout);
  expect(sentTo(w, a.user)[2]!["text"]).toBe(seen);

  // The same press again, as a browser repeats it when the answer was lost.
  const again = pressed(await readCard(page, id, one), "bấm rồi mất câu trả lời");
  for (const _ of [1, 2]) {
    const said = await door(page, "POST", `/conversations/${id}/messages`, again);
    expect(said.status, said.text).toBe(200);
  }
  await until(
    async () => (await lastOut(w, a))?.delivery === "delivered",
    "it never went",
    SEEN.timeout,
  );
  await allOver(w, 3);
  expect(sentTo(w, a.user).slice(3), "sent twice").toHaveLength(1);
  expect(w.calls("send-text"), "sent to somebody else").toHaveLength(sentTo(w, a.user).length);
});

scene("E2 · tải lại trang giữa chừng: vẫn một tin, cố ý thì hai", 300_000, async (page, w) => {
  const { a, id } = await told(page, w);
  const write = async () => {
    await attach(page, ONE);
    await box(page).fill("Vâng ạ");
    await button(page, "Gửi").click();
  };
  const went = (n: number) =>
    until(() => sentTo(w, a.user).length === n, `not ${n} at the owner`, SEEN.timeout);
  // The first press hangs on its way; the server hears it only after the person came back and pressed again.
  let hanging: string | null = null;
  await page.route("**/messaging/conversations/*/messages", async (route) => {
    if (hanging !== null) return route.continue();
    hanging = route.request().postData();
  });
  await write();
  await until(() => hanging !== null, "nothing was pressed", SEEN.timeout);
  const kept = await page.evaluate(() =>
    JSON.stringify([{ ...sessionStorage }, { ...localStorage }]),
  );
  const first = JSON.parse(hanging!) as { requestId: string };
  expect(kept, "the press is not kept").toContain(first.requestId);
  for (const said of ["Vâng", ONE, a.contactId, id])
    expect(kept, "what was said is kept on the device").not.toContain(said);

  await page.reload();
  await expect(box(page)).toHaveValue("");
  await write();
  await went(1);
  const late = await door(page, "POST", `/conversations/${id}/messages`, first);
  expect(late.status, late.text).toBe(200);
  await allOver(w, 3);
  expect(sentTo(w, a.user), "one press made two messages").toHaveLength(1);
  await expect(entryOf(page, "Vâng ạ")).toContainText("Đã chuyển", SEEN);

  // It stands there now: whoever sends the same again means it.
  await page.reload();
  await expect(entryOf(page, "Vâng ạ")).toHaveCount(1);
  await write();
  await went(2);
  await allOver(w);
  expect(sentTo(w, a.user), "two presses made three messages").toHaveLength(2);
});

scene(
  "E2 · ghi chú không mang thẻ, 2.000 ký tự, chữ thẻ của trình duyệt bị từ chối",
  300_000,
  async (page, w) => {
    const { a, id, one, two } = await told(page, w);
    await attach(page, ONE);
    const seen = await cardText(page).innerText();
    await tab(page, "Ghi chú nội bộ").click();
    await expect(cardOnBox(page), "card in a note").toHaveCount(0);
    await expect(button(page, "Kèm căn"), "card in a note").toHaveCount(0);
    await noteBox(page).fill("chủ nhà bận tới thứ sáu");
    await button(page, "Lưu ghi chú").click();
    await expect(entryOf(page, "chủ nhà bận tới thứ sáu")).toBeVisible();
    const note = (await w.entries(a.contactId)).find(({ kind }) => kind === "note")!;
    expect(note.text, "card in a note").toBe("chủ nhà bận tới thứ sáu");
    expect(
      await w.rows("select 1 from conversation_cards where company_id = $1", [w.companyId]),
      "card in a note",
    ).toHaveLength(0);
    await tab(page, "Trả lời").click();
    await expect(cardText(page), "the card is gone after a note").toHaveText(seen);
    await cardRead(page, ONE);

    // Words and card count together, with the empty line between them.
    const room = 2_000 - `\n\n${seen}`.length;
    await box(page).fill("a".repeat(room + 1));
    await button(page, "Gửi").click();
    await expect(page.getByText("Chữ và thẻ dài quá 2.000 ký tự. Rút bớt chữ.")).toBeVisible();
    await allOver(w, 3);
    expect(sentTo(w, a.user), "too long and sent").toHaveLength(0);
    await expect(box(page)).toHaveValue("a".repeat(room + 1));
    await box(page).fill("a".repeat(room));
    await button(page, "Gửi").click();
    await until(() => sentTo(w, a.user).length === 1, "2 000 characters did not go", SEEN.timeout);
    expect(String(sentTo(w, a.user)[0]!["text"])).toHaveLength(2_000);

    const [first, second] = [await readCard(page, id, one), await readCard(page, id, two)];
    const at = `/conversations/${id}/messages`;
    const whole = pressed(first, "chữ");
    for (const [what, body] of Object.entries({
      "the text of a card": { ...whole, card: { ...whole.card, text: "chữ tự viết" } },
      "the text beside the card": { ...whole, cardText: "chữ tự viết" },
      "two cards": { ...whole, card: [whole.card, pressed(second).card] },
      "two cards by name": { ...whole, cards: [whole.card, pressed(second).card] },
      "a press without an id": { ...whole, requestId: "x" },
    }))
      expect((await door(page, "POST", at, body)).status, what).toBe(400);
    const noted = await door(page, "POST", `/conversations/${id}/notes`, {
      requestId: randomUUID(),
      text: "ghi",
      card: whole.card,
    });
    expect(noted.status, "card in a note").toBe(400);
    await allOver(w);
    expect(sentTo(w, a.user), "a refused body was sent").toHaveLength(1);
  },
);
