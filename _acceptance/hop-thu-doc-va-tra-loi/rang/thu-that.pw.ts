// The trial thu-that.mjs starts. The browser shows the product in one tab and what to do next in another. Each step is
// written when it was seen: by the service (its own log), on the screen, or told by the person; and before each step the
// screen is seen without it, so the step cannot be true already. No failure says what a page or a message held.
// A rehearsal runs the same steps with the fake Zalo in the person's place, whole and without the cause of a step.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import {
  another,
  box,
  enter,
  makeInbox,
  openInbox,
  PHONE,
  rowOf,
  search,
  talk,
  type Inbox,
} from "../../../tests/e2e-db/hop-thu-san";
import { button, openPage, sleep, until, type Service } from "../../../tests/e2e-db/zalo-san";
import { breaks, problems, STEPS } from "./doc-thu-that.mjs";

const REHEARSAL = !!process.env["ZALO_DIEN_LAI"];
const FILE = resolve("_acceptance/hop-thu-doc-va-tra-loi/evidence/thu-that.jsonl");
const REAL_MAIN = resolve("services/zalo/src/main.ts");
const MINUTE = 60_000;
/** How long a person may take, and how long what follows may. */
const PERSON_MS = REHEARSAL ? 30_000 : 10 * MINUTE;
const NEXT_MS = REHEARSAL ? 30_000 : MINUTE;
const USER = "zalo-chu-nha-thu";
const CODE = "CĂN THỬ 01";

type Line = {
  step: string;
  at: string;
  source: "service" | "screen" | "person";
  adapter: string;
  env: "trial";
  commit: string;
};
/** What the fake Zalo leaves out or does otherwise in a rehearsal. */
type Without = "tin" | "số" | "người" | "trả lời" | "một lần" | "nhắn lại" | "nối lại" | "tin bù";

