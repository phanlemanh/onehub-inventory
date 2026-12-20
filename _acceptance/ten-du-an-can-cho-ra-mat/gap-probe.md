---
slug: ten-du-an-can-cho-ra-mat
at: 2026-12-19T16:20:15Z
verdict: findings
p0: 1
p1: 3
p2: 4
claims_input: ok
---
# Phản biện context sạch — ten-du-an-can-cho-ra-mat

Một tác tử mới đọc hồ sơ và mã thật, không chạy bài đo. Máy đối chiếu lại điểm về cây Dự án với mã trước khi sửa.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract AC-5, AC-6 | Hồ sơ đạt được dù chưa có tên dự án thật nào | Tên tới muộn, mọi phép đo xanh, ngày 21/12 hộp «Gán dự án» trống | E7 đỏ khi không có tệp nào, so tên với danh sách chủ kho gửi | human-gate1: Hỏi-1; AC-6 và E7 sửa theo lối khuyên, Notes ghi nhánh kia |
| P1 | contract AC-1 | Tiêu chí nói cây ra đủ, trong khi căn không có tên toà không lên cây | Tệp của sàn không có cột toà thì cả cây trống dù tên đã hiện | E1 ghim cả hai ca của cây; E2 gán một căn không toà | fixed: làm luôn phần cây ở AC-7, E8 đo (giám sát chốt, G-1912-99) |
| P1 | design | Căn chờ mới hơn cùng toà làm phân khu rời khỏi cây | LK05-99 đang chờ đọc trước LK05-12 đã khớp ở phân khu A, A biến mất | E4 ca «giu phan khu» | fixed: căn đã khớp đứng trước căn chờ; AC-3, E4, design sửa |
| P1 | contract AC-6, OOS-2 | Mã dự án cũng không sửa lại được, và tệp căn thật về sau có thể dùng mã khác | Hai dự án cùng tên, căn gán vào mã đầu không bao giờ khớp | E7 đòi mã theo tên; trùng tên bộ mẫu thì dùng mã bộ mẫu | fixed: AC-6, OOS-2, design |
| P2 | contract AC-1 | Gõ một phần tên ở ô lọc ra nhiều dự án | «X Park» ra cả «X Park 2» | Đã như thế từ trước | fixed: AC-1 nói trọn tên, Notes ghi |
| P2 | contract AC-3 | Căn vừa gán đổi chỗ trong bảng mà hồ sơ không nói | Người gán xong tìm căn ở đầu bảng không thấy | E4 ca «thu tu» | fixed: AC-3 thêm một câu |
| P2 | evals E4 | Lời của AC-3 và E4 lệch nhau, thiếu hai tệp bài cũ cùng đọc chỗ này | Bài cũ đỏ mà E4 xanh | E4 chạy năm tệp | fixed |
| P2 | design | Nói nhẹ chỗ chồng với #281; ảnh chưa có; khuôn tệp viết tắt | #281 gộp nguyên trạng làm hỏng bước nạp | — | fixed: design sửa; ảnh chụp trước khi trình cổng |
