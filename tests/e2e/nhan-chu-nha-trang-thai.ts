// Every state row ZL-5 adds, one for each row of the table the owner approved (_acceptance/nhan-chu-nha-tu-hom-nay/design.md): how
// to come to it, and the words that must be read there, written by hand from the table and never read from the code. Where the words
// differ from the table, the line says why.
import { expect, type Locator, type Page } from "@playwright/test";

import type { AskView } from "../../src/modules/messaging/ask";
import { sampleZaloPeople } from "../../src/modules/messaging/sample";
import { ago, came, went, type Said } from "./hop-thu-du-lieu";

export const LOOK = "Tìm trên Zalo";
export const INVITE = "Kết bạn";
export const SEND = "Gửi";
export const AGAIN = "Gửi lại";
export const CLOSE = "Đóng";
export const OWNER = { contactId: "a", name: "[Tên] A" };
export const LAST = "Chị vẫn bán, em cứ dẫn khách.";
/** The question the drawer opens with, for a unit of the sample company. */
export const QUESTION =
  /^Chào anh chị, em ở sàn \[Tên sàn\]\. Căn .+ không ạ\? .+ nhắn em với ạ\.$/;
const HOUR = String.raw`\d\d:\d\d`;
const DAY = String.raw`\d\d/\d\d(/\d{4})?`;

type Change = Partial<Omit<AskView, "talk">> & { talk?: Partial<AskView["talk"]> };
/** What the door of one unit answers: a conversation that can be written in, unless `change` says otherwise. */
export const askView = ({ talk, ...change }: Change = {}): AskView => ({
  ...{ owners: [OWNER], contactId: OWNER.contactId, channel: { state: "connected" } },
  ...{ shared: false, zalo: null },
  ...change,
  talk: { conversationId: "t", entries: [came(1, LAST, 3000)], block: null, ...talk },
});
/** An owner nobody can write to yet, as they stand with the brokerage's account. */
const silent = (state: string, talk: Change["talk"] = {}): AskView =>
  askView({
    zalo: sampleZaloPeople(state, [OWNER.contactId]),
    talk: { entries: [], block: "never-wrote", ...talk },
  });
const locked = (lock: NonNullable<AskView["talk"]["lock"]>, find = false): AskView =>
  askView({ talk: { block: "locked", lock, ...(find && { find: { phones: 1, version: 1 } }) } });
const LOST = { state: "lost", since: ago(48) } as const;
const onVietnamClock = (at: Date, parts: Intl.DateTimeFormatOptions) =>
  at.toLocaleString("en-GB", { timeZone: "Asia/Ho_Chi_Minh", ...parts });
/** The hour alone today, and the day with it once that was another day: 48 minutes ago is yesterday until 00:48. */
const lostSince = (since: string): string => {
  const day = (at: Date) =>
    onVietnamClock(at, { day: "2-digit", month: "2-digit", year: "numeric" });
  const at = new Date(since);
  const hour = onVietnamClock(at, { hour: "2-digit", minute: "2-digit" });
  return `Zalo của sàn mất kết nối từ ${hour}${day(at) === day(new Date()) ? "" : ` ngày ${day(at)}`}, đang tự nối lại.`;
};
const EXPIRED: AskView["channel"] = { state: "expired", admins: ["[Tên]"] };
const SCAN = "Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.";
const press = (where: Locator | Page, name: string) =>
  where.getByRole("button", { name, exact: true }).click();
const box = (page: Page) => page.getByRole("textbox", { name: "Tin nhắn", exact: true });

/** The drawer of the first unit. */
export type AskState = {
  row: string;
  view: AskView;
  then?: (page: Page) => Promise<unknown>;
  /** A sentence that turns with the hour of the day is worked out when it is read. */
  says: (string | RegExp | (() => string))[];
  /** The drawer's own ways on, all of them: what sends, looks up or invites. */
  buttons: string[];
  /** What the box holds; null when there is none. */
  box: string | RegExp | null;
};
/** The same loss read just after midnight and at noon, both by hand. */
export const LOST_AT = [
  {
    now: "2027-03-10T00:10:00+07:00",
    since: "2027-03-09T23:22:00+07:00",
    says: "Zalo của sàn mất kết nối từ 23:22 ngày 09/03/2027, đang tự nối lại.",
  },
  {
    now: "2027-03-10T12:00:00+07:00",
    since: "2027-03-10T11:12:00+07:00",
    says: "Zalo của sàn mất kết nối từ 11:12, đang tự nối lại.",
  },
];
const UNSENT = "Em hỏi lại giá ạ.";
const NO_ZALO = "Số này không có Zalo, hoặc người ấy chặn tìm bằng số.";

