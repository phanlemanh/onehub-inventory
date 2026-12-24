// Words of the unit record's history and of its confirm button (row 3c, lich-su-cua-can), as the contract and the scope
// gate fixed them. Concept words come from the page's words table (RecordWords, G-3011-27) through `w`; the words
// here are sentences and the five event titles, longer than a label may be (ledger d-…-55).
import type { ListingEventKind } from "../../../generated/ontology";

import type { ConceptCode } from "../../../generated/labels";

type Failure = "offline" | "conflict" | "expired" | "fault" | "refused";

/** A concept's word from the page's words table. */
export type Word = (code: ConceptCode) => string;

/** The history concept inside a sentence. */
const history = (w: Word) => w("ListingHistory").toLocaleLowerCase("vi");

export const HISTORY_COPY = {
  section: (w: Word) => w("ListingHistory"),
  /** The five event titles (contract AC-7). */
  kind: {
    Created: "Tạo lần chào",
    PriceChanged: "Đổi giá",
    StatusChanged: "Đổi trạng thái",
    DetailsChanged: "Đổi thông tin",
    OwnerConfirmed: "Xác nhận với chủ nhà",
  } satisfies Record<Exclude<ListingEventKind, "KeeperChanged">, string>,
  /** Row 18d (Hỏi-3): a keeper change reads as the action that made it, claim or change; never a person's name. */
  keeper: (via: unknown, w: Word) => (via === "claim" ? w("ClaimListing") : w("ChangeListAgent")),
  /** A call to the owner (row 14a): «Gọi chủ nhà · <outcome>», its note under it. */
  call: (outcome: string) => `Gọi chủ nhà · ${outcome}`,
  note: (text: string) => `«${text}»`,
  /** The person reading made it. */
  me: "Bạn",
  listingNumber: (n: number) => `Lần chào ${n}`,
  changedFields: (names: readonly string[]) => `Đã đổi: ${names.join(", ")}`,
  /** Row NT-S (AC-3): the status as the file wrote it, word for word, on the line of the creation. */
  statusWritten: (text: string, w: Word) => `${w("StandardStatus")} gốc: «${text}»`,
  arrow: (from: string, to: string) => `${from} → ${to}`,
  none: "Chưa có",
  showAll: (n: number) => `Xem cả ${n} việc`,
  collapse: "Thu gọn",
  /** AC-9: the four states of the history region. */
  loading: (w: Word) => `Đang tải ${history(w)}…`,
  offline: (w: Word) => `${w("ListingHistory")} cần mạng để tải. Có mạng lại thì mở lại hồ sơ.`,
  failed: (w: Word) => `Không tải được ${history(w)}. Máy chủ chưa trả lời; bấm «Thử lại».`,
  retry: "Thử lại",
  empty: "Chưa có việc nào được ghi cho căn này.",
  startedOn: (day: string) => `Việc trước ngày ${day} chưa được ghi.`,
  truncated: (n: number) => `Chỉ hiện ${n} việc gần nhất.`,
  /** The confirm button and what it says after (AC-6). */
  confirm: "Đã xác nhận với chủ nhà",
  confirmed: (unit: string) => `Đã ghi xác nhận với chủ nhà cho căn ${unit}.`,
  confirmFailed: (why: Failure, w: Word) =>
    why === "offline"
      ? "Chưa ghi được xác nhận — mất kết nối mạng. Có mạng lại thì bấm lại."
      : why === "conflict"
        ? "Chưa ghi: lần chào này vừa đổi từ chỗ khác. Mở lại hồ sơ rồi bấm lại."
        : why === "expired"
          ? `Chưa ghi: phiên đã hết. ${w("SignIn")} lại rồi bấm lại.`
          : "Chưa ghi được xác nhận. Thử lại sau ít phút.",
} as const;
