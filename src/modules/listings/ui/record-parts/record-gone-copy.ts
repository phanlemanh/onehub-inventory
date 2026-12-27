// Words of a record that can no longer be read while it is open (row hom-nay-dung-khung-chung; skill design:ux-copy). The page
// knows that the unit is gone for this person, not which of the two happened, so the sentence says both.
import { LABELS } from "@/generated/labels";

const unit = LABELS.Unit.pref;

export const RECORD_GONE_COPY = {
  why: `${unit} này đã được gỡ khỏi kho, hoặc bạn không còn quyền xem.`,
  typed: "Chữ bạn gõ chưa được lưu. Chép lại nếu cần.",
} as const;
