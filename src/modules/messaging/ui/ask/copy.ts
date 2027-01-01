// The sentences only the drawer of Today says (row ZL-5); every other one is the inbox's own.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";

import { INBOX_COPY } from "../inbox/copy";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const UNIT = LABELS.Unit.pref.toLocaleLowerCase("vi");

export const ASK_COPY = {
  close: "Đóng",
  /** The answer to the first press was lost, and the drawer is with the owner's other person by now. */
  elsewhere: `Tin này đã lưu từ lần bấm trước, ở ${LABELS.Conversation.pref.toLocaleLowerCase("vi")} khác của chủ nhà này. Lần bấm này không gửi thêm.`,
  blank: "Chưa có chữ nào để gửi.",
  /** The same owner was asked about another unit (AC-6). */
  shared: `Bạn còn hỏi người này về ${UNIT} khác. ${ZALO} không cho biết câu trả lời là về ${UNIT} nào.`,
  /** After an invitation: the chat app does not say when it is accepted. */
  lookAgain: "Họ đồng ý rồi thì tìm lại để nhắn.",
  /** Nothing was read yet, and nobody can be written to. */
  nobody: `${LABELS.Unit.pref} này chưa có chủ nhà nào để nhắn.`,
  forbidden: "Bạn không còn quyền nhắn chủ nhà này.",
  signedOut: `${FRAME_COPY.sessionExpired.title}. ${INBOX_COPY.copyFirst}`,
  /** Nothing was read, so nothing is there to copy. */
  signIn: `${FRAME_COPY.sessionExpired.title}. ${FRAME_COPY.sessionExpired.next}`,
} as const;

/** `others`: somebody else owns the unit now. Nobody is chosen for the person. */
export const ownerLeft = (
  name: string | null,
  { others, numberless }: { others: boolean; numberless: boolean },
) =>
  [
    `${name ?? "Người vừa chọn"} không còn ${numberless ? "số nào để nhắn" : `là chủ của ${UNIT} này`}.`,
    ...(others ? ["Chọn người khác để nhắn."] : []),
  ].join(" ");

/** Why a press was not stored, where what is read after it does not say. Trying again helps only when no rule refused it. */
export const refusedSentence = (why: string) => {
  if (why === "signed-out") return ASK_COPY.signedOut;
  if (why === "forbidden") return ASK_COPY.forbidden;
  if (why === "elsewhere") return ASK_COPY.elsewhere;
  return why === "conflict"
    ? INBOX_COPY.notStored
    : `${INBOX_COPY.cannotSend} Chữ bạn viết còn nguyên.`;
};
