import { label } from "@/modules/company-config";

// Words of the Zalo inbox prototype only (docs/zalo-inbox/phan-tich.md). Concept names come from ontology/labels.yaml
// through label() and are passed in; the words below are prototype controls and sentences that have no concept in the
// label table yet. The proposed labels are listed in docs/zalo-inbox/phan-tich.md, not added to the table.

export const ZALO_COPY = {
  title: "Bản mẫu hộp thư Zalo",
  board: {
    heading: "Bảng chọn của bản mẫu",
    note: "Bảng này chỉ có ở bản mẫu. Chọn một lối rồi bấm thử; không tin nào rời máy.",
    options: { a: "Lối A · Hộp thư riêng", b: "Lối B · Trong hồ sơ căn", c: "Lối C · Hộp thư nổi" },
    connected: "Đã nối Zalo",
    notConnected: "Chưa nối Zalo",
  },
  inbox: "Hộp thư",
  zalo: "Zalo",
  search: "Tìm theo tên hay mã căn",
  unread: "chưa đọc",
  composer: "Nhắn cho chủ nhà…",
  send: "Gửi",
  sendUnit: "Kèm căn",
  sendUnitHint: "Kèm thẻ căn: chỉ phần gửi được, không giá chốt, không ghi chú nội bộ",
  back: "Quay lại",
  close: "Đóng",
  open: "Mở hộp thư",
  unitsOfOwner: `${label("Unit")} của chủ này`,
  viaZalo: (who: string) => `Nhắn qua Zalo của ${who}`,
  me: "Tôi",
  sent: "Đã chuyển",
  seen: "Đã xem",
  // SP-3: the product never sends on its own; the line under the composer says so in plain words.
  sendRule: "Mỗi tin chỉ đi khi bạn bấm Gửi. Không gửi nhóm, không trả lời tự động.",
  keptByCompany: "Cuộc trò chuyện này gắn với chủ nhà của sàn, người nhận bàn giao căn đọc được.",
  emptyThread: "Chưa có tin nào với chủ nhà này. Tin đầu tiên do bạn bấm gửi.",
  connect: {
    title: "Nối Zalo của bạn",
    lead: "Quét mã bằng ứng dụng Zalo trên điện thoại để nhắn chủ nhà ngay tại đây.",
    points: [
      "Chỉ cuộc trò chuyện với chủ nhà đã có trong sàn được lưu; chat riêng khác không vào.",
      "Khi bạn rời sàn, Zalo được ngắt; cuộc trò chuyện với chủ nhà ở lại cho người nhận căn.",
      "Zalo không chính thức hỗ trợ cách nối này: tài khoản có thể bị Zalo hạn chế.",
    ],
    action: "Tôi đã hiểu, hiện mã",
    scanned: "Đã quét (bản mẫu)",
    qrNote: "Mã mẫu — không quét được",
    fallback: "Hoặc mở Zalo trên máy như hôm nay",
  },
  record: {
    chat: "Trò chuyện Zalo",
    openFull: "Mở trong hộp thư",
  },
} as const;
