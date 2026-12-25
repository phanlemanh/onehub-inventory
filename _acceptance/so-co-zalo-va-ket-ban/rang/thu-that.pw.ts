// The trial thu-that.mjs starts. The browser shows the product in one tab and what to do next in another. Each step is
// written when it was seen: by the service (its own log), on the screen, or told by the person; and before each step the
// screen is seen without it, so the step cannot be true already. No failure says what a page or a greeting held.
// A rehearsal runs the same steps with the fake Zalo in the person's place, whole and with one thing wrong each time.
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { relationOf } from "../../../services/zalo/src/adapter";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import { another, door, makeInbox, type Inbox } from "../../../tests/e2e-db/hop-thu-san";
import {
  FRIEND,
  greeting,
  inResult,
  INVITE,
  LOOK,
  MARK,
  NOT_FRIEND,
  openContact,
  openUnit,
  panel,
  part,
  result,
  SEND,
} from "../../../tests/e2e-db/ket-ban-san";
import type { Relation } from "../../../src/modules/messaging/service-protocol";
import { button, openPage, sleep, until } from "../../../tests/e2e-db/zalo-san";
import {
  APART,
  areApart,
  breaks,
  changedSince,
  FLAGS,
  NOT_TOLD,
  OTHER,
  problems,
  readsAsAsked,
  saidAll,
  STEPS,
  WAITING,
} from "./doc-thu-that.mjs";

const REHEARSAL = !!process.env["ZALO_DIEN_LAI"];
const FILE = resolve("_acceptance/so-co-zalo-va-ket-ban/evidence/thu-that.jsonl");
const REAL_MAIN = resolve("services/zalo/src/main.ts");
const MINUTE = 60_000;
/** How long a person may take, and how long what follows may. */
const PERSON_MS = REHEARSAL ? 30_000 : 10 * MINUTE;
const NEXT_MS = REHEARSAL ? 30_000 : 100_000;
const PHONE = "0900000091";
const NOBODY = "0900000092";
const NOT_FOUND = "Số này không có Zalo, hoặc người ấy chặn tìm bằng số.";
const UNCLEAR = "Chưa rõ lời mời đã đi chưa.";

type Line = {
  step: string;
  at: string;
  source: "service" | "screen" | "person";
  adapter: string;
  env: "trial";
  product: string;
  service: string;
} & Partial<Record<"isFriend" | "isRequested" | "isRequesting", number>>;
type Event = { at: string; event: string; kind?: string } & Record<string, unknown>;
/** What goes wrong in a rehearsal. */
type Wrong =
  | "no such person"
  | "asked before"
  | "refused"
  | "no answer"
  | "second"
  | "other way"
  | "left out"
  | "not accepted"
  | "sixth found"
  | "older service";

/** What Zalo says of a person: these three were read in the owner's trial of 25/12/2026, before the phone accepted. */
const WE_ASKED = { isFriend: 0, isRequested: 1, isRequesting: 0 };
const THEY_ASKED = { isFriend: 0, isRequested: 0, isRequesting: 1 };

const NOTHING_TO_TYPE =
  "Chữ trên thẻ này chỉ để đọc, đừng gõ vào ô nào. Thấy người lạ hay lời mời thứ hai thì dừng, đóng cửa sổ này và nhắn máy.";

const run = (command: string, ...args: string[]) =>
  execFileSync(command, args, { encoding: "utf8" }).trim();
/** The commit of the folder a process runs in: asked of the process, not taken from where this file lies. */
function commitOf(pid: string): string {
  const folder = run("lsof", "-a", "-p", pid, "-d", "cwd", "-Fn")
    .split("\n")
    .find((l) => l.startsWith("n"))!
    .slice(1);
  return run("git", "-C", folder, "rev-parse", "HEAD");
}
/** The process that answers at the product's address. */
const answering = (url: string) =>
  run("lsof", "-nP", "-t", `-iTCP:${new URL(url).port}`, "-sTCP:LISTEN").split("\n")[0]!;