export const DRAWER: Record<string, AskState> = {
  writing: {
    row: "ST-today-nhan-soan",
    view: askView(),
    says: [OWNER.name, LAST],
    buttons: [SEND],
    box: QUESTION,
  },
  // Reading what was said before: the button back to the last words is there only then.
  "reading-back": {
    row: "ST-today-nhan-soan",
    view: askView({
      talk: {
        entries: Array.from({ length: 30 }, (_, n) => came(n + 1, `Tin cũ ${n + 1}`, 3000 - n)),
      },
    }),
    then: async (page) => {
      const back = page.getByRole("dialog").locator('[data-slot="message-scroller-button"]');
      await expect(back).toHaveAttribute("data-active", "false");
      await page.getByRole("dialog").locator('[data-slot="message-scroller-viewport"]').hover();
      await page.mouse.wheel(0, -2000);
      await expect(back).toHaveAttribute("data-active", "true");
    },
    says: ["Tin cũ 1"],
    buttons: [SEND],
    box: QUESTION,
  },
  leaving: {
    row: "ST-today-goi-bo-thay-doi",
    view: askView(),
    then: async (page) => {
      await box(page).fill("Em hỏi giá");
      await press(page, CLOSE);
      await page.getByRole("alertdialog").waitFor();
      await press(page.getByRole("alertdialog"), "Ở lại");
    },
    says: [LAST],
    buttons: [SEND],
    box: "Em hỏi giá",
  },
  blank: {
    row: "ST-today-goi-con-thieu",
    view: askView(),
    then: async (page) => {
      await box(page).fill("  ");
      await press(page, SEND);
    },
    says: ["Chưa có chữ nào để gửi."],
    buttons: [SEND],
    box: "  ",
  },
  "not-sent": {
    row: "ST-today-nhan-chua-di",
    view: askView({
      talk: {
        entries: [
          came(1, LAST, 3000),
          went(2, UNSENT, 5, { delivery: "not-sent", why: "refused" }),
        ],
      },
      last: { text: UNSENT, delivery: "not-sent", why: "refused" },
    }),
    says: ["Chưa đi: Zalo từ chối tin này."],
    buttons: [AGAIN],
    box: UNSENT,
  },
  "never-looked": {
    row: "ST-today-nhan-chua-tim",
    view: silent("ready", { conversationId: null }),
    says: [OWNER.name],
    buttons: [LOOK],
    box: null,
  },
  "number-changed": {
    row: "ST-today-nhan-so-vua-doi",
    view: askView({
      talk: { block: "number-changed", closed: "number-changed", find: { phones: 1, version: 1 } },
    }),
    says: [LAST, "Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi."],
    buttons: [LOOK],
    box: null,
  },
  "old-account": {
    row: "ST-today-nhan-san-doi-so",
    view: askView({
      talk: { block: "old-account", closed: "old-account", find: { phones: 1, version: 1 } },
    }),
    // The inbox's own sentence for the same thing (row ZL-2), which is newer than the table's.
    says: [LAST, "Cuộc này thuộc số Zalo trước của sàn. Gọi chủ nhà, hoặc tìm lại trên Zalo."],
    buttons: [LOOK],
    box: null,
  },
  "late-number": {
    row: "ST-today-nhan-nhac-so-moi",
    view: askView({ talk: { lateNumber: true } }),
    says: [
      "Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà. Gọi chủ nhà bằng số không lấy từ cuộc trò chuyện này.",
    ],
    buttons: [SEND],
    box: QUESTION,
  },
  merged: {
    row: "ST-today-nhan-khoa-sau-gop",
    view: locked({ why: "merged", find: "mine" }, true),
    says: [LAST, "Liên hệ này đã được gộp. Tìm lại trên Zalo bằng số của chủ nhà trước khi gửi."],
    buttons: [LOOK],
    box: null,
  },
  "merged-no-number": {
    row: "ST-today-nhan-khoa-sau-gop",
    view: locked({ why: "merged-no-number", mayAddNumber: true }),
    says: [
      "Liên hệ này đã được gộp. Thêm số của chủ nhà rồi tìm trên Zalo. Đừng lấy số trong cuộc trò chuyện này, có thể là số của người khác.",
    ],
    buttons: [],
    box: null,
  },
  "merged-no-number-lead": {
    row: "ST-today-nhan-khoa-sau-gop",
    view: locked({ why: "merged-no-number" }),
    says: ["Liên hệ này đã được gộp. Nhờ Trưởng nhóm thêm số của chủ nhà."],
    buttons: [],
    box: null,
  },
  "not-friend": {
    row: "ST-today-nhan-chua-ban",
    view: silent("found-before"),
    says: ["Chưa kết bạn với Zalo của sàn."],
    buttons: [INVITE, LOOK],
    box: null,
  },
  invited: {
    row: "ST-today-nhan-da-moi",
    view: silent("invited"),
    says: [new RegExp(`Đã mời kết bạn ${DAY} · \\[Tên\\] B`), "Họ đồng ý rồi thì tìm lại để nhắn."],
    buttons: [LOOK],
    box: null,
  },
  unfriended: {
    row: "ST-today-nhan-het-ban",
    view: askView({
      zalo: sampleZaloPeople("friend", [OWNER.contactId]),
      talk: { entries: [went(1, UNSENT, 5, { delivery: "not-sent", why: "refused" })] },
      last: { text: UNSENT, delivery: "not-sent", why: "refused" },
    }),
    says: ["Chưa đi: Zalo từ chối tin này."],
    buttons: [AGAIN, LOOK],
    box: UNSENT,
  },
  "invitation-unclear": {
    row: "ST-today-nhan-moi-chua-ro",
    view: silent("unclear"),
    says: ["Chưa rõ lời mời đã đi chưa."],
    buttons: [LOOK],
    box: null,
  },
  "look-full": {
    row: "ST-today-nhan-het-luot-tim",
    view: silent("look-full"),
    says: ["Hôm nay sàn đã hết lượt tìm trên Zalo."],
    buttons: [INVITE],
    box: null,
  },
  "invite-full": {
    row: "ST-today-nhan-het-luot-moi",
    view: silent("invite-full"),
    says: ["Hôm nay sàn đã hết lượt mời kết bạn."],
    buttons: [LOOK],
    box: null,
  },
  "no-zalo": {
    row: "ST-today-nhan-khong-zalo",
    view: silent("not-found", { conversationId: null }),
    says: [NO_ZALO],
    buttons: [],
    box: null,
  },
  lost: {
    row: "ST-today-nhan-mat-noi",
    view: askView({ channel: LOST, talk: { block: "lost", waits: true } }),
    says: [() => lostSince(LOST.since)],
    buttons: [],
    box: QUESTION,
  },
  expired: {
    row: "ST-today-nhan-het-phien",
    view: askView({ channel: EXPIRED, talk: { block: "expired", waits: true } }),
    says: [`Zalo của sàn đã hết phiên. ${SCAN}`],
    buttons: [],
    box: QUESTION,
  },
  "expired-not-friend": {
    row: "ST-today-nhan-het-phien",
    view: {
      ...silent("expired", { block: "expired" }),
      channel: EXPIRED,
    },
    says: [`Zalo của sàn đã hết phiên. ${SCAN}`],
    buttons: [],
    box: null,
  },
};

