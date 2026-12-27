// The trial thu-that.mjs starts. The browser shows the product in one tab and what to do next in another. Each step is written when it
// was seen: by the service (its own log), on the screen, or told by the person; and before each step the screen is seen without it, so
// the step cannot be true already. No failure says what a page or a message held. A rehearsal runs the same steps with the fake Zalo in
// the person's place, whole and without the cause of a step.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { another, makeInbox, openInbox, PHONE, talk, type Inbox } from "../../../tests/e2e-db/hop-thu-san";
import {
  askBox,
  askedOn,
  drawer,
  dueToday,
  enterToday,
  LOOK,
  openToday,
  writeOn,
} from "../../../tests/e2e-db/nhan-chu-nha-san";
import { button, openPage, sleep, until, type Service } from "../../../tests/e2e-db/zalo-san";
import { breaks, problems, STEPS } from "./doc-thu-that.mjs";

const REHEARSAL = !!process.env["ZALO_DIEN_LAI"];
const FILE = resolve("_acceptance/nhan-chu-nha-tu-hom-nay/evidence/thu-that.jsonl");
const REAL_MAIN = resolve("services/zalo/src/main.ts");
const MINUTE = 60_000;
/** How long a person may take, and how long what follows may. */
const PERSON_MS = REHEARSAL ? 30_000 : 10 * MINUTE;
const NEXT_MS = REHEARSAL ? 40_000 : MINUTE;
const USER = "zalo-chu-nha-thu";
const CODE = "CĂN THỬ 01";
const REPLY = "Vẫn giá cũ em nhé";

type Line = {
  step: string;
  at: string;
  source: "service" | "screen" | "person";
  adapter: string;
  env: "trial";
  commit: string;
};
/** What a rehearsal leaves out or does otherwise. */
type Without = "chưa từng nhắn" | "bạn" | "gửi được" | "một lần" | "trả lời";

/** The times at which the service logged `event`, of one kind of task when it is named. */
const eventsOf = (output: string, event: string, kind?: string): string[] =>
  output
    .split("\n")
    .filter((line) => line.startsWith("{") && line.endsWith("}"))
    .map((line) => JSON.parse(line) as { at: string; event: string; kind?: string })
    .filter((line) => line.event === event && (!kind || line.kind === kind))
    .map((line) => line.at);

const STYLE = "font:20px/1.5 system-ui;max-width:36em;margin:3em auto";
/** Waits until the person presses something in the guide, and gives which. */
async function pressedIn(tab: Page): Promise<number> {
  await tab.bringToFront();
  const said = tab.locator("body[data-said]");
  await until(async () => (await said.count()) > 0, "nobody answered", PERSON_MS);
  return Number(await said.getAttribute("data-said"));
}
/** A tab that says what to do, and which of the answers the person pressed; a rehearsal presses `pick`. */
async function tell(tab: Page, title: string, what: string, answers: string[], pick = 0): Promise<number> {
  const buttons = answers.map(
    (a, n) =>
      `<p><button style="font:inherit;padding:.6em 1.2em" onclick="document.body.dataset.said='${n}'">${a}</button></p>`,
  );
  await tab.setContent(
    `<html lang="vi"><body style="${STYLE}"><h1 style="font-size:28px">${title}</h1><p>${what}</p>${buttons.join("")}</body></html>`,
  );
  if (REHEARSAL) return pick;
  return pressedIn(tab);
}
/** The number of the second phone, typed by the person into a page of this browser and kept in this process only. */
async function askNumber(tab: Page): Promise<string> {
  if (REHEARSAL) return PHONE(1);
  await tab.setContent(
    `<html lang="vi"><body style="${STYLE}"><h1 style="font-size:28px">Trước khi bắt đầu</h1>
     <p>Cần hai điện thoại: một giữ <b>số Zalo thử của sàn</b>, một giữ <b>số Zalo thứ hai</b> đóng vai chủ nhà. Hai số phải
     <b>đã kết bạn</b> và <b>chưa từng nhắn tin cho nhau</b>, nên không dùng lại được số chủ nhà của lần thử Hộp thư. Bài thử mất khoảng 5 phút.</p>
     <p>Số điện thoại thứ hai, mười chữ số. Số này chỉ nằm trong lần thử và bị xoá khi xong.</p>
     <p><input id="so" inputmode="numeric" autocomplete="off" style="font:inherit;padding:.4em" />
     <button style="font:inherit;padding:.4em 1.2em"
       onclick="if(/^0[0-9]{9}$/.test(so.value.trim()))document.body.dataset.said='0'">Bắt đầu</button></p></body></html>`,
  );
  await pressedIn(tab);
  const phone = (await tab.locator("#so").inputValue()).trim();
  await tab.setContent("<p></p>");
  return phone;
}

