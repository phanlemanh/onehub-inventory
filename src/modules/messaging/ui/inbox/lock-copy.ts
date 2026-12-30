// The sentences of a locked conversation and of the call that opens it (row ZL-3): those of the design's state table word for word; the
// rest stands on the evidence card for the owner to read. Held by lock-copy.test.ts.
import { LABELS } from "@/generated/labels";
import { formatTime } from "@/lib/format";

import { BUYER_COPY } from "../../buyer-copy";
import type { Lock, LockView } from "../../lock";
import { CHANGED_MEANWHILE, dayName, lookupSentence, OTHER_PERSON, TODAY } from "./copy";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const LEAD = LABELS.TeamLead.pref;
const OWNER = LABELS.Seller.alt[0].toLocaleLowerCase("vi");
const UNIT = LABELS.Unit.pref.toLocaleLowerCase("vi");
const TALK = "cuộc trò chuyện này";

const MERGED = `${LABELS.Contact.pref} này đã được gộp.`;
export const STILL_THEM = `Số này vẫn ra đúng người trong ${TALK}, nên chưa chắc là ${OWNER}. Gọi ${OWNER} bằng số không lấy từ ${TALK}.`;

const WHY: Record<Exclude<Lock, "claimed-owner" | "merged" | "merged-no-number">, string> = {
  "claimed-two": "Số này nằm ở hai liên hệ. Gọi để kiểm.",
  "claimed-other-person": OTHER_PERSON,
  "once-set-aside": OTHER_PERSON,
  "other-confirmed": OTHER_PERSON,
  "merged-other": OTHER_PERSON,
  "late-message": `Có tin cũ vừa về. Số đã gọi được ghi sau khi người này nhắn, nên chưa chắc là của ${OWNER}.`,
  "merged-late": STILL_THEM,
  "merged-nobody": lookupSentence("not-found")!,
};

function whySentence({ why, find, mayAddNumber }: LockView): string {
  switch (why) {
    case "claimed-owner": {
      const theirs = `Số này là của một ${OWNER} trong sàn.`;
      if (!find) return theirs;
      return `${theirs} ${find === "mine" ? `Tìm trên ${ZALO} trước khi trả lời.` : `Nhờ ${LEAD} tìm.`}`;
    }
    case "merged":
      return `${MERGED} ${find === "lead" ? `Nhờ ${LEAD} tìm lại.` : `Tìm lại trên ${ZALO} bằng số của ${OWNER} trước khi gửi.`}`;
    case "merged-no-number":
      return `${MERGED} ${
        mayAddNumber
          ? `Thêm số của ${OWNER} rồi tìm trên ${ZALO}. Đừng lấy số trong ${TALK}, có thể là số của người khác.`
          : `Nhờ ${LEAD} thêm số của ${OWNER}.`
      }`;
    case "locked":
      return BUYER_COPY.locked;
    default:
      return WHY[why];
  }
}

/** Where the button «Gửi» would be. */
export const lockSentence = (lock: LockView) =>
  lock.call === "lead" ? `${whySentence(lock)} Nhờ ${LEAD} gọi xác nhận.` : whySentence(lock);

export const UNLOCK_COPY = {
  open: LABELS.UnlockConversation.pref,
  yes: "Đúng là họ nhắn",
  unsure: "Chưa chắc",
  reading: "Đang tìm số để gọi…",
  saving: "Đang ghi…",
  close: "Đóng",
  noSureNumber: `Chưa có số nào chắc là của ${OWNER}, nên cuộc này không mở khoá gửi được.`,
  noSureNumberNext: `Cần trao đổi với ${OWNER} thì gọi bằng số không lấy từ ${TALK}.`,
  unlocked: "Đã mở khoá gửi.",
  /** Something changed while the dialog was open, and a call no longer settles it. */
  changed: CHANGED_MEANWHILE,
  notAllowed: "Bạn không còn quyền mở khoá cuộc này.",
  signedOut: "Phiên đăng nhập đã hết, nên chưa mở khoá được.",
  unread: "Chưa đọc được số để gọi. Đóng ô này rồi mở lại.",
  unsureStored: "Chưa rõ đã mở khoá chưa. Đóng ô này rồi xem lại.",
  // Said in the corner after the name of the conversation: the dialog was closed while the press was on its way. A colleague may
  // have opened it just before, so it does not say that the conversation is still locked.
  notStoredLater: "Vừa có thay đổi nên lần gọi của bạn chưa được ghi. Mở lại để xem.",
  unsureLater: "Chưa rõ đã mở khoá chưa. Mở lại để xem.",
} as const;

/** Whom to call, and the only number to call them on. */
export const callSentence = (name: string, tail: string) =>
  `Gọi ${name} bằng số trong sổ, đuôi ${tail}. Không gọi số nào khác nhận trong ${TALK}.`;
/** Both halves: who is on the phone, and whether they wrote to us from this account. The hour is of their
 * last message, or of their first when every message is gone after 30 days. */
export function askSentence(units: readonly string[], wroteAt: string, now: Date): string {
  const which = units.length > 0 ? ` ${units.join(", ")}` : "";
  const day = dayName(wroteAt, now);
  const when =
    day === TODAY ? formatTime(wroteAt) : `${formatTime(wroteAt)} ${day.toLocaleLowerCase("vi")}`;
  return `Hỏi: có phải ${OWNER} ${UNIT}${which} không, và có nhắn cho sàn qua ${ZALO} lúc ${when} không?`;
}
/** The line a call leaves in the conversation. */
export const confirmedLine = (by: string) => `${by} đã gọi, ${OWNER} nhận là họ nhắn`;
