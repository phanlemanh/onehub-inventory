---
schema_version: 1
slug: ma-can-khong-co-day
feature: Đầu chủ nạp danh mục và tìm căn của dự án thấp tầng không có cấp dãy, có mã căn ngoài khuôn dãy-số (ví dụ ThoiDai-LK-5M-155), và mỗi căn ấy vào đúng dự án, mở được như căn thấp tầng có dãy
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-9
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-9 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88`
Mốc: Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức — 25/12/2026.

Đầu chủ nạp danh mục và tìm căn của dự án thấp tầng không có cấp dãy, có mã căn ngoài khuôn dãy-số (ví dụ ThoiDai-LK-5M-155), và mỗi căn ấy vào đúng dự án, mở được như căn thấp tầng có dãy

Vì sao: Mục OOS-8 của hồ sơ khai-niem-dat-duong-dia-chi (hàng DT-4), từ lượt kiểm mã căn và dãy chủ kho yêu cầu ngày 18/12: thị trường có dự án thấp tầng không có cấp dãy, mã căn gồm phân khu, loại, mặt tiền và số. Bộ đọc mã căn của NT-G chỉ nhận khuôn hai phần dãy-số và mỗi căn bắt buộc có toà, nên danh mục của dự án ấy không nạp được và căn chờ khớp của nó không khớp. Ghi chép kiểm: .acceptance-runs/dieu-phoi-studio/nhap-dt4/kiem-ma-can-day.md trên máy điều phối

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: bộ đọc mã căn nhận mã ngoài khuôn dãy-số của dự án thấp tầng không có cấp dãy, còn mã dãy-số vẫn đọc như cũ; lần nạp danh mục đưa căn của dự án ấy vào danh mục mà không bịa ra cấp dãy; căn chờ khớp của dự án ấy khớp được; tìm và mở căn bằng mã đầy đủ; căn hộ và căn thấp tầng có dãy không đổi; bộ kiểm cách ly xanh» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: bộ đọc mã căn nhận mã ngoài khuôn dãy-số của dự án thấp tầng không có cấp dãy, còn mã dãy-số vẫn đọc như cũ; lần nạp danh mục đưa căn của dự án ấy vào danh mục mà không bịa ra cấp dãy; căn chờ khớp của dự án ấy khớp được; tìm và mở căn bằng mã đầy đủ; căn hộ và căn thấp tầng có dãy không đổi; bộ kiểm cách ly xanh
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: bộ đọc mã căn nhận mã ngoài khuôn dãy-số của dự án thấp tầng không có cấp dãy, còn mã dãy-số vẫn đọc như cũ; lần nạp danh mục đưa căn của dự án ấy vào danh mục mà không bịa ra cấp dãy; căn chờ khớp của dự án ấy khớp được; tìm và mở căn bằng mã đầy đủ; căn hộ và căn thấp tầng có dãy không đổi; bộ kiểm cách ly xanh» khi hết timebox
- Timebox: [đề xuất] 2026-12-25 (mốc Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có DT-9. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
