// The trial thu-that.mjs starts. The browser shows the product in one tab and what to do next in another. Each step is written
// when it was seen: on the screen, in the product's own records, or told by the person; and before each step the screen is seen
// without it, so the step cannot be true already. No failure says what a page, a message or the address of a photo held.
// A rehearsal runs the same steps with the fake Zalo in the person's place, whole and with one thing wrong each time.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import {
  another,
  box,
  enter,
  entryOf,
  makeInbox,
  openInbox,
  PHONE,
  rowOf,
  search,
  talk,
  type Inbox,
} from "../../../tests/e2e-db/hop-thu-san";
import {
  bytesAt,
  bytesOf,
  cardRead,
  codeOf,
  fillIn,
  groups,
  heavy,
  inUse,
  largeOne,
  placesOf,
  sendsPhoto,
  standsAfter,
} from "../../../tests/e2e-db/the-can-anh-san";
import { button, openPage, sleep, until } from "../../../tests/e2e-db/zalo-san";
import { pressAnswer } from "../../../tests/e2e/dung-yen";
import { changedSince, problems, STEPS } from "./doc-thu-that.mjs";

const REHEARSAL = !!process.env["ZALO_DIEN_LAI"];
const FILE = resolve("_acceptance/the-can-va-anh-chu-gui/evidence/thu-that.jsonl");
const REAL_MAIN = resolve("services/zalo/src/main.ts");
/** What the messages of the real Zalo look like, without a word of them (hinh-dang.mjs). Stays on this machine. */
const SHAPES = resolve(`.acceptance-runs/the-can-va-anh-chu-gui/hinh-dang-${Date.now()}.jsonl`);
const RECORDER = pathToFileURL(resolve("_acceptance/the-can-va-anh-chu-gui/rang/hinh-dang.mjs")).href;
const MINUTE = 60_000;
/** How long a person may take, and how long what follows may. */
const PERSON_MS = REHEARSAL ? 30_000 : 10 * MINUTE;
const NEXT_MS = REHEARSAL ? 30_000 : 100_000;
const USER = "zalo-chu-nha-thu";
const LARGE_BYTES = 5 * 1024 * 1024;

type Line = {
  step: string;
  at: string;
  source: "person" | "screen" | "service of record";
  host: string | null;
  count: number;
  env: "local";
  commit: string;
};
/** What goes wrong in a rehearsal. */
type Wrong =
  | "number kept back"
  | "nobody writes"
  | "no words"
  | "words first"
  | "photo gone"
  | "one lost"
  | "not one group"
  | "one large"
  | "not added"
  | "no answer"
  | "second message"
  | "second message late"
  | "says another photo"
  | "says not once"
  | "says other words";
/** In a rehearsal, the question the person answers with the last button; every other one with the first. */
const SAYS_NO: Partial<Record<Wrong, string>> = {
  "says another photo": "Hộp thư hiện gì?",
  "says not once": "Điện thoại thứ hai nhận gì?",
  "says other words": "Chữ có giống không?",
};
let refused: string | undefined;

/** The times at which the service logged `event` of one kind of task. */
const eventsOf = (output: string, event: string, kind?: string): string[] =>
  output
    .split("\n")
    .filter((line) => line.startsWith("{") && line.endsWith("}"))
    .map((line) => JSON.parse(line) as { at: string; event: string; kind?: string })
    .filter((line) => line.event === event && (!kind || line.kind === kind))
    .map((line) => line.at);

/** A tab that says what to do; with `answers`, it waits until the person presses one and gives which. */
async function tell(tab: Page, title: string, what: string, ...answers: string[]): Promise<number> {
  await tab.setContent(
    `<html lang="vi"><body style="font:20px/1.5 system-ui;max-width:36em;margin:2em auto;padding:0 1em">
     <h1 style="font-size:28px">${title}</h1><p>${what}</p>
     ${answers.map((a, n) => `<p><button style="font:inherit;padding:.6em 1.2em" onclick="document.body.dataset.said='${n}'">${a}</button></p>`).join("")}
     </body></html>`,
  );
  await tab.bringToFront();
  if (answers.length === 0) return 0;
  if (REHEARSAL)
    await tab
      .getByRole("button")
      .nth(title === refused ? answers.length - 1 : 0)
      .click();
  await until(
    async () => (await tab.locator("body[data-said]").count()) > 0,
    "nobody answered",
    PERSON_MS,
  );
  return Number(await tab.locator("body").getAttribute("data-said"));
}

