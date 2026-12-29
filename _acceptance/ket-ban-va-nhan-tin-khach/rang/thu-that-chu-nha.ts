// The second half of the owner's trial on the real Zalo (row ZL-8a, AC-11): the phone that was a buyer is an owner from here on, sends three
// photos at once and gets one message with the card of a unit. Row ZL-8a changed how photos are grouped, what stands under them, and the
// function that places a message; row ZL-7 tried those with the real Zalo before that change. Same window, same connection, no second scan.
// Nothing here says what a page, a message or the address of a photo held.
import { expect, type Page } from "@playwright/test";

import { box, enter, openInbox, talk, type Inbox } from "../../../tests/e2e-db/hop-thu-san";
import {
  bytesOf,
  cardRead,
  codeOf,
  fillIn,
  groups,
  placesOf,
  sendsPhotos,
} from "../../../tests/e2e-db/the-can-anh-san";
import {
  eventsOf,
  NEXT_MS,
  PERSON_MS,
  REHEARSAL,
  type Guide,
} from "../../../tests/e2e-db/thu-that-san";
import { button, sleep, until, type Service } from "../../../tests/e2e-db/zalo-san";

/** What goes wrong in a rehearsal of this half. */
export type OwnerWrong =
  | "one photo lost"
  | "another photo shown"
  | "card refused"
  | "two cards"
  | "other card words"
  | "second message";

export const OWNER_STEPS = [
  "three-photos-sent",
  "three-photos-shown",
  "card-sent",
  "card-received-once",
  "card-words-match",
];

type Second = { user: string; phone: string; contactId: string };

/**
 * The buyer keeps a unit for sale from now on and looks for none. With both, what they write is of no side until a team lead says so,
 * and the list agent would not see it.
 */
async function becomesOwner(w: Inbox, contactId: string): Promise<string> {
  const listing = await w.unit(w.D, "CĂN THỬ 01", [contactId]);
  const { id } = w.people.TeamLead;
  await w.owner.query("begin");
  try {
    await w.owner.query(
      "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
      [id, w.companyId],
    );
    await w.owner.query(
      "update contacts set contact_types = '{Seller}', updated_by = $2, version = version + 1 where id = $1",
      [contactId, id],
    );
    await w.owner.query("commit");
  } catch (error) {
    await w.owner.query("rollback");
    throw error;
  }
  return listing;
}

