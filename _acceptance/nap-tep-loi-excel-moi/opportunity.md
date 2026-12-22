---
schema_version: 1
slug: nap-tep-loi-excel-moi
feature: "Đầu chủ nạp một bảng tính viết bằng Excel 365 và thấy ô lỗi kiểu mới (#SPILL!, #CALC! và các lỗi khác Excel 365 ghi) được coi như ô lỗi công thức của NT-A — ô trống có dấu, giữ nguyên chữ lỗi — thay vì thành chữ thường sinh câu hỏi hay căn thừa"
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-H
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-H của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca`
Mốc: Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức — 25/12/2026.

Đầu chủ nạp một bảng tính viết bằng Excel 365 và thấy ô lỗi kiểu mới (#SPILL!, #CALC! và các lỗi khác Excel 365 ghi) được coi như ô lỗi công thức của NT-A — ô trống có dấu, giữ nguyên chữ lỗi — thay vì thành chữ thường sinh câu hỏi hay căn thừa

Vì sao: Lượt soi của NT-A (mục Ngoài-13) thấy bộ đọc chỉ biết bảy lỗi công thức cũ, nên ô lỗi kiểu mới của Excel 365 đi vào lần nhập như chữ. Chủ kho chọn «mở hợp đồng mới» cho mục này khi ký Cổng Bằng chứng của NT-A ngày 2026-12-11

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Ô mang lỗi kiểu mới của Excel 365 — đọc từ ô lỗi của tệp xlsx hay từ chữ đúng dạng lỗi trong tệp csv — thành ô trống mang dấu giữ nguyên chữ lỗi, như bảy lỗi cũ ở NT-A; không sinh câu hỏi giá trị, không thành căn hay tên căn; chữ chỉ giống lỗi (có chữ khác đi kèm) vẫn là chữ; bộ tệp thử có ô lỗi kiểu mới không ô nào mất» chưa?
- Kết quả nào là SỐNG: [đề xuất] Ô mang lỗi kiểu mới của Excel 365 — đọc từ ô lỗi của tệp xlsx hay từ chữ đúng dạng lỗi trong tệp csv — thành ô trống mang dấu giữ nguyên chữ lỗi, như bảy lỗi cũ ở NT-A; không sinh câu hỏi giá trị, không thành căn hay tên căn; chữ chỉ giống lỗi (có chữ khác đi kèm) vẫn là chữ; bộ tệp thử có ô lỗi kiểu mới không ô nào mất
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Ô mang lỗi kiểu mới của Excel 365 — đọc từ ô lỗi của tệp xlsx hay từ chữ đúng dạng lỗi trong tệp csv — thành ô trống mang dấu giữ nguyên chữ lỗi, như bảy lỗi cũ ở NT-A; không sinh câu hỏi giá trị, không thành căn hay tên căn; chữ chỉ giống lỗi (có chữ khác đi kèm) vẫn là chữ; bộ tệp thử có ô lỗi kiểu mới không ô nào mất» khi hết timebox
- Timebox: [đề xuất] 2026-12-25 (mốc Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có NT-H. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
