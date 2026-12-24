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

export const zaloColumn = valueColumn({
  field: "custom.zalo",
  header: ZALO,
  kind: "select",
  valueLabels: WORDS,
});

/** Null for somebody the person may not look up; empty while nothing could be read. */
export function columnValue(
  relations: ZaloPeople["relations"],
  contactId: string,
): ZaloColumn | "" | null {
  if (!relations) return "";
  const view = relations[contactId];
  return view ? standing(view).column : null;
}
