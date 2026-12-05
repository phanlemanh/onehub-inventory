---
slug: bo-thu-dang-nhap-duoi-tran
at: 2026-12-05T14:55:00Z
verdict: findings
p0: 1
p1: 3
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Ngưỡng «bài đỏ hiện ra ≤ 20 phút» bị hẹp lại thành «bài đổi và bài đỏ lượt trước»; lối chia khổ 1440 bị bỏ không dấu vết; E8b xanh dù việc chạy trước không chạy bài nào | PR sửa src làm đỏ một bài ở khổ 1440 — bài chỉ lộ ra sau 21–23 phút, quá ngưỡng, Cổng Phạm vi vẫn duyệt | Câu hỏi chọn lối; đo mốc ≤ 20 phút trên bài đỏ bất kỳ | fixed: mỗi khổ chia hai nửa (sổ dòng chia hai nửa, mot-loi); AC-6(b) đo lượt bắt đầu → phần xong muộn nhất ≤ 20 phút; việc «đổi và đỏ trước» thành Hỏi-3 (khuyến nghị không làm), E8a và E8b bỏ |
| P1 | contract | Lệnh ở máy chỉ đo trên báo cáo viết tay; đường thật (số lượt → gh tải tạo phẩm → đọc) chỉ đo ca thoát 2 bằng gh giả | gh tải tạo phẩm vào thư mục con, lệnh báo «không có bài đỏ» trên lượt có bài đỏ, mọi eval vẫn xanh | Ca trên lượt thật của AC-7; báo cáo sinh bằng lệnh thật | fixed: AC-9 và E9b đọc lượt thật của AC-7 qua gh; E9a dùng báo cáo tải từ lượt ấy và báo cáo sinh bằng lệnh của kho trên bài phá tạm |
| P1 | evals | Máy gác hydration của từng phần chỉ được thấy qua chữ trong ci.yml | Nhánh mới của ci-db.sh gọi thẳng playwright không có máy gác; bài có cảnh báo vẫn xanh | Ca hai chiều trong tests/ci-db.test.ts | fixed: AC-8 mới và E8 (playwright giả phát cảnh báo → phần HỎNG; bản sao bỏ máy gác đỏ với thông điệp ghim) |
| P1 | contract | Danh sách assert được bớt khỏi bài ghim chưa có, người viết mã tự viết sau | Bỏ assert «PR nháp không chạy» rồi ghi vào danh sách; E4 và E10 vẫn xanh | Kê trước Cổng Phạm vi, ghim băm, đếm expect | fixed: rang/doi-cho.txt kê từng câu it dời sang việc nào, không câu nào bị bớt; AC-10 đòi khớp tệp ấy (băm ghim ở Cổng Phạm vi) và số expect( của mỗi khối không giảm |
| P2 | evals | Ngưỡng chạy lại phần đỏ không có thước đo thời lượng | Lần chạy 2 mất 24 phút, E7 vẫn đạt | Dấu giờ lần 2 qua API | fixed: AC-7 và E7 đòi lần 2 ≤ 20 phút, in số phút, ngưỡng 1 phút đỏ với thông điệp ghim |
