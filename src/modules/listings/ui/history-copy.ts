// Words of the unit record's history and of its confirm button (row 3c, lich-su-cua-can), as the contract and the scope
// gate fixed them. Concepts come from the label table (ListingHistory, the field and role names); the words
// here are sentences and the five event titles, longer than a label may be (ledger d-…-55).
import type { ListingEventKind } from "../../../generated/ontology";

import { label } from "@/modules/company-config";

type Failure = "offline" | "conflict" | "expired" | "fault" | "refused";

/** The history concept inside a sentence. */
const history = () => label("ListingHistory").toLocaleLowerCase("vi");

export const HISTORY_COPY = {
  section: () => label("ListingHistory"),
  /** The five event titles (contract AC-7). */
  kind: {
    Created: "Tạo lần chào",
    PriceChanged: "Đổi giá",
    StatusChanged: "Đổi trạng thái",
    DetailsChanged: "Đổi thông tin",
    OwnerConfirmed: "Xác nhận với chủ nhà",
  } satisfies Record<ListingEventKind, string>,
  /** The person reading made it. */
  me: "Bạn",
  listingNumber: (n: number) => `Lần chào ${n}`,
  changedFields: (names: readonly string[]) => `Đã đổi: ${names.join(", ")}`,
  arrow: (from: string, to: string) => `${from} → ${to}`,
  none: "Chưa có",
  showAll: (n: number) => `Xem cả ${n} việc`,
  collapse: "Thu gọn",
  /** AC-9: the four states of the history region. */
  loading: () => `Đang tải ${history()}…`,
  offline: () => `${label("ListingHistory")} cần mạng để tải. Có mạng lại thì mở lại hồ sơ.`,
  failed: () => `Không tải được ${history()}. Máy chủ chưa trả lời; bấm «Thử lại».`,
  retry: "Thử lại",
  empty: "Chưa có việc nào được ghi cho căn này.",
  startedOn: (day: string) => `Việc trước ngày ${day} chưa được ghi.`,
  truncated: (n: number) => `Chỉ hiện ${n} việc gần nhất.`,
  /** The confirm button and what it says after (AC-6). */
  confirm: "Đã xác nhận với chủ nhà",
  confirmed: (unit: string) => `Đã ghi xác nhận với chủ nhà cho căn ${unit}.`,
  confirmFailed: (why: Failure) =>
    why === "offline"
      ? "Chưa ghi được xác nhận — mất kết nối mạng. Có mạng lại thì bấm lại."
      : why === "conflict"
        ? "Chưa ghi: lần chào này vừa đổi từ chỗ khác. Mở lại hồ sơ rồi bấm lại."
        : why === "expired"
          ? `Chưa ghi: phiên đã hết. ${label("SignIn")} lại rồi bấm lại.`
          : "Chưa ghi được xác nhận. Thử lại sau ít phút.",
} as const;
