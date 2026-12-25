// Every state of an owner on Zalo (row ZL-4, E10), one for each row of the table the owner of the product approved
// (_acceptance/so-co-zalo-va-ket-ban/design.md): how the page opens in it, what is pressed, and the words that must be read.
// The words are written by hand from the table, never read from the code.
import type { Locator, Page } from "@playwright/test";

/** What a door answers: a body, a status, or nothing at all. */
type Answer = object | number | "never";
export type Doors = Record<string, Answer>;

/** Where the block stands: the owner's line of a unit, or the record of a contact. */
export type Place = "inventory" | "contacts";
export type State = {
  /** The name of the state in the table. */
  row?: string;
  /** `?zalo=` of the sample company. */
  zalo: string;
  doors?: Doors;
  then?: (block: Locator, page: Page, place: Place) => Promise<unknown>;
  says: (string | RegExp)[];
  /** The buttons of the block, all of them and in order. */
  buttons: string[];
  hides?: string[];
};

export const LONG_NAME = "Nguyễn Thị Tên Rất Dài Để Thử Chỗ Cắt Chữ Của Một Thẻ Người 1";
export const LOOK = "Tìm trên Zalo";
export const INVITE = "Kết bạn";
export const SEND = "Gửi lời mời";
export const CANCEL = "Thôi";
export const NOT_FRIEND = "Chưa kết bạn với Zalo của sàn.";
const FROM = "Gửi từ Zalo của sàn, chủ nhà không thấy tên bạn.";
const DAY = String.raw`\d\d/\d\d(/\d{4})?`;
export const MARK = new RegExp(`^Đã mời kết bạn ${DAY} · \\[Tên\\] B$`, "m");
const at = () => new Date().toISOString();

export const press = (where: Locator | Page, name: string) =>
  where.getByRole("button", { name, exact: true }).click();
/** The look of the owner: beside the number in a contact's record, in the line's «…» on a unit. */
export async function look(block: Locator, page: Page, place: Place) {
  if (place === "contacts") return press(page.locator('[data-slot="record-panel"]'), LOOK);
  await page
    .locator('[data-slot="record-owner"]')
    .getByRole("button", { name: /^Việc với/ })
    .first()
    .click();
  await page.getByRole("menuitem", { name: LOOK, exact: true }).click();
}
const invite = (block: Locator) => press(block, INVITE);
const inviteAndSend = async (block: Locator) => {
  await invite(block);
  await press(block, SEND);
};
const found = (more: object = {}, relation: object | number = 503): Doors => ({
  "POST /lookups/contact": { taskId: "k" },
  "GET /lookups/k": {
    state: "found",
    relation: "none",
    name: LONG_NAME,
    conversationId: "talk",
    ...more,
  },
  "GET /relations/*": relation,
});
const failed = (why: string): Doors => ({
  "POST /lookups/contact": { taskId: "k" },
  "GET /lookups/k": { state: "ended", why },
  "GET /relations/*": 503,
});
const sent = (end: object): Doors => ({
  "POST /invitations": { taskId: "k" },
  "GET /tasks/k": end,
  "GET /relations/*": 503,
});

