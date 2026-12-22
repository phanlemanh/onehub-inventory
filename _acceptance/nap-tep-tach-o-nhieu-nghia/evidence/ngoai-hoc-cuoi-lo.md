# Ngoài hợp đồng: bước học cuối lô học cả cách viết không câu nào hỏi

Ghi ngày 2026-12-20, trước lượt chấm S4. Có từ trước NT-C3, nằm ngoài vùng của hàng. Theo lệnh giám sát: không sửa trong
NT-C3, đưa lên thẻ Cổng Bằng chứng như một mục Ngoài, máy khuyên «mở hợp đồng mới».

- file: src/modules/imports/store.ts (`learnAtEnd`, vòng `for (const [key, v] of Object.entries(input.choices.values))`)
- Đường: `POST /api/v1/imports` hoặc lô cuối của `continueImport`, thân có
  `choices.values["<cột>|<chữ>"] = { "value": "<giá trị trong tập của cột>", "remember": true, "raw": "<chữ>" }`.
- Dạy được gì: một bí danh mới `company_value_aliases (field, raw, value)` cho trường của cột, dù không câu hỏi
  `unknown-value` nào của bản xem trước hỏi chữ ấy. Máy chỉ đòi chữ qua luật `rememberable` (không giống tên người, số
  điện thoại…), giá trị nằm trong tập của trường (`addAlias`), và trạng thái nhập được.
- Phạm vi: chỉ công ty của người gọi. `addAlias` ghi `company_id = app.current_company_id()` dưới RLS, nên không chạm dữ
  liệu công ty khác. Người gọi được `importListings` (ListAgent, TeamLead) đều đã có `editCompanyLayer` (ListAgent,
  TeamLead, CompanyAdmin; ontology/actions.yaml), nên không mở thêm quyền. Hậu quả là từ điển của sàn nhận một cách viết
  qua cửa nạp tệp, không qua câu hỏi và không hiện trên bản xem trước.
- Cùng dáng với lỗi Q11 đã sửa ở 67bce8a68: cửa `/api/v1` dạy từ điển nhiều hơn điều bản xem trước hỏi.
- Hướng sửa đề xuất (hàng riêng): bước học cuối chỉ nhận khoá của một câu `unknown-value` mà bản xem trước của chính lần
  nạp đã hỏi; bài thử đỏ trước gửi `remember` cho một chữ không ai hỏi và đếm bí danh không đổi.
