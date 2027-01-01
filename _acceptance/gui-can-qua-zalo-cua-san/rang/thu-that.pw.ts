// The trial thu-that.mjs starts (row ZL-8, AC-10): a buyer who is a friend of the brokerage's Zalo gets three units, then ten, each as one
// message, and answers. The units are made up here and already ticked; the person chooses the buyer, reads and presses. Each step is
// written when it was seen, with how many messages came to the phone, counted by the person. A rehearsal runs the same steps with the
// fake Zalo, whole and with one thing wrong each time.
import { resolve } from "node:path";

import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import {
  choose,
  drawer,
  listed,
  openDrawer,
  openSent,
  pressSend,
  sendTo,
  willGet,
} from "../../../tests/e2e-db/gui-can-zalo-san";
import { makeInbox, type Inbox } from "../../../tests/e2e-db/hop-thu-san";
import { FRIEND, LOOK, NOT_FRIEND } from "../../../tests/e2e-db/ket-ban-san";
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
import { until } from "../../../tests/e2e-db/zalo-san";
import { problems, STEPS } from "./doc-thu-that.mjs";

const FILE = resolve("_acceptance/gui-can-qua-zalo-cua-san/evidence/thu-that.jsonl");
const TIP = process.env["ZALO_THU_DINH"] ?? "";
const PHONE = "0900000092";
const USER = "zalo-khach-nhan-can";
const NAME = "[Tên] Khách thử";

