---
slug: loi-luat-zalo-cua-san
at: 2026-12-22T13:41:00Z
verdict: findings
p0: 2
p1: 4
p2: 2
---

# Phản biện context sạch — loi-luat-zalo-cua-san

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Câu mới dồn hai vế rồi mới nói «để người của sàn nhắn», nên cho người khác nhắn từ Zalo riêng của một người | Phiên sau cho Trưởng nhóm nhắn từ Zalo riêng của Đầu chủ và viện đúng câu luật | Hai câu riêng, câu cũ giữ nguyên từng chữ | fixed: đổi lời ở Hỏi-1, do.mjs, design, bản phá; E4 hỏi thêm ai được nhắn từ Zalo riêng |
| P0 | design | Lời luật chưa cấm gửi hàng loạt mà câu chủ kho ký không nói, trong khi trang tri thức viết luật là «không gửi hàng loạt» | Chủ kho ký vì tin luật đã cấm; hàng gửi tin cho một lần bấm gửi cả danh sách | Hỏi-1 nói rõ và có lối khác thật | fixed: Hỏi-1 mới nêu rõ, lối (a) thêm vế cấm; AC-4 bỏ chữ «từng lần» mà luật không có; human-gate1 |
| P1 | evals | E3 đọc lời chủ kho ở dòng seal, nơi lệnh duyệt của kit không ghi lời | Duyệt xong E3 vẫn đỏ, phiên dựng phải tự viết thêm vào dòng seal | Đọc dòng gate1 có decided_by | fixed: do.mjs đọc dòng ấy, đòi cả cụm trong ngoặc «…»; kế hoạch có bước 0 |
| P1 | evals | E1, E2 so chữ máy viết với dòng Hỏi-1 cũng do máy viết | Chủ kho đổi chữ, máy quên ghi Hỏi-1 mới, phép đo vẫn xanh | Lời chủ kho trỏ đúng dòng Hỏi-1; người chấm đọc lời ấy | fixed: do.mjs đỏ khi lời không trỏ dòng Hỏi-1 cuối, thêm một bản phá; E4 đọc sổ và hỏi lời ấy có đòi đổi chữ không; phần còn lại khai ở Known limits |
| P1 | design | Nói mở phạm vi thì dấu hiệu bắt được mã gửi tin, nhưng `session.sendMessage(` vẫn lọt | Hàng gửi tin thêm lời gọi ấy, không ai bị gọi duyệt vì dấu hiệu | Nói đúng dấu hiệu bắt được gì | fixed: sửa câu ở design; Known limits ghi bài kiểm của PR #399 đang chặn và hàng gửi tin phải mở rộng dấu hiệu |
| P1 | contract | Bất biến 1 nói chỉ identity được miễn, còn PR #399 thêm hai hàm đặc quyền | Hai PR vào main thì hướng dẫn cho máy thiếu một ngoại lệ | Nêu ở Out of scope kèm nơi xử | deferred: trình riêng cùng Cổng Bằng chứng của ZL-1; ghi ở Out of scope và sổ |
| P2 | design | «Zalo của sàn» chưa phải nhãn có trên main và chưa có định nghĩa | Phiên sau đọc luật là cho nối Zalo OA | Trang 0096 định nghĩa | fixed: sửa design; trang 0096 định nghĩa là số Zalo thường, nối bằng quét mã, không phải OA |
| P2 | evals | Câu hỏi E4 hẹp hơn AC-4 | Hai mục đầu còn nguyên mà E4 vẫn đạt | Chép đủ các vế | fixed: E4 hỏi đủ các vế của AC-4 |
