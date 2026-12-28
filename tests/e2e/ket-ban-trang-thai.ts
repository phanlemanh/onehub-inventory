// Every state of an owner on Zalo (row ZL-4, E10), one for each row of the table the owner of the product approved
// (_acceptance/so-co-zalo-va-ket-ban/design.md): how the page opens in it, what is pressed, and the words that must be read.
// The words are written by hand from the table, never read from the code.
import type { Locator, Page } from "@playwright/test";

import type { ZaloOffer } from "../../src/modules/messaging/relation";
import { sampleZaloPeople } from "../../src/modules/messaging/sample";
import { pressAnswer } from "./dung-yen";
import { said, type Said } from "./hop-thu-du-lieu";

/** What a door answers: a body, a status, or nothing at all. */
type Answer = object | number | "never";
export type Doors = Record<string, Answer>;

/** Where the block stands: the owner's line of a unit, the record of a contact, or a conversation of the inbox. */
export type Place = "inventory" | "contacts" | "inbox";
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
  /** The inbox comes to it too: with the same words, or with its own where the approved table says so. */
  inbox?: true | Pick<State, "says" | "buttons">;
  /** What the inbox alone knows of the connection. */
  lost?: true;
};
/** The places that come to a state. The words of the look itself are those of the inbox's own row (ZL-2). */
export const placesOf = (state: State): Place[] =>
  state.lost ? ["inbox"] : ["inventory", "contacts", ...(state.inbox ? (["inbox"] as const) : [])];
/** What is read of a state in a place. */
export const readIn = (state: State, place: Place) =>
  place === "inbox" && typeof state.inbox === "object" ? { ...state, ...state.inbox } : state;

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
  // As the greeting opened, once it could be read: any sooner is still the press that opened it.
  await pressAnswer(block.getByRole("button", { name: SEND, exact: true }));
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

