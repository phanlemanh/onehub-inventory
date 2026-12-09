// Words of the Today screen (row 14, hom-nay, spec §3.8, AC-9, AC-12). Concept words come from the label table through
// `w`; the sentences here are the screen's own. The result line's two numbers come from the list's own rule
// (`todayQueue`: held, due), never from a second count.
import type { ConceptCode } from "../../../generated/labels";

/** A concept's word from the label table. */
export type Word = (code: ConceptCode) => string;

const lower = (w: Word, code: ConceptCode) => w(code).toLocaleLowerCase("vi");

/**
 * «<Listing> tươi N−M/N căn · còn M căn nên gọi» (spec §3.8): N listings the viewer keeps on offer, M of them on the list.
 * M = 0 leaves «<Listing> tươi N/N căn»; N = 0 draws no line (null).
 */
export function resultLine(held: number, due: number, w: Word): string | null {
  if (held <= 0) return null;
  const unit = lower(w, "Unit");
  const fresh = `${w("Listing")} tươi ${held - due}/${held} ${unit}`;
  return due > 0 ? `${fresh} · còn ${due} ${unit} nên gọi` : fresh;
}

export const TODAY_COPY = {
  /** The list's name (Hỏi-11). */
  list: "Gọi chỉnh giá",
  count: (due: number, w: Word) => `${due} ${lower(w, "Unit")}`,
  empty: (w: Word) => `${w("Today")} không còn việc`,
  emptyWhy: "Mọi căn đang chào đều đã được xác nhận giá gần đây.",
  openInventory: (w: Word) => `Mở ${w("Inventory")}`,
  notListAgent: (w: Word) => `${w("Today")} dành cho ${w("ListAgent")}`,
  notListAgentWhy: "Danh sách gọi chỉnh giá chỉ có ở người giữ căn.",
  unreadable: "Chưa tải được danh sách hôm nay.",
  retry: "Thử lại",
  priceHeld: (days: number) => `Giá giữ ${days} ngày`,
  neverConfirmed: "Chưa từng xác nhận giá",
  /** The mark of a number opened today (Hỏi-9), with the hour and minute. */
  revealed: (time: string) => `Đã mở số hôm nay · ${time}`,
  /** The row's button on a wide screen; the same words as the panel's own opening (call-copy.ts `open`). */
  record: "Ghi cuộc gọi",
};

/** The hour and minute of an instant on the Vietnam clock (UTC+7, no daylight saving): «09:30». */
export function vnTime(at: string): string {
  return new Date(Date.parse(at) + 7 * 60 * 60 * 1000).toISOString().slice(11, 16);
}
