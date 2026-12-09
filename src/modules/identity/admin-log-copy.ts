// Words of the admin log (row 19a, bang-quyen-va-nhat-ky) that are sentences, not a concept's name: the filters, the
// list's states and the person-less actor, as the scope gate's clickable version showed them. Concept words (actions,
// roles, settings) come from ontology/labels.yaml through LABELS.
export const ADMIN_LOG_COPY = {
  filters: { "tat-ca": "Tất cả", vai: "Vai", "cau-hinh": "Cấu hình", "mo-so": "Mở số" },
  more: "Xem thêm",
  empty: "Chưa có việc nào được ghi.",
  emptyKind: "Chưa có việc nào thuộc loại này.",
  error: "Chưa tải được nhật ký — máy chủ báo lỗi. Bạn thử lại sau ít phút.",
  loadingMore: "Đang tải thêm…",
  /** A line written with no person in the session (setting up a company). */
  system: "Hệ thống",
  /** A person the log names but whose name could not be read. */
  unknown: "Người không rõ",
  none: "Không",
  when: "Lúc",
  who: "Người làm",
  what: "Việc",
  kind: "Loại",
} as const;
