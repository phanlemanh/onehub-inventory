// Words of the row 19b prototype only (lich-su-muc-thue-phi). Concept names come from ontology/labels.yaml through
// label(); the sentences below are the proposed ones the owner reads at the scope gate.
import { label } from "@/modules/company-config";

const lower = (noun: string) => noun.toLocaleLowerCase("vi");

export const PROTO_COPY = {
  title: "Bản mẫu lịch sử mức thuế phí",
  board:
    "Bảng chọn của bản mẫu: đổi sàn mẫu để thấy ba trạng thái của khung. Bảng này chỉ có ở bản mẫu.",
  companies: { A: "Sàn A · ba mức", C: "Sàn C · chưa đổi lần nào", D: "Sàn D · 12 mức" },
  layouts: { A: "Lối A · danh sách khung", B: "Lối B · dòng thời gian" },
  itemsCount: (items: number, included: number) =>
    `${items} khoản · ${included} đang tính vào giá bao phí`,
  on: "bật",
  off: "tắt",
  versionsTitle: "Các mức đã áp",
  versionsCount: (n: number) => `${n} mức · mức mới áp cho giá đặt từ lúc ấy`,
  current: "Đang áp",
  since: (date: string) => `Từ ${date}`,
  between: (from: string, to: string) => `${from} – ${to}`,
  fromBefore: "Từ trước",
  noChange: "Sàn chưa đổi mức lần nào",
  more: (n: number) => `Xem thêm ${n} mức`,
  noneIncluded: "Không khoản nào tính vào giá bao phí",
  recordTitle: "Hồ sơ căn — khối giá (bản mẫu, dáng cuối theo ngăn chi tiết của hàng 3h)",
  netLine: (net: string, basis: string) => `${label("NetToSeller")} ${net} · theo mức ${basis}`,
  basisSince: (date: string) => `từ ${date}`,
  basisBefore: "từ trước",
  oldRate: "mức cũ",
  excludedLine: `${label("NetToSeller")} bằng ${lower(label("ListPrice"))} (${label("FeeExcluded")})`,
  noPrice: "Chưa có giá — không có dòng",
} as const;
