// The sentences only the drawer of Today says (row ZL-5); every other one is the inbox's own.
import { LABELS } from "@/generated/labels";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const UNIT = LABELS.Unit.pref.toLocaleLowerCase("vi");

export const ASK_COPY = {
  close: "Đóng",
  blank: "Chưa có chữ nào để gửi.",
  /** The same owner was asked about another unit (AC-6). */
  shared: `Bạn còn hỏi người này về ${UNIT} khác. ${ZALO} không cho biết câu trả lời là về ${UNIT} nào.`,
};
