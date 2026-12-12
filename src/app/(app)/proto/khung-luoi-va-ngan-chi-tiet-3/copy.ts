// Words of the prototype only. Concept and action names come from ontology/labels.yaml through label() and are passed
// in; the words below are prototype controls and the machine's recommendations pinned beside each option.

/** The labels the page reads with label() and hands to the pinned panel. */
export interface ProtoLabels {
  /** SavedView */
  view: string;
  /** AddSavedView */
  add: string;
  /** SaveView */
  save: string;
}

export const PROTO_COPY = {
  title: "Bản mẫu VP10-3",
  note: "Bảng này chỉ có ở bản mẫu. Màn bên dưới là Bảng hàng thật của công ty mẫu; «Sau vòng» vẽ ý định của vòng lên nó.",
  show: "Xem",
  before: "Hôm nay",
  after: "Sau vòng",
  recommended: "máy khuyên",
  phoneHint:
    "Thẻ điện thoại: thu khung xuống 360. Ô chọn chỉ có khi vai được tạo lần gửi — mở bằng «Vai Đầu khách».",
  buyerRole: "Vai Đầu khách",
  anyRole: "Vai mặc định",
  hoi1: {
    title: "Hỏi-1 · Thẻ chưa có ảnh, khi chọn dòng: ô chọn ở đâu?",
    a: "(a) Ô tích 44 px ở góc trái trên, không ô xám",
    b: "(b) Giữ ô xám 64 px có ô tích (như hôm nay)",
    why: "Bỏ được ô xám như D4 ngày 27/11, ô chọn vẫn ở góc trái trên như luật ngày 08/12.",
  },
  hoi3: {
    title: "Hỏi-3 · Nút góc nhìn bên phải thanh công cụ đọc gì?",
    why: "Không đụng hồ sơ VP12 đã ký; mỗi chữ một việc trên mọi màn có góc nhìn.",
    opener: "Nút trên thanh",
    submit: "Nút gửi trong hộp",
    otherSubmit: "Đặt tên và lưu",
    unseen:
      "Công ty mẫu không đọc được góc nhìn nên nút ấy không hiện trên lưới; hai lối vẽ ở đây bằng nút thật.",
  },
  hoi4: {
    title: "Hỏi-4 · Giá trên thẻ điện thoại đứng ở đâu?",
    a: "(a) Cuối dòng 1, căn phải, đậm",
    b: "(b) Đầu dòng 3, cạnh diện tích",
    why: "Giá là con số Đầu chủ đọc đầu tiên; giữ đúng chỗ quen.",
  },
} as const;
