---
slug: sua-sau-gop-19a
at: 2026-12-09T21:40:00Z
verdict: findings
p0: 0
p1: 3
p2: 1
---

# Phản biện ngữ cảnh sạch — sua-sau-gop-19a

Một tác tử tươi đọc đúng bốn tệp: thiết kế, hợp đồng, bộ đo, sổ quyết định. Căn cứ máy tự quyết (d-4 sửa thẳng 032, d-5
chủ kho tự áp bản vá) soát đạt: không ra người dùng thật, lối khác chết thật; Hỏi-1, Hỏi-2 đúng là câu cho người.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | E1 chỉ so trạng thái cuối giữa siêu vai và vai chủ thường; không khẳng định tuyệt đối vai danh tính hết quyền CREATE trên app | Bản vá quên dòng revoke; cả hai lần áp sót như nhau nên vẫn xanh | Ca dương has_schema_privilege CREATE = false, kèm bản phá | rejected: ca «trạng thái cuối giống hệt…» của chính bài đã có khẳng định tuyệt đối — không dòng ACL nào khớp quy_hang_identity=…C (tests/db/chu-khong-sieu-cap.db.test.ts, ngay sau phép so) |
| P1 | evals | E3 chạy chính hai bài máy nới — danh sách cho phép tự tham chiếu; bản phá chỉ thử bảng khác | Máy lỡ thêm UPDATE trên admin_events vào danh sách, E3 vẫn xanh | Đo quyền thật, không qua danh sách của bài | fixed: thêm AC-6 và E7 (diff-bai) đọc diff của ba tệp bài so với origin/main, đỏ khi có ô UPDATE, DELETE hay bảng lạ; «vai-api-khong-ghi-thang» đọc quyền thật bằng has_table_privilege và so một danh sách chính xác |
| P1 | contract | Điều kiện «032 không lên bản chính thức trước bang-quyen-toan-san-360» của lời khuyên Hỏi-2 không AC nào giữ | Hàng này mở đường deploy 032; dòng chép sai vai ở đó mãi | Thêm vế vào AC-5 và E6 | fixed: AC-5 và câu hỏi E6 thêm vế ấy; thẻ Cổng Phạm vi nói rõ hàng này mở đường triển khai 032 |
| P2 | evals | Vế «mọi khẳng định khác giữ nguyên» của AC-2 không có thước | Máy xoá một expect khi sửa ca AC-3, E2 vẫn xanh | So diff, không mất dòng expect | fixed: cùng E7 (AC-6), luật «không mất dòng expect» |
