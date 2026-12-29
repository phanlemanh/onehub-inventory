// Words of a record the page could not read, or can no longer read while it is open (row hom-nay-dung-khung-chung; skill
// design:ux-copy). Of one that is gone the page knows no more than that this person cannot see it now, so the sentence says
// both reasons.
import { LABELS } from "@/generated/labels";

const unit = LABELS.Unit.pref;

export const RECORD_READING_COPY = {
  unread: `Chưa đọc được hồ sơ của ${unit.toLocaleLowerCase("vi")} này.`,
  /** In the call mode, after it. */
  callAnyway: "Bạn vẫn ghi và lưu cuộc gọi được.",
  gone: `${unit} này đã được gỡ khỏi kho, hoặc bạn không còn quyền xem.`,
  typed: "Chữ bạn gõ chưa được lưu. Chép lại nếu cần.",
} as const;
