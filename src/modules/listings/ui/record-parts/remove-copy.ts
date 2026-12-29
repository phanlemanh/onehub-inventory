// Row 18b (sua-go-xoa-du-lieu, AC-7): the sentences around the remove-unit item (RemoveListing) on the record head's «…». The verb and the nouns
// come from the label table (label("RemoveListing"), label("Inventory")); only the sentences live here, in the words
// of the approved contract. The confirmation's question is the shared one, «Bạn chắc muốn <verb>?» (FRAME_COPY.confirm).
import { LABELS } from "@/generated/labels";

export const REMOVE_COPY = {
  /** The confirmation's body: what happens, and that the company keeps who and when. */
  what: (unitNumber: string, inventory: string) =>
    `${unitNumber} rời ${inventory}; sàn vẫn ghi ai xoá và lúc nào.`,
  /** The notice once removed: the verb lowered, then the unit code. */
  done: (verb: string, unitNumber: string) => `Đã ${verb.toLocaleLowerCase("vi")} ${unitNumber}.`,
  /** Why the server did not take it, one line each; nothing was removed. */
  refused: {
    shared: (unitNumber: string) =>
      `Chưa xoá được ${unitNumber}: căn đã gửi cho khách trong một link.`,
    // Whoever keeps the unit cannot open the list of what was sent (row ZL-8, AC-8), so the sentence names who can.
    sent: (unitNumber: string) =>
      `Chưa xoá được ${unitNumber}: căn đã gửi cho khách qua ${LABELS.MessagingChannel.pref}. Hỏi ${LABELS.TeamLead.pref} để biết lần gửi nào.`,
    closed: (unitNumber: string) => `Chưa xoá được ${unitNumber}: căn đã bán hoặc đã cho thuê.`,
    conflict: (unitNumber: string) =>
      `Chưa xoá được ${unitNumber}: vừa có người sửa căn này. Bạn xem lại rồi xoá lại.`,
    gone: (unitNumber: string, inventory: string) => `${unitNumber} không còn trên ${inventory}.`,
    expired: (unitNumber: string) =>
      `Chưa xoá được ${unitNumber} — phiên đăng nhập đã hết; bạn đăng nhập lại rồi xoá lại.`,
    failed: (unitNumber: string) => `Chưa xoá được ${unitNumber}. Bạn thử lại sau.`,
  },
} as const;