export async function ownerPart(
  page: Page,
  w: Inbox,
  guide: Guide,
  service: Service,
  second: Second,
  note: (step: string, received?: number, result?: "đạt" | "không đạt") => void,
  wrong?: OwnerWrong,
): Promise<void> {
  const sends = () => eventsOf(service, "task-started", "send-text").length;
  // The one message of the first half. What this half sends is counted from here: that count stays exactly one.
  const before = sends();
  expect(before, "the first half sent something else than one message").toBe(1);

  const listing = await becomesOwner(w, second.contactId);
  const owner = { ...second, listing, name: "[Tên] Chủ nhà thử", code: "" };
  await fillIn(w, listing, owner);
  // The buyer's agent was signed in here: the list agent comes to a page that knows nobody.
  await page.context().clearCookies();
  await enter(page, w.D.email, owner);
  await until(
    async () => (await box(page).count()) > 0,
    "the list agent cannot write to them",
    NEXT_MS,
  );

  const photos = () =>
    w.rows<{ side: string }>(
      `select e.transaction_side as side from conversation_entries e join conversations v on v.id = e.conversation_id
        where v.contact_id = $1 and e.body = 'photo' order by e.seq`,
      [second.contactId],
    );
  expect(await photos(), "a photo before anybody sent it").toEqual([]);
  expect(await groups(page).count(), "a group before anybody sent it").toBe(0);

  // 8. Three at once.
  await guide.ask(
    "Bước 7 · Ba ảnh một lần",
    `Từ đây, điện thoại thứ hai đóng vai <b>chủ nhà</b>. Trên máy ấy, chọn <b>ba ảnh cùng một lần</b> (không có người, không có
     giấy tờ), chưa gửi. Bấm nút dưới đây, rồi gửi ngay. Không cần gõ chữ.`,
    ["Tôi gửi ngay đây"],
  );
  note("three-photos-sent");
  if (REHEARSAL)
    sendsPhotos(
      w,
      second.user,
      (wrong === "one photo lost" ? [0, 1] : [0, 1, 2]).map(() => ({
        small: { bytes: bytesOf() },
      })),
    );
  await page.bringToFront();
  await until(async () => (await photos()).length >= 3, "not three photos came in", NEXT_MS);
  const came = await photos();
  if (came.length !== 3) await guide.stop("not three photos", "Số ảnh tới không phải ba.");
  if (came.some(({ side }) => side !== "list"))
    await guide.stop(
      "a photo of an owner is not of the owner's side",
      "Ảnh tới nhưng không nằm ở phía chủ nhà.",
    );
  const drawn = () =>
    placesOf(page)
      .locator("img")
      .evaluateAll((all) => all.filter((img) => (img as HTMLImageElement).naturalWidth > 0).length);
  await until(async () => (await drawn()) === 3, "the three were not shown together", NEXT_MS);
  expect(await groups(page).count(), "the three are not one group").toBe(1);
  await sleep(REHEARSAL ? 0 : 3_000); // time to see them before the guide comes back
  const right = await guide.ask(
    "Hộp thư hiện gì?",
    "Vừa rồi Hộp thư có hiện đúng ba ảnh ấy, đứng cùng một nhóm không? Muốn xem lại thì bấm sang thẻ kia của trình duyệt.",
    ["Đúng ba ảnh, cùng một nhóm", "Không đúng"],
    wrong === "another photo shown" ? 1 : 0,
  );
  if (right !== 0) {
    note("three-photos-shown", undefined, "không đạt");
    await guide.stop("other photos were shown", "Hộp thư hiện sai ảnh hoặc sai nhóm.");
  }
  note("three-photos-shown");

  // 9. The card, once.
  const [{ id: talkId }] = (await w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1",
    [second.contactId],
  )) as [{ id: string }];
  const code = await codeOf(page, talkId, listing);
  await openInbox(page, owner);
  const cards = () =>
    w.rows("select 1 from conversation_cards where company_id = $1", [w.companyId]);
  expect(await cards(), "a card before anybody pressed").toEqual([]);
  if (wrong === "card refused") w.zalo.answerNext({ refuse: 221 });
  await guide.ask(
    "Bước 8 · Gửi thẻ căn",
    `Bấm nút dưới đây trước. Trong Hộp thư, bấm <b>«Kèm căn»</b> ở hàng nút dưới ô viết, chọn căn, đọc thẻ hiện trên ô viết, gõ thêm một câu ngắn, rồi bấm
     <b>«Gửi»</b> <b>một lần</b>. Phần này chỉ gửi đúng một tin.`,
    ["Sang Hộp thư"],
  );
  await page.bringToFront();
  if (REHEARSAL) {
    await button(page, "Kèm căn").click();
    await page.getByRole("menuitem").first().click();
    await cardRead(page, code);
    await box(page).fill("Em gửi chị căn này ạ");
    await button(page, "Gửi").click();
  }
  await until(() => sends() > before, "nobody pressed", PERSON_MS);
  await until(
    () => eventsOf(service, "task-ended", "send-text").length > before,
    "Zalo never said how it went",
    NEXT_MS,
  );
  const delivery = async () =>
    (
      await w.rows<{ delivery: string }>(
        `select e.delivery from conversation_entries e join conversations v on v.id = e.conversation_id
          where v.contact_id = $1 and e.kind = 'out' order by e.seq desc limit 1`,
        [second.contactId],
      )
    )[0]?.delivery;
  await until(
    async () => (await delivery()) !== "sending",
    "the product never heard how the card went",
    NEXT_MS,
  );
  if ((await delivery()) !== "delivered")
    await guide.stop("the card did not go", "Zalo không nhận tin. <b>Đừng bấm gửi lại.</b>");
  if ((await cards()).length !== 1)
    await guide.stop("the message carries no card", "Tin đã đi mà không kèm thẻ căn.");
  await until(
    async () =>
      (await talk(page).locator('[data-kind="out"]').filter({ hasText: "Đã chuyển" }).count()) ===
      1,
    "the screen never said it was delivered",
    NEXT_MS,
  );
  note("card-sent");
  const once = await guide.ask(
    "Điện thoại thứ hai nhận gì?",
    "Mở cuộc trò chuyện trên điện thoại thứ hai. Câu bạn vừa gõ và thẻ căn nằm trong <b>cùng một tin</b>.",
    ["Nhận đúng một tin", "Không nhận, hoặc nhận hơn một tin"],
    wrong === "two cards" ? 1 : 0,
  );
  if (once !== 0) {
    note("card-received-once", 0, "không đạt");
    await guide.stop("the phone did not get the card once", "Tin tới không đúng một lần.");
  }
  note("card-received-once", 1);
  if (wrong === "second message") {
    await page.bringToFront();
    await box(page).fill("Thêm một tin");
    await button(page, "Gửi").click();
    await until(() => sends() > before + 1, "the second message never left", NEXT_MS);
  }
  const same = await guide.ask(
    "Chữ có giống không?",
    `Đặt điện thoại cạnh màn hình, so tin vừa gửi ở Hộp thư với tin trên điện thoại: <b>từng dòng, từng con số</b>. Ký hiệu nhỏ
     «Đã chuyển» và mã căn chỉ có ở Hộp thư là đúng.`,
    ["Giống từng dòng", "Khác, thiếu, dính dòng hoặc có chữ lạ"],
    wrong === "other card words" ? 1 : 0,
  );
  if (same !== 0) {
    note("card-words-match", undefined, "không đạt");
    await guide.stop("the card is not what was sent", "Thẻ tới không đúng chữ.");
  }
  // Reading the phone takes a while: whatever left since then counts as well.
  if (sends() !== before + 1)
    await guide.stop("more than one card was sent", "Hộp thư đã gửi hơn một tin.");
  note("card-words-match");
}

/** `[what goes wrong, the words the trial must stop with, how many messages left by then]`, for the rehearsals of thu-that.pw.ts. */
export const OWNER_REHEARSALS: [string, OwnerWrong, string, number][] = [
  ["mất một ảnh", "one photo lost", "not three photos came in", 1],
  ["màn hiện ảnh khác", "another photo shown", "other photos were shown", 1],
  ["Zalo từ chối thẻ", "card refused", "the card did not go", 2],
  ["điện thoại nhận hai thẻ", "two cards", "the phone did not get the card once", 2],
  ["thẻ tới khác chữ", "other card words", "the card is not what was sent", 2],
  ["gửi thêm một tin", "second message", "more than one card was sent", 3],
];
