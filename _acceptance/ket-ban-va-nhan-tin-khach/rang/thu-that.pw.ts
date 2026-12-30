// The trial thu-that.mjs starts (row ZL-8a, AC-11): one buyer the brokerage's Zalo does not know, invited once and written to once, who
// is an owner after that (thu-that-chu-nha.ts).
// Before anything is sent three things are asked: that the two numbers are strangers, by the person and by Zalo; and that the product
// and the service both run the commit that is going to be graded. Each step is written when it was seen, with how many came to the phone
// where the person counts them. A rehearsal runs the same steps with the fake Zalo, whole and with one thing wrong each time.
import { resolve } from "node:path";

import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import { box, entryOf, makeInbox, openInbox, talk, type Inbox } from "../../../tests/e2e-db/hop-thu-san";
import {
  FRIEND,
  greeting,
  inResult,
  INVITE,
  LOOK,
  MARK,
  NOT_FRIEND,
  openContact,
  panel,
  result,
  SEND,
  sendAsItIs,
} from "../../../tests/e2e-db/ket-ban-san";
import {
  adapterName,
  connectReal,
  eventsOf,
  MINUTE,
  mustRun,
  NEXT_MS,
  NOT_THE_TIP,
  openGuide,
  PERSON_MS,
  REHEARSAL,
  startReal,
} from "../../../tests/e2e-db/thu-that-san";
import { keepThenStop, type Line } from "../../../tests/e2e-db/nhat-ky-thu";
import { button, sleep, until } from "../../../tests/e2e-db/zalo-san";
import { problems, STEPS } from "./doc-thu-that.mjs";
import { OWNER_REHEARSALS, ownerPart, type OwnerWrong } from "./thu-that-chu-nha";

const FILE = resolve("_acceptance/ket-ban-va-nhan-tin-khach/evidence/thu-that.jsonl");
const TIP = process.env["ZALO_THU_DINH"] ?? "";
const PHONE = "0900000091";
const USER = "zalo-khach-thu";
const BUYER = "Khách thử";
/** What the person of a rehearsal writes. */
const WORDS = "Chào anh, em gửi anh căn hôm trước ạ.";
const REPLY = "Anh xem rồi, em gọi anh nhé";

/** What goes wrong in a rehearsal. */
type Wrong =
  | "met before"
  | "friends already"
  | "another commit"
  | "invitation refused"
  | "two invitations"
  | "not accepted"
  | "message refused"
  | "other words"
  | "no answer"
  | "in another conversation"
  | OwnerWrong;

/** The lines so far, and whether something went to the phone: asked of the service, not of a screen that may not have said it yet. */
type Log = { lines: Line[]; went: () => boolean };
const newLog = (): Log => ({ lines: [], went: () => false });

