// Words of the prototype only. Concept and action names come from ontology/labels.yaml through label() and are passed
// in; the words below are the panel's own and the answers the owner gave at the scope gate.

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
  note: "Bảng này chỉ có ở bản mẫu. Màn bên dưới là Bảng hàng thật của công ty mẫu, đã dựng theo vòng; chủ kho chọn (a) ở cả ba câu.",
  chosen: "chủ kho chọn",
  phoneHint:
    "Thẻ điện thoại: thu khung xuống 360. Ô chọn chỉ có khi vai được tạo lần gửi — thêm ?role=BuyerAgent vào địa chỉ.",
  hoi1: {
    title: "Hỏi-1 · Thẻ chưa có ảnh, khi chọn dòng: ô chọn ở đâu?",
    a: "(a) Ô tích 44 px ở góc trái trên, không ô xám",
    why: "Bỏ được ô xám như D4 ngày 27/11, ô chọn vẫn ở góc trái trên như luật ngày 08/12.",
  },
  hoi3: {
    title: "Hỏi-3 · Nút góc nhìn bên phải thanh công cụ đọc gì?",
    why: "Không đụng hồ sơ VP12 đã ký; mỗi chữ một việc trên mọi màn có góc nhìn.",
    opener: "Nút trên thanh",
    submit: "Nút gửi trong hộp",
    unseen:
      "Công ty mẫu không đọc được góc nhìn nên nút ấy không hiện trên lưới; hai lối vẽ ở đây bằng nút thật.",
  },
  hoi4: {
    title: "Hỏi-4 · Giá trên thẻ điện thoại đứng ở đâu?",
    a: "(a) Cuối dòng 1, căn phải, đậm",
    why: "Giá là con số Đầu chủ đọc đầu tiên; giữ đúng chỗ quen.",
  },
} as const;
