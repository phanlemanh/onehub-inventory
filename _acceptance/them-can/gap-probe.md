---
slug: them-can
at: 2026-11-29T04:00:00Z
verdict: findings
p0: 1
p1: 4
p2: 0
---

# Phản biện context sạch — them-can

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Câu trích của d-5 và d-10 không quyết lựa chọn (chỉ chú thích tệp, chỉ phủ một trường); dùng lại căn chờ không có căn cứ | Cổng Phạm vi tin hai dòng là luật kho trong khi là phán xét thiết kế | Viết lại với câu trích quyết được hoặc một-lối, tách d-10 | fixed: d-…-21 (luật một chỗ của AGENTS.md), d-…-22 (một-lối, ba ô), d-…-23 (một-lối, dùng lại căn chờ) |
| P1 | evals | Tạo căn tay không có ô trong bảng vai × lệnh; không đọc quyền thật làm căn cứ «không migration» | RLS chặn Đầu chủ tạo căn chờ, lộ ở S4 | Bảng 4 vai × 4 lệnh, đọc pg_policies | fixed: E8 nay 16 ô và in pg_policies, quyền cấp của bốn bảng |
| P1 | evals | Đua chỉ đo căn Danh mục, chạy một lần không rào | Hai người tạo cùng mã căn tay → 500 | Ca đua căn tay và căn chờ có tin, 20 vòng, rào chung | fixed: E4 thêm hai ca đua 20 vòng |
| P1 | evals | E12 hỏi điều ảnh không chứa (bàn phím mềm), không danh sách ảnh viết trước; cảm ứng 360 không đo | Ảnh thiếu lặng lẽ; nút bị bàn phím che | 24 tên ảnh viết trước; ca 360 chạm và khung nhìn thu nhỏ | fixed: E12 đếm 24/24, E13 thêm ca chạm và khung nhìn 360×420 |
| P1 | contract | Đường đo hứa lệnh sửa của hàng 4, 3g chạy trên lần chào mới mà không eval nào đo; SP-4 không có đối chứng | Lần chào mới không sửa được hay lọt trang khách | Sửa giá và một trường trên dòng mới; dữ liệu trang khách không có lần chào mới | fixed: E2 thêm bước sửa giá (hàng 4) và pháp lý (3g) trên căn Danh mục và căn chờ; E1 thêm đối chứng trang khách |