/** A tab that says what to do; with `answers`, it waits until the person presses one and gives which. */
async function tell(tab: Page, title: string, what: string, ...answers: string[]): Promise<number> {
  await tab.setContent(
    `<html lang="vi"><body style="font:20px/1.5 system-ui;max-width:36em;margin:2em auto;padding:0 1em">
     <h1 style="font-size:28px">${title}</h1><p>${what}</p>
     ${answers.map((a, n) => `<p><button style="font:inherit;padding:.6em 1.2em" onclick="document.body.dataset.said='${n}'">${a}</button></p>`).join("")}
     <p style="font-size:16px;color:#555">${NOTHING_TO_TYPE}</p>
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

async function trial(
  page: Page,
  context: BrowserContext,
  w: Inbox,
  baseURL: string,
  lines: Line[],
  wrong?: Wrong,
): Promise<void> {
  const adapter = REHEARSAL
    ? "fake"
    : `zca-js@${(JSON.parse(readFileSync("services/zalo/node_modules/zca-js/package.json", "utf8")) as { version: string }).version}`;
  let first = "";
  /** What runs now, on every line: one commit for both, the same from the first step to the last. */
  const running = () => {
    const now = {
      product: commitOf(answering(baseURL)),
      service: wrong === "older service" ? OTHER : commitOf(String(service.child.pid)),
    };
    if (!first) console.log(`product ${now.product}\nservice ${now.service}`);
    if (areApart(now)) throw new Error(APART);
    first ||= now.product;
    if (now.product !== first || (!REHEARSAL && changedSince(first).length > 0))
      throw new Error("the code changed during the trial");
    return now;
  };
  const note = (step: string, source: Line["source"], at: Date | string = new Date(), more = {}) =>
    void lines.push({
      ...{ step, at: new Date(at).toISOString(), source, adapter, env: "trial", ...running() },
      ...more,
    });

  await w.owner.query("update companies set name = 'Sàn thử' where id = $1", [w.companyId]);
  const unit = await w.unit(w.D, "CĂN THỬ 01", []);
  const other = await w.unit(w.D, "CĂN THỬ 02", []);
  const person = {
    ...{ user: "zalo-chu-nha-thu", phone: PHONE, name: "[Tên] Zalo thử" },
    relation: (wrong === "asked before" ? "asked" : "none") as Relation,
  };
  if (REHEARSAL && wrong !== "no such person") w.zalo.addPerson(person);
  if (REHEARSAL && wrong === "sixth found")
    w.zalo.addPerson({ user: "zalo-khac", phone: NOBODY, name: "[Tên] Khác", relation: "none" });

  const service = REHEARSAL
    ? w.startService()
    : w.startService({ MESSAGING_PRODUCT_URL: baseURL }, REAL_MAIN);
  running(); // before anybody scans the code
  const events = (event: string, kind?: string): Event[] =>
    service.output
      .split("\n")
      .filter((line) => line.startsWith("{") && line.endsWith("}"))
      .map((line) => JSON.parse(line) as Event)
      .filter((line) => line.event === event && (!kind || line.kind === kind));
  const logged = async (event: string, ms: number, kind?: string, after = 0) => {
    await until(
      () => events(event, kind).length > after,
      `the service never logged ${event} ${kind ?? ""}`.trim(),
      ms,
    );
    return events(event, kind)[after]!;
  };

  const guide = await context.newPage();
  const stop = async (why: string, what: string): Promise<never> => {
    await tell(guide, "Dừng ở đây", `${what} Bấm «Đóng» rồi nhắn máy, chưa cần chạy lại.`, "Đóng");
    throw new Error(why);
  };
  /** Waits for `step`, unless a second invitation leaves first: a trial with two proves nothing. */
  const withOne = async <T>(step: Promise<T>): Promise<T> => {
    let over = false;
    const second = async (): Promise<T> => {
      while (!over && events("task-started", "ask-friend").length < 2) await sleep(300);
      return over
        ? step
        : stop("more than one invitation was sent", "Sàn đã gửi hơn một lời mời kết bạn.");
    };
    try {
      return await Promise.race([step, second()]);
    } finally {
      over = true;
    }
  };
  const seen = (ask: () => Promise<boolean>, message: string, ms = NEXT_MS) =>
    withOne(until(ask, message, ms));
  const says = (words: string | RegExp) => async () =>
    (await result(page).getByText(words).count()) > 0;
  const typed = page.locator('[data-slot="zalo-typed"]');
  const press = (name: string) => part(page).getByRole("button", { name, exact: true });
  /** The person of a rehearsal writes an owner's number and looks it up. */
  const type = async (name: string, phone: string) => {
    await press("Ghi chủ nhà").click();
    await part(page).locator("input").first().fill(name);
    await part(page).locator("input[inputmode=tel]").fill(phone);
    await press(LOOK).click();
  };

  await page.goto("/");
  const admin = await another(context.browser()!, page, w.people.CompanyAdmin.email, {
    viewport: page.viewportSize(),
  });
  await tell(
    guide,
    "Trước khi bắt đầu",
    `Cần ba thứ: điện thoại thứ nhất giữ <b>số Zalo thử của sàn</b>; điện thoại thứ hai giữ <b>một số Zalo khác, chưa kết
     bạn và không có lời mời nào đang chờ</b> với số ấy; và <b>một số điện thoại không có Zalo</b>, để dùng ở bước cuối.
     Lần trước đã mời số này thì thu hồi lời mời ấy trên điện thoại thứ nhất rồi hãy bấm. Bài thử mất khoảng 5 phút. Bấm nút
     dưới đây, rồi dùng điện thoại thứ nhất quét mã hiện ra và bấm đăng nhập.`,
    "Đủ rồi, cho tôi mã",
  );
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
  await signInWithCode(page, w.D.email);

  // 1. Looked up on the inventory, while the number is being typed.
  await openUnit(page, unit);
  expect(await typed.count(), "a result before anybody typed").toBe(0);
  await tell(
    guide,
    "Bước 1 · Tìm chủ nhà",
    `Đã nối. Bấm nút dưới đây trước. Ở phần «Chủ nhà» của căn: bấm <b>«Ghi chủ nhà»</b>, đặt một tên bất kỳ, gõ
     <b>số của điện thoại thứ hai</b>, rồi bấm <b>«Tìm trên Zalo»</b>. Chưa bấm «Lưu».`,
    "Sang Bảng hàng",
  );
  await page.bringToFront();
  if (REHEARSAL) await type("[Tên] Chủ thử", PHONE);
  await until(
    async () => (await typed.locator('[data-slot="zalo-person"]').count()) > 0,
    "the person was never shown",
    PERSON_MS,
  );
  note("found-on-inventory", "screen");
  await sleep(REHEARSAL ? 0 : 3_000); // time to see it before the card comes back
  const right = await tell(
    guide,
    "Có đúng người không?",
    "Tên và ảnh vừa hiện có đúng là Zalo của điện thoại thứ hai không? Muốn xem lại thì bấm sang thẻ kia của trình duyệt.",
    "Đúng tên và ảnh",
    "Không đúng",
  );
  if (right !== 0) await stop("somebody else was shown", "Màn hiện một người khác.");
  note("right-person", "person");
  if ((await typed.getByText(NOT_FRIEND).count()) === 0)
    await stop(
      "the two numbers are not strangers",
      "Zalo không nói hai số này là người lạ: có thể đã là bạn, hoặc còn một lời mời đang chờ. Chưa có lời mời nào được gửi trong lần này. Cần thu hồi lời mời cũ, hoặc dùng số Zalo khác.",
    );
  await tell(guide, "Lưu chủ nhà", "Bấm nút dưới đây, rồi bấm <b>«Lưu»</b>.", "Sang Bảng hàng");
  await page.bringToFront();
  if (REHEARSAL) await press("Lưu").click();
  const saved = () =>
    w.rows<{ id: string; name: string }>(
      `select c.id, c.full_name as name from contacts c join listing_owners o on o.contact_id = c.id
        where o.listing_id = $1`,
      [unit],
    );
  await until(async () => (await saved()).length === 1, "the owner was never saved", PERSON_MS);
  const [contact] = await saved();

  // 2. Invited from the contacts, once.
  await openContact(page, contact!.name);
  await seen(async () => (await inResult(page, INVITE).count()) === 1, "no way to invite them");
  expect(events("task-started", "ask-friend"), "an invitation before anybody pressed").toEqual([]);
  const pressed = page
    .waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/messaging/invitations"), {
      timeout: PERSON_MS,
    })
    .then(
      () => new Date(),
      () => null, // the page is gone, or nobody pressed
    );
  await tell(
    guide,
    "Bước 2 · Mời kết bạn",
    `Bấm nút dưới đây trước. Màn Liên hệ đã mở đúng người. Bấm <b>«Kết bạn»</b>, đọc lời chào có sẵn và nhớ lấy, rồi bấm
     <b>«Gửi lời mời»</b> <b>một lần</b>. Trên điện thoại thứ hai, <b>chưa bấm đồng ý</b>.`,
    "Sang Liên hệ",
  );
  await page.bringToFront();
  if (REHEARSAL) {
    if (wrong === "no answer") w.zalo.answerNext("broken");
    if (wrong === "refused") w.zalo.answerNext({ refuse: 215 });
    await inResult(page, INVITE).click();
    await expect(greeting(page)).not.toHaveValue("");
    await inResult(page, SEND).click();
  }
  const when = await pressed;
  if (!when) throw new Error("nobody pressed");
  note("invite-pressed", "screen", when);
  const called = await logged("task-started", NEXT_MS, "ask-friend");
  // Zalo said no: an alert in the box of the greeting. It said nothing: the box is gone and a line says that nobody knows.
  const over = async () =>
    (await says(UNCLEAR)()) || (await result(page).getByRole("alert").count()) > 0;
  await seen(async () => (await says(MARK)()) || (await over()), "the mark was never shown");
  if (!(await says(MARK)()))
    await stop(
      `the invitation did not go: ${events("task-ended", "ask-friend")[0]?.["code"] ?? "no code"}`,
      "Zalo không nhận lời mời, hoặc không cho biết lời mời đã đi chưa. Có thể vì hai số vừa mời nhau. <b>Đừng bấm gửi lại.</b>",
    );
  if (REHEARSAL && wrong === "second") {
    const more = await w.contact("Chủ khác", [NOBODY]);
    await w.own(unit, more);
    w.zalo.addPerson({ user: "zalo-khac", phone: NOBODY, name: "[Tên] Khác", relation: "none" });
    await door(page, "POST", "/lookups/contact", { requestId: randomUUID(), contactId: more });
    const talk = () => w.rows("select id from conversations where contact_id = $1", [more]);
    await until(async () => (await talk()).length === 1, "the other was never found", NEXT_MS);
    const [{ id }] = (await talk()) as [{ id: string }];
    await door(page, "POST", "/invitations", {
      ...{ requestId: randomUUID(), conversationId: id, greeting: "Chào anh chị ạ." },
    });
    await logged("task-started", NEXT_MS, "ask-friend", 1);
  }
  await withOne(sleep(1_000));
  for (const { at } of events("task-started", "ask-friend")) note("invite-called", "service", at);
  expect(called.at).toBe(events("task-started", "ask-friend")[0]!.at);
  const once = await tell(
    guide,
    "Điện thoại thứ hai nhận gì?",
    "Mở phần lời mời kết bạn trên điện thoại thứ hai. <b>Chỉ xem, chưa bấm đồng ý.</b>",
    "Nhận đúng một lời mời",
    "Không nhận, hoặc nhận hơn một",
  );
  if (once !== 0) await stop("the second phone did not get it once", "Lời mời tới không đúng một lần.");
  note("received-once", "person");
  const same = await tell(
    guide,
    "Lời chào có đúng không?",
    "Đọc lời chào trên điện thoại thứ hai. <b>Vẫn chưa bấm đồng ý.</b>",
    "Đúng chữ tôi đã đọc trước khi gửi",
    "Khác, thiếu, hoặc có thêm tên hay chữ lạ",
  );
  if (same !== 0) await stop("the greeting is not what was written", "Lời chào tới không đúng chữ.");
  note("same-words", "person");

  // 3. The machine alone: the mark on both screens, read again from the server.
  await tell(guide, "Bước 3 · Máy tự xem", "Không cần làm gì, chờ khoảng mười giây.");
  await openUnit(page, unit);
  await seen(says(MARK), "the mark is not on the inventory");
  note("marked-on-inventory", "screen");
  await openContact(page, contact!.name);
  await seen(says(MARK), "the mark is not on the contacts");
  note("marked-on-contacts", "screen");

  // 4. Looked up again before the phone accepts: only now Zalo's three numbers say which of them means «we asked».
  const numbers = wrong === "other way" ? THEY_ASKED : WE_ASKED;
  if (REHEARSAL) person.relation = relationOf(numbers);
  const flagsBefore = events("friendship").length;
  const looksBefore = events("task-ended", "find-user").length;
  await tell(
    guide,
    "Bước 4 · Tìm lại khi chưa đồng ý",
    `Trên điện thoại thứ hai vẫn <b>chưa bấm đồng ý</b>. Bấm nút dưới đây, rồi bấm <b>«Tìm trên Zalo»</b> cạnh số điện
     thoại.`,
    "Sang Liên hệ",
  );
  await page.bringToFront();
  const lookAgain = () => panel(page).getByRole("button", { name: LOOK, exact: true }).click();
  if (REHEARSAL) await lookAgain();
  const looked = await withOne(logged("task-ended", PERSON_MS, "find-user", looksBefore));
  const flags: Partial<Line> = REHEARSAL
    ? {
        ...numbers,
        ...(wrong === "left out" && { isRequested: undefined }),
      }
    : Object.fromEntries(
        Object.entries(events("friendship")[flagsBefore] ?? {}).filter(([k]) => FLAGS.includes(k)),
      );
  note(WAITING, "service", looked.at, flags);
  if (!saidAll(flags))
    await stop(
      NOT_TOLD,
      "<b>Chưa kết luận được.</b> Zalo không trả đủ ba con số về quan hệ. Máy đã ghi lại. <b>Đừng bấm đồng ý trên điện thoại.</b>",
    );
  const kept = async () =>
    (
      await w.rows<{ relation: string }>(
        `select r.relation from messaging_relations r join conversations v on v.id = r.conversation_id
          where v.contact_id = $1 and r.looked_at > r.invited_at`,
        [contact!.id],
      )
    )[0]?.relation;
  await until(async () => (await kept()) !== undefined, "the product never kept it", NEXT_MS);
  if (!readsAsAsked(flags) || (await kept()) !== "asked")
    await stop(
      "Zalo's numbers do not read as «the brokerage asked»",
      "Zalo trả lời khác điều máy đang hiểu. Máy đã ghi lại. <b>Đừng bấm đồng ý trên điện thoại.</b>",
    );
  await seen(says(MARK), "the mark went away");
  expect(await inResult(page, INVITE).count(), "they could be invited again").toBe(0);
  note("still-marked", "screen");

  // 5. Accepted on the phone.
  expect(await says(FRIEND)(), "friends before anybody accepted").toBe(false);
  await tell(
    guide,
    "Bước 5 · Đồng ý kết bạn",
    `Trên điện thoại thứ hai, bấm <b>đồng ý</b>. Xong mới bấm nút dưới đây, rồi bấm <b>«Tìm trên Zalo»</b> cạnh số điện
     thoại một lần nữa.`,
    "Đã đồng ý, sang Liên hệ",
  );
  note("accepted", "person");
  if (REHEARSAL && wrong !== "not accepted") person.relation = "friend";
  await page.bringToFront();
  if (REHEARSAL) await lookAgain();
  await seen(says(FRIEND), "the screen never said they are friends", PERSON_MS);
  note("friend-shown", "screen");

  // 6. A number the person knows is not on Zalo.
  await openUnit(page, other);
  await tell(
    guide,
    "Bước 6 · Số không có Zalo",
    `Bấm nút dưới đây trước. Đây là một căn khác. Bấm <b>«Ghi chủ nhà»</b>, đặt một tên bất kỳ, gõ <b>số không có
     Zalo</b>, rồi bấm <b>«Tìm trên Zalo»</b>. Không cần lưu.`,
    "Sang Bảng hàng",
  );
  await page.bringToFront();
  if (REHEARSAL) await type("[Tên] Chủ khác", NOBODY);
  const found = typed.locator('[data-slot="zalo-person"]');
  await seen(
    async () => (await typed.getByText(NOT_FOUND).count()) + (await found.count()) > 0,
    "the screen never answered about the last number",
    PERSON_MS,
  );
  if ((await found.count()) > 0)
    await stop("somebody is on Zalo with the last number", "Số này có Zalo, nên bước 6 chưa tính.");
  note("nobody-found", "screen");

  await withOne(sleep(1_000));
  await tell(
    guide,
    "Xong",
    "Bài thử đạt. Số điện thoại, tên và phiên Zalo của lần thử được xoá khi đóng cửa sổ này.",
    "Đóng",
  );
}

const inOrder = (lines: Line[]) => [...lines].sort((a, b) => a.at.localeCompare(b.at));

let db: pg.Client;
test.beforeAll(async () => {
  db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
});
test.afterAll(async () => {
  await db?.end();
});

/** `[what goes wrong, the words the trial must stop with]`. */
const REHEARSALS: [string, Wrong | undefined, string][] = [
  ["đủ sáu bước", undefined, ""],
  ["không tìm ra người", "no such person", "the person was never shown"],
  ["còn lời mời từ lần trước", "asked before", "the two numbers are not strangers"],
  ["Zalo không trả lời lời mời", "no answer", "the invitation did not go: no code"],
  ["Zalo từ chối lời mời", "refused", "the invitation did not go: 215"],
  ["lời mời thứ hai", "second", "more than one invitation was sent"],
  ["ba con số ngược lại", "other way", "Zalo's numbers do not read as «the brokerage asked»"],
  ["Zalo thiếu một con số", "left out", NOT_TOLD],
  ["chưa đồng ý", "not accepted", "the screen never said they are friends"],
  ["số cuối có Zalo", "sixth found", "somebody is on Zalo with the last number"],
  ["dịch vụ của bản khác", "older service", APART],
];

if (REHEARSAL)
  for (const [name, wrong, want] of REHEARSALS)
    test(`diễn lại: ${name}`, async ({ page, context, baseURL }) => {
      test.setTimeout(4 * MINUTE);
      const w = await makeInbox(db, baseURL!);
      const lines: Line[] = [];
      try {
        const end = await trial(page, context, w, baseURL!, lines, wrong).catch((e: Error) => e);
        if (wrong) return expect(end instanceof Error ? end.message : "it passed").toContain(want);
        if (end instanceof Error) throw end;
        const got = inOrder(lines);
        const found: string[] = problems(got, () => []);
        expect(found.filter((p) => !p.endsWith("not the real library"))).toEqual([]);
        expect(found, "a rehearsal is taken for the real Zalo").toHaveLength(got.length);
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
    const lines: Line[] = [];
    try {
      await trial(page, context, w, baseURL!, lines);
    } finally {
      await w.stop();
      // Once Zalo's three numbers were read they are kept even when the trial stops there: they say what to correct. The
      // reader refuses such a record, since steps are missing.
      if (lines.some((l) => l.step === WAITING)) {
        mkdirSync(dirname(FILE), { recursive: true });
        const text = inOrder(lines).map((l) => JSON.stringify(l));
        writeFileSync(`${FILE}.tmp`, `${text.join("\n")}\n`);
        renameSync(`${FILE}.tmp`, FILE);
      }
    }
  });
