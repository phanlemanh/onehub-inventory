// What an owner, a list agent and the service go through in the inbox (row ZL-2): one scene for each case of
// _acceptance/hop-thu-doc-va-tra-loi/evals.yaml that needs the browser, the database and the real service at once; what a
// database or a unit test measures alone is named in rang/chay.sh. Each scene gives its failures a fixed message:
// rang/pha.pw.ts applies one break to the product and asks for that very message. Expected words are written by hand from
// the state table the owner approved, never read from the code.
import { randomUUID } from "node:crypto";
import { cpSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

import { expect, type Browser, type Page } from "@playwright/test";

import { tempDir } from "../support/temp-dir";
import { openAccountMenu, signInWithCode } from "./dang-nhap-vai";
import {
  another,
  API,
  box,
  door,
  enter,
  entryOf,
  honest,
  noteBox,
  openInbox,
  PHONE,
  rowOf,
  search,
  send,
  tab,
  talk,
  talking,
  unitsOf,
  type Inbox,
  type Owner,
} from "./hop-thu-san";
import { pressOnceRead } from "./ket-ban-san";
import { button, seenIn, sleep, until } from "./zalo-san";

export type Scene = {
  eval: "E1" | "E2" | "E3" | "E4" | "E5" | "E6" | "E7" | "E8" | "E9" | "E12";
  run(page: Page, w: Inbox, browser: Browser): Promise<void>;
  /** Longer than the suite's own limit. */
  ms?: number;
};

/** What an owner says reaches the screen within this long, without a reload. */
const SEEN_MS = 30_000;
const shows = (page: Page, text: string, message: string, ms = SEEN_MS) =>
  expect(page.getByText(text).first(), message).toBeVisible({ timeout: ms });
const hides = (page: Page, text: string, message: string, ms = SEEN_MS) =>
  expect(page.getByText(text), message).toHaveCount(0, { timeout: ms });
const hour = (at: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
  }).format(at);
const HELD = "Có tin từ người chưa nhận ra. Gõ tên chủ nhà rồi bấm «Tìm trên Zalo».";
// Row ZL-4: the row of a found owner says how they stand with the brokerage, and the conversation where messages will show.
const FOUND_SILENT = "Chưa kết bạn với Zalo của sàn.";
const WILL_WRITE = "Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.";
const NOT_MINE = "Bạn không còn giữ căn của chủ nhà này.";
const DAY_FULL = "Hôm nay sàn đã hết lượt tìm trên Zalo.";
const UNCLEAR = "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.";
const NO_SUCH = "Không có cuộc trò chuyện này";

const find = async (page: Page, code: string) => {
  await search(page).fill(code);
  await button(page, "Tìm trên Zalo").click();
};
/**
 * Keeps back what the page tells of who has a conversation open (row ZL-3) until the function it gives back is called. The
 * answer to it alone makes a tab of another session load itself again, at a moment no scene chooses.
 */
const holdHere = async (page: Page) => {
  const held: (() => Promise<void>)[] = [];
  let hold = true;
  await page.route(`**${API}/conversations/*/here`, async (route) => {
    if (!hold) return route.fallback();
    held.push(() => route.fallback());
  });
  return () => {
    hold = false;
    // Not waited for: the first answer makes the tab load itself again, and the others then end nowhere.
    for (const answer of held) void answer().catch(() => {});
  };
};
/** The press «Gửi» that asks: a press on an emptied box asks nothing, and a scene of it would measure nothing. */
const pressSend = async (page: Page, words: string) => {
  await expect(box(page), "the words were gone before the press").toHaveValue(words);
  const asked = page.waitForRequest(
    (one) => one.method() === "POST" && new URL(one.url()).pathname.endsWith("/messages"),
  );
  await button(page, "Gửi").click();
  await asked;
};
const texts = async (w: Inbox, { contactId }: Owner) =>
  (await w.entries(contactId)).map((e) => e.text);
const arrived = (w: Inbox, owner: Owner, n: number, message = "message lost") =>
  until(async () => (await w.entries(owner.contactId)).length >= n, message, SEEN_MS);
/** The conversation of an owner, as its id. */
const idOf = async (w: Inbox, { contactId }: { contactId: string }) =>
  (
    await w.rows<{ id: string }>(
      "select id from conversations where contact_id = $1 order by last_entry_at desc nulls last limit 1",
      [contactId],
    )
  )[0]!.id;
const written = (text: string) => ({ requestId: randomUUID(), text });
const deliveries = async (w: Inbox, { contactId }: { contactId: string }) =>
  (await w.entries(contactId)).filter((e) => e.kind === "out").map((e) => e.delivery);
/** Every message this owner was sent has come to an end the screen can tell. */
const settled = (w: Inbox, owner: Owner, n: number, ms = 90_000) =>
  until(
    async () => {
      const all = await deliveries(w, owner);
      return all.length === n && !all.includes("sending");
    },
    "a message never came to an end",
    ms,
  );
/** Nothing that can only be looked at: a button that does nothing now is not there (the rule of the buttons). */
const noDimmed = (page: Page) =>
  expect(
    page.locator('[data-slot="fill-frame"]').locator("button:disabled, [aria-disabled=true]"),
    "a dimmed button",
  ).toHaveCount(0);