/** The number of the second phone, typed by the person into a page of this browser and kept in this process only. */
async function askNumber(tab: Page): Promise<string> {
  if (REHEARSAL) return PHONE(1);
  await tab.setContent(
    `<html lang="vi"><body style="font:20px/1.5 system-ui;max-width:36em;margin:2em auto;padding:0 1em">
     <h1 style="font-size:28px">Trước khi bắt đầu</h1>
     <p>Cần hai điện thoại: một giữ <b>số Zalo thử của sàn</b>, một giữ <b>số Zalo thứ hai</b> đóng vai chủ nhà, trong máy có sẵn
     <b>bốn ảnh không có người và không có giấy tờ</b>. Bài thử mất khoảng 10 phút.</p>
     <p>Số điện thoại thứ hai, mười chữ số. Số này chỉ nằm trong lần thử và bị xoá khi xong.</p>
     <p><input id="so" inputmode="numeric" autocomplete="off" style="font:inherit;padding:.4em" />
     <button style="font:inherit;padding:.4em 1.2em"
       onclick="if(/^0[0-9]{9}$/.test(so.value.trim()))document.body.dataset.said='0'">Bắt đầu</button></p>
     </body></html>`,
  );
  await tab.bringToFront();
  await until(
    async () => (await tab.locator("body[data-said]").count()) > 0,
    "nobody answered",
    PERSON_MS,
  );
  const phone = (await tab.locator("#so").inputValue()).trim();
  await tab.setContent("<p></p>");
  return phone;
}

