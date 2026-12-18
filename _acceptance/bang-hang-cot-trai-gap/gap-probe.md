---
slug: bang-hang-cot-trai-gap
at: 2026-12-18T02:48:35Z
verdict: findings
p0: 1
p1: 4
p2: 0
---

# Phản biện context sạch — bang-hang-cot-trai-gap (lần hai, trên bản viết lại theo bản thử)

Chạy lại theo giám sát G-1812-33 sau khi hồ sơ viết lại theo bản thử chủ kho chốt 16/12. Lần một: `gap-probe-vong-1.md`.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Ba dòng sổ ghi cách gập (một dự án mở mỗi lúc, mở trang gập cả, không nhớ) là máy quyết, trỏ câu 21:52 — câu ấy chốt kiểu cột, không nói cách gập; Hỏi-1 bị bỏ khỏi thẻ. | Chủ kho ký mà không thấy câu nào về cách gập; người dùng gặp hành vi không ai chọn. | Đưa Hỏi-1 trở lại thẻ với khuyến nghị theo bản thử và lối khác. | human-gate1: Hỏi-1 trở lại thẻ (khuyên giữ như bản thử); sổ thay dòng -19, -21 bằng dòng chờ người. |
| P1 | design | Hai chỗ lệch IA giữa Bảng hàng và Liên hệ, Cài đặt giao cho BH-3 mà không ghi ai nhận rủi ro phát hành hai kiểu cột. | BH-3 trễ, bản 21/12 ra hai kiểu cột trái. | Ghi điều kiện phát hành hay hỏi chủ kho. | fixed: sổ và Notes ghi BH-1 chỉ ra bản phát hành cùng BH-3 (căn cứ lời 21:52); báo giám sát giữ thứ tự. |
| P1 | design | Mục Biên và trạng thái ST-inventory-empty còn ghi nhóm «Phân khu», trái mục 6 và AC-9. | Người làm theo bảng trạng thái vẽ kiểu cũ; E9 đỏ ở Cổng Bằng chứng. | Sửa hai chỗ; E11 thêm khung sàn trống. | fixed: hai chỗ sửa theo AC-9; E11 thêm trong-1440-sang.png. |
| P1 | evals | E2 chỉ đo nền trong suốt (vế âm), không đo nền khi rê chuột, không ghim phần tử đọc. | Đọc nhầm phần tử thì luôn trong suốt; bỏ nền khi rê chuột vẫn xanh. | Ghim data-slot, thêm bước dương và chiều đỏ. | fixed: E2 đọc đúng phần tử data-slot=place-fold, thêm bước rê chuột và chiều đỏ 'fold of <tên> has no hover fill'. |
| P1 | contract | Luật một dự án mở không nói đường dẫn nhiều nơi ở hai dự án thì mở nhánh nào. | Bài chọn theo mã; nơi đang lọc bị giấu mà bài xanh. | Ghi luật vào AC-4; E4 ghim ca hai nơi. | fixed: AC-4 ghi một mục sáng như trước (mục sau cùng trong cột), cột mở nhánh của nó; E4 ghim ca hai dự án với hai chiều đỏ; luật này nằm trong Hỏi-1. |