/** The owner nobody spoke with, in the inbox's made-up answers, and the conversation that holds no word yet. */
export const SILENT = { contactId: "v", name: "[Tên] Vân", talk: "sample-v" };
export const SILENT_PATH = `/inbox/${SILENT.contactId}?conversation=${SILENT.talk}`;
/** The inbox with that owner in a state of the sample company. */
export function inboxIn({ zalo, lost }: Pick<State, "zalo" | "lost">): Said {
  const { contactId, name, talk } = SILENT;
  const people = sampleZaloPeople(zalo, [contactId])!;
  const relation = people.relations![contactId]!;
  const offer: ZaloOffer = { ...people.offer, ...(lost && { state: "lost" }) };
  return said(({ inbox, talks }) => {
    const { state, admins } = offer;
    const since =
      state === "connected" ? {} : { since: new Date(Date.now() - 480_000).toISOString() };
    Object.assign(inbox, { channel: { state, ...since, ...(admins && { admins }) }, offer });
    // Nobody unknown wrote: with such a message the list also offers the owner's other number (ZL-2).
    inbox.held = false;
    const owner = inbox.owners.find((one) => one.contactId === contactId)!;
    Object.assign(owner, { relation, found: relation.known === "person" });
    talks[contactId] = {
      ...{ id: talk, contactId, name, units: owner.units, status: "open", waiting: false },
      ...{ block: "never-wrote", entries: [], more: false, keptUnits: [] },
      ...{ recorded: [], unkept: [] },
      ...{ inCharge: [], assignedTo: null, assignment: null },
    };
  });
}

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
  "found-before": { inbox: true, zalo: "found-before", says: [NOT_FRIEND], buttons: [INVITE] },
  friend: { inbox: true, zalo: "friend", says: ["Đã là bạn với Zalo của sàn."], buttons: [] },
  "asked-us": {
    inbox: true,
    zalo: "asked-us",
    says: ["Người này đã mời kết bạn với Zalo của sàn."],
    buttons: [INVITE],
  },
  pending: {
    inbox: true,
    zalo: "pending",
    says: ["Zalo của sàn đã mời, đang chờ trả lời."],
    buttons: [],
  },
  unknown: {
    inbox: true,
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
    inbox: {
      says: [
        NOT_FRIEND,
        "Chưa mời được: Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.",
      ],
      buttons: [],
    },
    zalo: "expired",
    says: [
      NOT_FRIEND,
      "Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.",
    ],
    buttons: [],
  },
  greeting: {
    inbox: true,
    zalo: "found-before",
    then: invite,
    says: [NOT_FRIEND, /\d+\/150/, FROM],
    buttons: [CANCEL, SEND],
    hides: [LOOK],
  },
  "greeting-wrong": {
    inbox: true,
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
    inbox: true,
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
    inbox: true,
    zalo: "found-before",
    doors: sent({ state: "going" }),
    then: inviteAndSend,
    says: [NOT_FRIEND],
    buttons: [CANCEL, "Đang gửi…"],
  },
  "inviting-colleague": {
    row: "inviting",
    inbox: true,
    zalo: "inviting",
    says: ["[Tên] B đang gửi lời mời…"],
    buttons: [],
  },
  invited: { inbox: true, zalo: "invited", says: [MARK], buttons: [] },
  "invited-now": {
    row: "invited",
    inbox: true,
    zalo: "found-before",
    doors: sent({ state: "done", at: at() }),
    then: inviteAndSend,
    says: [new RegExp(`^Đã mời kết bạn ${DAY}$`, "m")],
    buttons: [],
  },
  "invited-long-ago": { inbox: true, zalo: "invited-long-ago", says: [MARK], buttons: [LOOK] },
  "not-gone": {
    inbox: true,
    zalo: "found-before",
    doors: sent({ state: "not-done", why: "refused" }),
    then: inviteAndSend,
    says: ["Chưa đi: Zalo từ chối lời mời này."],
    buttons: [CANCEL, SEND],
  },
  "invite-full": {
    inbox: true,
    zalo: "invite-full",
    says: [NOT_FRIEND, "Hôm nay sàn đã hết lượt mời kết bạn."],
    buttons: [],
  },
  unclear: {
    inbox: true,
    zalo: "unclear",
    says: ["Chưa rõ lời mời đã đi chưa. Tìm trên Zalo để biết trước khi mời lại."],
    buttons: [LOOK],
  },
  "still-unclear": {
    inbox: true,
    zalo: "still-unclear",
    says: ["Zalo không cho biết lời mời trước đã đi chưa."],
    buttons: [INVITE],
  },
  // Only the inbox asks all the time how the connection is; a record says it after a press.
  lost: {
    lost: true,
    zalo: "found-before",
    says: [NOT_FRIEND, "Chưa mời được: Zalo của sàn đang mất kết nối."],
    buttons: [],
  },
  "number-changed": {
    zalo: "number-changed",
    says: ["Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi mời."],
    buttons: [LOOK],
  },
};

/**
 * What the inbox alone says of somebody looked up on another screen: there is no conversation with them, so it stands in
 * their row, with the look of the inbox (ZL-2) beside it.
 */
export const ROW_ONLY: Record<string, Pick<State, "zalo" | "says" | "buttons">> = {
  "not-found": {
    zalo: "not-found",
    says: ["Số này không có Zalo, hoặc người ấy chặn tìm bằng số."],
    buttons: [LOOK],
  },
  "other-contact": {
    zalo: "other-contact",
    says: ["Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ."],
    buttons: [LOOK],
  },
};
/**
 * Declared by a screen and measured by a test of its own, which is not a row of the table above. The team lead's
 * («truong-nhom», row ZL-3) is tests/e2e-db/giao-bon-noi.spec.ts: one lookup and one invitation in each record and the table.
 */
export const ON_THEIR_OWN: Record<Place, string[]> = {
  inventory: ["not-connected", "short-number", "truong-nhom"],
  contacts: ["not-connected", "column", "not-owner", "truong-nhom"],
  inbox: [],
};
/** Zalo may say these of anybody; the approved table has no row for them, and they are measured all the same. */
export const NOT_IN_THE_TABLE = ["pending", "unknown"];

/** The six words of the column, and the dash of somebody the person may not look up. */
export const COLUMN = [
  "Chưa tìm",
  "Chưa kết bạn",
  "Đã mời",
  "Đã là bạn",
  "Không thấy Zalo",
  "Chưa rõ đã mời",
];
