// Words of the call mode's «So giá» tab (row 14b, can-cu-tra-gia), as the owner chose the «gọn» layout and the contract
// fixed them. Concept words come from the label table through `w`; the words here are the tab's own sentences. Nothing
// here proposes a price: the tab shows what the company has on offer and what the owner said, never what to ask.
import { label } from "@/modules/company-config";

import type { ConceptCode } from "../../../../generated/labels";

import type { PercentOff } from "../../comparables";

type Word = (code: ConceptCode) => string;

const lower = (text: string) => text.toLocaleLowerCase("vi");

/** «cao hơn» / «thấp hơn»: the words carry the direction, the number has no sign. */
const higherLower = (p: PercentOff) => (p.direction === "above" ? "cao hơn" : "thấp hơn");

export const COMPARE_COPY = {
  tab: "So giá",
  /** The strip of three numbers at the top of the tab. */
  summary: {
    subjectNet: (w: Word) => `${w("NetToSeller")} căn này`,
    middle: "Mức giữa cùng loại",
    notComputed: "chưa tính",
    none: "—",
    notSaid: "chủ chưa nói",
  },
  /** The three ends of the band bar. */
  band: { low: "Thấp", mid: "Giữa", high: "Cao" },
  /** A block still loading, named for the screen reader. */
  loading: (what: string) => `Đang tải ${what}`,
  /** Why there is no middle, under «Mức giữa cùng loại». */
  noBand: {
    failed: "chưa tải được",
    noBedrooms: "chưa thành dải",
    none: "chưa có căn so",
    one: "1 căn — chưa thành dải",
  },
  /** A floor against this unit's net; the base is the unit. */
  againstUnit: (p: PercentOff) =>
    p.direction === "equal" ? "bằng căn này" : `${higherLower(p)} căn này ${p.percent} %`,
  /** This unit against the middle of the band; the base is the middle (AC-3). */
  againstMiddle: (p: PercentOff) =>
    p.direction === "equal" ? "căn này bằng mức giữa" : `căn này ${higherLower(p)} ${p.percent} %`,
  /** The field of a new floor (AC-6). */
  field: {
    label: "Giá đáy mới",
    suffix: (w: Word) => lower(w("NetToSeller")),
    placeholder: "Chủ vừa nói, ví dụ «4,1 tỷ»",
    previous: (said: readonly { money: string; day: string }[]) =>
      `Trước: ${said.map((s) => `${s.money} (${s.day})`).join(" · ")}`,
    read: (money: string) => `= ${money} · nói hôm nay`,
    hint: "Lưu cùng cuộc gọi.",
    locked: (w: Word) => `${w("OwnerCallNoAnswer")} — không ghi giá đáy.`,
    unreadable: "Chưa đọc được giá — gõ như «2,6 tỷ» hay «950 triệu».",
    range: "Giá đáy phải từ 1 triệu tới 1.000 tỷ.",
  },
  /** The list of the building's units of the same kind. */
  list: {
    title: "Cùng loại trong toà",
    sameBedrooms: (w: Word, building: string, bedrooms: number, count: number) =>
      `${building} · ${bedrooms} ${lower(w("BedroomsTotal"))} · ${count} ${lower(w("Unit"))}`,
    wholeBuilding: (w: Word, count: number) =>
      `Cả ${lower(w("Building"))} · ${count} ${lower(w("Unit"))}`,
    scopeButton: (w: Word) => `${w("Unit")} nào được so`,
    scope: (w: Word, noBedrooms: boolean) =>
      (noBedrooms
        ? `${w("Unit")} này chưa có số phòng ngủ nên liệt cả ${lower(w("Building"))}. `
        : "") +
      `${w("StatusActive")} và ${w("StatusPending")} · chỉ ${lower(w("Unit"))} của sàn · tính theo ${lower(w("NetToSeller"))}`,
    /** Row DT-9: a low-rise unit in no row; the building word's alternative names the row (DT-7 Hỏi-6). */
    noRow: (w: Word) =>
      `${w("Unit")} này không thuộc ${lower(label("Building", { alt: true }))} nào nên chưa có ${lower(w("Unit"))} để so.`,
    empty: (w: Word) => `${w("Building")} này chưa có ${lower(w("Unit"))} cùng loại đang chào giá.`,
    area: "m²",
    fee: (w: Word, included: boolean) => lower(w(included ? "FeeIncluded" : "FeeExcluded")),
    netMissing: "chưa tính",
    netMissingWhy: "Chưa tính được — thiếu điều kiện phí",
  },
  /** A block that could not load; the other block and the rest of the call mode stay usable (AC-7). */
  failed: {
    compare: "Chưa tải được các căn cùng loại. Thử lại sau ít giây.",
    floor: "Chưa tải được giá đáy. Thử lại sau ít giây.",
    retry: "Thử lại",
  },
} as const;
