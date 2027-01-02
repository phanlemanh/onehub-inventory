---
slug: hop-da-ban-tranh-cho-vua-cham
at: 2026-12-31T14:33:00Z
verdict: findings
p0: 1
p1: 3
p2: 2
---

Bản soi chạy sau khi chủ kho nhận thẻ phạm vi, trước khi hợp đồng vào git. Người soi chỉ đọc mã, không chạy bài nào; cột cuối là việc đã làm sau đó.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | spec, rang | Cửa sổ chỉ hạ tới 500, hộp chưa đo lại vẫn còn trong màn | Bỏ việc đo lại mà bài vẫn xanh | Hạ tới 400 | fixed: bài và lời eval cùng nói 400 |
| P1 | spec, evals | «Mọi dòng, bấm rồi bấm lại» chỉ đo ở một dòng | Một dòng khác bán nhầm mà không ai hay | Bấm lần hai ở mọi dòng, sau 0,6 giây | fixed: xanh ở 1024, 1440 và 1700 × 642 |
| P1 | mã, bài đơn vị | Không theo khi Safari dời vùng nhìn thấy | Bàn phím iPhone mở, đầu hộp trôi khỏi màn | Ca có vùng nhìn thấy trôi 120 điểm | fixed: nghe thêm việc trôi, một ca và một phép phá. accepted: chưa thử trên iPhone thật, ghi ở Notes |
| P1 | rang | Ca 700 ms sát ngưỡng 600 ms | Máy chậm thì lớp chặn cũ nuốt lần bấm, phép phá không đỏ | Phép phá chỉ nhắm 1200 và 3000 ms | fixed: ca 700 ms vẫn chạy trên bản được chấm |
| P2 | evals | `paths` thiếu tệp tính chỗ đứng và bảng ở điện thoại | Đổi tệp ấy mà phép đo không chạy lại | Đủ tệp ở E3, E4, E5 | fixed |
| P2 | contract, design | Màn quá thấp so với hộp thì không tránh được | Điện thoại nằm ngang, bàn phím mở | Ghi giới hạn | accepted: ghi ở Notes, hành vi như trước hàng này |
