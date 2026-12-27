// Words of the call result panel (row 14, hom-nay, AC-3 – AC-6, AC-9), as the contract fixed them. Concept words come
// from the label table through `w` (a status, the close price and date, the company, the sold-elsewhere reason) and,
// since row 14a made the call outcomes concepts (OwnerCall), the four choices too; the words here are the panel's own
// sentences.
import type { ConceptCode } from "../../../../generated/labels";
import type { OwnerCallOutcome } from "../../../../generated/ontology";
import { formatMoney } from "../../../../lib/format";
import { label } from "@/modules/company-config";

import { outcomeLabelCode } from "../../owner-call";
import type { ReadyCondition } from "../../ready";
import { READY_COPY } from "../photos/copy";

import type { CallChoice, DealPath } from "./call-rules";

/** A concept's word from the label table. */
export type Word = (code: ConceptCode) => string;

/** Why a save did not go through; the panel keeps what the person chose and typed (AC-9). */
export type CallFailure = "offline" | "conflict" | "refused" | "expired" | "fault" | "invalid";

const percent = (previous: number, next: number) => {
  const z = Math.round(((next - previous) / previous) * 1000) / 10;
  return `${z > 0 ? "+" : z < 0 ? "−" : ""}${Math.abs(z).toLocaleString("vi-VN")}%`;
};

/** The box of the new price, wherever it is named. */
export const NEW_PRICE = "Giá mới";

/** The reason alone, for the failures a person can do nothing about by saving again: one place for both sentences. */
const REASON = {
  conflict: "lần chào này vừa đổi từ chỗ khác",
  refused: "vai hiện tại không được sửa lần chào này",
  expired: "phiên đã hết",
  invalid: "lần chào này không còn chuyển được sang trạng thái ấy",
} satisfies Partial<Record<CallFailure, string>>;

/** No answer was read, so the server may have kept the call: a lost connection, a 5xx, an answer cut short. */
export const mayBeSaved = (why: CallFailure): why is "offline" | "fault" =>
  why === "offline" || why === "fault";

/** Look first. The one sentence for both places: with the unit once the call was left, without it while it is open. */
const notSure = (why: "offline" | "fault", w: Word, unit?: string): string =>
  `Chưa rõ cuộc gọi${unit ? ` của ${unit}` : ""} đã lưu chưa vì ` +
  `${why === "offline" ? "mất kết nối mạng" : "máy chủ báo lỗi"}. ` +
  `Xem «${w("ListingHistory")}» của căn trước khi ghi lại.`;

