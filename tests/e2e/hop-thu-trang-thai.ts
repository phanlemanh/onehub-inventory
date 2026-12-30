// Every state of the inbox (row ZL-2, E10), one for each row of the table the owner approved
// (_acceptance/hop-thu-doc-va-tra-loi/design.md): how to come to it, and the words that must be read there. The words are
// written by hand from the table, never read from the code.
import type { Page } from "@playwright/test";

import type { NotSentReason } from "../../src/modules/messaging/conversation";
import { ago, came, LONG, went, type FindFailure, type Said } from "./hop-thu-du-lieu";

export type State = {
  /** The row of the table, when the name says more than the row does. */
  row?: string;
  path?: string;
  /** Who looks; an agent when nothing is said. */
  role?: "TeamLead" | "CompanyAdmin";
  change?: (all: Said) => void;
  then?: (page: Page, all: Said) => Promise<unknown>;
  says: (string | RegExp)[];
  /** The words of a message, and what stands under that message alone: read by scrolling to it, however long the conversation is. */
  under?: Record<string, string>;
  hides?: string[];
  /** The buttons that keep their place and are off; every other one can be pressed. */
  off?: string[];
  /** The state is a whole page of the App Shell, or one still waiting: there are no regions yet. */
  bare?: true;
  /** Looks like the state before it and only says something else: read, not measured again. */
  sameLook?: true;
};

const TALK = "/inbox/c0";
/** A sentence that never comes turns red by itself, not with the whole test. */
const SOON_MS = 30_000;
const FIND = "Tìm trên Zalo";
const FOUND = "Đã thấy trên Zalo. Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.";
const ASK = "Nhờ Quản trị sàn [Tên]";
/** A reason added to the product and not here does not compile. */
export const NOT_SENT: Record<NotSentReason, string> = {
  refused: "Chưa đi: Zalo từ chối tin này.",
  offline: "Chưa đi: Zalo của sàn đang mất kết nối.",
  waited: "Chưa đi: Các tin trước chưa gửi xong.",
  "not-allowed": "Chưa đi: Người gửi không còn quyền nhắn ở cuộc này.",
  "wrong-account": "Chưa đi: Sàn đã đổi số Zalo.",
  unsupported: "Chưa đi: Zalo của sàn chưa làm được việc này.",
  "number-changed": "Chưa đi: Số của chủ nhà đã đổi.",
  locked: "Chưa đi.",
  "unit-moved": "Chưa đi: Căn này đã đổi người giữ hoặc đổi chủ nhà.",
};
const at = String.raw`\d\d:\d\d`;
const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const tab = (page: Page, name: string) => page.getByRole("tab", { name }).click();
const write = (page: Page, text: string) =>
  page.getByRole("textbox", { name: "Tin nhắn" }).fill(text);
const search = (page: Page, text: string) => page.getByRole("searchbox").fill(text);
export const find = async (page: Page) => {
  await search(page, "van");
  await press(page, FIND);
};
const block =
  (why: Said["talks"][string]["block"], channel?: Said["inbox"]["channel"]) => (all: Said) => {
    if (channel) all.inbox.channel = channel;
    all.talks["c0"]!.block = why;
    if (why !== "number-changed" && why !== "old-account") return;
    all.talks["c0"]!.closed = why;
    all.talks["c0"]!.find = { phones: 1, version: 1 };
    all.inbox.owners.find((owner) => owner.contactId === "c0")!.found = false;
  };
/** The conversation is gone while they write. The screen asks again every three seconds. */
const loses =
  (says: string): NonNullable<State["then"]> =>
  async (page, all) => {
    await write(page, "viết dở");
    all.faults[TALK] = 404;
    all.inbox.conversations = all.inbox.conversations.slice(1);
    all.inbox.owners = all.inbox.owners.slice(1);
    await page.getByText(says).first().waitFor({ timeout: SOON_MS });
    // The conversation goes with that sentence; its row, with the name and the last words, right after it.
    if (await page.getByRole("log").count()) throw new Error("the conversation is still there");
    const listed = page.locator('[data-contact="c0"]').first();
    await listed.waitFor({ state: "detached", timeout: 2_000 });
  };
/** The owner was found again, in another conversation than the one on the screen. */
const found =
  (closed: "old-account" | "number-changed", more: { wroteElsewhere?: true } = {}) =>
  (all: Said) => {
    Object.assign(all.talks["c0"]!, { block: "never-wrote", closed, ...more });
    if (!more.wroteElsewhere) return;
    const last = came(20, "Chị nhắn ở đây nhé", 60);
    const other = { id: "t10", waiting: true, last, lastAt: ago(60) };
    all.inbox.conversations.splice(1, 0, { ...all.inbox.conversations[0]!, ...other });
  };