async function trial(
  page: Page,
  context: BrowserContext,
  w: Inbox,
  baseURL: string,
  log: Log,
  wrong?: Wrong,
): Promise<void> {
  const adapter = adapterName();
  const note = (step: string, received?: number, result: Line["result"] = "đạt") =>
    void log.lines.push({
      ...{ step, at: new Date().toISOString(), result, adapter, commit: TIP },
      ...(received !== undefined && { received }),
    });
  const guide = await openGuide(context);

  // 1. Strangers, as the person knows it: Zalo tells nobody whether two numbers ever wrote to each other.
  const met = await guide.ask(
    "Trước khi bắt đầu",
    `Cần hai điện thoại: một giữ <b>số Zalo thử của sàn</b>, một giữ <b>số Zalo thứ hai</b> đóng vai khách mua. Hai số phải <b>chưa là
     bạn</b>, <b>không có lời mời nào đang chờ</b> và <b>chưa từng nhắn cho nhau</b>. Số đã dùng ở một lần thử trước thì không dùng lại
     được. Điện thoại thứ hai cần có sẵn <b>ba ảnh</b> không có người, không có giấy tờ. Mở Zalo trên cả hai điện thoại rồi xem.
     Bài thử mất khoảng 10 phút.`,
    ["Đúng cả ba, bắt đầu", "Đã là bạn, đã mời, hoặc đã từng nhắn"],
    wrong === "met before" ? 1 : 0,
  );
  if (met !== 0) await guide.stop("the two numbers have met before", "Cần một số Zalo khác. Chưa có gì được gửi.");

  // 2. The commit, before anybody scans the code.
  const service = startReal(w, baseURL);
  mustRun(wrong === "another commit" ? "f".repeat(40) : TIP, baseURL, service);

  const phone = await guide.number(
    "Số của khách",
    "Gõ số điện thoại thứ hai, mười chữ số. Số này chỉ nằm trong lần thử và bị xoá khi xong.",
    PHONE,
  );
  await w.owner.query("update companies set name = 'Sàn thử' where id = $1", [w.companyId]);
  const K = w.people.BuyerAgent;
  const contact = await buyerOf(w, K.id, phone);
  const person = {
    ...{ user: USER, phone, name: "[Tên] Zalo thử" },
    relation: (wrong === "friends already" ? "friend" : "none") as "friend" | "none",
  };
  if (REHEARSAL) w.zalo.addPerson(person);
  await page.goto("/");
  await guide.ask(
    "Nối Zalo của sàn",
    "Bấm nút dưới đây, rồi dùng điện thoại <b>của sàn</b> quét mã hiện ra và bấm đăng nhập.",
    ["Cho tôi mã"],
  );
  await connectReal(page, w, service);
  await signInWithCode(page, K.email);

  const seen = (ask: () => Promise<boolean>, message: string, ms = NEXT_MS) => until(ask, message, ms);
  const says = (words: string | RegExp) => async () => (await result(page).getByText(words).count()) > 0;
  const alert = async () => (await result(page).getByRole("alert").count()) > 0;
  const sent = (kind: "ask-friend" | "send-text") => eventsOf(service, "task-started", kind).length;
  log.went = () => sent("ask-friend") + sent("send-text") > 0;
  /** The guide first, so that what the person has to press next is what they read last. */
  const over = async (title: string, what: string, to: string) => {
    await guide.ask(title, what, [to]);
    await page.bringToFront();
  };

  // 3. Found, and Zalo itself says that they are strangers.
  await openContact(page, `[Tên] ${BUYER}`);
  const lookUp = () => panel(page).getByRole("button", { name: LOOK, exact: true }).click();
  await over(
    "Bước 1 · Tìm khách",
    `Bấm nút dưới đây trước. Màn Liên hệ đang mở đúng khách: bấm <b>«${LOOK}»</b> một lần.`,
    "Sang Liên hệ",
  );
  if (REHEARSAL) await lookUp();
  await seen(
    async () => (await says(NOT_FRIEND)()) || (await says(FRIEND)()) || (await says(MARK)()),
    "nobody was found by this number",
    PERSON_MS,
  );
  if (!(await says(NOT_FRIEND)()))
    await guide.stop(
      "the two numbers are not strangers",
      "Zalo không nói hai số này là người lạ: đã là bạn, hoặc còn một lời mời đang chờ. Chưa có gì được gửi.",
    );
  await sleep(REHEARSAL ? 0 : 3_000); // time to see the picture before the guide comes back
  const right = await guide.ask(
    "Có đúng người không?",
    "Tên và ảnh vừa hiện có đúng là Zalo của điện thoại thứ hai không?",
    ["Đúng tên và ảnh", "Không đúng"],
  );
  if (right !== 0) await guide.stop("somebody else was shown", "Màn hiện một người khác. Chưa có gì được gửi.");
  expect([sent("ask-friend"), sent("send-text")], "something went before anybody pressed").toEqual([0, 0]);
  note("found");

  // 4. Invited, once.
  if (wrong === "invitation refused") w.zalo.answerNext({ refuse: 215 });
  await over(
    "Bước 2 · Mời kết bạn",
    `Bấm nút dưới đây trước. Bấm <b>«${INVITE}»</b>, đọc lời chào có sẵn và nhớ lấy, rồi bấm <b>«${SEND}»</b> <b>một lần</b>. Trên
     điện thoại thứ hai, <b>chưa bấm đồng ý</b>.`,
    "Sang Liên hệ",
  );
  if (REHEARSAL) {
    await inResult(page, INVITE).click();
    await expect(greeting(page)).not.toHaveValue("");
    await sendAsItIs(result(page));
  }
  await seen(async () => (await says(MARK)()) || (await alert()), "the invitation was never sent", PERSON_MS);
  if (!(await says(MARK)()))
    await guide.stop("the invitation did not go", "Zalo không nhận lời mời. <b>Đừng bấm gửi lại.</b>");
  const invited = await guide.ask(
    "Điện thoại thứ hai nhận gì?",
    "Mở phần lời mời kết bạn trên điện thoại thứ hai. <b>Chỉ xem, chưa bấm đồng ý.</b>",
    [
      "Đúng một lời mời, đúng chữ tôi đã đọc, không có tên người bấm",
      "Không nhận, nhận hơn một, khác chữ, hoặc có tên lạ",
    ],
    wrong === "two invitations" ? 1 : 0,
  );
  if (invited !== 0) {
    note("invited", 0, "không đạt");
    await guide.stop("the phone did not get one invitation as it was written", "Lời mời tới không đúng.");
  }
  note("invited", 1);

  // 5. Accepted on the phone, and seen only when somebody looks again.
  expect(await says(FRIEND)(), "friends before anybody accepted").toBe(false);
  await guide.ask("Bước 3 · Đồng ý kết bạn", "Trên điện thoại thứ hai, bấm <b>đồng ý</b>. Xong mới bấm nút dưới đây.", [
    "Đã đồng ý",
  ]);
  if (REHEARSAL && wrong !== "not accepted") person.relation = "friend";
  note("accepted");
  await over(
    "Bước 4 · Tìm lại",
    `Bấm nút dưới đây trước, rồi bấm <b>«${LOOK}»</b> cạnh số điện thoại một lần nữa.`,
    "Sang Liên hệ",
  );
  if (REHEARSAL) await lookUp();
  await seen(says(FRIEND), "the screen never said they are friends", PERSON_MS);
  note("found-again");

  // 6. Written to, once.
  if (wrong === "message refused") w.zalo.answerNext({ refuse: 221 });
  await openInbox(page, { contactId: contact });
  await until(async () => (await box(page).count()) > 0, "no way to write to them", NEXT_MS);
  expect(await outOf(page).count(), "a message before anybody wrote").toBe(0);
  await over(
    "Bước 5 · Nhắn một tin",
    `Bấm nút dưới đây trước. Hộp thư đang mở đúng khách. Viết một câu của mình rồi bấm <b>«Gửi»</b> <b>một lần</b>. Cả lần thử chỉ gửi
     đúng một tin này.`,
    "Sang Hộp thư",
  );
  if (REHEARSAL) {
    await box(page).fill(WORDS);
    await button(page, "Gửi").click();
  }
  await until(() => sent("send-text") > 0, "nobody pressed", PERSON_MS);
  const ended = () => eventsOf(service, "task-ended", "send-text")[0];
  await until(() => !!ended(), "Zalo never said whether the message went", NEXT_MS);
  const delivered = async () =>
    (
      await w.rows<{ delivery: string }>(
        `select e.delivery from conversation_entries e join conversations v on v.id = e.conversation_id
          where v.contact_id = $1 and e.kind = 'out'`,
        [contact],
      )
    )[0]?.delivery;
  await until(async () => (await delivered()) !== "sending", "the product never heard how it went", NEXT_MS);
  if ((await delivered()) !== "delivered")
    await guide.stop("the message did not go", "Zalo không nhận tin. <b>Đừng bấm gửi lại.</b>");
  const got = await guide.ask(
    "Điện thoại thứ hai nhận gì?",
    "Mở cuộc trò chuyện trên điện thoại thứ hai.",
    ["Đúng một tin, đúng từng chữ tôi đã gõ, không có tên người bấm", "Không nhận, nhận hơn một, khác chữ, hoặc có tên lạ"],
    wrong === "other words" ? 1 : 0,
  );
  if (got !== 0) {
    note("sent", 0, "không đạt");
    await guide.stop("the phone did not get one message as it was written", "Tin tới không đúng.");
  }
  note("sent", 1);

  // 7. Answered, in this very conversation.
  const heard = talk(page).locator('[data-kind="in"]');
  expect(await heard.count(), "answered already").toBe(0);
  await guide.ask(
    "Bước 6 · Trả lời",
    "Trên điện thoại thứ hai, soạn sẵn một câu trả lời nhưng <b>chưa gửi</b>. Bấm nút dưới đây, rồi gửi ngay.",
    ["Tôi gửi ngay đây"],
  );
  if (wrong === "in another conversation") w.zalo.message({ from: "zalo-nguoi-khac", text: REPLY });
  else if (REHEARSAL && wrong !== "no answer") w.zalo.message({ from: USER, text: REPLY });
  await page.bringToFront();
  await until(async () => (await heard.count()) > 0, "the answer never came to their conversation", NEXT_MS);
  if (REHEARSAL) await expect(entryOf(page, REPLY)).toBeVisible();
  await sleep(REHEARSAL ? 0 : 5_000);
  const same = await guide.ask(
    "Màn và điện thoại có khớp không?",
    "Xem Hộp thư trên máy và cuộc trò chuyện trên điện thoại thứ hai: hai bên có cùng một tin đi và cùng câu trả lời không?",
    ["Khớp", "Có chỗ khác"],
  );
  if (same !== 0) {
    note("answered", undefined, "không đạt");
    await guide.stop("the screen tells something else than the phone", "Màn nói khác điện thoại.");
  }
  expect([sent("ask-friend"), sent("send-text")], "more went than was pressed").toEqual([1, 1]);
  note("answered");

  // 8 and 9. The same phone as an owner: photos, and the card of a unit.
  const second = { user: USER, phone, contactId: contact };
  const ownerWrong = OWNER_REHEARSALS.find(([, what]) => what === wrong)?.[1];
  await ownerPart(page, w, guide, service, second, note, ownerWrong);
  await guide.ask(
    "Xong",
    "Bài thử đạt. Số điện thoại, tên và phiên Zalo của lần thử được xoá khi đóng cửa sổ này.",
    ["Đóng"],
  );
}

