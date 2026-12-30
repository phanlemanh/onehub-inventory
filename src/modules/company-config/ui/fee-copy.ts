// Every sentence of the fee part (row 19, thue-phi), in one file for the reviewer (design/language.md). Concept
// names — the part, the three items, the add, rename, remove and reset buttons, the company — come from label().
import {
  DEFAULT_OWN_ITEM,
  LAW_FEE_ITEMS,
  formatRatePercent,
  type FeeItemValue,
  type FeeProblemCode,
} from "../fee-schedule";
import { label } from "../index";

export const FEE_COPY = {
  why: "Các khoản trừ khỏi giá chào của hàng bao phí để ra số chủ nhận về.",
  count: (items: number, included: number) =>
    `${items} khoản · ${included} đang tính vào giá bao phí`,
  byLaw: "theo luật",
  includeSwitch: (name: string) => `Tính ${name} vào giá bao phí`,
  includeShort: "Tính vào giá bao phí",
  rateField: (name: string) => `Tỉ lệ ${name} (%)`,
  nameField: "Tên khoản",
  newName: "Khoản mới",
  /** The item's «…»: its name and hover hint, by the «…» rule of design/behaviors.md (row VP12). */
  more: (name: string) => `Việc với ${name}`,
  sourceDefault: "Mặc định",
  sourceChanged: (by: string, at: string) => `Đã đổi · ${by} · ${at}`,
  sourceAdded: (by: string, at: string) => `${label("Company")} thêm · ${by} · ${at}`,
  sourceDraft: "Chưa lưu",
  example: (net: string) =>
    `${label("ListPrice")} 3 tỷ ${label("FeeIncluded").toLocaleLowerCase("vi")} → ${label("NetToSeller").toLocaleLowerCase("vi")} ${net}`,
  readOnly: `Chỉ ${label("CompanyAdmin")} đổi được thuế phí`,
  save: "Lưu",
  saving: "Đang lưu…",
  saved: "Đã lưu thuế phí",
  failed: "Chưa lưu được thuế phí. Thử lại sau ít phút.",
  /** Whoever saved, when the version carries no name. */
  someone: "Người khác",
  /** After a refused save: who saved first and when, and what keeping one's own does. */
  changed: (who: string, at: string) =>
    `${who} vừa sửa ${label("FeeSchedule")} lúc ${at}. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần ${who} vừa sửa.`,
  limitReached: "Đã đủ 5 khoản riêng. Bỏ bớt một khoản rồi thêm.",
  /** «Lưu» of the fee schedule pressed with nothing changed (ledger row submit-not-disabled). */
  nothingToSave: "Chưa có gì thay đổi để lưu",
  /** «Lưu» of the fee schedule pressed while an item is marked wrong. */
  fixBeforeSave: "Còn mục chưa đúng — bạn sửa các ô báo đỏ rồi lưu lại.",
} as const;

/** Sentences of «Các mức đã áp» (row 19b, lich-su-muc-thue-phi): read-only, newest first. */
export const FEE_VERSIONS_COPY = {
  title: "Các mức đã áp",
  count: (n: number) => `${n} mức · mức mới áp cho giá đặt từ lúc ấy`,
  current: "Đang áp",
  since: (date: string) => `Từ ${date}`,
  between: (from: string, to: string) => `${from} – ${to}`,
  fromBefore: "Từ trước",
  noChange: `${label("Company")} chưa đổi mức lần nào`,
  more: (n: number) => `Xem thêm ${n} mức`,
  noneIncluded: "Không khoản nào tính vào giá bao phí",
  /** The line under the summary of the unit record (row 19b, AC-5): which schedule the net to seller used. */
  netLine: (net: string, basis: string, items: string) =>
    `${label("NetToSeller")} ${net} · theo mức ${basis}: ${items}`,
  basisSince: (date: string) => `từ ${date}`,
  basisBefore: "từ trước",
  netExcluded: `${label("NetToSeller")} bằng ${label("ListPrice")} (${label("FeeExcluded")})`,
  oldRate: "mức cũ",
} as const;

/** Why one item, or the whole schedule, cannot be saved — said at the row or under the list. */
export const FEE_PROBLEM_COPY: Record<FeeProblemCode, string> = {
  "rate-below-zero": "Tỉ lệ không âm.",
  "rate-above-max": "Tỉ lệ tối đa 5%.",
  "rate-step": "Tỉ lệ theo bước 0,1%, ví dụ 1,5.",
  "name-empty": "Đặt tên cho khoản.",
  "name-too-long": "Tên tối đa 40 ký tự.",
  "name-duplicate": "Đã có khoản cùng tên.",
  "law-item-fixed": "Khoản theo luật chỉ bật hay tắt.",
  "law-item-missing": "Thiếu khoản theo luật.",
  "unknown-item": "Khoản này không còn. Tải lại trang.",
  "too-many-items": "Tối đa 5 khoản riêng.",
  "total-above-max": "Tổng các khoản đang tính tối đa 10%.",
  "nothing-included": "Bật ít nhất một khoản.",
};

/** The display name of an item of a version: a law item's and the untouched default's from the label table. */
export function feeItemName(item: Pick<FeeItemValue, "code" | "name">): string {
  if (item.name) return item.name;
  const law = LAW_FEE_ITEMS.find((l) => l.code === item.code);
  if (law) return label(law.concept);
  if (item.code === DEFAULT_OWN_ITEM.code) return label(DEFAULT_OWN_ITEM.concept);
  return item.code;
}

/** The switched-on items of a version with their rates, each with its rate. */
export function includedItemsLine(items: readonly FeeItemValue[]): string {
  const on = items.filter((i) => i.included);
  if (on.length === 0) return FEE_VERSIONS_COPY.noneIncluded;
  return on.map((i) => `${feeItemName(i)} ${formatRatePercent(i.rateBasisPoints)}%`).join(" · ");
}