export const CALL_COPY = {
  /** The button that opens the panel, on Today and at the foot of the record. */
  open: label("RecordOwnerCall"),
  title: (unit: string) => `Kết quả cuộc gọi · ${unit}`,
  choice: {
    lower: label("OwnerCallPriceLowered"),
    keep: label("OwnerCallPriceKept"),
    deal: `${label("OwnerCallDeposited")} / bán`,
    "no-answer": label("OwnerCallNoAnswer"),
  } satisfies Record<CallChoice, string>,
  /**
   * Row DT-2: the word of one outcome as the result list names it, a lease's own word where the label table has one
   * (three of them). The same word in the call mode and the result sheet.
   */
  outcome: (outcome: OwnerCallOutcome, transaction?: "sale" | "lease"): string =>
    label(outcomeLabelCode(outcome), transaction ? { transaction } : {}),
  /**
   * Row DT-2 (AC-5, AC-6): the server found the listing not ready to list; the same words as the record's move-to-Active
   * button, naming what it misses in the rule's order.
   */
  notReady: (missing: readonly ReadyCondition[], transaction?: "sale" | "lease"): string =>
    READY_COPY.refused(transaction, missing),
  /** The key shown beside each choice (AC-3). */
  key: { lower: "H", keep: "G", deal: "B", "no-answer": "K" } satisfies Record<CallChoice, string>,
  deal: (path: DealPath, w: Word): string =>
    path === "deposit"
      ? w("OwnerCallDeposited")
      : path === "sold-here"
        ? `${w("Company")} mình bán`
        : w("WithdrawnSoldElsewhere"),
  /** Where each deal path moves the listing. */
  dealTo: (path: DealPath, w: Word): string =>
    `→ ${w(path === "deposit" ? "StatusPending" : path === "sold-here" ? "StatusClosed" : "StatusWithdrawn")}`,
  dealAsk: "Chọn một trong ba (phím 1–3).",
  newPrice: NEW_PRICE,
  priceHint: "Gõ như 4,65 tỷ hoặc 950 triệu",
  notUnderstood: (text: string) => `Chưa hiểu «${text.trim()}» — gõ như 4,65 tỷ hoặc 950 triệu.`,
  /** «Hiểu là X · trước Y · −z%» (spec §3.2). */
  readAs: (next: number, previous: number | undefined) =>
    previous === undefined || previous <= 0
      ? `Hiểu là ${formatMoney(next)}`
      : `Hiểu là ${formatMoney(next)} · trước ${formatMoney(previous)} · ${percent(previous, next)}`,
  unchanged: "Giá mới bằng giá đang chào — không có gì để lưu.",
  askAgain: (previous: number, next: number) =>
    `Giá đổi ${percent(previous, next)} — quá 20%. Đúng giá này chứ?`,
  confirmPrice: "Đúng, lưu giá này",
  closePriceNeeded: (w: Word) => `Cần ${w("ClosePrice").toLocaleLowerCase("vi")} để ghi.`,
  closeDateNeeded: (w: Word) => `Cần ${w("CloseDate").toLocaleLowerCase("vi")} để ghi.`,
  save: "Lưu",
  busy: "Đang lưu…",
  cancel: "Thôi",
  /** «No answer»: nothing is written (Hỏi-3). */
  noAnswer: (unit: string) => `Chưa ghi gì — ${unit} vẫn ở danh sách để gọi lại.`,
  saved: (choice: CallChoice, unit: string) =>
    choice === "lower"
      ? `Đã ghi giá mới cho ${unit}.`
      : choice === "keep"
        ? `Đã ghi: chủ nhà giữ giá ${unit}.`
        : `Đã ghi kết quả của ${unit}.`,
  failed: (why: CallFailure, w: Word): string =>
    why === "offline"
      ? "Chưa lưu — mất kết nối mạng. Lựa chọn vẫn giữ nguyên; có mạng lại thì bấm lưu lại."
      : why === "conflict"
        ? `Chưa lưu: ${REASON.conflict}. Đóng ngăn, tải lại trang rồi ghi lại.`
        : why === "refused"
          ? `Chưa lưu: ${REASON.refused}.`
          : why === "expired"
            ? `Chưa lưu: ${REASON.expired}. ${w("SignIn")} lại rồi ghi lại.`
            : why === "invalid"
              ? `Chưa lưu: ${REASON.invalid}.`
              : "Chưa lưu — máy chủ báo lỗi. Lựa chọn vẫn giữ nguyên; thử lại sau ít phút.",
};

/**
 * Told under the choices of a panel still open. `twice`: saving again could keep the call twice. That is a call only
 * noted, which leaves the listing's version as it is, or one of a unit whose earlier answer was lost (./call-lost.ts).
 * Every other result moves the version, and the server refuses the second save: pressing save again is right there.
 */
export const callFailed = (why: CallFailure, w: Word, twice: boolean): string =>
  twice && mayBeSaved(why) ? notSure(why, w) : CALL_COPY.failed(why, w);

/**
 * Told once the panel or the mode that sent the call was left: the unit it was for, why, and what to do next. `failed`
 * stands under the choices, which are still there.
 */
export function callNotSaved(
  { why, missing }: { why: CallFailure; missing?: readonly ReadyCondition[] | null },
  unit: string,
  w: Word,
  transaction?: "sale" | "lease",
): string {
  if (mayBeSaved(why)) return notSure(why, w, unit);
  const head = `Chưa lưu được cuộc gọi của ${unit}`;
  if (missing) return `${head}. ${CALL_COPY.notReady(missing, transaction)}`;
  return (
    `${head}: ${REASON[why]}.` +
    (why === "conflict"
      ? " Tải lại trang rồi ghi lại."
      : why === "expired"
        ? ` ${w("SignIn")} lại rồi ghi lại.`
        : "")
  );
}
