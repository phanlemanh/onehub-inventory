---
slug: go-thanh-vien
at: 2026-12-17T08:10:36Z
verdict: findings
p0: 1
p1: 3
p2: 1
claims_input: ok
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ máy tự quyết cách hiểu ngưỡng «không căn hay khách nào còn đứng tên» (bỏ căn đã xoá, liên hệ đã gỡ) với căn cứ migration 048; câu ấy chỉ nói bàn giao bỏ qua căn đã xoá, không quyết ngưỡng — cùng dáng [sua-tin-rao-cat-gia-1024#F1] [cho-ten-mien-doi-ban#F1] | Chủ kho ký vì tưởng đã có luật buộc; UAT thấy căn đã xoá còn mang tên người đã gỡ và coi là chưa đạt | Thay bằng một Hỏi chờ chủ kho có lối khuyên và lối khác kèm giá; ghi cách hiểu vào Coverage và Đường đo | human-gate1: thành Hỏi-4 (dòng S1 mới supersedes dòng máy), cách hiểu ghi ở Coverage, AC-3 và Đường đo |
| P1 | evals | AC-3 và E5 không có liên hệ đã gỡ trong dữ liệu mẫu, không ca phá thử «đếm cả liên hệ đã gỡ» | Hàm gỡ đếm cả liên hệ đã gỡ; người từng gỡ một khách không bao giờ gỡ được mà E5 vẫn xanh | Thêm liên hệ đã gỡ qua cửa gỡ thật vào AC-3, E5; ca phá thử ghim thông điệp | fixed: AC-3, E5 có liên hệ đã gỡ; ca phá pha-thu-go-dem-lien-he-da-go «go-khi-con-giu: liên hệ đã gỡ chặn gỡ» |
| P1 | contract | Không AC nào đo các cửa ghi người giữ căn, người phụ trách khách từ chối gán cho người đã gỡ về sau | Gọi thẳng API hay nạp tệp có email người cũ gán căn cho người đã gỡ; ngưỡng hỏng, eval vẫn xanh | Thêm vế cross-layer vào AC-5 và ma trận cửa ghi viết trước vào E8 có đối chứng dương và ca phá thử | fixed: AC-5 thêm vế; E8 có ma trận cửa ghi × 2 và ca phá pha-thu-gan-cho-nguoi-da-go |
| P1 | contract | AC-7 hứa màn Nhật ký quản trị hiện dòng gỡ mà không gắn cross-layer, không eval giao diện | Màn nhật ký không biết loại member-removed, hiện mã thô; E12 vẫn xanh | Gắn cross-layer, thêm ca trình duyệt trên màn nhật ký và ảnh vào E14 | fixed: AC-7 gắn (cross-layer); E12 thêm ca nhat-ky-go-tren-man; E14 thêm ảnh nhat-ky-go-1440-sang.png |
| P2 | contract | Đặc tả UX hứa lỗi mạng giữ hộp với Thử lại, chặn bấm hai lần, Thôi không đổi gì — không AC hay eval đo | Bấm Gỡ hai lần; lần sau nhận từ chối, hộp hiện lỗi trong khi dòng đã đi | Thêm các bước vào AC-1 và ca trong E2 | fixed: AC-1 thêm vế; E2 đo bấm hai lần (một yêu cầu), Thôi và Esc, lỗi mạng giả lập với Thử lại |
