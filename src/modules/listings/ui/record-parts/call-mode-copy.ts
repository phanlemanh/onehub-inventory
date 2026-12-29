// Words of the record's call mode (row 14a, ghi-cuoc-goi, spec §3.3 – §3.10), as the approved design (layout B) and the
// contract fixed them. Concept words come from the label table through `w`; the words here are the mode's own sentences.
// Row 14's words that the call mode shares (the four choices, the three deal paths, the price lines, the failures) stay
// in call-copy.ts: one place each.
import { CALL_NOTE } from "./call-copy";
import type { ConceptCode } from "../../../../generated/labels";

import { hasMixedMarks } from "../../edit-rules";

import { CALL_COPY } from "./call-copy";
import type { CallDetail, CallProblem } from "./call-mode-rules";
import { COMPARE_COPY } from "./compare-copy";

type Word = (code: ConceptCode) => string;

/**
 * The sentence of a field whose words do not read, `usual`, unless they are a number with both marks: that one names
 * itself, as in every other price field, for the person sees a price in it (row gia-chua-ro-don-vi, AC-1).
 */
const unreadAs = (typed: string, usual: string): string =>
  hasMixedMarks(typed) ? CALL_COPY.notUnderstood(typed) : usual;

/** Why the floor does not read. */
export const floorUnread = (typed: string): string =>
  unreadAs(typed, COMPARE_COPY.field.unreadable);

export const CALL_MODE_COPY = {
  results: "Kết quả cuộc gọi",
  tabs: { price: "Tính giá", missing: "Còn thiếu" },
  /** The five facts of the head (spec §3.4). */
  head: {
    onBoard: "Lên bảng",
    priceSet: "Đổi giá",
    confirmed: "Xác nhận",
    days: (n: number) => `${n} ngày`,
    daysAgo: (n: number) => (n === 0 ? "hôm nay" : `${n} ngày trước`),
    never: "chưa",
    unknown: "—",
    /** Done of need, need counted by the unit's kind (DT-7, AC-7), as the record's completeness part. */
    parts: (done: number, need: number, missing: readonly string[]) =>
      missing.length === 0 ? `${done}/${need}` : `${done}/${need} · thiếu ${missing.join(", ")}`,
  },
  lastCall: (days: number, outcome: string) =>
    `Gọi lần trước · ${days === 0 ? "hôm nay" : `${days} ngày trước`} · ${outcome}`,
  noCall: "Chưa gọi lần nào",
  /** The price calculator (spec §3.5): for talking to the owner, never saved. */
  calc: {
    hint: "để nói với chủ · không lưu",
    gross: "Giá chủ báo",
    roundedUp: (price: string) => `Giá chủ báo làm tròn lên một triệu: ${price}`,
    brokerRange: "Môi giới từ 0 đến 5 %, bước 0,1.",
    excludedNet: (w: Word) => `${w("FeeExcluded")}: về tay bằng giá chủ báo.`,
    lease: (w: Word) => `${w("Unit")} cho thuê: bảng thuế phí chỉ tính cho bán.`,
    loading: "Đang tải bảng thuế phí…",
    failed: "Chưa tải được bảng thuế phí; khối tính giá tạm ẩn.",
  },
  newPriceSame: "cùng số với Giá chủ báo",
  /** Under a record-only outcome (row DT-2, Hỏi-4): «no answer», and the others that only record the call. */
  noAnswerNote: "Chỉ ghi một dòng cuộc gọi; căn không đổi gì, không tính là đã xác nhận.",
  /** The missing details (spec §3.7). */
  missing: {
    done: "Đã đủ năm mục.",
    hint: "Tab giữa dòng · số để chọn · Delete để bỏ",
    typeOther: "Gõ khác…",
    locked: (w: Word) => `${w("OwnerCallNoAnswer")} — không ghi mục nào.`,
  },
  /** The two free-text details offer suggestions chosen by number (Hỏi-7). */
  suggestions: {
    legalStatus: ["Sổ hồng", "Đang chờ sổ", "Hợp đồng mua bán"],
    financing: ["Không vay", "Đang vay ngân hàng"],
  } satisfies Partial<Record<CallDetail, readonly string[]>>,
  note: CALL_NOTE,
  noteLimit: (n: number) => `${n}/500`,
  save: "Lưu cuộc gọi",
  /** Why the draft is not sent (spec §3.9), under the field it is about. */
  problem: (p: CallProblem, w: Word, typed: string, lastKey?: number): string =>
    p === "no-outcome"
      ? lastKey === undefined
        ? "Chọn kết quả cuộc gọi (H, G, B hay K) rồi lưu."
        : `Chọn kết quả cuộc gọi (phím 1–${lastKey}) rồi lưu.`
      : p === "deal"
        ? "Chọn một trong ba (phím 1–3)."
        : p === "price"
          ? typed.trim() === ""
            ? `Cần giá mới để ghi «${w("OwnerCallPriceLowered")}».`
            : CALL_COPY.notUnderstood(typed)
          : p === "unchanged"
            ? "Giá mới bằng giá đang chào — không có gì để đổi."
            : p === "close-price"
              ? unreadAs(typed, CALL_COPY.closePriceNeeded(w))
              : p === "net"
                ? CALL_COPY.notUnderstood(typed)
                : p === "broker"
                  ? CALL_MODE_COPY.calc.brokerRange
                  : p === "floor-unreadable"
                    ? floorUnread(typed)
                    : p === "floor-range"
                      ? COMPARE_COPY.field.range
                      : "Ghi chú dài quá 500 ký tự.",
  saved: (unit: string) => `Đã lưu cuộc gọi của ${unit}.`,
  reload: "Tải lại",
} as const;
