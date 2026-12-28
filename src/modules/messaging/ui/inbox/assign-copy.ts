// The sentences on who looks after a conversation (row ZL-3): those of the design's state table word for word, and the ones the
// table left open, which stand on the evidence card for the owner to read. Held by the tests of the components that say them.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";

import type { ConversationRow, Sender } from "../../conversation";
import { CHANGED_MEANWHILE } from "./copy";

const NOUN = LABELS.Unit.pref.toLocaleLowerCase("vi");
const NOT_MINE = "Cuộc này không còn là của bạn.";
const GIVEN = (to: string) => `Đã giao cuộc này cho ${to}.`;

export const ASSIGN_COPY = {
  places: {
    mine: LABELS.ScopeOwn.pref,
    unassigned: LABELS.UnassignedConversations.pref,
    all: FRAME_COPY.secondColumn.all,
  },
  noneUnassigned: "Cuộc nào cũng đã có người lo.",
  noneMine: "Chưa có cuộc nào của bạn.",

  inCharge: LABELS.ContactOwnerMember.pref,
  nobody: "Không giao cho ai",
  findPerson: "Tìm người",
  noSuchPerson: "Không có ai tên như vậy.",
  keeps: `${LABELS.KeepingNow.pref.toLocaleLowerCase("vi")} ${NOUN}`,
  noPeople: "Chưa đọc được danh sách người. Đóng ô này rồi mở lại.",

  given: (to: string | null) => (to === null ? "Đã bỏ giao cuộc này." : GIVEN(to)),
  notGiven: "Không giao được cuộc này. Bạn thử lại.",
  notAllowed: "Bạn không còn quyền giao cuộc này.",
  signedOut: "Phiên đăng nhập đã hết, nên chưa giao được.",
  /** The answer was lost: it may be done. */
  unsure: `Chưa rõ đã giao chưa. Xem ${LABELS.ContactOwnerMember.pref.toLocaleLowerCase("vi")} ở đầu cuộc rồi hãy chọn lại.`,
  /** No unit of the owner is kept by anybody. */
  noKeeper: `${LABELS.Seller.alt[0]} này không còn ${NOUN} nào có người giữ.`,
  noLongerMine: NOT_MINE,
  notAMember: (to: string) => `${to} không còn nhận cuộc được. Chọn người khác.`,
} as const;

/** The line in the conversation each time it is given or taken back; without who did it, the assignment to `to` ended by itself. */
export function assignedLine(by: string | null, to: string | null): string {
  if (by === null) return `Cuộc này sang liên hệ khác nên không còn giao cho ${to}`;
  return to === null ? `${by} bỏ giao cuộc này` : `${by} giao cuộc này cho ${to}`;
}

/** Somebody was faster. A person whose name is gone is not named. */
export function changedSentence(by: string | null, to: string | null): string {
  if (by === null)
    return to === null ? "Cuộc này vừa được bỏ giao." : `Cuộc này vừa được giao cho ${to}.`;
  return to === null ? `${by} vừa bỏ giao cuộc này.` : `${by} vừa giao cuộc này cho ${to}.`;
}

/** «[Tên] D, [Tên] E và [Tên] F cũng đang mở cuộc trò chuyện này.» */
export function alsoHereSentence([first = "", ...more]: readonly string[]): string {
  const last = more.pop();
  const who = last === undefined ? first : `${[first, ...more].join(", ")} và ${last}`;
  return `${who} cũng đang mở cuộc trò chuyện này.`;
}

const UNKNOWN = "Người chưa nhận ra";
/** Somebody unknown has no name here, not even the one they have on the chat app. */
export const personName = ({ name }: Pick<ConversationRow, "name">) => name ?? UNKNOWN;
const CLAIM: Record<NonNullable<Sender["claim"]>, string> = {
  unchecked: "số tự khai, chưa kiểm",
  "someone-else": "số tự khai không đúng",
};
/** What is said of the number beside the name, while no lookup found them by it. */
export const claimLine = (sender: Sender | undefined) => sender?.claim && CLAIM[sender.claim];

/** Keeping somebody unknown as a contact, and correcting the number they gave of themselves. */
export const SENDER_COPY = {
  expires: "Tin này bị xoá sau 30 ngày nếu chưa lưu thành liên hệ.",
  someoneElse: `Số này trên ${LABELS.LeadSourceSocialZalo.pref} là của người khác, nên chưa gắn.`,
  save: LABELS.SaveSenderAsContact.pref,
  saveWhy: `${LABELS.Conversation.pref} mang tên người này. Số họ cho là số tự khai, chưa kiểm.`,
  correct: `${LABELS.Edit.pref} số tự khai`,
  correctWhy: `Chỉ đổi số ghi ở cuộc trò chuyện này, không đổi số trong ${LABELS.Contact.pref}.`,
  saving: "Đang lưu…",
  saved: (name: string) => `Đã lưu ${name} vào ${LABELS.Contact.pref}.`,
  corrected: "Đã sửa số tự khai.",
  // Said in the corner: the dialog was closed while it was being saved, and what was typed in it is gone.
  notSavedLater: `Chưa lưu được ${LABELS.Contact.pref.toLocaleLowerCase("vi")}. Mở lại và ghi lại giúp.`,
  notCorrectedLater: "Chưa sửa được số tự khai. Mở lại và ghi lại giúp.",
  unsureLater: "Chưa rõ đã lưu chưa. Xem lại cuộc này trước khi ghi lại.",
  gone: NOT_MINE,
  changed: CHANGED_MEANWHILE,
} as const;

export type Known = { known: "owner" | "buyer" | "two"; name?: string };

/** What a number the brokerage already has turns out to be. A buyer is never named, whatever the door says. */
export function knownSentence({ known, name }: Known): string {
  switch (known) {
    case "owner":
      return name
        ? `Số này đã có trong sàn, là của ${name}.`
        : `Số này đã có trong sàn. Nhờ ${LABELS.TeamLead.pref} gắn.`;
    case "buyer": {
      const buyer = LABELS.Buyer.alt[0].toLocaleLowerCase("vi");
      return `Số này là của một ${buyer} trong sàn. Bản này chưa gắn được cuộc trò chuyện với ${buyer}.`;
    }
    case "two":
      return "Số này nằm ở hai liên hệ. Gọi để kiểm.";
  }
}