const outOf = (page: Page) => talk(page).locator('[data-kind="out"]');

/** A buyer of this agent; the team lead is who says so, as the database asks. */
async function buyerOf(w: Inbox, agent: string, phone: string): Promise<string> {
  const contact = await w.contact(BUYER, [phone]);
  const { id } = w.people.TeamLead;
  await w.owner.query("begin");
  try {
    await w.owner.query("select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)", [
      id,
      w.companyId,
    ]);
    await w.owner.query(
      "update contacts set contact_types = '{Buyer}', owner_member = $2, updated_by = $3, version = version + 1 where id = $1",
      [contact, agent, id],
    );
    await w.owner.query("commit");
  } catch (error) {
    await w.owner.query("rollback");
    throw error;
  }
  return contact;
}

let db: pg.Client;
test.beforeAll(async () => {
  db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
});
test.afterAll(async () => {
  await db?.end();
});

/** `[what goes wrong, the words the trial must stop with, how many invitations and messages may have gone by then]`. */
const REHEARSALS: [string, Wrong, string, [number, number]][] = [
  ["hai số đã quen nhau", "met before", "the two numbers have met before", [0, 0]],
  ["Zalo nói đã là bạn", "friends already", "the two numbers are not strangers", [0, 0]],
  ["đang chạy commit khác", "another commit", NOT_THE_TIP, [0, 0]],
  ["Zalo từ chối lời mời", "invitation refused", "the invitation did not go", [1, 0]],
  ["điện thoại nhận hai lời mời", "two invitations", "the phone did not get one invitation", [1, 0]],
  ["chưa đồng ý", "not accepted", "the screen never said they are friends", [1, 0]],
  ["Zalo từ chối tin", "message refused", "the message did not go", [1, 1]],
  ["tin tới khác chữ", "other words", "the phone did not get one message", [1, 1]],
  ["không ai trả lời", "no answer", "the answer never came", [1, 1]],
  ["câu trả lời vào cuộc khác", "in another conversation", "the answer never came", [1, 1]],
  ...OWNER_REHEARSALS.map(([name, wrong, want, sent]): [string, Wrong, string, [number, number]] => [
    ...([name, wrong, want] as const),
    [1, sent],
  ]),
];

