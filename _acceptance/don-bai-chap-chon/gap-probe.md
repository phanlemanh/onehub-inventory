---
slug: don-bai-chap-chon
at: 2026-12-22T06:15:57Z
verdict: findings
p0: 1
p1: 8
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | evals | AC-1 và E1 bỏ sót nơi giữ cổng lâu nhất: e2e-templates.test.ts chạy playwright --list ở tiến trình con | E1 xanh mà bài kiểm cổng vẫn đỏ vì tiến trình con giữ cổng | Bài kiểm cổng xanh khi mọi cổng đã có chủ; bản main đỏ | đã sửa: AC-1 và E1 viết lại theo bài bị hại, giữ cổng trong thư mục riêng; đã thử hai chiều (main đỏ 5 ca, bản sửa 16/16) |
| P1 | design | Đặt cổng theo từng lần nạp thì thu-muc-ket-qua còn giữ một cổng, vì nạp hai cấu hình song song | E1 báo 1 cổng, mất một lượt chấm | 0 cổng ở cả hai bài | đã sửa: đặt cho cả tệp |
| P1 | evals | E3: bản bỏ bước chờ có thể vẫn xanh vì bước chờ mạng yên tự chờ yêu cầu bị treo | E3 đỏ hay xanh tuỳ tốc độ máy | Đỏ 5/5 và xanh 5/5 | đã sửa: làm chậm trong trang trước khi yêu cầu đi; 5/5 mỗi bên; in dấu đang tải lúc chụp |
| P1 | evals | Bài bị rút ruột (thôi nạp cấu hình thật) vẫn qua E1 và E6 | Hai bài cổng xanh mà không kiểm gì | Đếm số lần nạp; cấu hình bị phá thì đỏ | đã sửa: E1 (b) đếm lần nạp, (c) phá cấu hình |
| P1 | contract | Con số 14 lượt trước #400 sai: một lượt là của chính #400 | Chiều đỏ của E4 lẫn lượt đã có bản sửa | Xếp lượt theo tổ tiên của commit | đã sửa: 13 lượt; E4 xếp theo tổ tiên |
| P1 | contract | Ba lượt sau #400 có thể đều rơi vào máy nhanh | E4 xanh dù bản sửa không có tác dụng | Ít nhất một lượt trên máy chậm, theo tệp mốc | đã sửa: AC-3 và E4 đòi một lượt có tệp mốc từ 200 giây |
| P1 | contract | Nói #397 đã sửa trong khi PR còn mở; không nói nếu #400 trễ thì sao | Người đọc tưởng ca phím đã hết đỏ | Trạng thái PR đúng; có lối khi trễ | đã sửa: ghi #397 đang mở; #400 trễ quá 12:00 ngày 23/12 thì dừng và hỏi |
| P1 | contract | Phần làm ít hơn ô cơ hội chỉ nằm ở mục ngoài phạm vi | Chủ kho duyệt mà không biết phạm vi hẹp hơn câu đã chọn | Nói ở đầu hợp đồng | đã sửa: điều 2 ở Context và một câu hỏi trên thẻ |
| P1 | design | Năm ca của phim-dau-cot vượt 20 giây trên Studio mà không được nói | Lượt chấm sau đỏ ở đó | Liệt kê kèm số đo | đã sửa: ghi vào hạn chế đã biết; không đưa vào vì ngưỡng tính theo CI |
| P2 | evals | Số đo chép tay; hạn giờ trong nhánh if bị tính là có; diff rỗng vẫn xanh; paths thiếu; chưa khai cần Postgres | Xanh mà không đo đủ | Khớp tổng kết; số tệp và số dòng cố định | đã sửa ở E1 đến E6 |
| P2 | design | Vài con số và câu nói quá: 24 ca, gần ba lần, đỏ đúng lúc như cũ, cổng thật của máy; thiếu layer-screen | Chủ kho đọc giá thấp hơn thật | Sửa câu theo số đo | đã sửa: 13 chỗ là 22 lần chạy; cú bấm treo chờ 90 giây; thêm dòng layer-screen |

Tám mục P2 của phản biện được gộp thành hai hàng cuối theo tệp phải sửa.