export const SCENES = {
  // E1: what an owner writes

  "tin tới đúng cuộc": {
    eval: "E1",
    ms: 150_000,
    async run(page, w) {
      const [a, b] = [await w.known("A", 1, "SA5 12.08"), await w.known("B", 2, "S2 03.11")];
      w.startService();
      await w.connect();
      const before = "chuoi-truoc-khi-noi";
      w.zalo.message({ from: a.user, text: before, at: Date.now() - 3_600_000 });
      await enter(page, w.D.email);
      const first = w.zalo.message({ from: a.user, text: "Căn 12.08 còn không em" });
      w.zalo.message({ from: a.user, text: "Chị cần gấp" });
      await expect(rowOf(page, a), "not shown within 30 seconds").toBeVisible({
        timeout: SEEN_MS,
      });
      await rowOf(page, a).click();
      await expect(entryOf(page, "Chị cần gấp")).toBeVisible();
      expect(
        (await talk(page).locator('[data-kind="in"]').allInnerTexts()).map((t) => t.split("\n")[0]),
      ).toEqual(["Căn 12.08 còn không em", "Chị cần gấp"]);

      // Said twice by Zalo, under one id.
      w.zalo.message({ from: a.user, text: "Căn 12.08 còn không em", ref: first });
      w.zalo.message({ from: a.user, kind: "photo" });
      const group = "chuoi-cua-nhom";
      w.zalo.message({ group: true, from: a.user, text: group });
      w.zalo.message({ from: a.user, text: "tin sau cùng" });
      await shows(page, "Chủ nhà gửi ảnh. Mở Zalo của sàn trên điện thoại để xem.", "no photo");
      await arrived(w, a, 4);
      await until(async () => (await texts(w, a)).includes("tin sau cùng"), "message lost");
      expect(await seenIn(w, group), "group message stored").toEqual([]);
      expect(await texts(w, a), "duplicate message").toHaveLength(4);
      expect(await seenIn(w, before), "message from before the connection").not.toContain(
        "database",
      );
      expect(await w.entries(b.contactId), "in another conversation").toEqual([]);
    },
  },

  "một tin hỏng giữa hai tin tốt": {
    eval: "E1",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      const next = await w.neighbour();
      w.startService();
      await w.connect();
      await w.connect("own-2", next.admin);
      const to = "own-1";
      w.zalo.message({ from: a.user, text: "tốt một", to });
      w.zalo.message({ from: "", text: "không người gửi", to });
      w.zalo.message({ from: a.user, kind: "video" as never, to });
      w.zalo.message({ from: a.user, text: "có ký tự\u0000 trống", to });
      w.zalo.message({ from: a.user, text: "dài ".repeat(3_000), to });
      w.zalo.message({ from: a.user, text: "tốt hai", to });
      await until(
        async () => {
          const all = await texts(w, a);
          return all.includes("tốt một") && all.includes("tốt hai");
        },
        "good message lost",
        SEEN_MS,
      );
      await enter(page, w.D.email, a);
      await shows(page, "tốt hai", "good message lost");
      await shows(page, "có ký tự trống", "a zero character lost the message");
      await shows(page, "Có một tin không đọc được.", "an unreadable message is not told");
      w.zalo.message({ from: "nguoi-la", text: "chuoi-cua-san-ben", to: "own-2" });
      await until(
        async () =>
          (await w.rows("select 1 from conversations where company_id = $1", [next.companyId]))
            .length === 1,
        "another company lost its connection",
        SEEN_MS,
      );
    },
  },

  "mất lời gọi mang tin": {
    eval: "E1",
    ms: 200_000,
    async run(_page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      const service = w.startService();
      await w.connect();
      // The product cannot be reached while the message comes.
      w.line.cut();
      w.zalo.message({ from: a.user, text: "lúc đứt đường" });
      await sleep(6_500);
      w.line.restore();
      await arrived(w, a, 1, "message lost on crash");
      // The product has it, and its answer is lost.
      w.line.lose(1, ({ received }) => received?.length);
      w.zalo.message({ from: a.user, text: "mất câu trả lời" });
      await arrived(w, a, 2, "message lost on crash");
      // The service dies with the message in its hands.
      w.line.cut();
      w.zalo.message({ from: a.user, text: "lúc dịch vụ chết" });
      await sleep(500);
      await w.kill(service);
      w.line.restore();
      w.startService();
      await arrived(w, a, 3, "message lost on crash");
      await w.asked(2);
      expect(await texts(w, a), "duplicate message").toEqual([
        "lúc đứt đường",
        "mất câu trả lời",
        "lúc dịch vụ chết",
      ]);
    },
  },

  "dừng năm phút": {
    eval: "E1",
    ms: 180_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      await w.kill(w.services[0]!);
      await w.pass(300);
      const from = (await w.row())!["service_seen_at"] as Date;
      for (const n of [1, 2, 3]) w.zalo.message({ from: a.user, text: `lúc nghỉ ${n}` });
      const back = new Date();
      w.startService();
      for (const n of [1, 2, 3]) await shows(page, `lúc nghỉ ${n}`, "message lost", 60_000);
      const line = page.getByText(/^Zalo của sàn mất kết nối từ .* có thể thiếu tin\.$/);
      await expect(line, "the gap is not told").toBeVisible({ timeout: SEEN_MS });
      const told = await line.innerText();
      expect(
        [hour(back), hour(new Date())].map((to) => told.includes(`từ ${hour(from)} tới ${to}`)),
      ).toContain(true);
    },
  },

  "đứt hai giây": {
    eval: "E1",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      w.zalo.drop();
      w.zalo.message({ from: a.user, text: "lúc rớt mạng" });
      await sleep(2_000);
      w.zalo.restore();
      await shows(page, "lúc rớt mạng", "message lost", 60_000);
      await w.asked(2);
      await openInbox(page, a);
      await expect(page.getByText("có thể thiếu tin")).toHaveCount(0);
    },
  },

  // E2: someone the brokerage does not recognise

  "người chưa nhận ra": {
    eval: "E2",
    ms: 260_000,
    async run(page, w, browser) {
      const [first, second] = [
        { code: "SA5 12.08", user: "zalo-giau-1", phone: PHONE(1), text: "chuoi-giau-mot" },
        { code: "S2 03.11", user: "zalo-giau-2", phone: PHONE(2), text: "chuoi-giau-hai" },
      ].map((s) => ({ ...s, contactId: "" })) as [HiddenOwner, HiddenOwner];
      for (const s of [first, second]) {
        s.contactId = await w.contact(s.code, [s.phone]);
        await w.unit(w.D, s.code, [s.contactId]);
        w.zalo.addPerson({ user: s.user, phone: s.phone }); // the profile shows no number
      }
      const next = await w.neighbour();
      w.startService();
      await w.connect();
      await w.connect("own-2", next.admin);
      await enter(page, w.D.email);
      const theirs = await another(browser, page, w.E.email);
      await openInbox(theirs);
      const beside = await another(browser, page, next.agent.email);
      for (const p of [page, theirs, beside])
        expect((await door(p, "GET", "/inbox")).body["held"], "held with nothing kept").toBe(false);

      for (const s of [first, second]) w.zalo.message({ from: s.user, text: s.text, to: "own-1" });
      await shows(page, HELD, "no held line for D");
      await shows(theirs, HELD, "no held line for E");
      expect(
        (await door(beside, "GET", "/inbox")).body["held"],
        "held line of another company",
      ).toBe(false);
      for (const p of [page, theirs]) {
        const { status, text } = await door(p, "GET", "/inbox");
        expect(status).toBe(200);
        const drawn = await p.locator("body").innerText();
        for (const s of [first, second])
          for (const hidden of [s.text, s.user, s.phone]) {
            expect(text, "a held message is readable").not.toContain(hidden);
            expect(drawn, "a held message is readable").not.toContain(hidden);
          }
      }

      await find(page, first.code);
      await expect(rowOf(page, first), "held messages missing").toBeVisible({ timeout: SEEN_MS });
      await expect(rowOf(page, first), "held messages missing").toContainText(first.text);
      expect(w.calls("find-user"), "one press, one lookup").toHaveLength(1);
      await search(page).fill("");
      await expect(page.getByText(HELD), "the other one is still held").toBeVisible();
      // What they write next comes by itself.
      w.zalo.message({ from: first.user, text: "chuoi-sau-khi-tim", to: "own-1" });
      await shows(page, "chuoi-sau-khi-tim", "message lost");

      await find(page, second.code);
      await expect(rowOf(page, second), "held messages missing").toBeVisible({ timeout: SEEN_MS });
      await search(page).fill("");
      await hides(page, HELD, "held line still on");
      await hides(theirs, HELD, "held line still on");
      expect(w.calls("find-user")).toHaveLength(2);
      for (const p of [theirs, beside]) await p.context().close();
    },
  },

  "kết cục của lần tìm": {
    eval: "E2",
    ms: 260_000,
    async run(page, w, browser) {
      const owner = async (n: number, code: string, keeper = w.D) => {
        const contactId = await w.contact(code, [PHONE(n)]);
        await w.unit(keeper, code, [contactId]);
        return { contactId, code };
      };
      await owner(1, "SA5 12.08"); // no Zalo
      await owner(2, "S2 03.11"); // refused
      await owner(3, "S1 07.02"); // no answer
      const silent = await owner(4, "S3 05.05");
      await owner(5, "S4 09.10"); // the same person as the owner E keeps
      const last = await owner(6, "S5 11.11");
      const hers = await owner(7, "T1 01.01", w.E);
      w.zalo.addPerson({ user: "zalo-im", phone: PHONE(4) });
      w.zalo.addPerson({ user: "zalo-cua-e", phone: PHONE(7), shows: PHONE(7) });
      w.zalo.addPerson({ user: "zalo-cua-e", phone: PHONE(5), shows: PHONE(7) });
      w.startService();
      await w.connect();
      w.zalo.message({ from: "zalo-cua-e", text: "chuoi-gui-cho-e" });
      await until(
        async () => (await w.entries(hers.contactId)).length === 1,
        "message lost",
        SEEN_MS,
      );
      await enter(page, w.D.email);
      const theirs = await another(browser, page, w.E.email);
      await openInbox(theirs);

      // A unit someone else keeps leads a list agent to nobody, by its code or by a call.
      const call = () => ({ requestId: randomUUID(), contactId: hers.contactId, phone: 0 });
      await openInbox(page);
      await search(page).fill(hers.code);
      await shows(page, "Không có cuộc nào khớp", "owner of another keeper found");
      await expect(button(page, "Tìm trên Zalo")).toHaveCount(0);
      expect((await door(page, "POST", "/find", call())).status).toBe(403);
      // One who also leads a team reads every conversation (row ZL-3): the code leads to it, and there is nobody to look up.
      await w.leads(w.D, true);
      await openInbox(page);
      await search(page).fill(hers.code);
      await expect(rowOf(page, hers), "a team lead finds no conversation").toBeVisible();
      await expect(button(page, "Tìm trên Zalo")).toHaveCount(0);
      expect(await door(page, "POST", "/find", call())).toMatchObject({
        status: 200,
        body: { found: true },
      });
      await w.leads(w.D, false);
      await openInbox(page);
      expect(w.calls("find-user"), "a lookup for someone else's owner").toHaveLength(0);

      await find(page, "SA5 12.08");
      await shows(page, "Số này không có Zalo, hoặc người ấy chặn tìm bằng số.", "not-found");
      w.zalo.answerNext({ refuse: 221 });
      await find(page, "S2 03.11");
      await shows(page, "Chưa tìm được: Zalo từ chối lần tìm này.", "refused");
      w.zalo.answerNext("silence");
      await find(page, "S1 07.02");
      await shows(page, "Chưa tìm được: Zalo không trả lời.", "unclear", 40_000);
      expect(w.calls("find-user"), "one press, one lookup").toHaveLength(3);

      await find(page, silent.code);
      await shows(page, FOUND_SILENT, "found, and has not written");
      await expect(button(page, "Tìm trên Zalo")).toHaveCount(0);
      await openInbox(page);
      await search(page).fill(silent.code);
      await shows(page, FOUND_SILENT, "found is forgotten");
      await openInbox(page, { contactId: silent.contactId });
      await shows(page, WILL_WRITE, "where their messages will show is not told");
      await openInbox(page);
      const again = { requestId: randomUUID(), contactId: silent.contactId, phone: 0 };
      expect((await door(page, "POST", "/find", again)).body).toEqual({ found: true });
      expect(w.calls("find-user"), "found once is enough").toHaveLength(4);
      const talkId = await idOf(w, silent);
      const refused = await door(
        page,
        "POST",
        `/conversations/${talkId}/messages`,
        written("chào"),
      );
      expect(refused).toMatchObject({ status: 409, body: { why: "never-wrote" } });

      await find(page, "S4 09.10");
      await shows(
        page,
        "Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.",
        "attached",
      );
      const mine = await door(page, "GET", "/inbox");
      expect(mine.status).toBe(200);
      expect(mine.text).not.toContain("chuoi-gui-cho-e");
      expect((await door(theirs, "GET", "/inbox")).text).toContain("chuoi-gui-cho-e");

      // Nobody takes the task: the service is not there.
      await w.kill(w.services[0]!);
      await find(page, last.code);
      await until(async () => (await w.tasks("find-user")).length === 6, "no task was placed");
      await w.pass(61);
      await shows(page, "Chưa tìm được: Zalo của sàn đang mất kết nối.", "offline");
      expect(w.calls("send-text"), "a lookup wrote to someone").toHaveLength(0);
      await theirs.context().close();
    },
  },

  "hết lượt trong ngày": {
    eval: "E2",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      const v = await w.contact("V", [PHONE(2)]);
      await w.unit(w.D, "S2 03.11", [v]);
      await talking(page, w, a);
      await w.renumber(a.contactId, PHONE(3));
      await w.owner.query(
        `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
         select $1, c.id, 'x', 'find-user', $2, gen_random_uuid(), 'done', now()
           from messaging_channels c, generate_series(1, 100) where c.company_id = $1`,
        [w.companyId, w.D.id],
      );
      await openInbox(page, a);
      await shows(
        page,
        "Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi.",
        "number-changed",
      );
      await shows(
        page,
        `${DAY_FULL} Mai tìm lại rồi nhắn.`,
        "the day is not told in the conversation",
      );
      await search(page).fill("S2 03.11");
      await expect(page.getByText(DAY_FULL, { exact: true })).toBeVisible();
      await expect(button(page, "Tìm trên Zalo"), "a lookup is still offered").toHaveCount(0);
      const call = { requestId: randomUUID(), contactId: v, phone: 0 };
      expect((await door(page, "POST", "/find", call)).body["why"]).toBe("day-full");
      for (let n = 0; n < 20; n += 1) await door(page, "GET", "/inbox");
      expect(await w.tasks("find-user")).toHaveLength(100);
      expect(w.calls("find-user")).toHaveLength(0);
    },
  },

  "đổi số của chủ nhà": {
    eval: "E2",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      await w.renumber(a.contactId, PHONE(9));
      await shows(
        page,
        "Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi.",
        "number-changed",
      );
      await expect(entryOf(page, "Căn này còn không em")).toBeVisible();
      await expect(button(page, "Gửi")).toHaveCount(0);
      const talkId = await idOf(w, a);
      const refused = await door(
        page,
        "POST",
        `/conversations/${talkId}/messages`,
        written("chào"),
      );
      expect(refused).toMatchObject({ status: 409, body: { why: "number-changed" } });
      w.zalo.addPerson({ user: a.user, phone: PHONE(9) });
      await button(page, "Tìm trên Zalo").click();
      await expect(button(page, "Gửi"), "still closed after the lookup").toBeVisible({
        timeout: SEEN_MS,
      });
      // It comes back in the place of «Tìm trên Zalo»: a press in that very moment was not meant for it (SP-3).
      await box(page).fill("Dạ còn ạ");
      await pressOnceRead(button(page, "Gửi"));
      await expect(entryOf(page, "Dạ còn ạ")).toBeVisible();
      await settled(w, a, 1);
      expect(w.calls("send-text")).toHaveLength(1);
    },
  },

  // E3: the inbox follows the unit

  "chuyển căn": {
    eval: "E3",
    ms: 240_000,
    async run(page, w, browser) {
      const a = await w.known("A", 1, "SA5 12.08");
      const b = await w.known("B", 2, "S2 03.11");
      const c = await w.known("C", 3, "S1 07.02");
      await talking(page, w, a);
      for (const o of [b, c]) w.zalo.message({ from: o.user, text: "Em ơi" });
      await arrived(w, b, 1);
      await arrived(w, c, 1);
      await tab(page, "Ghi chú nội bộ").click();
      await noteBox(page).fill("Chị hay bận buổi sáng");
      await button(page, "Lưu ghi chú").click();
      await expect(entryOf(page, "Chị hay bận buổi sáng")).toBeVisible();
      await tab(page, "Trả lời").click();
      const press = async (of: Owner) =>
        expect(
          (
            await door(
              page,
              "POST",
              `/conversations/${await idOf(w, of)}/messages`,
              written("gửi dở"),
            )
          ).status,
        ).toBe(200);
      const stopped = async (...of: Owner[]) => {
        for (const o of of) await settled(w, o, 1);
        expect(w.calls("send-text"), "sent after handover").toHaveLength(0);
        for (const o of of)
          expect((await w.entries(o.contactId)).at(-1)).toMatchObject({
            delivery: "not-sent",
            why: "not-allowed",
          });
      };

      // Pressed, and nobody has taken it yet, when the right to it goes: a unit handed over, an owner taken off. D is in
      // the company all the while, so nothing but the unit can stop the two.
      await w.kill(w.services[0]!);
      await send(page, "gửi dở cho A");
      await press(b);
      await w.handOver(a.listing, w.E);
      await w.disown(b.listing, b.contactId);
      await shows(page, NOT_MINE, "D still reads it");
      for (const gone of ["Căn này còn không em", "Chị hay bận buổi sáng", a.name])
        await expect(talk(page).getByText(gone)).toHaveCount(0);
      expect((await door(page, "GET", `/inbox/${a.contactId}`)).status).toBe(404);
      const again = w.startService();
      await stopped(a, b);

      // The same with the person locked, the unit still theirs; and what they have open, the conversation on one page and
      // only the list on another, is taken off the screen when it next asks.
      await w.kill(again);
      await openInbox(page, c);
      await tab(page, "Ghi chú nội bộ").click();
      await noteBox(page).fill("Hẹn chị C thứ Bảy");
      await button(page, "Lưu ghi chú").click();
      await expect(entryOf(page, "Hẹn chị C thứ Bảy")).toBeVisible();
      await tab(page, "Trả lời").click();
      await box(page).fill("viết dở cho C");
      await press(c);
      const listOnly = await page.context().newPage();
      await openInbox(listOnly);
      await expect(rowOf(listOnly, c)).toContainText(c.name);
      await w.owner.query(
        "update company_members set locked_at = now(), locked_by = $3 where company_id = $1 and user_id = $2",
        [w.companyId, w.D.id, w.people.CompanyAdmin.id],
      );
      for (const [open, ms] of [
        [page, 10_000],
        [listOnly, 25_000],
      ] as const) {
        const still = "a locked person still reads what was open";
        await expect(open.getByText("Phiên đăng nhập đã hết hạn"), still).toBeVisible({
          timeout: ms,
        });
        for (const gone of [c.name, c.code, "Em ơi", "Hẹn chị C thứ Bảy", "gửi dở"])
          await expect(open.locator("body"), still).not.toContainText(gone);
      }
      await expect(box(page)).toHaveValue("viết dở cho C");
      await listOnly.close();
      w.startService();
      await stopped(c);

      const theirs = await another(browser, page, w.E.email);
      await openInbox(theirs, a);
      await expect(entryOf(theirs, "Căn này còn không em")).toBeVisible();
      await expect(entryOf(theirs, "Chị hay bận buổi sáng")).toContainText(w.D.name);
      await expect(entryOf(theirs, "gửi dở cho A")).toContainText(
        "Chưa đi: Người gửi không còn quyền nhắn ở cuộc này.",
      );
      await expect(rowOf(theirs, b)).toHaveCount(0);
      // The owner is put back on a unit of E: every line is there again.
      await w.own(await w.unit(w.E, "S6 02.02", []), b.contactId);
      expect((await door(theirs, "GET", `/inbox/${b.contactId}`)).body["entries"]).toHaveLength(2);
      await theirs.context().close();
    },
  },

  "ai mở được Hộp thư": {
    eval: "E3",
    ms: 150_000,
    async run(page, w, browser) {
      const a = await w.known("A", 1, "SA5 12.08");
      const next = await w.neighbour();
      await talking(page, w, a);
      const talkId = await idOf(w, a);
      const doors: ["GET" | "POST" | "PATCH", string, object?][] = [
        ["GET", "/inbox"],
        ["GET", `/inbox/${a.contactId}`],
        ["POST", `/conversations/${talkId}/messages`, written("chào")],
        ["POST", `/conversations/${talkId}/notes`, written("ghi")],
        ["PATCH", `/conversations/${talkId}`, { status: "done", seenSeq: 0 }],
        ["POST", "/find", { requestId: randomUUID(), contactId: a.contactId, phone: 0 }],
      ];
      // Row ZL-8a (AC-1): a buyer's agent has an inbox, of their own buyers. An owner's conversation is not in it, nor at its address.
      const K = { name: "BuyerAgent", email: w.people.BuyerAgent.email };
      const buyers = await another(browser, page, K.email);
      for (const at of [undefined, a]) {
        await openInbox(buyers, at);
        await expect(rowOf(buyers, a), "K has an owner's conversation").toHaveCount(0);
        for (const kept of [a.name, "Căn này còn không em"])
          await expect(buyers.locator("body"), "K reads an owner").not.toContainText(kept);
      }
      await buyers.context().close();
      // The two who look after the whole company read it (row ZL-3); only the team lead may look an owner up.
      for (const [role, finds] of [
        ["TeamLead", 200],
        ["CompanyAdmin", 403],
      ] as const) {
        const theirs = await another(browser, page, w.people[role].email);
        await openInbox(theirs, a);
        await expect(
          entryOf(theirs, "Căn này còn không em"),
          `${role} cannot read it`,
        ).toBeVisible();
        for (const path of ["/inbox", `/inbox/${a.contactId}`]) {
          const said = await door(theirs, "GET", path);
          expect(said.status, `${role} GET ${path}`).toBe(200);
          expect(said.text, `${role} GET ${path}`).toContain("Căn này còn không em");
        }
        const pressed = { requestId: randomUUID(), contactId: a.contactId, phone: 0 };
        expect((await door(theirs, "POST", "/find", pressed)).status, `${role} looks up`).toBe(
          finds,
        );
        await theirs.context().close();
      }
      // A list agent of the same company who keeps no unit of the owner, one of another company, and the buyer's agent.
      for (const other of [w.E, next.agent, K]) {
        const theirs = await another(browser, page, other.email);
        const said = await door(theirs, "GET", "/inbox");
        expect(said.status).toBe(200);
        expect(said.text).not.toContain(a.contactId);
        for (const [method, path, data] of doors.slice(1)) {
          const answer = await door(theirs, method, path, data);
          expect([403, 404], `${other.name} ${method} ${path}`).toContain(answer.status);
          expect(answer.text).not.toContain("Căn này còn không em");
        }
        await theirs.context().close();
      }
      expect(await w.entries(a.contactId)).toHaveLength(1);
      expect(w.calls("send-text")).toHaveLength(0);
    },
  },

  // E4: one press, one message

  "một lần bấm": {
    eval: "E4",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      const text = "Dạ còn ạ 🏡\nMai em qua, chị «rảnh» không?";
      await box(page).fill(text);
      await button(page, "Gửi").dblclick();
      await expect(entryOf(page, "Dạ còn ạ")).toContainText("Đã chuyển", { timeout: 15_000 });
      await expect(entryOf(page, "Dạ còn ạ")).toContainText(w.D.name);
      await expect(entryOf(page, "Dạ còn ạ")).toContainText(/\d\d:\d\d/);
      await expect(box(page)).toHaveValue("");
      expect(JSON.stringify(w.zalo.calls), "author name leaked").not.toContain(w.D.name);
      expect(w.calls("send-text"), "sent twice").toEqual([{ kind: "send-text", to: a.user, text }]);

      const path = `/conversations/${await idOf(w, a)}/messages`;
      const press = written("phát lại");
      const [one, two] = [
        await door(page, "POST", path, press),
        await door(page, "POST", path, press),
      ];
      expect([one.status, two.status]).toEqual([200, 200]);
      expect(two.body["id"], "sent twice").toBe(one.body["id"]);
      await settled(w, a, 2);
      await w.asked(3);
      expect(w.calls("send-text"), "sent twice").toHaveLength(2);
      for (const more of [{ to: [a.user, "zalo-b"] }, { to: "group-1" }, { group: true }])
        expect((await door(page, "POST", path, { ...written("chào"), ...more })).status).toBe(400);
      expect(w.calls("send-text")).toHaveLength(2);
    },
  },

  "phím Enter": {
    eval: "E4",
    ms: 200_000,
    async run(page, w, browser) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      const pressed = (more: object) =>
        box(page).evaluate((el, { keyCode, ...init }: { keyCode?: number; repeat?: boolean }) => {
          const event = new KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
            ...init,
          });
          if (keyCode) Object.defineProperty(event, "keyCode", { value: keyCode });
          el.dispatchEvent(event);
        }, more);
      // Counted in the browser: a slow first call must not hide behind a table that is still empty.
      let posts = 0;
      page.on("request", (r) => {
        if (r.method() === "POST" && r.url().endsWith("/messages")) posts += 1;
      });
      const none = async (why: string) => {
        await page.waitForTimeout(300);
        expect(posts, why).toBe(0);
        expect(await deliveries(w, a), why).toEqual([]);
      };
      await box(page).fill("đang gõ");
      await pressed({ isComposing: true });
      await none("sent while composing");
      await pressed({ keyCode: 229 });
      await none("sent while composing");
      await pressed({ repeat: true });
      await none("sent by a key held down");
      await box(page).press("Shift+Enter");
      await expect(box(page)).toHaveValue("đang gõ\n");
      await none("sent by Shift+Enter");

      for (const [text, why] of [
        ["   ", "Viết tin trước khi gửi."],
        ["a".repeat(2_001), "Dài quá 2.000 ký tự. Rút bớt hoặc chia làm hai tin."],
      ] as const) {
        await box(page).fill(text);
        await box(page).press("Enter");
        await expect(page.getByText(why)).toBeVisible();
        await expect(box(page)).toHaveValue(text);
      }
      await none("sent what cannot be sent");

      await tab(page, "Ghi chú nội bộ").click();
      await noteBox(page).fill("ghi cho đội");
      await noteBox(page).press("Enter");
      await until(async () => (await w.entries(a.contactId)).length === 2, "nothing was written");
      expect((await w.entries(a.contactId)).at(-1)!.kind, "note sent by Enter").toBe("note");
      await tab(page, "Trả lời").click();
      await box(page).fill("gửi bằng Enter");
      await box(page).press("Enter");
      await settled(w, a, 1);
      expect(w.calls("send-text").map((c) => c["text"])).toEqual(["gửi bằng Enter"]);

      // Under a finger, Enter only makes a new line.
      const phone = await another(browser, page, w.D.email, {
        viewport: { width: 360, height: 740 },
        hasTouch: true,
        isMobile: true,
      });
      await openInbox(phone, a);
      await box(phone).fill("trên điện thoại");
      await box(phone).press("Enter");
      await expect(box(phone)).toHaveValue("trên điện thoại\n");
      await phone.context().close();

      // Closed for sending: Enter does nothing, and the words stay.
      await box(page).fill("chờ nối lại");
      w.zalo.drop();
      await expect(button(page, "Gửi")).toHaveCount(0, { timeout: SEEN_MS });
      await box(page).press("Enter");
      await expect(box(page)).toHaveValue("chờ nối lại");
      expect(await deliveries(w, a)).toHaveLength(1);
      expect(w.calls("send-text")).toHaveLength(1);
    },
  },

  "để yên mười phút": {
    eval: "E4",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      for (let n = 0; n < 4; n += 1) {
        await w.pass(150);
        await w.asked(2);
      }
      w.zalo.message({ from: a.user, text: "Em ơi" });
      await shows(page, "Em ơi", "message lost");
      await w.asked(2);
      expect(w.calls("send-text"), "answered by itself").toHaveLength(0);
      expect(await deliveries(w, a)).toEqual([]);
    },
  },

  // E5: a message is never said to be what it is not

  "Zalo trả lời đủ kiểu": {
    eval: "E5",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      const ends = [
        ["bị từ chối", { refuse: 221 }, "Chưa đi: Zalo từ chối tin này."],
        ["lỗi 5xx", "broken", UNCLEAR],
        ["không đọc được", "unreadable", UNCLEAR],
        ["Zalo im", "silence", UNCLEAR],
      ] as const;
      for (const [n, [text, how, said]] of ends.entries()) {
        w.zalo.answerNext(how);
        await send(page, text);
        await settled(w, a, n + 1);
        await honest(w, a.contactId);
        await expect(entryOf(page, text)).toContainText(said, { timeout: SEEN_MS });
      }
      const refused = entryOf(page, "bị từ chối");
      // The message that failed last came up a moment ago: a press this soon belongs to the one before.
      await pressOnceRead(refused.getByRole("button", { name: "Gửi lại" }));
      await settled(w, a, 5);
      await expect(entryOf(page, "bị từ chối")).toHaveCount(2);
      await expect(entryOf(page, "bị từ chối").last()).toContainText(w.D.name);
      await expect(entryOf(page, "bị từ chối").last()).toContainText("Đã chuyển");
      expect(w.calls("send-text").filter((c) => c["text"] === "bị từ chối")).toHaveLength(2);
      await expect(refused.first().getByRole("button")).toHaveCount(0);
    },
  },

  "dịch vụ chết giữa chừng": {
    eval: "E5",
    ms: 260_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      await w.kill(w.services.at(-1)!);
      await send(page, "chết trước khi nhận");
      w.startService();
      await settled(w, a, 1);

      // Allowed, and dead before it heard so.
      let died: Promise<void> | null = null;
      w.line.meddle(({ granted }) => {
        if (!granted?.length) return;
        died ??= w.kill(w.services.at(-1)!);
        return "lost";
      });
      await send(page, "chết lúc được cho làm");
      await until(() => died !== null, "never allowed", SEEN_MS);
      await died;
      w.line.meddle(null);
      w.startService();
      await settled(w, a, 2);

      // Zalo has it, and the service died before Zalo answered.
      w.zalo.answerNext("silence");
      await send(page, "chết sau khi gọi");
      await until(() => w.calls("send-text").length === 2, "never called", SEEN_MS);
      await w.kill(w.services.at(-1)!);
      w.startService();
      await settled(w, a, 3);
      await w.asked(3);
      expect(w.calls("send-text"), "sent twice after restart").toHaveLength(2);
      expect(await deliveries(w, a)).toEqual(["delivered", "unclear", "unclear"]);
      await honest(w, a.contactId);

      await send(page, "khởi động lại ba lần");
      for (let n = 0; n < 3; n += 1) {
        await w.kill(w.services.at(-1)!);
        w.startService();
        await sleep(1_500);
      }
      await settled(w, a, 4);
      await w.asked(2);
      expect(w.calls("send-text").length, "sent twice after restart").toBeLessThanOrEqual(3);
      await honest(w, a.contactId);
    },
  },

  "mất lời cho làm": {
    eval: "E5",
    ms: 260_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      const granted = ({ granted }: { granted?: unknown[] }) => granted?.length;
      w.line.lose(1, granted);
      await send(page, "mất một lần");
      await settled(w, a, 1);
      expect(await deliveries(w, a)).toEqual(["delivered"]);
      w.line.lose(6, granted);
      await send(page, "mất sáu lần");
      await settled(w, a, 2);
      let n = 0;
      w.line.meddle(() => (n++ % 2 === 0 ? "lost" : undefined));
      await send(page, "mất cách một lần");
      await settled(w, a, 3);
      w.line.meddle(null);
      await honest(w, a.contactId);
    },
  },

  "lời cho làm tới muộn": {
    eval: "E5",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      // Allowed again and again for 14 seconds without hearing it; what is left of the 20 has run out when it does.
      let since = 0;
      w.line.meddle(({ granted }) => {
        if (!granted?.length) return;
        since ||= Date.now();
        return Date.now() - since < 14_000 ? "lost" : 8_000;
      });
      await send(page, "tới muộn");
      await until(() => since > 0, "never allowed", SEEN_MS);
      await sleep(30_000);
      expect(w.calls("send-text"), "stale send went out").toHaveLength(0);
      w.line.meddle(null);
      await settled(w, a, 1);
      await w.asked(2);
      expect(w.calls("send-text"), "stale send went out").toHaveLength(0);
      await honest(w, a.contactId);
    },
  },

  "việc nằm quá một phút": {
    eval: "E5",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      await w.kill(w.services[0]!);
      await send(page, "nằm chờ");
      await w.pass(61);
      w.startService();
      await w.ready();
      await w.asked(4);
      expect(w.calls("send-text"), "stale send went out").toHaveLength(0);
      await expect(entryOf(page, "nằm chờ")).toContainText(
        "Chưa đi: Zalo của sàn đang mất kết nối.",
        { timeout: SEEN_MS },
      );
    },
  },

  "đổi số khi tin đang chờ": {
    eval: "E5",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      // The first one hangs at Zalo, so the second waits: pressed for the old number, not yet allowed to go.
      w.zalo.answerNext("silence");
      await send(page, "tin treo");
      await send(page, "tin chờ");
      await w.renumber(a.contactId, PHONE(9));
      await until(
        async () => !(await deliveries(w, a)).includes("sending"),
        "a message never came to an end",
        90_000,
      );
      expect(
        w.calls("send-text").filter((c) => c["text"] === "tin chờ"),
        "sent to the old number",
      ).toHaveLength(0);
      await expect(entryOf(page, "tin chờ")).toContainText("Chưa đi: Số của chủ nhà đã đổi.", {
        timeout: SEEN_MS,
      });
    },
  },

  "năm tin cùng lúc": {
    eval: "E5",
    ms: 240_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      const path = `/conversations/${await idOf(w, a)}/messages`;
      const five = async (name: string) => {
        const at = w.zalo.calls.length;
        await Promise.all(
          [1, 2, 3, 4, 5].map((n) => door(page, "POST", path, written(`${name} ${n}`))),
        );
        return at;
      };
      /**
       * The most calls that were at Zalo together, by when the product let each go and heard of its end. Read from the
       * times, because a quick answer is over before a look at the states sees it. A call that waits for another's end
       * may carry a time a moment before it: half a second is allowed.
       */
      const most = async () => {
        const [all] = await w.rows<{ calls: number; most: number }>(
          `select count(*)::int as calls, max(together)::int as most
             from (select (select count(*) from messaging_tasks o
                            where o.company_id = t.company_id and o.granted_at <= t.granted_at
                              and (o.id = t.id or o.ended_at is null
                                   or o.ended_at > t.granted_at + interval '0.5 seconds')) as together
                     from messaging_tasks t
                    where t.company_id = $1 and t.kind = 'send-text' and t.granted_at is not null) x`,
          [w.companyId],
        );
        return all!;
      };
      const watch = async (n: number) =>
        until(
          async () => {
            const all = await deliveries(w, a);
            return all.length === n && !all.includes("sending");
          },
          "a message never came to an end",
          90_000,
        );
      await five("năm");
      await watch(5);
      expect(await most(), "two tasks at once").toEqual({ calls: 5, most: 1 });
      expect(await deliveries(w, a)).toEqual(Array(5).fill("delivered"));
      w.zalo.answerNext("silence");
      await five("treo");
      await watch(10);
      expect(await most(), "two tasks at once").toEqual({ calls: 10, most: 1 });
      const after = (await deliveries(w, a)).slice(5);
      expect(
        after.filter((d) => d === "unclear"),
        "only the one that hung is unclear",
      ).toHaveLength(1);
      await honest(w, a.contactId);
    },
  },

  "hai bản dịch vụ": {
    eval: "E5",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      const copy = tempDir("zalo-e2e-hai-");
      for (const name of readdirSync(w.dir))
        if (name.endsWith(".key") || name === "key-check")
          cpSync(join(w.dir, name), join(copy, name));
      w.startService({ ZALO_DATA_DIR: copy });
      await w.asked(4);
      for (const n of [1, 2, 3]) await send(page, `hai bản ${n}`);
      await settled(w, a, 3);
      expect(await deliveries(w, a)).toEqual(Array(3).fill("delivered"));
      await honest(w, a.contactId);
      rmSync(copy, { recursive: true, force: true });
    },
  },

  // E6: done, and open again

  "xong rồi mở lại": {
    eval: "E6",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      await w.pass(3_600); // so that a message can be older than «Xong»
      await w.asked(2);
      const finish = async () => {
        await button(page, "Xong").click();
        await expect(button(page, "Mở lại")).toBeVisible();
        await expect(rowOf(page, a)).toHaveCount(0);
        await tab(page, "Đã xong").click();
        await expect(rowOf(page, a)).toBeVisible();
        await tab(page, "Chờ trả lời").click();
      };
      const work = async () => (await w.tasks("send-text")).length;
      await finish();
      expect(await work()).toBe(0);
      w.zalo.message({ from: a.user, text: "Em ơi còn đó không" });
      await expect(rowOf(page, a), "reply hidden in done").toBeVisible({ timeout: SEEN_MS });

      await tab(page, "Đang mở").click();
      await finish();
      await button(page, "Mở lại").click();
      await expect(button(page, "Xong")).toBeVisible();
      await expect(rowOf(page, a)).toBeVisible();

      await tab(page, "Đang mở").click();
      await finish();
      // It was written before «Xong», and Zalo gives it only now.
      w.zalo.message({ from: a.user, text: "tin bù", at: Date.now() - 1_800_000 });
      await expect(rowOf(page, a), "reply hidden in done").toBeVisible({ timeout: SEEN_MS });
      expect(await work()).toBe(0);
      expect(w.calls("send-text")).toHaveLength(0);
    },
  },

  // E7: what is said inside

  "ghi chú không ra ngoài": {
    eval: "E7",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      const marker = "chuoi-ghi-chu-noi-bo";
      await tab(page, "Ghi chú nội bộ").click();
      await noteBox(page).fill(marker);
      await tab(page, "Trả lời").click();
      await expect(box(page), "note text in reply box").toHaveValue("");
      await box(page).fill("Dạ còn ạ");
      await tab(page, "Ghi chú nội bộ").click();
      await expect(noteBox(page), "reply text in note box").toHaveValue(marker);
      await button(page, "Lưu ghi chú").click();
      await expect(entryOf(page, marker)).toContainText("Ghi chú nội bộ");
      await tab(page, "Trả lời").click();
      await expect(box(page)).toHaveValue("Dạ còn ạ");
      await button(page, "Gửi").click();
      await settled(w, a, 1);
      await w.asked(2);
      expect(await seenIn(w, marker), "the note is seen in").toEqual(["database"]);
      const toService = w.line.answers.join("\n");
      const toZalo = JSON.stringify(w.zalo.calls);
      for (const said of [toService, toZalo])
        expect(said, "nothing was read").toContain("Dạ còn ạ");
      expect(toService, "the note went to the service").not.toContain(marker);
      expect(toZalo, "the note went to Zalo").not.toContain(marker);
      // What is made for a customer out of the same unit.
      const link = await page.request.post("/api/v1/share-links", {
        data: { listingIds: [a.listing], recipientName: "[Tên]" },
      });
      expect(link.status(), await link.text()).toBe(201);
      const links = await page.request.get("/api/v1/share-links");
      expect(await links.text(), "the link is not in the list").toContain(a.listing);
      // The page of the units carries the text a person copies for a customer (row 16a).
      const units = await page.request.get("/inventory");
      expect(await units.text(), "no text for a customer").toMatch(/copyText\W+[^"\\]*3,25 tỷ/);
      for (const answer of [link, links, units])
        expect(await answer.text(), "the note went to a customer").not.toContain(marker);
      // The customer's own page is row 17. The day it answers, this turns red: look for the unit and the note on it.
      const { url } = (await link.json()) as { url: string };
      expect((await page.request.get(url)).status(), "the customer's page is there").toBe(404);
    },
  },

  // E8: the connection

  "mất kết nối khi đang viết": {
    eval: "E8",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      const v = await w.contact("V", [PHONE(2)]);
      await w.unit(w.D, "S2 03.11", [v]);
      await talking(page, w, a);
      w.zalo.answerNext({ refuse: 221 });
      await send(page, "tin bị từ chối");
      await settled(w, a, 1);
      const words = "Chị ơi, mai em qua\nlúc 9 giờ nhé";
      await box(page).fill(words);
      w.zalo.drop();
      await expect(button(page, "Gửi")).toHaveCount(0, { timeout: SEEN_MS });
      await expect(box(page), "draft lost").toHaveValue(words);
      await shows(page, "Zalo của sàn mất kết nối từ", "the loss is not told");
      await expect(page.getByText("Chưa gửi được lúc này.")).toBeVisible();
      await expect(entryOf(page, "tin bị từ chối")).toContainText("Chưa gửi lại được lúc này.");
      await expect(button(page, "Gửi lại")).toHaveCount(0);
      await search(page).fill("S2 03.11");
      await shows(
        page,
        "Chưa tìm được: Zalo của sàn đang mất kết nối.",
        "no reason beside the search",
      );
      await expect(button(page, "Tìm trên Zalo")).toHaveCount(0);
      await noDimmed(page);
      // The door keeps the message as not sent; it never goes out later.
      const kept = await door(
        page,
        "POST",
        `/conversations/${await idOf(w, a)}/messages`,
        written("lúc mất"),
      );
      expect(kept.body).toMatchObject({ delivery: "not-sent", why: "offline" });
      await tab(page, "Ghi chú nội bộ").click();
      await noteBox(page).fill("ghi lúc mất mạng");
      await button(page, "Lưu ghi chú").click();
      await expect(entryOf(page, "ghi lúc mất mạng")).toBeVisible();
      await tab(page, "Trả lời").click();
      await expect(box(page), "draft lost").toHaveValue(words);

      w.zalo.restore();
      await expect(button(page, "Gửi")).toBeVisible({ timeout: 90_000 });
      await expect(box(page), "draft lost").toHaveValue(words);
      // It comes back by itself: a press in that very moment was not meant for it (SP-3).
      await pressOnceRead(button(page, "Gửi"));
      await settled(w, a, 3);
      expect(w.calls("send-text").map((c) => c["text"])).toEqual(["tin bị từ chối", words]);
    },
  },

  "chưa nối, hết phiên, đã ngắt": {
    eval: "E8",
    ms: 200_000,
    async run(page, w, browser) {
      const a = await w.known("A", 1, "SA5 12.08");
      const who = w.people.CompanyAdmin.name;
      await enter(page, w.D.email);
      await shows(page, "Sàn chưa nối Zalo", "not connected is not told");
      await shows(page, `Nhờ Quản trị sàn ${who} nối ở Cài đặt › Zalo của sàn.`, "nobody to ask");
      w.startService();
      await w.connect();
      w.zalo.message({ from: a.user, text: "Căn này còn không em" });
      await arrived(w, a, 1);
      await openInbox(page, a);
      await expect(entryOf(page, "Căn này còn không em")).toBeVisible();
      const { text } = await door(page, "GET", "/inbox");
      expect(text).toContain(a.contactId);
      for (const hidden of ["[Tên] Số của sàn", "own-1", "@example.test", "image"])
        expect(text, "the state tells too much").not.toContain(hidden);

      const closed = async () => {
        await expect(button(page, "Gửi")).toHaveCount(0, { timeout: SEEN_MS });
        await expect(entryOf(page, "Căn này còn không em")).toBeVisible();
        await noDimmed(page);
      };
      w.zalo.refuse();
      await w.reaches("expired", "the session never ended", SEEN_MS);
      await shows(
        page,
        `Zalo của sàn đã hết phiên. Nhờ Quản trị sàn ${who} quét lại mã ở Cài đặt › Zalo của sàn.`,
        "the end of the session is not told",
      );
      await closed();
      await w.connect();
      await expect(button(page, "Gửi")).toBeVisible({ timeout: SEEN_MS });
      const boss = await another(browser, page, w.people.CompanyAdmin.email);
      expect((await boss.request.post(`${API}/channel/disconnect`)).status()).toBe(200);
      await boss.context().close();
      await shows(
        page,
        `Sàn chưa nối Zalo. Nhờ Quản trị sàn ${who} nối ở Cài đặt › Zalo của sàn.`,
        "the disconnection is not told",
      );
      await closed();
    },
  },

  "nối số khác": {
    eval: "E8",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await talking(page, w, a);
      const old = await idOf(w, a);
      w.zalo.refuse();
      await w.reaches("expired", "the session never ended", SEEN_MS);
      await w.connect("own-2");
      const late = await door(
        page,
        "POST",
        `/conversations/${old}/messages`,
        written("sang số khác"),
      );
      await w.asked(4);
      expect(w.calls("send-text"), "sent from another account").toHaveLength(0);
      expect(late).toMatchObject({ status: 409, body: { why: "old-account" } });
      await shows(
        page,
        "Cuộc này thuộc số Zalo trước của sàn. Gọi chủ nhà, hoặc tìm lại trên Zalo.",
        "the old number is not told",
      );
      await expect(button(page, "Gửi")).toHaveCount(0);
      // The same person's id on another account is another conversation until they are looked up.
      w.zalo.addPerson({ user: "zalo-moi", phone: a.phone });
      w.zalo.message({ from: "zalo-moi", text: "nhắn tới số mới", to: "own-2" });
      await until(
        async () => (await seenIn(w, "nhắn tới số mới")).includes("database"),
        "message lost",
        SEEN_MS,
      );
      expect(await texts(w, a)).toEqual(["Căn này còn không em"]);
      await button(page, "Tìm trên Zalo").click();
      await until(async () => (await idOf(w, a)) !== old, "the lookup opened nothing", SEEN_MS);
      await openInbox(page, a);
      await expect(entryOf(page, "nhắn tới số mới")).toBeVisible();
      await send(page, "Dạ em đây");
      await settled(w, a, 1);
      expect(w.calls("send-text").map((c) => c["to"])).toEqual(["zalo-moi"]);
    },
  },

  // E9: what is kept, and what is not

  "nội dung không lộ": {
    eval: "E9",
    ms: 150_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      const said = "chuoi-chu-nha-viet";
      const answer = "chuoi-dau-chu-viet";
      const silent = await w.contact("V", [PHONE(2)]);
      await w.unit(w.D, "S2 03.11", [silent]);
      w.zalo.addPerson({ user: "zalo-v", phone: PHONE(2), name: "[Tên] chuoi-ten-tren-zalo" });
      await talking(page, w, a, said);
      for (const how of ["accept", "broken", "unreadable", { refuse: 221 }] as const) {
        w.zalo.answerNext(how);
        await send(page, `${answer} ${JSON.stringify(how)}`);
      }
      await settled(w, a, 4);
      await find(page, "S2 03.11");
      await shows(page, FOUND_SILENT, "found");
      for (const marker of [said, answer, a.phone, PHONE(2), a.user]) {
        const places = await seenIn(w, marker);
        expect(places, `${marker} was never here`).toContain("database");
        expect(places, `${marker} seen in`).not.toContain("log");
        expect(places, `${marker} seen in`).not.toContain("files");
      }
      expect(await seenIn(w, "chuoi-ten-tren-zalo"), "the name on Zalo seen in").toEqual([]);
      const screen = await page.locator('[data-slot="fill-frame"]').innerHTML();
      for (const number of [a.phone, PHONE(2)])
        expect(screen.replace(/[ .]/g, ""), "a number on the screen").not.toContain(number);
      await openInbox(page, { contactId: silent });
      await shows(page, WILL_WRITE, "where their messages will show is not told");
    },
  },

  "gộp hai liên hệ": {
    eval: "E9",
    ms: 150_000,
    async run(page, w, browser) {
      const a = await w.known("A", 1, "SA5 12.08");
      const keep = await w.contact("K", [PHONE(2)]);
      await w.unit(w.D, "S2 03.11", [keep]);
      await talking(page, w, a);
      const lead = await another(browser, page, w.people.TeamLead.email);
      const [{ version }] = (await w.rows<{ version: number }>(
        "select version from contacts where id = $1",
        [keep],
      )) as [{ version: number }];
      const merged = await lead.request.post(`/api/v1/contacts/${keep}/merge`, {
        data: { from: a.contactId, version },
      });
      expect(merged.status(), await merged.text()).toBe(200);
      await lead.context().close();
      await openInbox(page, { contactId: keep });
      await expect(entryOf(page, "Căn này còn không em")).toBeVisible();
      w.zalo.message({ from: a.user, text: "sau khi gộp" });
      await shows(page, "sau khi gộp", "message lost");
    },
  },

  "xoá dữ liệu cá nhân": {
    eval: "E9",
    ms: 200_000,
    async run(page, w, browser) {
      const a = await w.known("A", 1, "SA5 12.08");
      const said = "chuoi-nguoi-bi-xoa";
      const note = "chuoi-ghi-chu-bi-xoa";
      await talking(page, w, a, said);
      await tab(page, "Ghi chú nội bộ").click();
      await noteBox(page).fill(note);
      await button(page, "Lưu ghi chú").click();
      await expect(entryOf(page, note)).toBeVisible();
      for (const marker of [said, note, a.user])
        expect(await seenIn(w, marker), "nothing to erase").toContain("database");
      const lead = await another(browser, page, w.people.TeamLead.email);
      const [{ version }] = (await w.rows<{ version: number }>(
        "select version from contacts where id = $1",
        [a.contactId],
      )) as [{ version: number }];
      const erased = await lead.request.post(`/api/v1/contacts/${a.contactId}/erase`, {
        data: { version, requestedOn: new Date().toISOString().slice(0, 10) },
      });
      expect(erased.status(), await erased.text()).toBe(200);
      await lead.context().close();
      const left = async () => {
        for (const marker of [said, note, a.user])
          expect(await seenIn(w, marker), "erased person still in inbox").not.toContain("database");
      };
      await left();
      // Zalo gives the old messages again at the next connection.
      const asked = w.zalo.askedForRecent();
      await w.kill(w.services[0]!);
      w.startService();
      await until(
        () => w.zalo.askedForRecent() > asked,
        "the recent messages were not asked for",
        SEEN_MS,
      );
      await w.asked(3);
      await left();
      expect((await door(page, "GET", `/inbox/${a.contactId}`)).status).toBe(404);
    },
  },

  // E12: the units beside the conversation

  "căn của chủ nhà": {
    eval: "E12",
    ms: 200_000,
    async run(page, w, browser) {
      const a = await w.known("A", 1, "SA5 12.08");
      const second = await w.unit(w.D, "S2 03.11", [a.contactId], { price: null });
      await w.unit(w.E, "T1 01.01", [a.contactId]);
      const hers = await w.known("B", 2, "T2 02.02", w.E);
      await w.owner.query(
        "update listings set last_confirmed_at = now() - interval '3 days' where id = $1",
        [a.listing],
      );
      await talking(page, w, a);
      const column = unitsOf(page);
      const facts = async (code: string) =>
        (await column.getByRole("listitem").filter({ hasText: code }).innerText())
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
      await expect(column.getByRole("listitem")).toHaveCount(2);
      const known = await facts("SA5 12.08");
      expect(known).toEqual(expect.arrayContaining(["Đang bán", "3,25 tỷ", "3 ngày trước"]));
      expect(await facts("S2 03.11")).toEqual(
        expect.arrayContaining(["Đang bán", "Chưa có giá", "Chưa xác nhận"]),
      );
      // The screen itself: the search of the top bar carries the codes of the whole company to every page (row 3f).
      const seenBeside = async () => [
        (await door(page, "GET", "/inbox")).text,
        (await door(page, "GET", `/inbox/${a.contactId}`)).text,
        await page.locator('[data-slot="fill-frame"]').innerHTML(),
      ];
      await openInbox(page, a);
      for (const seen of await seenBeside())
        for (const code of ["T1 01.01", "T2 02.02"])
          expect(seen, "unit of another keeper shown").not.toContain(code);
      await expect(column.getByRole("listitem")).toHaveCount(2);
      // One who also leads a team sees every unit of this owner (row ZL-3), and still none of another owner.
      await w.leads(w.D, true);
      await openInbox(page, a);
      await expect(column.getByRole("listitem")).toHaveCount(3);
      for (const seen of await seenBeside()) {
        expect(seen, "a team lead misses a unit").toContain("T1 01.01");
        expect(seen, "unit of another owner shown to a team lead").not.toContain("T2 02.02");
      }
      await w.leads(w.D, false);

      const [{ version }] = (await w.rows<{ version: number }>(
        "select version from listings where id = $1",
        [a.listing],
      )) as [{ version: number }];
      const change = { field: "listPrice", listPrice: 3_400_000_000 };
      const priced = await page.request.patch(`/api/v1/listings/${a.listing}`, {
        data: { version, change },
      });
      expect(priced.status(), await priced.text()).toBe(200);
      await openInbox(page, a);
      await expect(column, "stale asking price").toContainText("3,4 tỷ");
      await expect(column, "stale asking price").not.toContainText("3,25 tỷ");
      await button(page, "Đóng cột căn").click();
      await expect(column).toHaveCount(0);
      await button(page, "Mở cột căn").click();
      await expect(column).toBeVisible();

      for (const width of [1024, 360]) {
        const small = await another(browser, page, w.D.email, { viewport: { width, height: 800 } });
        await openInbox(small, a);
        await expect(unitsOf(small)).toHaveCount(0);
        const strip = small.locator('[data-slot="unit-strip"]');
        for (const code of ["SA5 12.08", "S2 03.11"]) await expect(strip).toContainText(code);
        await strip.getByRole("button", { name: /SA5 12\.08/ }).click();
        const sheet = small.getByRole("dialog", { name: "Căn của chủ nhà này" });
        // An edit of the price counts as confirmed with the owner now (save-door.ts).
        for (const fact of ["SA5 12.08", "Đang bán", "3,4 tỷ", "hôm nay"])
          await expect(sheet).toContainText(fact);
        await small.context().close();
      }
      await w.disown(second, a.contactId);
      await openInbox(page, a);
      await expect(column.getByRole("listitem")).toHaveCount(1);
      for (const contactId of [hers.contactId, randomUUID()]) {
        await openInbox(page, { contactId });
        await shows(page, NO_SUCH, "an address of someone else's owner says more");
      }
    },
  },

  "chữ viết dở": {
    eval: "E12",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await w.unit(w.E, "T1 01.01", [a.contactId]);
      await talking(page, w, a);
      const words = "chuoi-dang-viet-do\ndòng hai";
      const note = "chuoi-ghi-chu-viet-do";
      await box(page).fill(words);
      await tab(page, "Ghi chú nội bộ").click();
      await noteBox(page).fill(note);
      await page.getByRole("link", { name: "Mở hồ sơ SA5 12.08" }).click();
      await page.waitForURL((url) => url.search.includes(a.listing));
      await page.goBack();
      await expect(box(page), "draft lost").toHaveValue(words);
      await tab(page, "Ghi chú nội bộ").click();
      await expect(noteBox(page), "draft lost").toHaveValue(note);
      const kept = await page.evaluate(async () => {
        const stores: unknown[] = [{ ...localStorage }, { ...sessionStorage }, location.href];
        for (const { name } of await indexedDB.databases()) {
          const db = await new Promise<IDBDatabase>((done, fail) => {
            const open = indexedDB.open(name!);
            open.onsuccess = () => done(open.result);
            open.onerror = () => fail(open.error);
          });
          for (const store of db.objectStoreNames)
            stores.push(
              await new Promise((done, fail) => {
                const all = db.transaction(store).objectStore(store).getAll();
                all.onsuccess = () => done(all.result);
                all.onerror = () => fail(all.error);
              }),
            );
          db.close();
        }
        return JSON.stringify(stores);
      });
      for (const marker of ["chuoi-dang-viet-do", note])
        expect(kept, "draft kept on device").not.toContain(marker);

      await openAccountMenu(page);
      await page.getByRole("menuitem", { name: "Đăng xuất" }).click();
      await page.waitForURL(/\/login/);
      await signInWithCode(page, w.E.email);
      await openInbox(page, a);
      await expect(box(page), "draft of the person before").toHaveValue("");
    },
  },

  "người khác đăng nhập ở thẻ khác": {
    eval: "E12",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      await w.unit(w.E, "T1 01.01", [a.contactId]);
      await talking(page, w, a);
      await box(page).fill("chữ của D");
      const second = await page.context().newPage();
      await openInbox(second);
      await openAccountMenu(second);
      await second.getByRole("menuitem", { name: "Đăng xuất" }).click();
      await second.waitForURL(/\/login/);
      // D signed out in the second tab: the first one keeps nothing, not even what D was writing.
      await expect(page.getByText("Phiên đăng nhập đã hết hạn")).toBeVisible();
      await expect(page.getByRole("textbox"), "words of the person before").toHaveCount(0);
      await signInWithCode(second, w.E.email);
      // By itself, the first tab becomes one of E.
      await expect(unitsOf(page), "the tab of the person before").toContainText("T1 01.01", {
        timeout: SEEN_MS,
      });
      await expect(unitsOf(page)).not.toContainText("SA5 12.08");
      await expect(box(page), "words of the person before").toHaveValue("");

      // The session becomes D's without a word to the first tab, and E presses «Gửi» before that tab asked anything.
      await box(page).fill("chữ của E");
      const held = new Set<string>();
      let hold = true;
      await page.route(`**${API}/inbox**`, async (route) => {
        if (!hold) return route.fallback();
        held.add(new URL(route.request().url()).pathname);
      });
      // Kept back to the end: its answer alone would bring the tab to the new person, and the press would show nothing.
      await holdHere(page);
      await until(() => held.size === 2, "the first tab never asked", SEEN_MS);
      await page.context().clearCookies();
      await signInWithCode(second, w.D.email);
      hold = false;
      await pressSend(page, "chữ của E");
      await expect(unitsOf(page), "sent as another person").toContainText("SA5 12.08", {
        timeout: SEEN_MS,
      });
      await expect(box(page), "words of the person before").toHaveValue("");
      expect(await texts(w, a), "sent as another person").not.toContain("chữ của E");
      expect(w.calls("send-text"), "sent as another person").toHaveLength(0);

      // Again without a word to the first tab, and nobody presses anything: asking by itself is enough.
      await box(page).fill("chữ của D lần sau");
      await second.context().clearCookies();
      await signInWithCode(second, w.E.email);
      await expect(unitsOf(page), "the tab of the person before").toContainText("T1 01.01", {
        timeout: SEEN_MS,
      });
      await expect(unitsOf(page)).not.toContainText("SA5 12.08");
      await expect(box(page), "words of the person before").toHaveValue("");
      await second.close();
    },
  },

  "đổi sàn ở thẻ khác": {
    eval: "E12",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      const next = await w.neighbour();
      const nameOf = async (id: string) =>
        (await w.rows<{ name: string }>("select name from companies where id = $1", [id]))[0]!.name;
      const [here, there] = [await nameOf(w.companyId), await nameOf(next.companyId)];
      await talking(page, w, a);
      await w.rows(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}')",
        [next.companyId, w.D.id, w.D.name],
      );
      await page.reload();
      await expect(unitsOf(page)).toContainText("SA5 12.08");
      await box(page).fill("chữ viết ở sàn trước");
      const second = await page.context().newPage();
      await second.goto("/");
      const company = second.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]');
      const moveTo = async (name: string) => {
        await company.click();
        await second.getByRole("menuitemradio", { name }).click();
        await expect(company).toContainText(name);
        // The menu stays open after a choice: pressing the name again would only close it.
        await second.keyboard.press("Escape");
        await expect(second.getByRole("menu")).toHaveCount(0);
      };
      /** The first tab asks and hears nothing; what is given back lets every answer through. */
      const silence = async () => {
        const held = new Map<string, () => Promise<void>>();
        let hold = true;
        await page.route(`**${API}/inbox**`, async (route) => {
          if (!hold) return route.fallback();
          held.set(new URL(route.request().url()).pathname, () => route.fallback());
        });
        const tell = await holdHere(page);
        await until(() => held.size === 2, "the first tab never asked", SEEN_MS);
        return () => {
          hold = false;
          // Not waited for: the first answer makes the tab load itself again, and the other then ends nowhere.
          for (const answer of held.values()) void answer().catch(() => {});
          tell();
        };
      };
      const main = page.locator("main");
      const isThere = async () => {
        await expect(
          page.getByText("Sàn chưa nối Zalo").first(),
          "the tab of the company before",
        ).toBeVisible({ timeout: SEEN_MS });
        for (const gone of ["SA5 12.08", "[Tên] A"])
          await expect(main, "the tab of the company before").not.toContainText(gone);
        await expect(page.getByRole("textbox"), "words of the company before").toHaveCount(0);
      };

      // D moves to the other company in the second tab: the first one drops what D was writing before it asks anything,
      // and by itself becomes a tab of that company.
      let speak = await silence();
      await moveTo(there);
      await expect(page.getByRole("textbox"), "words of the company before").toHaveCount(0);
      speak();
      await isThere();

      // Again without a word to the first tab, and D presses «Gửi» there before that tab asked anything.
      await moveTo(here);
      // By itself again: opening it here would run into the page that loads itself.
      await expect(unitsOf(page), "the tab of the company before").toContainText("SA5 12.08", {
        timeout: SEEN_MS,
      });
      await box(page).fill("chữ viết ở sàn trước");
      speak = await silence();
      const moved = await page
        .context()
        .request.put(`${new URL(page.url()).origin}/api/v1/auth/session/company`, {
          data: { companyId: next.companyId },
        });
      expect(moved.ok()).toBe(true);
      await pressSend(page, "chữ viết ở sàn trước");
      speak();
      await isThere();
      expect(w.calls("send-text"), "sent from the company before").toHaveLength(0);
      expect(await texts(w, a), "sent from the company before").not.toContain(
        "chữ viết ở sàn trước",
      );
      await second.close();
    },
  },

  "đổi sàn ngay trên Hộp thư": {
    eval: "E12",
    ms: 200_000,
    async run(page, w) {
      const a = await w.known("A", 1, "SA5 12.08");
      const next = await w.neighbour();
      const [{ name }] = (await w.rows<{ name: string }>(
        "select name from companies where id = $1",
        [next.companyId],
      )) as [{ name: string }];
      await talking(page, w, a);
      await w.rows(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}')",
        [next.companyId, w.D.id, w.D.name],
      );
      await page.reload();
      await expect(unitsOf(page)).toContainText("SA5 12.08");
      await box(page).fill("chữ viết ở sàn trước");
      // From here the inbox answers nothing: what leaves the screen leaves by itself.
      let hold = true;
      await page.route(`**${API}/inbox**`, (route) => (hold ? undefined : route.fallback()));
      // Never let through: the page loading itself again would cut off the opening below.
      await holdHere(page);
      const company = page.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]');
      await company.click();
      await page.getByRole("menuitemradio", { name }).click();
      await expect(company).toContainText(name);
      const main = page.locator("main");
      for (const gone of ["SA5 12.08", "[Tên] A", "chữ viết ở sàn trước"])
        await expect(main, "the company before is still on the screen").not.toContainText(gone, {
          timeout: 1_000,
        });
      await expect(page.getByRole("textbox"), "words of the company before").toHaveCount(0);
      hold = false;
      await page.goto("/inbox");
      await expect(
        page.getByText("Sàn chưa nối Zalo").first(),
        "the inbox of the other company never came",
      ).toBeVisible();
      await expect(main).not.toContainText("SA5 12.08");
    },
  },
} satisfies Record<string, Scene>;

type HiddenOwner = { code: string; user: string; phone: string; text: string; contactId: string };