/** What goes wrong in a rehearsal. */
type Wrong =
  | "not friends"
  | "another commit"
  | "message refused"
  | "other words"
  | "ten came as two"
  | "no answer";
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
  const note = (step: string, received: number, result: Line["result"] = "đạt") =>
    void log.lines.push({
      ...{ step, at: new Date().toISOString(), result, adapter, commit: TIP },
      received,
    });
  const guide = await openGuide(context);
  const ready = await guide.ask(
    "Trước khi bắt đầu",
    `Cần hai điện thoại: một giữ <b>số Zalo thử của sàn</b>, một giữ <b>số Zalo thứ hai</b> đóng vai khách mua. Hai số phải <b>đã là
     bạn</b> trên Zalo. Lần thử gửi <b>đúng hai tin</b> tới điện thoại thứ hai. Bài thử mất khoảng 5 phút.`,
    ["Hai số đã là bạn, bắt đầu", "Chưa là bạn"],
  );
  if (ready !== 0) await guide.stop("the two numbers are not friends", "Kết bạn hai số trước. Chưa có gì được gửi.");

  // The commit, before anybody scans the code.
  const service = startReal(w, baseURL);
  mustRun(wrong === "another commit" ? "f".repeat(40) : TIP, baseURL, service);
  const phone = await guide.number(
    "Số của khách",
    "Gõ số điện thoại thứ hai, mười chữ số. Số này chỉ nằm trong lần thử và bị xoá khi xong.",
    PHONE,
  );
  await w.owner.query("update companies set name = 'Sàn thử' where id = $1", [w.companyId]);
  const K = w.people.BuyerAgent;
  await buyerOf(w, K.id, phone);
  if (REHEARSAL)
    w.zalo.addPerson({
      ...{ user: USER, phone, name: "[Tên] Zalo thử" },
      relation: wrong === "not friends" ? "none" : "friend",
    });
  const units: { code: string }[] = [];
  for (let n = 1; n <= 10; n += 1) {
    const code = `THU-${String(n).padStart(2, "0")}.01`;
    await w.unit(w.D, code, [], { price: (20 + n) * 100_000_000 });
    units.push({ code });
  }
  await page.goto("/");
  await guide.ask(
    "Nối Zalo của sàn",
    "Bấm nút dưới đây, rồi dùng điện thoại <b>của sàn</b> quét mã hiện ra và bấm đăng nhập.",
    ["Cho tôi mã"],
  );
  await connectReal(page, w, service);
  await signInWithCode(page, K.email);

  const started = () => eventsOf(service, "task-started", "send-text").length;
  const ended = () => eventsOf(service, "task-ended", "send-text").length;
  log.went = () => started() > 0;
  const says = async (words: string) => (await drawer(page).getByText(words).count()) > 0;

  // One message for each press, and the person counts what came.
  const send = async (step: string, n: number, title: string, first: boolean) => {
    await openDrawer(page, units.slice(0, n));
    await guide.ask(
      title,
      `Bấm nút dưới đây trước. Bảng hàng đang mở ngăn «Gửi cho khách» với <b>${n} căn</b>. Ở «Gửi cho ai», chọn <b>${NAME}</b>.
       ${first ? `Bấm <b>«${LOOK}»</b> một lần, chờ dòng «${FRIEND}».` : ""} Đọc phần «Khách sẽ nhận», rồi bấm
       <b>«Gửi ${n} căn cho…»</b> <b>một lần</b>.`,
      ["Sang Bảng hàng"],
    );
    await page.bringToFront();
    if (REHEARSAL) {
      await choose(page, NAME);
      if (first) await drawer(page).getByRole("button", { name: LOOK, exact: true }).first().click();
    }
    await until(
      async () => started() > (first ? 0 : 1) || (await says(NOT_FRIEND)) || (await sendTo(page, n, NAME).count()) > 0,
      "nobody was found by this number",
      PERSON_MS,
    );
    if (await says(NOT_FRIEND))
      await guide.stop("the two numbers are not friends", "Zalo nói hai số chưa là bạn. Chưa có gì được gửi.");
    if (REHEARSAL) {
      expect(await willGet(page), "the message does not hold every unit").toContain(`\n${n}. `);
      if (wrong === "message refused") w.zalo.answerNext({ refuse: 221 });
      await pressSend(page, n, NAME);
    }
    const before = first ? 0 : 1;
    await until(() => started() > before, "nobody pressed", PERSON_MS);
    await until(() => ended() > before, "Zalo never said whether the message went", NEXT_MS);
    const went = `Đã chuyển ${n} căn cho ${NAME}.`;
    await until(async () => (await says(went)) || (await says("Chưa")), "the screen never said how it went", NEXT_MS);
    if (!(await says(went))) await guide.stop("the message did not go", "Zalo không nhận tin. <b>Đừng bấm gửi lại.</b>");
    const got = await guide.ask(
      "Điện thoại thứ hai nhận gì?",
      `Mở cuộc trò chuyện trên điện thoại thứ hai, so với phần «Khách sẽ nhận» trên máy.`,
      [
        `Đúng một tin mới, đủ ${n} căn, đúng chữ và chỗ xuống dòng, không có mã căn hay tên người bấm`,
        "Không nhận, nhận hơn một tin, thiếu căn, khác chữ, hoặc có mã căn, tên lạ",
      ],
      wrong === (first ? "other words" : "ten came as two") ? 1 : 0,
    );
    if (got !== 0) {
      note(step, 0, "không đạt");
      await guide.stop("the phone did not get one message as it was shown", "Tin tới không đúng.");
    }
    note(step, 1);
  };
  await send("three-units", 3, "Bước 1 · Gửi ba căn", true);
  await send("ten-units", 10, "Bước 2 · Gửi mười căn", false);

  // The answer gives the row of the last message its hour.
  const answered = async () => {
    await openSent(page);
    return (await listed(page)).filter((row) => row["Khách trả lời"] === "có giờ").length;
  };
  expect(await answered(), "answered already").toBe(0);
  await guide.ask(
    "Bước 3 · Trả lời",
    "Trên điện thoại thứ hai, soạn sẵn một câu trả lời nhưng <b>chưa gửi</b>. Bấm nút dưới đây, rồi gửi <b>một tin</b> ngay.",
    ["Tôi gửi ngay đây"],
  );
  if (REHEARSAL && wrong !== "no answer") w.zalo.message({ from: USER, text: "Căn 2 còn không em?" });
  await page.bringToFront();
  await until(async () => (await answered()) > 0, "the answer never came to «Đã gửi»", NEXT_MS);
  const same = await guide.ask(
    "Màn và điện thoại có khớp không?",
    "Màn «Đã gửi» trên máy: dòng <b>mười căn</b> có giờ ở cột «Khách trả lời», dòng ba căn thì trống. Điện thoại của sàn nhận đúng một câu trả lời.",
    ["Khớp", "Có chỗ khác"],
  );
  if (same !== 0) {
    note("answered", 0, "không đạt");
    await guide.stop("the screen tells something else than the phone", "Màn nói khác điện thoại.");
  }
  expect(started(), "more went than was pressed").toBe(2);
  note("answered", 1);
  await guide.ask("Xong", "Bài thử đạt. Số điện thoại, tên và phiên Zalo của lần thử được xoá khi đóng cửa sổ này.", [
    "Đóng",
  ]);
}

/** A buyer of this agent; the team lead is who says so, as the database asks. */
async function buyerOf(w: Inbox, agent: string, phone: string): Promise<void> {
  const contact = await w.contact(NAME.replace("[Tên] ", ""), [phone]);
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
}

let db: pg.Client;
test.beforeAll(async () => {
  db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
});
test.afterAll(async () => {
  await db?.end();
});

/** `[what goes wrong, the words the trial must stop with, how many messages may have gone by then]`. */
const REHEARSALS: [string, Wrong, string, number][] = [
  ["hai số chưa là bạn", "not friends", "the two numbers are not friends", 0],
  ["đang chạy commit khác", "another commit", NOT_THE_TIP, 0],
  ["Zalo từ chối tin", "message refused", "the message did not go", 1],
  ["tin tới khác chữ", "other words", "the phone did not get one message", 1],
  ["mười căn tới thành hai tin", "ten came as two", "the phone did not get one message", 2],
  ["không ai trả lời", "no answer", "the answer never came", 2],
];

if (REHEARSAL) {
  test("diễn lại: đủ ba bước", async ({ page, context, baseURL }) => {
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
        expect(w.zalo.calls.filter((call) => call.kind === "send-text").length, "it went on after it was wrong").toBe(
          went,
        );
        expect(log.went(), "a message went and no log would be kept").toBe(went > 0);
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