export const STATES: Record<string, State> = {
  ready: { zalo: "ready", says: [], buttons: [] },
  looking: {
    zalo: "ready",
    doors: { "POST /lookups/contact": { taskId: "k" }, "GET /lookups/k": { state: "going" } },
    then: look,
    says: ["Đang tìm…"],
    buttons: [],
  },
  found: {
    zalo: "ready",
    doors: found(),
    then: look,
    says: [LONG_NAME, NOT_FRIEND],
    buttons: [INVITE],
  },
  "found-before": { zalo: "found-before", says: [NOT_FRIEND], buttons: [INVITE] },
  friend: { zalo: "friend", says: ["Đã là bạn với Zalo của sàn."], buttons: [] },
  "asked-us": {
    zalo: "asked-us",
    says: ["Người này đã mời kết bạn với Zalo của sàn."],
    buttons: [INVITE],
  },
  pending: {
    zalo: "pending",
    says: ["Zalo của sàn đã mời, đang chờ trả lời."],
    buttons: [],
  },
  unknown: {
    zalo: "unknown",
    says: ["Đã thấy trên Zalo, chưa rõ đã kết bạn chưa."],
    buttons: [INVITE],
  },
  "other-contact": {
    zalo: "other-contact",
    says: ["Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ."],
    buttons: [],
  },
  "not-found": {
    zalo: "ready",
    doors: failed("not-found"),
    then: look,
    says: ["Số này không có Zalo, hoặc người ấy chặn tìm bằng số."],
    buttons: [],
  },
  "not-found-after-found": {
    row: "not-found",
    zalo: "found-before",
    doors: failed("not-found"),
    then: look,
    says: ["Số này không có Zalo, hoặc người ấy chặn tìm bằng số.", NOT_FRIEND],
    buttons: [INVITE],
  },
  "look-failed": {
    zalo: "ready",
    doors: failed("refused"),
    then: look,
    says: ["Chưa tìm được: Zalo từ chối lần tìm này."],
    buttons: [LOOK],
  },
  "look-full": {
    zalo: "look-full",
    says: [NOT_FRIEND, "Hôm nay sàn đã hết lượt tìm trên Zalo."],
    buttons: [INVITE],
  },
  expired: {
    zalo: "expired",
    says: [
      NOT_FRIEND,
      "Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.",
    ],
    buttons: [],
  },
  greeting: {
    zalo: "found-before",
    then: invite,
    says: [NOT_FRIEND, /\d+\/150/, FROM],
    buttons: [CANCEL, SEND],
    hides: [LOOK],
  },
  "greeting-wrong": {
    zalo: "found-before",
    then: async (block) => {
      await invite(block);
      await block.getByRole("textbox", { name: "Lời chào" }).fill("  ");
      await press(block, SEND);
    },
    says: ["Viết lời chào trước khi gửi."],
    buttons: [CANCEL, SEND],
  },
  "greeting-long": {
    row: "greeting-wrong",
    zalo: "found-before",
    then: async (block) => {
      await invite(block);
      await block.getByRole("textbox", { name: "Lời chào" }).fill("a ".repeat(75) + "a");
      await press(block, SEND);
    },
    says: ["Lời chào dài quá 150 ký tự.", "151/150"],
    buttons: [CANCEL, SEND],
  },
  inviting: {
    zalo: "found-before",
    doors: sent({ state: "going" }),
    then: inviteAndSend,
    says: [NOT_FRIEND],
    buttons: [CANCEL, "Đang gửi…"],
  },
  "inviting-colleague": {
    row: "inviting",
    zalo: "inviting",
    says: ["[Tên] B đang gửi lời mời…"],
    buttons: [],
  },
  invited: { zalo: "invited", says: [MARK], buttons: [] },
  "invited-now": {
    row: "invited",
    zalo: "found-before",
    doors: sent({ state: "done", at: at() }),
    then: inviteAndSend,
    says: [new RegExp(`^Đã mời kết bạn ${DAY}$`, "m")],
    buttons: [],
  },
  "invited-long-ago": { zalo: "invited-long-ago", says: [MARK], buttons: [LOOK] },
  "not-gone": {
    zalo: "found-before",
    doors: sent({ state: "not-done", why: "refused" }),
    then: inviteAndSend,
    says: ["Chưa đi: Zalo từ chối lời mời này."],
    buttons: [CANCEL, SEND],
  },
  "invite-full": {
    zalo: "invite-full",
    says: [NOT_FRIEND, "Hôm nay sàn đã hết lượt mời kết bạn."],
    buttons: [],
  },
  unclear: {
    zalo: "unclear",
    says: ["Chưa rõ lời mời đã đi chưa. Tìm trên Zalo để biết trước khi mời lại."],
    buttons: [LOOK],
  },
  "still-unclear": {
    zalo: "still-unclear",
    says: ["Zalo không cho biết lời mời trước đã đi chưa."],
    buttons: [INVITE],
  },
  "number-changed": {
    zalo: "number-changed",
    says: ["Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi mời."],
    buttons: [LOOK],
  },
};

/** The six words of the column, and the dash of somebody the person may not look up. */
export const COLUMN = [
  "Chưa tìm",
  "Chưa kết bạn",
  "Đã mời",
  "Đã là bạn",
  "Không thấy Zalo",
  "Chưa rõ đã mời",
];
