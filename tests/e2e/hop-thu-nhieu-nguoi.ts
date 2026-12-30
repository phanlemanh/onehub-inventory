// The states of the inbox that row ZL-3 adds, one for each row of its table the owner approved
// (_acceptance/hop-thu-giao-va-quyen/design.md): how to come to it, and the words that must be read there, written by hand from
// the table and never read from the code. Two rows are held by the tests of their component alone, because nothing of them stays
// on the screen: `assigning` and `assigned-meanwhile` (in-charge.test.tsx).
import type { Page } from "@playwright/test";

import type { ConversationView } from "../../src/modules/messaging/conversation";
import { ago, NOBODY_SIGNED_IN, type Said } from "./hop-thu-du-lieu";
import { find, type State } from "./hop-thu-trang-thai";

const TALK = "/inbox/c0";
const STRANGER = "/inbox?conversation=tx";
const FIND = "Tìm trên Zalo";
const SAVE = "Lưu thành liên hệ";
const CORRECT = "Sửa số tự khai";
const UNLOCK = "Mở khoá gửi";
const NOBODY = "Người chưa nhận ra";
const EXPIRES = "Tin này bị xoá sau 30 ngày nếu chưa lưu thành liên hệ.";
const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();

/** Somebody unknown at the top of the list, waiting in «unassigned». */
const stranger =
  (more: Partial<ConversationView> = {}) =>
  (all: Said) => {
    const [first] = all.inbox.conversations;
    const who = {
      id: "tx",
      contactId: null,
      name: null,
      sender: {},
      units: [],
      inCharge: [],
      ...("name" in more && { name: more.name! }),
      ...(more.sender && { sender: more.sender }),
      ...(more.inCharge && { inCharge: more.inCharge }),
    };
    all.inbox.conversations = [{ ...first!, ...who }, ...all.inbox.conversations];
    all.talks["tx"] = { ...all.talks["c0"]!, keptUnits: [], ...who, ...more };
  };
const locked = (lock: NonNullable<ConversationView["lock"]>) => (all: Said) =>
  void Object.assign(all.talks["c0"]!, { block: "locked", lock });
/** Why it is locked, as the place of «Gửi» says it; nothing but a call opens these. */
const lockedBy = (
  row: string,
  why: NonNullable<ConversationView["lock"]>["why"],
  says: string,
): State => ({
  row,
  path: TALK,
  change: locked({ why, call: "lead", sure: true }),
  says: [`${says} Nhờ Trưởng nhóm gọi xác nhận.`, "Ừ em"],
  hides: [UNLOCK, FIND, "Gửi"],
});
/** A number written down for a stranger turns out to be somebody's. */
const known = (row: string, answer: NonNullable<Said["known"]>, says: string | RegExp): State => ({
  row,
  role: "TeamLead",
  path: STRANGER,
  change: (all) => {
    stranger({
      name: "[Tên] X",
      sender: { saved: true, claim: "unchecked", find: true },
      correctable: true,
    })(all);
    all.known = answer;
  },
  then: async (page) => {
    await press(page, CORRECT);
    const dialog = page.getByRole("dialog", { name: CORRECT });
    await dialog.getByRole("textbox", { name: "Số liên hệ" }).fill("0900 000 009");
    await dialog.getByRole("button", { name: CORRECT, exact: true }).click();
    await dialog.waitFor({ state: "detached" });
  },
  says: [says, FIND],
});
const CALL = locked({ why: "merged-late", call: "mine", sure: true });
const STILL_THEM =
  "Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà. Gọi chủ nhà bằng số không lấy từ cuộc trò chuyện này.";