async function trial(
  page: Page,
  context: BrowserContext,
  w: Inbox,
  baseURL: string,
  without?: Without,
): Promise<Line[]> {
  const adapter = REHEARSAL
    ? "fake"
    : `zca-js@${(JSON.parse(readFileSync("services/zalo/node_modules/zca-js/package.json", "utf8")) as { version: string }).version}`;
  const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const lines: Line[] = [];
  const note = (step: string, source: Line["source"], at: Date | string = new Date()) =>
    void lines.push({ step, at: new Date(at).toISOString(), source, adapter, env: "trial", commit });
  const visible = (at: ReturnType<typeof button>) => async () => (await at.count()) > 0;
  const logged = async (service: Service, event: string, ms: number, kind?: string) => {
    const find = () => eventsOf(service.output, event, kind)[0];
    await until(() => !!find(), `the service never logged ${event} ${kind ?? ""}`.trim(), ms);
    return find()!;
  };

  const guide = await context.newPage();
  const fresh = await tell(
    guide,
    "Hai số này đã nhắn cho nhau bao giờ chưa?",
    "Mở Zalo ở cả hai điện thoại rồi xem. Bài này chỉ có giá trị với <b>tin đầu tiên</b> giữa hai số đã kết bạn.",
    ["Chưa có tin nào giữa hai số", "Đã từng nhắn"],
    without === "chưa từng nhắn" ? 1 : 0,
  );
  if (fresh !== 0) {
    await tell(guide, "Dừng ở đây", "Cần một số khác, chưa từng nhắn với số của sàn. Bấm «Đóng», rồi chạy lại lệnh.", ["Đóng"]);
    throw new Error("the two numbers have written to each other before");
  }
  note("never-wrote-before", "person");

  const phone = await askNumber(guide);
  const contactId = await w.contact("Chủ nhà thử", [phone]);
  const listing = await w.unit(w.D, CODE, [contactId]);
  await dueToday(w, listing);
  const of = { listing };
  if (REHEARSAL)
    w.zalo.addPerson({ user: USER, phone, ...(without !== "bạn" && { relation: "friend" as const }) });
  const service = REHEARSAL
    ? w.startService()
    : w.startService({ MESSAGING_PRODUCT_URL: baseURL }, REAL_MAIN);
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
  await logged(service, "connected", PERSON_MS);
  await w.ready(w.companyId, MINUTE);
  await admin.context().close();

  await enterToday(page, w.D.email);
  expect(await askedOn(page, of).count(), "a mark before anybody asked").toBe(0);
  await tell(
    guide,
    "Mở việc của căn",
    `Bấm nút dưới đây trước. Màn hình sang Hôm nay: ở dòng của căn «${CODE}», bấm «Nhắn» <b>một lần</b>, rồi chờ trang này mở lại.`,
    ["Sang Hôm nay"],
  );
  await page.bringToFront();
  if (REHEARSAL) await writeOn(page, of).click();
  const look = visible(drawer(page).getByRole("button", { name: LOOK, exact: true }));
  await until(look, "the drawer never offered to look the owner up", PERSON_MS);
  expect(await askBox(page).count(), "a box before anybody looked").toBe(0);
  await tell(
    guide,
    "Tìm chủ nhà",
    `Bấm nút dưới đây trước. Màn hình sang Hôm nay, ngăn của căn «${CODE}» đang mở: bấm «${LOOK}» <b>một lần</b>, chờ ô viết hiện ra.`,
    ["Sang Hôm nay"],
  );
  await page.bringToFront();
  if (REHEARSAL) await drawer(page).getByRole("button", { name: LOOK, exact: true }).click();
  await until(visible(askBox(page)), "the box never opened: the two numbers are no friends", PERSON_MS);
  note("box-opened", "screen");

  const pressed = page
    .waitForRequest((r) => r.method() === "POST" && r.url().includes("/messaging/asks/"), { timeout: 2 * PERSON_MS })
    .then(
      () => new Date(),
      () => null, // the page is gone, or nobody pressed
    );
  await tell(
    guide,
    "Nhắn chủ nhà",
    "Bấm nút dưới đây trước. Trong ngăn, sửa câu có sẵn thành một câu của mình rồi bấm «Gửi» <b>một lần</b>. Cả lần thử chỉ gửi đúng một tin này.",
    ["Sang Hôm nay"],
  );
  await page.bringToFront();
  if (REHEARSAL) {
    if (without === "gửi được") w.zalo.answerNext({ refuse: 221 });
    await askBox(page).fill("Căn này mình còn bán không ạ?");
    await button(page, "Gửi").click();
  }
  const at = await pressed;
  if (!at) throw new Error("nobody pressed");
  note("send-pressed", "screen", at);
  await logged(service, "task-started", NEXT_MS, "send-text");
  const waiting = askedOn(page, of).filter({ hasText: "chờ chủ nhà" });
  await until(visible(waiting), "the row never said that the question arrived", NEXT_MS);
  note("waiting-shown", "screen");

  const once = await tell(
    guide,
    "Điện thoại thứ hai nhận gì?",
    "Mở cuộc trò chuyện trên điện thoại thứ hai.",
    ["Nhận đúng một tin, đúng từng chữ tôi đã gõ", "Không nhận, nhận hơn một tin, hoặc chữ khác"],
    without === "một lần" ? 1 : 0,
  );
  expect(once, "the second phone did not get it once, word for word").toBe(0);
  note("received-once", "person");

  await tell(
    guide,
    "Trả lời",
    "Trên điện thoại thứ hai, soạn sẵn một câu trả lời nhưng <b>chưa gửi</b>. Bấm nút dưới đây, rồi gửi ngay.",
    ["Tôi gửi ngay đây"],
  );
  expect(await askedOn(page, of).filter({ hasText: "đã trả lời" }).count(), "answered already").toBe(0);
  note("answer-sent", "person");
  if (REHEARSAL && without !== "trả lời") w.zalo.message({ from: USER, text: REPLY });
  await page.bringToFront();
  const answered = askedOn(page, of).filter({ hasText: "Chủ nhà đã trả lời" });
  await until(visible(answered), "the answer never came to the row", NEXT_MS);
  note("answer-on-the-row", "screen");
  await openInbox(page, { contactId });
  await until(visible(talk(page).locator('[data-kind="in"]')), "the answer is not in the inbox", NEXT_MS);
  note("answer-in-the-inbox", "screen");
  await openToday(page);
  await sleep(1_000);

  const sends = eventsOf(service.output, "task-started", "send-text");
  for (const sent of sends) note("send-called", "service", sent);
  const whole = sends.length === 1;
  await tell(
    guide,
    whole ? "Xong" : "Lần này không tính",
    whole
      ? "Nhìn lại điện thoại thứ hai: phải <b>vẫn đúng một tin</b> của sàn. Đúng thì bấm «Đóng». Hơn một tin thì đừng bấm, và báo lại."
      : "Hôm nay đã gửi hơn một tin. Mỗi lần thử chỉ được gửi một tin, nên phải chạy lại với một số khác.",
    ["Đóng"],
  );
  if (!whole) throw new Error("more than one message was sent");
  return lines.sort((a, b) => a.at.localeCompare(b.at));
}