async function trial(
  page: Page,
  context: BrowserContext,
  w: Inbox,
  baseURL: string,
  wrong?: Wrong,
): Promise<Line[]> {
  const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const lines: Line[] = [];
  refused = wrong && SAYS_NO[wrong];
  const note = (
    step: string,
    source: Line["source"],
    count: number,
    { at = new Date(), host = null }: { at?: Date; host?: string | null } = {},
  ) => void lines.push({ step, at: at.toISOString(), source, host, count, env: "local", commit });

  const guide = await context.newPage();
  const stop = async (why: string, what: string): Promise<never> => {
    await tell(guide, "Dừng ở đây", `${what} Bấm «Đóng» rồi nhắn máy, chưa cần chạy lại.`, "Đóng");
    throw new Error(why);
  };
  const phone = await askNumber(guide);
  const contactId = await w.contact("Chủ nhà thử", [phone]);
  const listing = await w.unit(w.D, "CĂN THỬ 01", [contactId]);
  const owner = { user: USER, phone, contactId, listing, name: "[Tên] Chủ nhà thử", code: "" };
  await fillIn(w, listing, owner); // every line a card can have: Zalo may change how they break
  if (REHEARSAL)
    w.zalo.addPerson({ user: USER, phone, ...(wrong !== "number kept back" && { shows: phone }) });

  // A rehearsal loads the recorder too. The fake Zalo says no message its way, so that shows only that the service runs with it.
  const recorder = { NODE_OPTIONS: `--import=${RECORDER}`, HINH_DANG: SHAPES };
  const service = REHEARSAL
    ? w.startService(recorder)
    : w.startService({ ...recorder, MESSAGING_PRODUCT_URL: baseURL }, REAL_MAIN);
  const sends = () => eventsOf(service.output, "task-started", "send-text");
  const logged = async (event: string, ms: number, kind?: string) => {
    const find = () => eventsOf(service.output, event, kind)[0];
    await until(() => !!find(), `the service never logged ${event} ${kind ?? ""}`.trim(), ms);
  };
  /** Waits for `step`, unless a second message leaves first: a trial with two proves nothing. */
  const withOne = async <T>(step: Promise<T>): Promise<T> => {
    let over = false;
    const second = async (): Promise<T> => {
      while (!over && sends().length < 2) await sleep(300);
      return over ? step : stop("more than one message was sent", "Hộp thư đã gửi hơn một tin.");
    };
    try {
      return await Promise.race([step, second()]);
    } finally {
      over = true;
    }
  };

  await page.goto("/");
  const admin = await another(context.browser()!, page, w.people.CompanyAdmin.email, {
    viewport: page.viewportSize(),
  });
  await openPage(admin);
  await admin.bringToFront();
  await button(admin, "Nối Zalo").click();
  if (REHEARSAL) {
    await until(async () => (await w.code())?.step === "waiting", "the code never came");
    w.zalo.scan("[Tên] Số của sàn");
    w.zalo.confirm();
  }
  await logged("connected", PERSON_MS);
  await w.ready(w.companyId, MINUTE);
  await admin.context().close();
  await enter(page, w.D.email);
  expect(await rowOf(page, owner).count(), "a conversation before the first photo").toBe(0);

  // 1. One photo, then words as a message of their own: Zalo on a phone sends no photo with words in it.
  await tell(
    guide,
    "Bước 1 · Một ảnh, rồi một dòng chữ",
    `Đã nối. Trên điện thoại thứ hai, mở cuộc trò chuyện với số Zalo của sàn và chọn <b>một ảnh</b>, chưa gửi. Bấm nút dưới
     đây, <b>gửi ảnh ngay</b>. Đợi ảnh đi xong rồi mới gõ và gửi <b>một dòng chữ thành một tin riêng</b>. Chỉ gõ chữ thường,
     đừng dán đường dẫn.`,
    "Tôi gửi ngay đây",
  );
  note("photo-then-words-sent", "person", 1);
  const says = () => w.zalo.message({ from: USER, text: "Phòng khách nhà chị" });
  if (REHEARSAL && wrong !== "nobody writes") {
    if (wrong === "words first") says();
    sendsPhoto(
      w,
      USER,
      wrong === "photo gone" ? { small: { how: "gone" }, large: { how: "gone" } } : {},
    );
    if (wrong !== "words first" && wrong !== "no words") says();
  }
  await page.bringToFront();
  // Zalo gives the number away or not: the product recognises the person by itself, or the list agent looks the owner up.
  await logged("task-ended", REHEARSAL ? NEXT_MS : 3 * MINUTE, "read-profile");
  const attached = async () =>
    (await w.rows("select 1 from conversations where contact_id = $1", [contactId])).length > 0;
  const read = async () =>
    (
      await w.rows(
        `select 1 from messaging_tasks where company_id = $1 and kind = 'read-profile' and ended_at is not null`,
        [w.companyId],
      )
    ).length > 0;
  await until(read, "the service never told what it read", NEXT_MS);
  if (!(await attached())) {
    await tell(
      guide,
      "Tìm chủ nhà",
      `Zalo không cho biết số của người nhắn. Bấm nút dưới đây trước. Trong Hộp thư, gõ «Chủ nhà thử» vào ô tìm rồi bấm «Tìm
       trên Zalo», và chờ thẻ này hiện lại.`,
      "Sang Hộp thư",
    );
    await page.bringToFront();
    if (REHEARSAL) {
      await search(page).fill("Chủ nhà thử");
      await button(page, "Tìm trên Zalo").click();
    }
    await logged("task-ended", PERSON_MS, "find-user");
    await until(attached, "the owner was never recognised", NEXT_MS);
  }
  if ((await search(page).inputValue()) !== "") await search(page).fill("");
  await until(async () => (await rowOf(page, owner).count()) > 0, "no conversation", NEXT_MS);
  await openInbox(page, owner);
  const code = await codeOf(page, (await conversation(w, contactId))!, listing);

  /** The photos that came so far: where each is kept, by host alone. */
  const photos = () =>
    w.rows<{ id: string; host: string; seq: string }>(
      `select e.id, substring(e.picture_small from '^https://([^/:?#]+)') as host, e.seq
         from conversation_entries e join conversations v on v.id = e.conversation_id
        where v.contact_id = $1 and e.body = 'photo' order by e.seq`,
      [contactId],
    );
  /** How many of the last group are drawn: an <img> that is there may still be empty. */
  const drawn = () =>
    placesOf(page)
      .locator("img")
      .evaluateAll((all) => all.filter((img) => (img as HTMLImageElement).naturalWidth > 0).length);
  const shown = (n: number) =>
    until(async () => (await drawn()) === n, "the photos were not all shown", NEXT_MS);
  await until(async () => (await photos()).length > 0, "no photo came in", NEXT_MS);
  await shown(1);
  const [first] = await photos();
  /** What the second phone wrote, in this very conversation. */
  const wrote = () =>
    w.rows<{ text: string; seq: string }>(
      `select e.text, e.seq from conversation_entries e join conversations v on v.id = e.conversation_id
        where v.contact_id = $1 and e.kind = 'in' and e.body = 'text' order by e.seq`,
      [contactId],
    );
  await until(async () => (await wrote()).length > 0, "the words never came", NEXT_MS);
  const [words] = await wrote();
  if (Number(words!.seq) < Number(first!.seq))
    await stop("the words did not come after the photo", "Dòng chữ tới trước ảnh.");
  const line = entryOf(page, words!.text).last();
  await until(() => line.isVisible(), "the words were not shown", NEXT_MS);
  if (!(await standsAfter(line, groups(page).first())))
    await stop("the words stand above the photo", "Hộp thư xếp dòng chữ trên ảnh.");
  await sleep(REHEARSAL ? 0 : 3_000); // time to see it before the card comes back
  const right = await tell(
    guide,
    "Hộp thư hiện gì?",
    "Vừa rồi Hộp thư có hiện đúng ảnh ấy, rồi ngay dưới là đúng dòng chữ anh gửi không? Muốn xem lại thì bấm sang thẻ kia của trình duyệt.",
    "Đúng ảnh, đúng chữ",
    "Không đúng",
  );
  if (right !== 0) await stop("another photo or other words", "Hộp thư hiện sai ảnh hoặc sai chữ.");
  note("photo-shown", "screen", 1, { host: first!.host });
  note("words-shown", "screen", 1);

  // 2. Three at once.
  expect(await groups(page).count(), "a second group before anybody sent it").toBe(1);
  await tell(
    guide,
    "Bước 2 · Ba ảnh một lần",
    `Trên điện thoại thứ hai, chọn <b>ba ảnh còn lại cùng một lần</b>, chưa gửi. Bấm nút dưới đây, rồi gửi ngay. Không cần gõ
     chữ.`,
    "Tôi gửi ngay đây",
  );
  note("three-photos-sent", "person", 3);
  if (REHEARSAL)
    for (const index of wrong === "one lost" ? [0, 1] : [0, 1, 2]) {
      sendsPhoto(w, USER, {
        ...{ small: { bytes: bytesOf() }, set: { id: "nhom-thu", index } },
        ...(wrong === "one large" && index === 1 && { large: { bytes: heavy(6) } }),
      });
      if (wrong === "not one group" && index === 0)
        w.zalo.message({ from: USER, text: "Đợi chị chút" });
    }
  await page.bringToFront();
  await until(async () => (await photos()).length >= 4, "not three photos came in", NEXT_MS);
  // Photos less than five minutes apart stand together, so the one of step 1 may stand with them: the last group holds the three, and
  // no photo is left out. They are stored before the screen reads the conversation again.
  const all = groups(page).locator("ul > li");
  const together = async () => (await all.count()) === 4 && (await placesOf(page).count()) >= 3;
  const seen = await until(together, "not together", 15_000).then(
    () => true,
    () => false,
  );
  if (!seen) await stop("the three are not one group", "Ba ảnh tới nhưng không đứng cùng nhau.");
  await shown(await placesOf(page).count());
  const three = (await photos()).slice(1);
  if (three.length !== 3) await stop("not three photos", "Số ảnh tới không phải ba.");
  note("three-photos-shown", "screen", 3, { host: three[0]!.host });
  // Whether one of them was over 5 MB, by what the product gives of it: the chat app may have made it smaller on the way.
  let big: (typeof three)[number] | undefined;
  for (const one of three) {
    const { status, answer } = await bytesAt(page, one.id);
    if (status !== 200)
      await stop("one of the three cannot be opened", "Có ảnh không mở lớn được.");
    if ((await answer.body()).length > LARGE_BYTES) big = one;
  }
  note("large-photo-shown", "screen", big ? 1 : 0, { host: (big ?? three[0]!).host });

  // 3. One of them into the unit.
  expect(await inUse(w, listing), "a photo in the unit before anybody pressed").toEqual([]);
  await tell(
    guide,
    "Bước 3 · Đưa một ảnh vào căn",
    `Bấm nút dưới đây trước. Trong Hộp thư, bấm vào <b>một trong ba ảnh vừa gửi</b> để mở lớn, rồi bấm <b>«Thêm ảnh này vào căn
     ${code}»</b>, một lần.`,
    "Sang Hộp thư",
  );
  await page.bringToFront();
  if (REHEARSAL && wrong !== "not added") {
    await placesOf(page).last().getByRole("button").click();
    // The button comes up with the photo: like a person, it is pressed once the photo was seen (own-press.ts).
    await pressAnswer(
      largeOne(page).getByRole("button", { name: `Thêm ảnh này vào căn ${code}` }),
    );
  }
  await until(
    async () => (await inUse(w, listing)).length > 0,
    "no photo came into the unit",
    PERSON_MS,
  );
  await sleep(1_000);
  const added = await inUse(w, listing);
  if (added.length !== 1 || added[0]!.permission !== "Private" || added[0]!.bytes !== 2)
    await stop("not one photo of the inside tab", "Ảnh vào căn không đúng một tấm Nội bộ.");
  const [kept] = await w.rows<{ host: string }>(
    `select substring(e.picture_large from '^https://([^/:?#]+)') as host
       from conversation_photos c join conversation_entries e on e.id = c.entry_id
      where c.photo_id = $1`,
    [added[0]!.id],
  );
  note("photo-added", "service of record", 1, { host: kept!.host });

  // 4. The card, once.
  await openInbox(page, owner);
  const outbound = talk(page).locator('[data-kind="out"]');
  expect(await outbound.count(), "a message before anybody pressed").toBe(0);
  expect(sends(), "a call before anybody pressed").toEqual([]);
  await tell(
    guide,
    "Bước 4 · Gửi thẻ căn",
    `Bấm nút dưới đây trước. Trong Hộp thư, bấm <b>«Kèm căn»</b>, chọn căn, đọc thẻ hiện trên ô viết, gõ thêm một câu ngắn, rồi
     bấm <b>«Gửi»</b> <b>một lần</b>. Cả lần thử chỉ gửi đúng một tin này.`,
    "Sang Hộp thư",
  );
  await page.bringToFront();
  if (REHEARSAL) {
    if (wrong === "no answer") w.zalo.answerNext("broken");
    await button(page, "Kèm căn").click();
    await page.getByRole("menuitem").first().click();
    await cardRead(page, code);
    await box(page).fill("Em gửi chị căn này ạ");
    await button(page, "Gửi").click();
  }
  await logged("task-started", PERSON_MS, "send-text");
  await withOne(
    until(
      async () => (await outbound.filter({ hasText: "Đã chuyển" }).count()) === 1,
      "the screen never said it was delivered",
      NEXT_MS,
    ),
  );
  if (REHEARSAL && wrong === "second message") {
    await box(page).fill("Thêm một tin");
    await button(page, "Gửi").click();
  }
  await withOne(sleep(REHEARSAL ? 5_000 : 2_000));
  const cards = await w.rows("select 1 from conversation_cards where company_id = $1", [
    w.companyId,
  ]);
  if (cards.length !== 1)
    await stop("the message carries no card", "Tin đã đi mà không kèm thẻ căn.");
  note("card-sent", "screen", sends().length);
  const once = await tell(
    guide,
    "Điện thoại thứ hai nhận gì?",
    "Mở cuộc trò chuyện trên điện thoại thứ hai. Câu bạn gõ và thẻ căn nằm trong <b>cùng một tin</b>.",
    "Nhận đúng một tin",
    "Không nhận, hoặc nhận hơn một tin",
  );
  if (once !== 0) await stop("the second phone did not get it once", "Tin tới không đúng một lần.");
  note("card-received-once", "person", 1);
  if (wrong === "second message late") {
    await page.bringToFront();
    await box(page).fill("Thêm một tin");
    await button(page, "Gửi").click();
    await until(() => sends().length > 1, "the second message never left", NEXT_MS);
  }
  const same = await tell(
    guide,
    "Chữ có giống không?",
    `Đặt điện thoại cạnh màn hình. Bấm sang thẻ Hộp thư để đọc tin vừa gửi, so với tin trên điện thoại: <b>từng dòng, từng con
     số</b>. Ký hiệu nhỏ «Đã chuyển» và mã căn chỉ có ở Hộp thư là đúng.`,
    "Giống từng dòng",
    "Khác, thiếu, dính dòng hoặc có chữ lạ",
  );
  if (same !== 0) await stop("the card is not what was sent", "Thẻ tới không đúng chữ.");
  // Reading the phone takes a while: whatever left since then counts as well.
  if (sends().length !== 1)
    await stop("more than one message was sent", "Hộp thư đã gửi hơn một tin.");
  note("card-words-match", "person", 1);

  if (!REHEARSAL && changedSince(commit).length > 0)
    throw new Error("the code changed during the trial");
  await tell(
    guide,
    "Xong",
    "Bài thử đạt. Số điện thoại, ảnh và phiên Zalo của lần thử được xoá khi đóng cửa sổ này.",
    "Đóng",
  );
  return lines;
}

