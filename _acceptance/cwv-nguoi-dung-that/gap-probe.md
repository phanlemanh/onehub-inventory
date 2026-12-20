---
slug: cwv-nguoi-dung-that
at: 2026-12-17T11:15:36Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Dòng sổ quyết lệnh số đo đọc bảng mới bằng quyền chủ ghi «máy quyết», không gọi tên SP-1; lời chủ kho ở hàng 20 chỉ nói bảng của hàng 20 | Chủ kho ký mà thẻ không gọi tên SP-1; bảng sau dựa tiền lệ này đọc bằng quyền chủ không ai ghi | Dòng sổ mới mang pham_luat SP-1, thành câu hỏi trên thẻ | human-gate1: Hỏi-3 (dòng sổ thay d-20261217T111506Z-7, kho_dao true, pham_luat SP-1) |
| P0 | design | Dòng sổ chọn percentile_disc ghi «một lối» với lý do lối khác chết không thật | Chủ kho tưởng cách tính là bắt buộc; E6 khoá luôn lựa chọn chưa ai duyệt | Đổi nguồn sang chỉ-người kèm lối khác và giá | human-gate1: Hỏi-4 (dòng sổ thay d-20261217T111506Z-8) |
| P1 | contract | Khổ máy không có ràng buộc; thiếu ca khổ máy lạ, INP quá trần; không quét giá trị trong cột được giữ | Thân gửi form_factor «[Tên] 0900 000 011» được ghi nguyên văn mà E2, E3 vẫn xanh | AC-3 thêm hai ca, ma trận E3 12 dòng, E2 thêm ca cài chuỗi riêng vào screen và form_factor | fixed: thiết kế thêm ràng buộc khổ máy; AC-2, AC-3, E2, E3 sửa theo thước đo |
| P1 | contract | Luật «gửi một lần» chưa định nghĩa cho đóng thẻ, ẩn-hiện-ẩn, đi giữa các màn; E5 mâu thuẫn khi sendBeacon trả false | Một lần xem thành nhiều lô, p75 và số lần đo bị thổi lệch mà E1, E6 vẫn xanh | Chốt một luật trong thiết kế; AC-1 ma trận ba nhánh; E5 «nhiều nhất một lô» | fixed: thiết kế chốt «mỗi lần tải trang tối đa một lô, fetch keepalive thay beacon hỏng một lần» (dòng sổ mới); AC-1, AC-5, E1, E5 sửa |
| P1 | contract | Trục «người thuộc hai sàn» ghi là phủ mà không AC nào nhắc người ấy | Người đổi sàn ở thẻ khác trước khi thẻ cũ ẩn làm số của sàn A ghi vào sàn B | Thêm AC hoặc ghi rõ vào Out of scope bằng dòng descope | fixed: Out of scope thêm một dòng, dòng descope trong sổ; trục Coverage ghi rõ ô bị cắt |
