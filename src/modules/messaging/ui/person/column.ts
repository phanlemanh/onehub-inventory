// The column of the contacts that says how far each owner has come on the network (row ZL-4). It reads what is known and asks
// nobody: opening, sorting and filtering the table look nobody up.
import { valueColumn } from "@/components/candidate/column-kind";
import { LABELS } from "@/generated/labels";

import { standing, type ZaloColumn, type ZaloPeople } from "../../relation";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const WORDS: Record<ZaloColumn, string> = {
  "not-looked": "Chưa tìm",
  "not-friend": "Chưa kết bạn",
  asked: "Đã mời",
  friend: "Đã là bạn",
  "not-found": `Không thấy ${ZALO}`,
  unclear: "Chưa rõ đã mời",
};

/** Nothing could be read, and the cell says so: blank would look like nothing known, a dash like nobody to look up. */
const UNREAD = "unread";
const column = (valueLabels: Record<string, string>) =>
  valueColumn({ field: "custom.zalo", header: ZALO, kind: "select", valueLabels });
const READ = column(WORDS);
const FAILED = column({ [UNREAD]: "Chưa đọc được" });
export const zaloColumn = (relations: ZaloPeople["relations"]) => (relations ? READ : FAILED);

/** Null for somebody the person may not look up. */
export function columnValue(
  relations: ZaloPeople["relations"],
  contactId: string,
): ZaloColumn | typeof UNREAD | null {
  if (!relations) return UNREAD;
  const view = relations[contactId];
  return view ? standing(view).column : null;
}
