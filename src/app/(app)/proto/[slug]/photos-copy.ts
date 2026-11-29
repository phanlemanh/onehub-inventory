// Words of the row 15 prototype (anh-va-san-sang-ban) only. Concept names come from ontology/labels.yaml through label()
// in the showcase; the words below are prototype controls and the photo section's sentences, to move into the listings
// module's copy file when the row is built.

export const PHOTOS_COPY = {
  title: "Bản mẫu Ảnh và Sẵn sàng bán",
  controls: {
    heading: "Bảng chọn của bản mẫu",
    note: "Bảng này chỉ có ở bản mẫu; không có gì được ghi. Ảnh là khối màu giữ chỗ.",
    photos: "Số ảnh",
    viewer: "Xem dưới vai",
    keeper: "giữ căn",
    other: "không giữ căn",
  },
  unitCode: "S1.12.06",
  noPhoto: "Chưa có ảnh",
  viewAll: "Xem ảnh lớn",
  upload: "Tải ảnh",
  dropHint: "Kéo thả, dán (Ctrl+V) hay chọn ảnh JPEG, PNG, WebP",
  section: "Hình ảnh",
  sendable: "Gửi được",
  internal: "Nội bộ",
  internalNote:
    "Sổ, hợp đồng, giấy tờ chủ nhà. Chỉ người giữ căn và trưởng nhóm thấy; không bao giờ ra trang khách.",
  cover: "Ảnh bìa",
  more: "Thao tác với ảnh",
  setCover: "Đặt làm ảnh bìa",
  moveTo: (to: string) => `Chuyển sang ${to}`,
  remove: "Gỡ ảnh",
  removeTitle: "Gỡ ảnh này khỏi căn?",
  removeWhat: "Ảnh bị xoá hẳn, không lấy lại được. Ai gỡ và lúc nào vẫn được giữ.",
  cancel: "Huỷ",
  publishTitle: "Ảnh này sẽ gửi được cho khách",
  publishWhat:
    "Ảnh ở ngăn Gửi được có thể ra link gửi khách. Sổ, hợp đồng, giấy tờ chủ nhà phải ở lại Nội bộ.",
  uploading: "Đang tải",
  notImage: (name: string) => `${name}: không phải ảnh JPEG, PNG hay WebP`,
  full: "Ngăn này đã đủ 30 ảnh",
  emptySection: "Ngăn này chưa có ảnh.",
  missing: "Còn thiếu",
  missingNote: "Điền đủ rồi bấm lại.",
  nowActive: "Căn đã lên bán.",
  viewer: (i: number, n: number) => `Ảnh ${i} / ${n}`,
  prev: "Ảnh trước",
  next: "Ảnh sau",
  close: "Đóng",
  phoneCard: "Thẻ căn trên điện thoại",
  photoAlt: (i: number) => `Ảnh giữ chỗ ${i}`,
} as const;