if (REHEARSAL) {
  test("diễn lại: đủ mười một bước", async ({ page, context, baseURL }) => {
    test.setTimeout(4 * MINUTE);
    const w = await makeInbox(db, baseURL!);
    const log = newLog();
    try {
      await trial(page, context, w, baseURL!, log);
      const { lines } = log;
      expect(lines.map((line) => line.step)).toEqual(STEPS);
      // The reader takes it for whole in everything but one: it was not the real library.
      expect(problems(lines, () => [])).toEqual(STEPS.map((step: string) => `${step}: not the real library`));
    } finally {
      await w.stop();
    }
  });
  for (const [name, wrong, want, went] of REHEARSALS)
    test(`diễn lại: ${name}`, async ({ page, context, baseURL }) => {
      test.setTimeout(4 * MINUTE);
      const w = await makeInbox(db, baseURL!);
      const log = newLog();
      try {
        const end = await trial(page, context, w, baseURL!, log, wrong).catch((e: Error) => e);
        expect(end instanceof Error ? end.message : "it went through").toContain(want);
        const asked = (kind: string) => w.zalo.calls.filter((call) => call.kind === kind).length;
        expect([asked("ask-friend"), asked("send-text")], "it went on after it was wrong").toEqual(went);
        expect(log.went(), "a number was used and no log would be kept").toBe(went[0] > 0);
        expect(problems(log.lines, () => []), "a trial that stopped is read as whole").not.toEqual([]);
      } finally {
        await w.stop();
      }
    });
} else
  test("thử thật", async ({ page, context, baseURL }) => {
    test.setTimeout(90 * MINUTE);
    const w = await makeInbox(db, baseURL!);
    const log = newLog();
    try {
      await trial(page, context, w, baseURL!, log);
    } finally {
      // Once something went to the phone the lines stay, even when the trial stops there. The reader refuses such a record.
      await keepThenStop(FILE, log.lines, log.went(), () => w.stop());
    }
  });
