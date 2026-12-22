---
slug: do-dau-ra-trang-khach
at: 2026-12-22T01:53:48Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract, evals | Phép so chỉ chạy trên căn đủ giá trị công khai, không có căn nào để trống ô công khai | Hàng sau viết «diện tích trống thì lấy diện tích đất»; căn mẫu luôn đủ nên nhánh ấy không chạy, phép đo xanh mà khách nhận trường nội bộ | Chạy cùng tập trường trên hai căn gốc, đủ và trống; thêm lần phá dạng dự phòng | fixed: AC-2, AC-3, trục căn gốc; E2, E3 chạy hai căn; E4 (7) |
| P1 | contract, evals | Số tầng thật là nội bộ nhưng chỉ so ở E2, không có ở lớp chép và lớp màn, không có lần phá nào | Màn nối «tầng 16» vào bản chép mà E3 vẫn xanh | E3 thêm cặp tầng cùng nấc từ tin rao và danh mục; E4 thêm hai lần phá tầng | fixed: AC-3, E3, E4 (8) |
| P1 | evals | «Chép tất cả» không có chiều đỏ; không nói lộ ở lớp trước có hiện ở lớp sau không | Phép đo gọi sai đầu vào của «Chép tất cả» và luôn nhận một chuỗi nên lọt; hoặc bản làm đúng bị đỏ vì số dòng viết trước sai | Thêm lần phá ở «Chép tất cả»; viết trước đủ các lớp phải đỏ cho từng lần phá | fixed: E4 nối các tệp chép với nhau, viết trước danh sách lớp đỏ từng lần; E4 (6); paths thêm copy-text.ts |
| P1 | contract, decisions | Zalo bị loại bằng một chữ, không lý do | Chủ kho ký và hiểu mọi thứ khách nhận đã được đo, trong khi đường Zalo dựng chữ ở chỗ khác | Nêu hiện trạng đã kiểm của đường Zalo và ghi dòng sổ | fixed: soát mã, sản phẩm chưa gửi căn qua Zalo; Out of scope và dòng sổ 9 giao phần đo cho ZL-8 |
| P2 | evals | Dòng lưới có thể dựng một lần rồi dùng cho cả hai lần so | Màn nối một ô nội bộ của dòng lưới vào bản chép mà hai lần vẫn giống nhau | Dựng lại dòng lưới từ căn đã đổi; lần phá lấy mã căn từ dòng lưới | fixed: E3, E4 (5) |