const conversation = async (w: Inbox, contactId: string): Promise<string | undefined> =>
  (
    await w.rows<{ id: string }>("select id from conversations where contact_id = $1", [contactId])
  )[0]?.id;

let db: pg.Client;
test.beforeAll(async () => {
  db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
});
test.afterAll(async () => {
  await db?.end();
});

/** `[what goes wrong, the words the trial must stop with; none when it goes through]`. */
const REHEARSALS: [string, Wrong | undefined, string | null][] = [
  ["đủ bốn bước", undefined, null],
  ["đủ bốn bước, một ảnh trên 5 MB", "one large", null],
  ["Zalo không cho biết số", "number kept back", null],
  ["không ai gửi ảnh", "nobody writes", "the service never logged task-ended read-profile"],
  ["ảnh tới mà chữ không tới", "no words", "the words never came"],
  ["chữ tới trước ảnh", "words first", "the words did not come after the photo"],
  ["Zalo đã bỏ ảnh", "photo gone", "the photos were not all shown"],
  ["mất một ảnh", "one lost", "not three photos came in"],
  ["ba ảnh không thành nhóm", "not one group", "the three are not one group"],
  ["không đưa vào căn", "not added", "no photo came into the unit"],
  ["Zalo không trả lời", "no answer", "the screen never said it was delivered"],
  ["gửi thêm một tin", "second message", "more than one message was sent"],
  [
    "gửi thêm một tin lúc đang đọc điện thoại",
    "second message late",
    "more than one message was sent",
  ],
  ["trả lời: không đúng ảnh", "says another photo", "another photo or other words"],
  ["trả lời: không nhận đúng một tin", "says not once", "the second phone did not get it once"],
  ["trả lời: chữ khác", "says other words", "the card is not what was sent"],
];