let db: pg.Client;
test.beforeAll(async () => {
  db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
});
test.afterAll(async () => {
  await db?.end();
});

/** `[what is left out, the words the trial must stop with; null when it goes through]`. */
const REHEARSALS: [string, Without | undefined, string | null][] = [
  ["đủ", undefined, null],
  ["hai số đã từng nhắn", "chưa từng nhắn", "the two numbers have written to each other before"],
  ["hai số chưa kết bạn", "bạn", "the box never opened"],
  ["Zalo từ chối", "gửi được", "the row never said that the question arrived"],
  ["máy kia không nhận đúng một tin", "một lần", "the second phone did not get it once"],
  ["không ai trả lời", "trả lời", "the answer never came to the row"],
];

if (REHEARSAL)
  for (const [name, without, stops] of REHEARSALS)
    test(`diễn lại: ${name}`, async ({ page, context, baseURL }) => {
      test.setTimeout(6 * MINUTE);
      const w = await makeInbox(db, baseURL!);
      try {
        const got = await trial(page, context, w, baseURL!, without).catch((e: Error) => e);
        if (stops !== null || got instanceof Error)
          return expect(got instanceof Error ? got.message : "it went through").toContain(stops ?? "no error");
        const wrong = problems(got, () => []);
        expect(wrong.filter((p: string) => !p.endsWith("not the real library"))).toEqual([]);
        expect(wrong, "a rehearsal is taken for the real Zalo").toHaveLength(got.length);
        expect(got).toHaveLength(STEPS.length);
        expect(breaks(got).length).toBeGreaterThan(got.length);
      } finally {
        await w.stop();
      }
    });
else
  test("thử thật", async ({ page, context, baseURL }) => {
    test.setTimeout(60 * MINUTE);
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
