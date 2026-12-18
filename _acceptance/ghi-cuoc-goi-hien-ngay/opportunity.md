---
schema_version: 1
slug: ghi-cuoc-goi-hien-ngay
feature: Đầu chủ đưa căn mình giữ lên «Đang bán» và thấy nút «Ghi cuộc gọi» ngay ở chân hồ sơ, không phải tải lại trang
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-1
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-1 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã GN1, mã GN2
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ đưa căn mình giữ lên «Đang bán» và thấy nút «Ghi cuộc gọi» ngay ở chân hồ sơ, không phải tải lại trang

Vì sao: Issue #325, buổi dùng thử 15/12: căn đã lưu thành «Đang bán», lưới và nhãn đã đổi, nhưng nút chỉ hiện sau khi tải lại trang

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: có bài kiểm cho đúng tình huống của issue: mở hồ sơ một căn chưa «Đang bán», đưa lên «Đang bán», nút hiện ngay và cuộc gọi ghi được bằng phiên bản vừa lưu; cùng bài kiểm ấy cho căn vừa tạo bằng «Thêm căn», cả nhãn trạng thái lẫn nút» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: có bài kiểm cho đúng tình huống của issue: mở hồ sơ một căn chưa «Đang bán», đưa lên «Đang bán», nút hiện ngay và cuộc gọi ghi được bằng phiên bản vừa lưu; cùng bài kiểm ấy cho căn vừa tạo bằng «Thêm căn», cả nhãn trạng thái lẫn nút
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: có bài kiểm cho đúng tình huống của issue: mở hồ sơ một căn chưa «Đang bán», đưa lên «Đang bán», nút hiện ngay và cuộc gọi ghi được bằng phiên bản vừa lưu; cùng bài kiểm ấy cho căn vừa tạo bằng «Thêm căn», cả nhãn trạng thái lẫn nút» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
