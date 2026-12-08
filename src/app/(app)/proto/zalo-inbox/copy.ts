import { label } from "@/modules/company-config";

// Words of the Zalo inbox prototype only (docs/zalo-inbox/phan-tich.md). Concept names come from ontology/labels.yaml
// through label(); the words below are prototype controls and sentences that have no concept in the label table yet.
// The proposed labels are listed in docs/zalo-inbox/phan-tich.md, not added to the table.

const lower = (noun: string) => noun.toLocaleLowerCase("vi");

export const ZALO_COPY = {
  title: "Bản mẫu hộp thư Zalo",
  board: {
    heading: "Bảng chọn của bản mẫu",
    note: "Bảng này chỉ có ở bản mẫu. Chọn vai hay lối rồi bấm thử; không tin nào rời máy.",
    options: {
      a: "Lối A · Hộp thư chung",
      b: "Lối B · Trong hồ sơ căn",
      c: "Lối C · Hộp thư nổi",
      g: "Gửi căn qua Zalo",
    },
    role: "Xem dưới vai",
    connected: "Đã nối Zalo",
    notConnected: "Chưa nối Zalo",
  },
  inbox: "Hộp thư",
  now: "Vừa xong",
  sendUnits: {
    panelTitle: "Gửi cho khách",
    count: (n: number) => `${n} ${lower(label("Unit"))}`,
    strip: (n: number) => `${n} ${lower(label("Unit"))} đã chọn`,
    stripAction: (n: number) => `Gửi cho khách (${n})`,
    close: "Đóng",
    via: "Gửi qua",
    vias: { device: "Bảng chia sẻ của máy", zalo: "Zalo của sàn" },
    viaHint: {
      device: "Như hàng 16: tạo link, rồi chọn Zalo, Tin nhắn hay Mail trên máy của bạn.",
      zalo: "Gửi thẳng từ Zalo của sàn · 0900 000 000. Cuộc trò chuyện vào Hộp thư chung.",
    },
    picked: (n: number) => `${label("Unit")} sẽ gửi (${n})`,
    to: "Gửi cho ai",
    toHint: `Tên khách, không bắt buộc — để bạn nhận ra lần gửi ở ${label("Sent")}`,
    toZaloHint: "Chọn liên hệ đã là bạn Zalo của sàn",
    mode: "Cách gửi",
    modes: { both: "Ảnh, tin và link", content: "Ảnh và tin", link: "Chỉ link" },
    modeHint: {
      both: `${label("RecipientName")} thấy ngay ảnh và thông tin; link để xem giá mới nhất và để sàn biết họ đã mở.`,
      content: `${label("RecipientName")} thấy ngay ảnh và thông tin. Không có link: sàn không biết họ đã xem, giá có thể cũ đi.`,
      link: "Một link sống, sàn biết lượt mở; người nhận phải bấm mới thấy ảnh.",
    },
    photoCap: (max: number) => `Gửi kèm ảnh tối đa ${max} ${lower(label("Unit"))} một lần.`,
    message: "Lời nhắn",
    messageHint: "Đi đầu tiên, không lưu lại.",
    /** Row 16's message when only the link goes; the photos-and-text one when the units go in the chat. */
    messageDefault: (n: number, withUnits: boolean) =>
      withUnits
        ? `Em gửi anh/chị ${n} ${lower(label("Unit"))} đang bán, anh/chị xem ảnh và thông tin dưới đây ạ.`
        : `Em gửi anh/chị ${n} ${lower(label("Unit"))} đang bán, anh/chị xem ở link dưới ạ.`,
    preview: `${label("RecipientName")} sẽ thấy`,
    from: "Zalo của sàn",
    redaction:
      "Thông tin dựng từ luật che của trang khách: không mã căn, chỉ tầng cao hay thấp, không giá chốt, không số chủ.",
    linkLabel: "Link cho khách",
    linkLine: "Xem giá và ảnh mới nhất:",
    notFriend: "Số này chưa là bạn Zalo của sàn. Kết bạn trước rồi mới gửi được.",
    befriend: "Kết bạn",
    create: "Tạo link",
    send: "Gửi",
    done: (n: number, name?: string) =>
      `${label("Sent")} ${n} ${lower(label("Unit"))}${name ? ` cho ${name}` : ""}`,
    viewSent: `Xem ở ${label("Sent")}`,
    rule: "Một lần bấm Gửi cho một người nhận. Không gửi nhóm, không gửi hàng loạt.",
    photos: (n: number) => `${n} ảnh`,
    bedrooms: (n: number) => `${n} PN`,
  },
  zalo: "Zalo",
  companyAccount: "Zalo của sàn · 0900 000 000",
  views: { mine: "Của tôi", unassigned: "Chưa giao", all: "Tất cả" },
  search: "Tìm theo tên, số hay mã căn",
  unknown: "Số chưa có trong sàn",
  unread: "chưa đọc",
  done: "Xong",
  reopen: "Mở lại",
  stateDone: "Đã xong",
  assignee: "Giao cho",
  unassigned: "Chưa giao",
  assignedTo: (name: string) => `Đang giao: ${name}`,
  viewing: (name: string) => `${name} cũng đang mở cuộc trò chuyện này`,
  saveContact: `Lưu thành ${lower(label("Contact"))}`,
  reply: "Trả lời",
  note: "Ghi chú nội bộ",
  noteRule: "Ghi chú chỉ người trong sàn thấy, không bao giờ gửi đi.",
  saveNote: "Lưu ghi chú",
  composer: "Nhắn cho chủ nhà…",
  notePlaceholder: "Ghi chú cho đồng nghiệp…",
  send: "Gửi",
  sendUnit: "Kèm căn",
  sendUnitHint: "Kèm thẻ căn: chỉ phần gửi được, không giá chốt, không ghi chú nội bộ",
  back: "Quay lại",
  close: "Đóng",
  open: "Mở hộp thư",
  photo: {
    add: `Thêm vào ${label("ListingPhoto").toLowerCase()}`,
    unit: label("Unit"),
    added: (unit: string) => `Đã thêm vào nhóm ${label("PhotoPrivate")} của ${unit}`,
    rule: `Ảnh vào nhóm ${label("PhotoPrivate")} trước; người phụ trách chuyển sang ${label("PhotoPublic")} khi đã xem.`,
    alt: (n: number) => `Ảnh chủ nhà gửi, ${n}`,
  },
  unitsOfOwner: `${label("Unit")} của chủ này`,
  noUnits: "Chưa gắn căn nào.",
  me: "Tôi",
  sent: "Đã chuyển",
  seen: "Đã xem",
  readOnly: "Bạn chỉ đọc cuộc trò chuyện này; người được giao mới trả lời.",
  // SP-3: the product never sends on its own; the line under the composer says so in plain words.
  sendRule:
    "Mỗi tin chỉ đi khi bạn bấm Gửi, từ Zalo của sàn, kèm tên bạn trong sổ. Không gửi nhóm, không trả lời tự động.",
  keptByCompany: "Cuộc trò chuyện thuộc sàn: đổi người giữ căn thì giao lại, lịch sử còn nguyên.",
  emptyThread: "Chưa có tin nào với chủ nhà này. Tin đầu tiên do bạn bấm gửi.",
  emptyView: "Không có cuộc trò chuyện nào ở đây.",
  connect: {
    title: "Nối Zalo của sàn",
    lead: `${label("CompanyAdmin")} quét mã bằng điện thoại giữ số Zalo chung của sàn. Từ đó mọi người được giao nhắn chủ nhà ngay tại đây.`,
    points: [
      "Một số Zalo cho cả sàn; không ai phải đăng nhập Zalo đó trên máy riêng.",
      `Ai được giao cuộc trò chuyện nào thì đọc và trả lời cuộc ấy; ${lower(label("TeamLead"))} và ${lower(label("CompanyAdmin"))} thấy tất cả.`,
      "Zalo không chính thức hỗ trợ cách nối này: số của sàn có thể bị Zalo hạn chế, khi ấy hộp thư dừng cho cả sàn.",
    ],
    action: "Tôi đã hiểu, hiện mã",
    scanned: "Đã quét (bản mẫu)",
    qrNote: "Mã mẫu — không quét được",
    waiting: `${label("CompanyAdmin")} chưa nối Zalo của sàn. Trong lúc chờ, bạn vẫn mở Zalo trên máy như hôm nay.`,
    fallback: "Hoặc mở Zalo trên máy như hôm nay",
  },
  record: {
    chat: "Trò chuyện Zalo",
    openFull: "Mở trong hộp thư",
  },
} as const;