if (REHEARSAL)
  for (const [name, wrong, want] of REHEARSALS)
    test(`diễn lại: ${name}`, async ({ page, context, baseURL }) => {
      test.setTimeout(4 * MINUTE);
      const w = await makeInbox(db, baseURL!);
      try {
        const got = await trial(page, context, w, baseURL!, wrong).catch((e: Error) => e);
        if (want !== null)
          return expect(got instanceof Error ? got.message : "it passed").toContain(want);
        if (got instanceof Error) throw got;
        // One sitting is the whole trial.
        expect(problems(got, () => [], "ảnh trên 5 MB trên bản thử: chưa đo")).toEqual([]);
        expect(got).toHaveLength(STEPS.length + 1);
        const size = got.filter(({ step }) => step === "large-photo-shown");
        expect(size.map(({ count }) => count)).toEqual([wrong === "one large" ? 1 : 0]);
      } finally {
        await w.stop();
      }
    });
else
  test("thử thật", async ({ page, context, baseURL }) => {
    test.setTimeout(90 * MINUTE);
    const w = await makeInbox(db, baseURL!);
    try {
      const lines = await trial(page, context, w, baseURL!);
      mkdirSync(dirname(FILE), { recursive: true });
      writeFileSync(`${FILE}.tmp`, `${lines.map((l) => JSON.stringify(l)).join("\n")}\n`);
      renameSync(`${FILE}.tmp`, FILE);
    } finally {
      await w.stop();
    }
  });