/** The times at which the service logged `event`, of one kind of task when it is named. */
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
    `<html lang="vi"><body style="font:20px/1.5 system-ui;max-width:36em;margin:3em auto">
     <h1 style="font-size:28px">${title}</h1><p>${what}</p>
     ${answers.map((a, n) => `<p><button style="font:inherit;padding:.6em 1.2em" onclick="document.body.dataset.said='${n}'">${a}</button></p>`).join("")}
     </body></html>`,
  );
  await tab.bringToFront();
  if (answers.length === 0 || REHEARSAL) return 0;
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
    `<html lang="vi"><body style="font:20px/1.5 system-ui;max-width:36em;margin:3em auto">
     <h1 style="font-size:28px">Trước khi bắt đầu</h1>
     <p>Cần hai điện thoại: một giữ <b>số Zalo thử của sàn</b> (chưa nối ở hệ thống nào khác), một giữ <b>số Zalo thứ hai</b>
     đóng vai chủ nhà. Tốt nhất hai số chưa kết bạn với nhau. Bài thử mất khoảng 10 phút.</p>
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
  without?: Without,
): Promise<Line[]> {
  const adapter = REHEARSAL
    ? "fake"
    : `zca-js@${(JSON.parse(readFileSync("services/zalo/node_modules/zca-js/package.json", "utf8")) as { version: string }).version}`;
  const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const lines: Line[] = [];
  const note = (step: string, source: Line["source"], at: Date | string = new Date()) =>
    void lines.push({
      step,
      at: new Date(at).toISOString(),
      source,
      adapter,
      env: "trial",
      commit,
    });
  const start = () =>
    REHEARSAL ? w.startService() : w.startService({ MESSAGING_PRODUCT_URL: baseURL }, REAL_MAIN);
  const logged = async (service: Service, event: string, ms: number, kind?: string) => {
    const find = () => eventsOf(service.output, event, kind)[0];
    await until(() => !!find(), `the service never logged ${event} ${kind ?? ""}`.trim(), ms);
    return find()!;
  };
  /** The words of a person at the second phone, played by the fake Zalo in a rehearsal. */
  const owner = (left: Without, text: string) =>
    void (REHEARSAL && without !== left && w.zalo.message({ from: USER, text }));
  /** When the page asks the product for a change of a conversation: the moment somebody pressed. */
  const asked = (method: "POST" | "PATCH") => {
    const when = page
      .waitForRequest(
        (r) => r.method() === method && r.url().includes("/messaging/conversations/"),
        {
          timeout: PERSON_MS,
        },
      )
      .then(
        () => new Date(),
        () => null, // the page is gone, or nobody pressed
      );
    return async () => {
      const at = await when;
      if (!at) throw new Error("nobody pressed");
      return at;
    };
  };
  const visible = (at: ReturnType<typeof button>) => async () => (await at.count()) > 0;
  let services: Service[] = [];
  /** Every time either service asked Zalo to send, in the whole trial. */
  const sends = () => services.flatMap((s) => eventsOf(s.output, "task-started", "send-text"));
  /** A trial with a second message proves nothing: say so, and stop. */
  const sentTwice = async (): Promise<never> => {
    await tell(
      guide,
      "Dừng ở đây",
      "Hộp thư đã gửi hơn một tin. Mỗi lần thử chỉ được gửi một tin, nên lần này không tính. Bấm «Đóng», rồi chạy lại lệnh.",
      "Đóng",
    );
    throw new Error("more than one message was sent");
  };
  /** Waits for `step`, unless a second message leaves first. */
  const withOneMessage = async <T>(step: Promise<T>): Promise<T> => {
    let over = false;
    const second = async (): Promise<T> => {
      while (!over && sends().length < 2) await sleep(300);
      return over ? step : sentTwice();
    };
    try {
      return await Promise.race([step, second()]);
    } finally {
      over = true;
    }
  };

  const guide = await context.newPage();
  const phone = await askNumber(guide);
  const contactId = await w.contact("Chủ nhà thử", [phone]);
  await w.unit(w.D, CODE, [contactId]);
  if (REHEARSAL && without !== "người")
    w.zalo.addPerson({ user: USER, phone, ...(without !== "số" && { shows: phone }) });
  const of = { contactId };
  const inbound = talk(page).locator('[data-kind="in"]');
  const outbound = talk(page).locator('[data-kind="out"]');

  const first = start();
  services = [first];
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
  await logged(first, "connected", PERSON_MS);
  await w.ready(w.companyId, MINUTE);
  await admin.context().close();
  await enter(page, w.D.email);
  expect(await rowOf(page, of).count(), "a conversation before the first message").toBe(0);

  await tell(
    guide,
    "Nhắn tới số của sàn",
    "Đã nối. Trên điện thoại thứ hai, soạn sẵn một tin tới số Zalo của sàn nhưng chưa gửi. Bấm nút dưới đây, rồi gửi ngay.",
    "Tôi gửi ngay đây",
  );
  note("inbound-sent", "person");
  owner("tin", "Căn này còn không em");
  await page.bringToFront();

  // Zalo gives the number away or not: the product recognises the person by itself, or the list agent looks the owner up.
  const read = await logged(first, "task-ended", NEXT_MS, "read-profile");
  const attached = async () =>
    (await w.rows("select 1 from conversations where contact_id = $1", [contactId])).length > 0;
  const told = async () =>
    (
      await w.rows(
        "select 1 from messaging_tasks where company_id = $1 and kind = 'read-profile' and ended_at is not null",
        [w.companyId],
      )
    ).length > 0;
  await until(told, "the service never told what it read", NEXT_MS);
  if (await attached()) note("matched-by-profile", "service", read);
  else {
    await tell(
      guide,
      "Tìm chủ nhà",
      `Zalo không cho biết số của người nhắn. Bấm nút dưới đây trước. Trong Hộp thư, gõ «${CODE}» vào ô tìm rồi bấm «Tìm
       trên Zalo», và chờ thẻ này hiện lại.`,
      "Sang Hộp thư",
    );
    await page.bringToFront();
    if (REHEARSAL) {
      await search(page).fill(CODE);
      await button(page, "Tìm trên Zalo").click();
    }
    const found = await logged(first, "task-ended", PERSON_MS, "find-user");
    await until(attached, "the owner was never recognised", NEXT_MS);
    note("matched-by-search", "service", found);
  }
  if (REHEARSAL && (await search(page).inputValue()) !== "") await search(page).fill("");
  await until(visible(rowOf(page, of)), "the message was never shown", NEXT_MS);
  note("inbound-shown", "screen");

  await openInbox(page, of);
  await until(visible(inbound), "the conversation shows no message", NEXT_MS);
  expect(await outbound.count(), "an answer before anybody pressed").toBe(0);
  const pressed = asked("POST");
  await tell(
    guide,
    "Trả lời",
    `Bấm nút dưới đây <b>trước</b>. Màn hình sang Hộp thư: đọc tin, gõ một câu trả lời ngắn ở ô cuối màn rồi bấm «Gửi»
     <b>một lần</b>. Cả lần thử chỉ gửi đúng một tin này.`,
    "Sang Hộp thư",
  );
  await page.bringToFront();
  if (REHEARSAL) {
    if (without === "trả lời") w.zalo.answerNext("broken");
    await box(page).fill("Dạ còn ạ");
    await button(page, "Gửi").click();
  }
  note("send-pressed", "screen", await pressed());
  await logged(first, "task-started", NEXT_MS, "send-text");
  await until(
    async () => (await outbound.filter({ hasText: "Đã chuyển" }).count()) === 1,
    "the screen never said it was delivered",
    NEXT_MS,
  );
  note("delivered-shown", "screen");

  const once = await tell(
    guide,
    "Điện thoại thứ hai nhận gì?",
    "Mở cuộc trò chuyện trên điện thoại thứ hai.",
    "Nhận đúng một tin",
    "Không nhận, hoặc nhận hơn một tin",
  );
  expect(once, "the second phone did not get it once").toBe(0);
  note("received-once", "person");
  const nameless = await tell(
    guide,
    "Tin ấy có tên người bấm không?",
    "Đọc tin vừa nhận.",
    "Chỉ có chữ tôi đã gõ",
    "Có thêm tên hay chữ khác",
  );
  expect(nameless, "the message carries more than what was written").toBe(0);
  note("no-author-name", "person");

  const finished = asked("PATCH");
  await tell(
    guide,
    "Đóng cuộc trò chuyện",
    `Bấm nút dưới đây trước. Trong Hộp thư, bấm <b>nút có dấu tích ✓</b> mang chữ «Xong», ở góc trên bên phải, cùng hàng
     với tên chủ nhà. <b>Không gõ gì và không gửi thêm tin.</b>`,
    "Sang Hộp thư",
  );
  await page.bringToFront();
  if (REHEARSAL && without === "một lần") {
    await box(page).fill("Xong");
    await button(page, "Gửi").click();
  } else if (REHEARSAL) await button(page, "Xong").click();
  const done = await withOneMessage(finished());
  await until(visible(button(page, "Mở lại")), "the conversation was never closed", NEXT_MS);
  note("done-pressed", "screen", done);

  await tell(
    guide,
    "Nhắn thêm một tin",
    "Trên <b>điện thoại thứ hai</b>, nhắn thêm một tin chữ tới số của sàn, rồi mới bấm nút dưới đây.",
    "Đã nhắn",
  );
  owner("nhắn lại", "Cho chị xem nhà chiều nay");
  await page.bringToFront();
  await until(
    visible(button(page, "Xong")),
    "the conversation never opened again",
    REHEARSAL ? 30_000 : 2 * MINUTE,
  );
  note("reopened-shown", "screen");
  await until(
    async () => (await inbound.count()) >= 2,
    "the second message was never shown",
    NEXT_MS,
  );
  const before = await inbound.count();

  await w.kill(first);
  note("service-stopped", "service");
  await tell(
    guide,
    "Nhắn lúc sàn mất kết nối",
    "Máy vừa tắt kết nối Zalo của sàn. Trên <b>điện thoại thứ hai</b>, nhắn thêm một tin nữa, rồi mới bấm nút dưới đây.",
    "Đã nhắn",
  );
  note("sent-while-stopped", "person");
  owner("tin bù", "Alo em ơi");
  await tell(guide, "Máy đang tự nối lại", "Không cần làm gì, chờ khoảng hai phút.");
  const second = without === "nối lại" ? { ...first, output: "" } : start();
  services = [first, second];
  note(
    "reconnected",
    "service",
    await logged(second, "connected", REHEARSAL ? 30_000 : 5 * MINUTE),
  );
  await w.ready(w.companyId, 2 * MINUTE);
  await page.bringToFront();
  const caught = await until(
    async () => (await inbound.count()) > before,
    "",
    REHEARSAL ? 20_000 : 90_000,
  ).then(
    () => true,
    () => false,
  );
  await sleep(1_000);
  note(caught ? "caught-up-yes" : "caught-up-no", "screen");

  if (sends().length > 1) return sentTwice();
  for (const at of sends()) note("send-called", "service", at);
  await tell(
    guide,
    "Xong",
    caught
      ? "Bài thử đạt. Tin nhắn lúc mất kết nối đã vào Hộp thư. Bạn có thể đóng cửa sổ này."
      : "Bài thử đạt. Tin nhắn lúc mất kết nối không tự vào Hộp thư, máy đã ghi lại điều này. Bạn có thể đóng cửa sổ này.",
    "Đóng",
  );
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

/** `[what is left out, the words the trial must stop with, or the steps it must have when it goes through]`. */
const REHEARSALS: [string, Without | undefined, string][] = [
  ["đủ", undefined, "matched-by-profile caught-up-yes"],
  ["Zalo không cho biết số", "số", "matched-by-search caught-up-yes"],
  ["không có tin bù", "tin bù", "matched-by-profile caught-up-no"],
  ["không ai nhắn", "tin", "the service never logged task-ended read-profile"],
  ["không tìm ra ai", "người", "the owner was never recognised"],
  ["Zalo trả lời hỏng", "trả lời", "the screen never said it was delivered"],
  ["gửi thêm một tin", "một lần", "more than one message was sent"],
  ["không ai nhắn lại", "nhắn lại", "the conversation never opened again"],
  ["dịch vụ không chạy lại", "nối lại", "the service never logged connected"],
];

if (REHEARSAL)
  for (const [name, without, want] of REHEARSALS)
    test(`diễn lại: ${name}`, async ({ page, context, baseURL }) => {
      test.setTimeout(6 * MINUTE);
      const w = await makeInbox(db, baseURL!);
      try {
        const got = await trial(page, context, w, baseURL!, without).catch((e: Error) => e);
        if (got instanceof Error) return expect(got.message).toContain(want);
        const wrong = problems(got, () => []);
        expect(wrong.filter((p: string) => !p.endsWith("not the real library"))).toEqual([]);
        expect(wrong, "a rehearsal is taken for the real Zalo").toHaveLength(got.length);
        expect(got.map((l) => l.step)).toEqual(expect.arrayContaining(want.split(" ")));
        expect(STEPS).toHaveLength(got.length);
        expect(breaks(got).length).toBeGreaterThan(got.length);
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