const lost = () => ({ state: "lost", since: ago(8) }) as const;
const expired = () => ({ state: "expired" as const, since: ago(8), admins: ["[Tên]"] });
const none = { state: "not-connected" as const, admins: ["[Tên]"] };
const failed = (why: FindFailure | "unclear", says: string, more: Partial<State> = {}): State => ({
  row: "find-failed",
  change: (all) =>
    void (all.lookup = why === "unclear" ? { state: why } : { state: "not-done", why }),
  then: find,
  says: [says, FIND],
  ...more,
});

export const STATES: Record<string, State> = {
  loading: {
    change: (all) => void (all.faults["/inbox"] = "never"),
    says: ["Hộp thư"],
    bare: true,
  },
  "not-connected": {
    change: (all) => {
      all.inbox.channel = none;
      all.inbox.conversations = [];
    },
    says: ["Sàn chưa nối Zalo", `${ASK} nối ở Cài đặt › Zalo của sàn.`],
  },
  empty: {
    change: (all) => {
      all.inbox.held = false;
      all.inbox.conversations = [];
    },
    says: ["Chưa có cuộc trò chuyện nào"],
  },
  list: { row: "ready", says: ["[Tên] An", "[Tên] Bình", "Đang mở", "Chờ trả lời", "Đã xong"] },
  ready: { path: TALK, says: ["[Tên] An", "SA5 12.08", "S2 03.11", "Ừ em"] },
  note: {
    row: "ready",
    path: TALK,
    then: (page) => tab(page, "Ghi chú nội bộ"),
    says: ["Chỉ người trong sàn đọc được.", "Lưu ghi chú"],
  },
  waiting: {
    then: (page) => tab(page, "Chờ trả lời"),
    says: ["[Tên] An", "[Tên] Chi"],
    hides: ["[Tên] Bình", "[Tên] Lan"],
  },
  "waiting-none": {
    row: "waiting",
    change: (all) => {
      Object.values(all.talks).forEach((talk, n) => {
        const answer = went(talk.entries.at(-1)!.seq + 1, "Dạ vâng", n, {});
        talk.entries = [...talk.entries, answer].slice(-50);
      });
    },
    then: (page) => tab(page, "Chờ trả lời"),
    says: ["Không còn cuộc nào ở đây"],
  },
  "no-match": {
    then: (page) => search(page, "zzz"),
    says: ["Không có cuộc nào khớp", "Thử tên khác hoặc mã căn khác."],
  },
  "done-list": {
    row: "done",
    then: (page) => tab(page, "Đã xong"),
    says: ["[Tên] Lan"],
    hides: ["[Tên] Bình"],
  },
  done: { path: "/inbox/c8", says: ["Mở lại"] },
  sending: { path: TALK, says: ["Khách xem lúc 4 giờ", "Đang gửi…"] },
  delivered: {
    path: TALK,
    change: (all) =>
      void (all.talks["c0"]!.entries = [came(1, "Còn không em?", 6), went(2, "Dạ còn ạ", 5, {})]),
    says: ["Dạ còn ạ", "[Tên] D", "Đã chuyển", new RegExp(at)],
  },
  "not-sent": {
    path: TALK,
    change: (all) =>
      void (all.talks["c0"]!.entries = [
        came(1, "Còn không em?", 10),
        ...(Object.keys(NOT_SENT) as NotSentReason[]).map((why, n) =>
          went(n + 2, `tin ${n}`, 9 - n, { delivery: "not-sent", why }),
        ),
      ]),
    // One message for each reason: every new reason makes the conversation longer, and the browser leaves what is far above out of the
    // text of the page, though a person comes to it by scrolling.
    under: Object.fromEntries(Object.values(NOT_SENT).map((says, n) => [`tin ${n}`, says])),
    says: ["Gửi lại"],
  },
  unclear: {
    path: TALK,
    says: [
      "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.",
      "Gửi lại",
    ],
  },
  lost: {
    path: TALK,
    change: (all) => block("lost", lost())(all),
    then: (page) => write(page, "còn viết được"),
    says: [
      new RegExp(
        `Zalo của sàn mất kết nối từ .*${at}.*, đang tự nối lại\\. Chữ bạn viết còn nguyên, nối xong thì gửi được\\.`,
      ),
    ],
  },
  expired: {
    path: TALK,
    change: (all) => block("expired", expired())(all),
    says: [`Zalo của sàn đã hết phiên. ${ASK} quét lại mã ở Cài đặt › Zalo của sàn.`],
  },
  gap: {
    change: (all) => void (all.inbox.gap = { from: ago(40), to: ago(20) }),
    says: [new RegExp(`Zalo của sàn mất kết nối từ .*${at}.* tới .*${at}.*, có thể thiếu tin\\.`)],
  },
  held: {
    change: (all) => void (all.inbox.conversations = []),
    says: [
      "Có tin từ người chưa nhận ra. Gõ tên chủ nhà rồi bấm «Tìm trên Zalo».",
      "Chưa có cuộc trò chuyện nào",
    ],
  },
  "old-account": {
    path: TALK,
    change: block("old-account"),
    says: [
      "Cuộc này thuộc số Zalo trước của sàn. Gọi chủ nhà, hoặc tìm lại trên Zalo.",
      FIND,
      "Ừ em",
    ],
  },
  "old-account-found": {
    path: TALK,
    change: found("old-account"),
    says: [`Cuộc này thuộc số Zalo trước của sàn. ${FOUND}`, "Ừ em"],
    hides: [FIND],
  },
  "old-account-wrote-elsewhere": {
    row: "old-account-found",
    path: TALK,
    change: found("old-account", { wroteElsewhere: true }),
    says: [/^Cuộc này thuộc số Zalo trước của sàn\.$/m, "Ừ em"],
    hides: [FIND],
  },
  search: {
    row: "finding",
    then: (page) => search(page, "van"),
    says: ["Chủ nhà chưa có cuộc trò chuyện", "[Tên] Vân", FIND],
  },
  finding: {
    then: find,
    says: ["Chủ nhà chưa có cuộc trò chuyện", "[Tên] Vân", FIND, "Đang tìm…"],
    // It stands still while it looks (design.md of row ZL-3, «Nút hiện ra, biến mất hay dời chỗ»).
    off: [FIND],
  },
  "found-silent": {
    change: (all) => {
      all.lookup = { state: "done" };
      all.inbox.held = false;
    },
    then: find,
    says: [FOUND, "[Tên] Vân"],
    hides: [FIND],
  },
  // Someone unknown wrote: it may be this owner, from the other number.
  "found-silent-other-number": {
    row: "found-silent",
    change: (all) => void (all.lookup = { state: "done" }),
    then: find,
    says: [FOUND, "Có 2 số, sẽ tìm bằng số thứ 2.", FIND],
  },
  "other-numbers": {
    row: "held",
    change: (all) => void (all.inbox.owners[0]!.phones = 2),
    then: (page) => search(page, "an"),
    says: ["Chủ nhà còn số khác để tìm", "Có 2 số, sẽ tìm bằng số thứ 1.", FIND],
  },
  "find-failed": failed("refused", "Chưa tìm được: Zalo từ chối lần tìm này."),
  "find-failed-offline": failed("offline", "Chưa tìm được: Zalo của sàn đang mất kết nối.", {
    sameLook: true,
  }),
  "find-failed-waited": failed("waited", "Chưa tìm được: Các việc trước chưa xong.", {
    sameLook: true,
  }),
  "find-failed-unclear": failed("unclear", "Chưa tìm được: Zalo không trả lời.", {
    sameLook: true,
  }),
  "find-failed-not-mine": failed("not-allowed", "Bạn không còn giữ căn của chủ nhà này.", {
    sameLook: true,
  }),
  "find-failed-other": failed("unsupported", "Chưa tìm được. Bạn thử lại.", { sameLook: true }),
  "not-found": {
    change: (all) => void (all.lookup = { state: "done", why: "not-found" }),
    then: find,
    says: ["Số này không có Zalo, hoặc người ấy chặn tìm bằng số."],
  },
  attached: {
    change: (all) => void (all.lookup = { state: "done", why: "attached" }),
    then: find,
    says: ["Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ."],
  },
  "day-full": {
    change: (all) => void (all.inbox.dayHasRoom = false),
    then: (page) => search(page, "van"),
    says: ["Hôm nay sàn đã hết lượt tìm trên Zalo."],
    hides: [FIND],
  },
  "day-full-number-changed": {
    row: "day-full",
    path: TALK,
    change: (all) => {
      all.inbox.dayHasRoom = false;
      block("number-changed")(all);
    },
    says: ["Hôm nay sàn đã hết lượt tìm trên Zalo. Mai tìm lại rồi nhắn."],
    hides: [FIND],
  },
  "number-changed": {
    path: TALK,
    change: block("number-changed"),
    says: ["Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi.", FIND, "Ừ em"],
  },
  "number-changed-found": {
    path: TALK,
    change: found("number-changed"),
    says: [`Số của chủ nhà đã đổi. ${FOUND}`, "Ừ em"],
    hides: [FIND],
  },
  "number-changed-wrote-elsewhere": {
    row: "number-changed-found",
    path: TALK,
    change: found("number-changed", { wroteElsewhere: true }),
    says: [/^Số của chủ nhà đã đổi\.$/m, "Ừ em"],
    hides: [FIND],
  },
  "no-longer-mine": {
    path: TALK,
    then: loses("Bạn không còn giữ căn"),
    says: ["Bạn không còn giữ căn của chủ nhà này."],
    hides: ["Ừ em", "Căn của chủ nhà này", "[Tên] An"],
  },
  "signed-out": {
    path: TALK,
    then: async (page, all) => {
      await write(page, "viết dở");
      await tab(page, "Ghi chú nội bộ");
      await page.getByRole("textbox", { name: "Ghi chú nội bộ" }).fill("ghi dở");
      all.faults[TALK] = all.faults["/inbox"] = 401;
      await page.getByText("Phiên đăng nhập đã hết hạn").first().waitFor();
      const left = page.getByRole("textbox");
      const texts = await left.evaluateAll((all) =>
        all.map((one) => (one as HTMLTextAreaElement).value),
      );
      if (texts.join() !== "viết dở,ghi dở") throw new Error(`left to copy: ${texts.join()}`);
    },
    says: [
      "Phiên đăng nhập đã hết hạn",
      "Chữ bạn viết còn ở đây: chép lại trước khi đăng nhập lại.",
      "Đăng nhập lại",
    ],
    hides: ["Ừ em", "Căn của chủ nhà này", "[Tên] An", "SA5 12.08", "Hộp thư"],
  },
  // It was given to them, and they keep no unit of this owner.
  "no-longer-mine-given": {
    row: "no-longer-mine",
    path: TALK,
    change: (all) => {
      all.talks["c0"]!.inCharge = [{ userId: "", name: "[Tên] D", how: "assigned" }];
    },
    then: loses("Cuộc này không còn là của bạn"),
    says: ["Cuộc này không còn là của bạn."],
    hides: ["Ừ em", "Căn của chủ nhà này"],
    sameLook: true,
  },
  "not-connected-history": {
    path: TALK,
    change: block("not-connected", none),
    says: ["Sàn chưa nối Zalo", `${ASK} nối ở Cài đặt › Zalo của sàn.`, "Ừ em"],
  },
  offline: {
    path: TALK,
    then: async (page, all) => {
      await write(page, "viết dở");
      all.faults[TALK] = "cut";
      await page.getByText("Mất kết nối mạng").first().waitFor({ timeout: SOON_MS });
    },
    says: ["Mất kết nối mạng", "Thử lại", "Ừ em"],
  },
  error: {
    change: (all) => void (all.faults["/inbox"] = 500),
    says: ["Màn này chưa hiện được", "Thử lại"],
    bare: true,
  },
  "no-find": {
    change: (all) => void (all.inbox.channel = lost()),
    then: (page) => search(page, "van"),
    says: ["Chưa tìm được: Zalo của sàn đang mất kết nối."],
    hides: [FIND],
  },
  "no-find-expired": {
    row: "no-find",
    change: (all) => void (all.inbox.channel = expired()),
    then: (page) => search(page, "van"),
    says: [
      `Chưa tìm được: Zalo của sàn đã hết phiên. ${ASK} quét lại mã ở Cài đặt › Zalo của sàn.`,
    ],
    hides: [FIND],
    sameLook: true,
  },
  "no-resend": {
    path: TALK,
    change: (all) => block("lost", lost())(all),
    says: ["Chưa gửi lại được lúc này."],
    hides: ["Gửi lại"],
  },
  "too-long": {
    path: TALK,
    then: async (page) => {
      await write(page, "a ".repeat(1_001));
      await press(page, "Gửi");
    },
    says: ["Dài quá 2.000 ký tự. Rút bớt hoặc chia làm hai tin."],
  },
  "blank-draft": {
    path: TALK,
    then: (page) => press(page, "Gửi"),
    says: ["Viết tin trước khi gửi."],
  },
  "unit-blank": {
    path: TALK,
    then: async (page) => {
      if ((page.viewportSize()?.width ?? 0) < 1280)
        await page.getByRole("button", { name: /^SA5 12\.08/ }).click();
    },
    says: ["Chưa có giá", "Chưa xác nhận"],
  },
  "long-text": {
    path: "/inbox/c9",
    says: [LONG, "[Tên] rất dài để thử chỗ cắt chữ"],
  },
  forbidden: {
    change: (all) => void (all.faults["/inbox"] = 403),
    says: ["Không đủ quyền"],
    bare: true,
  },
};
