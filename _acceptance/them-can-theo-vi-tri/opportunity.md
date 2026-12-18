---
schema_version: 1
slug: them-can-theo-vi-tri
feature: Đầu chủ thêm một căn bằng cách tìm hoặc chỉ vị trí của nó — dự án, toà hay dãy, căn — trong một ô tìm, và thấy rõ căn ấy đã có trong danh mục hay đang chờ khớp
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-6
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-6 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã TC1, mã TC2, mã TC3, mã TC4, mã TC5, mã TC6, mã TC7
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ thêm một căn bằng cách tìm hoặc chỉ vị trí của nó — dự án, toà hay dãy, căn — trong một ô tìm, và thấy rõ căn ấy đã có trong danh mục hay đang chờ khớp

Vì sao: Issue #327 mục 1, chủ kho nêu 15/12: «Mã căn» và «Căn» gây nhầm, vì người dùng hiểu «mã căn» là thứ máy tự cấp

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: một ô tìm «Căn» nhận mã, tên dự án, tên toà, gợi ý chia nhóm và gõ mơ hồ thì liệt kê để chọn; chọn xong có dòng vị trí kèm nhãn trong danh mục hay chờ khớp; tạo căn tay theo thứ tự dự án, toà hay dãy, số căn; màn không còn chữ «Mã căn»; vị trí của căn đã khớp khoá và nói lý do; căn đang có tin của người khác nói rõ ai giữ; dán nhiều dòng hỏi một lần cho cả mẻ; thêm bằng mã như hôm nay vẫn chạy» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: một ô tìm «Căn» nhận mã, tên dự án, tên toà, gợi ý chia nhóm và gõ mơ hồ thì liệt kê để chọn; chọn xong có dòng vị trí kèm nhãn trong danh mục hay chờ khớp; tạo căn tay theo thứ tự dự án, toà hay dãy, số căn; màn không còn chữ «Mã căn»; vị trí của căn đã khớp khoá và nói lý do; căn đang có tin của người khác nói rõ ai giữ; dán nhiều dòng hỏi một lần cho cả mẻ; thêm bằng mã như hôm nay vẫn chạy
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: một ô tìm «Căn» nhận mã, tên dự án, tên toà, gợi ý chia nhóm và gõ mơ hồ thì liệt kê để chọn; chọn xong có dòng vị trí kèm nhãn trong danh mục hay chờ khớp; tạo căn tay theo thứ tự dự án, toà hay dãy, số căn; màn không còn chữ «Mã căn»; vị trí của căn đã khớp khoá và nói lý do; căn đang có tin của người khác nói rõ ai giữ; dán nhiều dòng hỏi một lần cho cả mẻ; thêm bằng mã như hôm nay vẫn chạy» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
