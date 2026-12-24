// The sentences on who looks after a conversation (row ZL-3): those of the design's state table word for word, and the ones the
// table left open, which stand on the evidence card for the owner to read. Held by the tests of the components that say them.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";

const NOUN = LABELS.Unit.pref.toLocaleLowerCase("vi");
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
  keeps: `${LABELS.KeepingNow.pref.toLocaleLowerCase("vi")} ${NOUN}`,
  noPeople: "Chưa đọc được danh sách người. Đóng ô này rồi mở lại.",

  given: (to: string | null) => (to === null ? "Đã bỏ giao cuộc này." : GIVEN(to)),
  notGiven: "Không giao được cuộc này. Bạn thử lại.",
  notAllowed: "Bạn không còn quyền giao cuộc này.",
  signedOut: "Phiên đăng nhập đã hết, nên chưa giao được.",
  /** The answer was lost: it may be done. */
  unsure: `Chưa rõ đã giao chưa. Xem ${LABELS.ContactOwnerMember.pref.toLocaleLowerCase("vi")} ở đầu cuộc rồi hãy chọn lại.`,
  notAMember: (to: string) => `${to} không còn nhận cuộc được. Chọn người khác.`,
} as const;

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

/** Keeping somebody unknown as a contact, and correcting the number they gave of themselves. */
export const SENDER_COPY = {
  save: LABELS.SaveSenderAsContact.pref,
  saveWhy: `${LABELS.Conversation.pref} mang tên người này. Số họ cho là số tự khai, chưa kiểm.`,
  correct: `${LABELS.Edit.pref} số tự khai`,
  correctWhy: `Chỉ đổi số ghi ở cuộc trò chuyện này, không đổi số trong ${LABELS.Contact.pref}.`,
  saving: "Đang lưu…",
  saved: (name: string) => `Đã lưu ${name} vào ${LABELS.Contact.pref}.`,
  corrected: "Đã sửa số tự khai.",
  gone: "Cuộc này không còn là của bạn.",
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
