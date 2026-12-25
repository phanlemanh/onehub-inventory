// The states of the inbox that row ZL-3 adds, one for each row of its table the owner approved
// (_acceptance/hop-thu-giao-va-quyen/design.md): how to come to it, and the words that must be read there, written by hand from
// the table and never read from the code. Two rows are held by the tests of their component alone, because nothing of them stays
// on the screen: `assigning` and `assigned-meanwhile` (in-charge.test.tsx).
import type { Page } from "@playwright/test";

import type { ConversationView } from "../../src/modules/messaging/conversation";
import type { Said } from "./hop-thu-du-lieu";
import type { State } from "./hop-thu-trang-thai";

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
    };
    all.inbox.conversations = [{ ...first!, ...who }, ...all.inbox.conversations];
    all.talks["tx"] = { ...all.talks["c0"]!, keptUnits: [], ...who, ...more };
  };
const locked = (lock: NonNullable<ConversationView["lock"]>) => (all: Said) =>
  void Object.assign(all.talks["c0"]!, { block: "locked", lock });
const CALL = locked({ why: "merged-late", call: "mine", sure: true });
const STILL_THEM =
  "Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà. Gọi chủ nhà bằng số không lấy từ cuộc trò chuyện này.";

export const MORE_STATES: Record<string, State> = {
  "none-unassigned": {
    role: "TeamLead",
    change: (all) => void Object.assign(all.inbox, { conversations: [], held: false }),
    says: ["Cuộc nào cũng đã có người lo."],
  },
  "none-mine": {
    role: "TeamLead",
    path: "/inbox?place=mine",
    change: (all) => void Object.assign(all.inbox, { conversations: [], held: false }),
    says: ["Chưa có cuộc nào của bạn."],
  },
  "given-to-me": {
    change: (all) => void (all.inbox.conversations[0]!.givenBy = "[Tên] G"),
    says: ["[Tên] G giao cho bạn"],
  },
  "also-here": {
    path: TALK,
    change: (all) => void (all.others = ["[Tên] E"]),
    says: ["[Tên] E cũng đang mở cuộc trò chuyện này."],
  },
  "no-keeper": {
    role: "TeamLead",
    path: TALK,
    change: (all) =>
      void Object.assign(all.talks["c0"]!, { units: [], keptUnits: [], inCharge: [] }),
    says: ["Chủ nhà này không còn căn nào có người giữ.", "Ừ em"],
  },
  "sender-unknown": {
    role: "TeamLead",
    path: STRANGER,
    change: stranger(),
    says: [NOBODY, EXPIRES, SAVE, "Người này gửi ảnh.", "người này không thấy tên bạn"],
    hides: [CORRECT, FIND, "Căn của chủ nhà này"],
  },
  "sender-claim-unchecked": {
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
    role: "TeamLead",
    path: STRANGER,
    change: stranger(),
    then: (page) => press(page, SAVE),
    says: ["Số họ cho là số tự khai, chưa kiểm."],
  },
  locked: {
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
    role: "TeamLead",
    path: TALK,
    change: CALL,
    says: [STILL_THEM, UNLOCK, "Ừ em"],
    hides: [FIND],
  },
  "call-card": {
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
    path: TALK,
    change: (all) => void (all.talks["c0"]!.lateNumber = true),
    says: [STILL_THEM, "Gửi", "Ừ em"],
  },
};