export const MORE_STATES: Record<string, State> = {
  "none-unassigned": {
    row: "chua-giao-trong",
    role: "TeamLead",
    change: (all) => void Object.assign(all.inbox, { conversations: [], held: false }),
    says: ["Cuộc nào cũng đã có người lo."],
  },
  "none-mine": {
    row: "cua-toi-trong",
    role: "TeamLead",
    path: "/inbox?place=mine",
    change: (all) => void Object.assign(all.inbox, { conversations: [], held: false }),
    says: ["Chưa có cuộc nào của bạn."],
  },
  "given-to-me": {
    row: "duoc-giao",
    change: (all) => void (all.inbox.conversations[0]!.givenBy = "[Tên] G"),
    says: ["[Tên] G giao cho bạn"],
  },
  "also-here": {
    row: "cung-mo",
    path: TALK,
    change: (all) => void (all.others = ["[Tên] E"]),
    says: ["[Tên] E cũng đang mở cuộc trò chuyện này."],
  },
  "no-keeper": {
    row: "het-can",
    role: "TeamLead",
    path: TALK,
    change: (all) =>
      void Object.assign(all.talks["c0"]!, { units: [], keptUnits: [], inCharge: [] }),
    says: ["Chủ nhà này không còn căn nào có người giữ.", "Ừ em"],
  },
  "sender-unknown": {
    row: "nguoi-la",
    role: "TeamLead",
    path: STRANGER,
    change: stranger(),
    says: [NOBODY, EXPIRES, SAVE, "Người này gửi ảnh.", "người này không thấy tên bạn"],
    hides: [CORRECT, FIND, "Căn của chủ nhà này"],
  },
  // The company admin answers a stranger and gives them to somebody, and neither saves nor looks up (AC-2, AC-7).
  "sender-unknown-admin": {
    row: "nguoi-la",
    role: "CompanyAdmin",
    path: STRANGER,
    change: stranger(),
    says: [NOBODY, EXPIRES, "Người này gửi ảnh."],
    hides: [SAVE, CORRECT, FIND],
  },
  "sender-claim-unchecked": {
    row: "so-tu-khai",
    role: "TeamLead",
    path: STRANGER,
    change: stranger({
      name: "[Tên] X",
      sender: { saved: true, claim: "unchecked", find: true },
      correctable: true,
    }),
    says: ["[Tên] X · số tự khai, chưa kiểm", FIND, CORRECT],
    hides: [SAVE, EXPIRES],
  },
  "sender-claim-someone-else": {
    row: "tim-khac-nguoi",
    role: "TeamLead",
    path: STRANGER,
    change: stranger({
      name: "[Tên] X",
      sender: { saved: true, claim: "someone-else" },
      correctable: true,
    }),
    says: [
      "[Tên] X · số tự khai không đúng",
      "Số này trên Zalo là của người khác, nên chưa gắn.",
      CORRECT,
    ],
    hides: [FIND, SAVE],
  },
  "saving-sender": {
    row: "luu-lien-he",
    role: "TeamLead",
    path: STRANGER,
    change: stranger(),
    then: (page) => press(page, SAVE),
    says: ["Số họ cho là số tự khai, chưa kiểm."],
  },
  locked: {
    row: "khoa-sau-gop",
    path: TALK,
    change: locked({ why: "merged", find: "mine" }),
    says: [
      "Liên hệ này đã được gộp. Tìm lại trên Zalo bằng số của chủ nhà trước khi gửi.",
      FIND,
      "Ừ em",
    ],
    hides: [UNLOCK],
  },
  "locked-call": {
    row: "goi-xac-nhan",
    role: "TeamLead",
    path: TALK,
    change: CALL,
    says: [STILL_THEM, UNLOCK, "Ừ em"],
    hides: [FIND],
  },
  "call-card": {
    row: "hop-xac-nhan",
    role: "TeamLead",
    path: TALK,
    change: (all) => {
      CALL(all);
      all.card = {
        name: "[Tên] An",
        units: ["SA5 12.08"],
        tail: "0xx",
        number: "00000000-0000-4000-8000-000000000001",
        wroteAt: new Date().toISOString(),
      };
    },
    then: (page) => press(page, UNLOCK),
    says: [
      "Gọi [Tên] An bằng số trong sổ, đuôi 0xx. Không gọi số nào khác nhận trong cuộc trò chuyện này.",
      /Hỏi: có phải chủ nhà căn SA5 12\.08 không, và có nhắn cho sàn qua Zalo lúc \d\d:\d\d không\?/,
      "Đúng là họ nhắn",
      "Chưa chắc",
    ],
  },
  "call-without-number": {
    row: "hop-khong-so-chac",
    role: "TeamLead",
    path: TALK,
    change: locked({ why: "merged-late", call: "mine" }),
    then: (page) => press(page, UNLOCK),
    says: [
      "Chưa có số nào chắc là của chủ nhà, nên cuộc này không mở khoá gửi được.",
      "Cần trao đổi với chủ nhà thì gọi bằng số không lấy từ cuộc trò chuyện này.",
      "Đóng",
    ],
    hides: ["Đúng là họ nhắn"],
  },
  "late-number": {
    row: "nhac-so-moi",
    path: TALK,
    change: (all) => void (all.talks["c0"]!.lateNumber = true),
    says: [STILL_THEM, "Gửi", "Ừ em"],
  },
  "number-of-an-owner": {
    row: "tu-khai-la-chu-nha",
    role: "TeamLead",
    path: STRANGER,
    change: stranger({
      sender: { claim: "unchecked" },
      correctable: true,
      block: "locked",
      lock: { why: "claimed-owner", find: "mine" },
    }),
    says: [
      "Số này là của một chủ nhà trong sàn. Tìm trên Zalo trước khi trả lời.",
      FIND,
      CORRECT,
      EXPIRES,
    ],
    hides: ["Gửi", SAVE],
  },
  "number-of-an-owner-given": {
    row: "tu-khai-la-chu-nha",
    path: STRANGER,
    // A list agent comes to somebody unknown only when given them, and may then correct what they typed.
    change: stranger({
      inCharge: [{ userId: NOBODY_SIGNED_IN, name: "[Tên] D", how: "assigned" }],
      sender: { claim: "unchecked" },
      correctable: true,
      block: "locked",
      lock: { why: "claimed-owner", find: "lead" },
    }),
    says: ["Số này là của một chủ nhà trong sàn. Nhờ Trưởng nhóm tìm.", CORRECT],
    hides: ["Gửi", FIND, SAVE],
  },
  "number-of-a-buyer": known(
    "so-khach-mua",
    { known: "buyer" },
    // Row ZL-8a attaches a conversation to a buyer, so nothing says any more that it cannot be done.
    /Số này là của một khách mua trong sàn\.(?! Bản này)/,
  ),
  "number-known": known(
    "so-da-co",
    { known: "owner", name: "[Tên] A" },
    "Số này đã có trong sàn, là của [Tên] A.",
  ),
  "number-known-unnamed": known(
    "so-da-co",
    { known: "owner" },
    "Số này đã có trong sàn. Nhờ Trưởng nhóm gắn.",
  ),
  "sender-day-full": {
    row: "het-luot-tim",
    role: "TeamLead",
    path: STRANGER,
    change: (all) => {
      stranger({
        name: "[Tên] X",
        sender: { saved: true, claim: "unchecked", find: true },
        correctable: true,
      })(all);
      all.inbox.dayHasRoom = false;
    },
    says: ["Hôm nay sàn đã hết lượt tìm trên Zalo.", CORRECT],
    hides: [FIND],
  },
  "number-of-two": lockedBy("hai-lien-he", "claimed-two", "Số này nằm ở hai liên hệ. Gọi để kiểm."),
  "number-of-other-person": lockedBy(
    "so-gan-nguoi-khac",
    "claimed-other-person",
    "Số này đã gắn với một người Zalo khác. Gọi để kiểm.",
  ),
  "locked-no-number": {
    row: "khoa-sau-gop-khong-so",
    path: TALK,
    change: locked({ why: "merged-no-number", mayAddNumber: true }),
    says: [
      "Liên hệ này đã được gộp. Thêm số của chủ nhà rồi tìm trên Zalo. Đừng lấy số trong cuộc trò chuyện này, có thể là số của người khác.",
      "Ừ em",
    ],
    hides: [FIND, UNLOCK, "Gửi"],
  },
  "locked-no-number-given": {
    row: "khoa-sau-gop-khong-so",
    path: TALK,
    change: locked({ why: "merged-no-number" }),
    says: ["Liên hệ này đã được gộp. Nhờ Trưởng nhóm thêm số của chủ nhà."],
    hides: [FIND, UNLOCK, "Gửi"],
  },
  confirmed: {
    row: "da-xac-nhan",
    path: TALK,
    change: (all) => {
      const { entries } = all.talks["c0"]!;
      const seq = entries.at(-1)!.seq + 1;
      entries.push({ id: `e${seq}`, seq, kind: "confirm", author: "[Tên] G", at: ago(0) });
    },
    says: [/\[Tên\] G đã gọi, chủ nhà nhận là họ nhắn · \d\d:\d\d/, "Gửi"],
    hides: [UNLOCK],
  },
  "confirmed-no-more": {
    row: "xac-nhan-het-chac",
    role: "TeamLead",
    path: TALK,
    change: locked({ why: "late-message", call: "mine", sure: true }),
    says: [
      "Có tin cũ vừa về. Số đã gọi được ghi sau khi người này nhắn, nên chưa chắc là của chủ nhà.",
      UNLOCK,
    ],
    hides: [FIND, "Gửi"],
  },
  "found-elsewhere-lead": {
    row: "gan-lien-he-khac",
    role: "TeamLead",
    path: "/inbox?place=all",
    change: (all) => void (all.lookup = { state: "done", why: "attached" }),
    then: find,
    says: [
      "Người này đang gắn với một liên hệ khác của sàn. Gọi hỏi lại; đúng là một người thì gộp hai liên hệ.",
    ],
  },
  "found-somebody-else": {
    row: "so-gan-nguoi-khac",
    change: (all) => void (all.lookup = { state: "done", why: "held" }),
    then: find,
    says: ["Số này đã gắn với một người Zalo khác. Gọi để kiểm."],
  },
  "old-account-stranger": {
    row: "san-doi-so",
    role: "TeamLead",
    path: STRANGER,
    change: stranger({ sender: {}, block: "old-account", closed: "old-account" }),
    says: ["Sàn đã đổi số Zalo. Người này nhắn tới số mới thì trả lời được."],
    hides: [FIND, "Gửi"],
  },
};