/** The lines of Today, in the order of the page: whoever answered first, whoever is waited for last. */
export const MARKS: { row: string; says: RegExp }[] = [
  { row: "ST-today-nhan-tra-loi", says: /^Chủ nhà đã trả lời · Vẫn giá cũ em nhé\.$/ },
  { row: "ST-today-nhan-dang-gui", says: /^Đang gửi$/ },
  { row: "ST-today-nhan-chua-di", says: /^Chưa đi$/ },
  { row: "ST-today-nhan-chua-ro", says: /^Chưa rõ tin đã đi chưa$/ },
  { row: "ST-today-nhan-cho", says: new RegExp(`^Đã nhắn ${HOUR} · chờ chủ nhà$`) },
];

const UNIT = "00000000-0000-4000-8000-000000000000";
const PRICE = { listingId: UNIT, unitCode: "SA5 12.08", task: "price" } as const;
const asks =
  (ask: NonNullable<Extract<ReturnType<typeof went>, { kind: "out" }>["ask"]>) => (all: Said) =>
    void all.talks["c0"]!.entries.push(
      went(99, UNSENT, 0.1, { delivery: "not-sent", why: "refused", ask }),
    );
/** The inbox: what its own doors answer, and the tasks of Today. */
export type InboxState = {
  row: string;
  path: string;
  tasks: object;
  /** Whether the person keeps a unit; they do unless this says no. */
  keeps?: boolean;
  change?: (all: Said) => void;
  says: (string | RegExp)[];
  hides: string[];
};
export const INBOX: Record<string, InboxState> = {
  "next-task": {
    row: "ST-inbox-viec-ke",
    path: "/inbox",
    tasks: { c0: [PRICE] },
    says: ["Gọi chỉnh giá · SA5 12.08"],
    hides: ["Hỏi lại hàng chờ"],
  },
  "next-task-beside": {
    row: "ST-inbox-viec-ke",
    path: "/inbox/c0",
    tasks: { c0: [PRICE] },
    // A name and its value in a list of facts: no colon between them on the screen.
    says: [/Việc kế\s+Gọi chỉnh giá/],
    hides: [],
  },
  "resend-is-theirs": {
    row: "ST-inbox-gui-lai-cua-nguoi-khac",
    path: "/inbox/c0",
    tasks: {},
    change: asks({ unitCode: "SA5 12.08", holder: "[Tên] E" }),
    says: ["Tin này hỏi về căn của [Tên] E. Để [Tên] E gửi lại."],
    hides: [],
  },
  "resend-is-nobodys": {
    row: "ST-inbox-gui-lai-chua-ai-giu",
    path: "/inbox/c0",
    tasks: {},
    change: asks({ unitCode: "SA5 12.08", holder: null }),
    says: ["Căn này chưa có ai giữ. Nhận căn rồi gửi lại."],
    hides: [],
  },
  "no-task": {
    row: "ST-inbox-khong-viec",
    path: "/inbox",
    tasks: {},
    says: ["[Tên] An", "Lọc"],
    hides: ["Gọi chỉnh giá", "Hỏi lại hàng chờ"],
  },
  // Whoever keeps no unit has no task to filter by (AC-10).
  "no-unit": {
    row: "ST-inbox-khong-viec",
    path: "/inbox",
    tasks: {},
    keeps: false,
    says: ["[Tên] An"],
    hides: ["Gọi chỉnh giá", "Hỏi lại hàng chờ", "Lọc"],
  },
  filtered: {
    row: "ST-inbox-dang-loc",
    path: "/inbox?task=price",
    tasks: { c0: [PRICE] },
    says: ["Lọc: Gọi chỉnh giá", "[Tên] An"],
    hides: ["[Tên] Bình"],
  },
  "filtered-none": {
    row: "ST-inbox-loc-rong",
    path: "/inbox?task=waiting",
    tasks: { c0: [PRICE] },
    says: ["Không có cuộc nào có việc này.", "Bỏ lọc"],
    hides: ["[Tên] An"],
  },
};
/** The records, open or not: the way to the inbox is there only in an open one. */
export const RECORDS = [
  { screen: "inventory", row: "ST-inventory-mo-hop-thu" },
  { screen: "contacts", row: "ST-contacts-mo-hop-thu" },
] as const;
export const CLOSED_RECORDS = ["inventory", "contacts"].flatMap((screen) =>
  ["loading", "empty", "error", "no-results"].map((state) => ({
    ...{ screen, state, row: `ST-${screen}-${state}` },
  })),
);
/** The one row of the table a notice says, which leaves with the page it was on. */
export const HELD_BACK = "ST-today-nhan-mat-can";
/** Every row of the table that has a case. */
export const ROWS = new Set([
  ...Object.values(DRAWER).map(({ row }) => row),
  ...Object.values(INBOX).map(({ row }) => row),
  ...[...MARKS, ...RECORDS, ...CLOSED_RECORDS].map(({ row }) => row),
  HELD_BACK,
]);
