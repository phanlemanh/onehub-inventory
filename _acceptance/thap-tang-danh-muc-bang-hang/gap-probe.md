---
slug: thap-tang-danh-muc-bang-hang
at: 2026-12-10T11:30:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | design | Thiết kế không nói mã trần 'LK1-05' của căn chờ gặp mã gốc có tiền tố dự án '<dự án>/LK1-05' bằng cách nào. E3 liệt resolve.ts trong paths. Ca hai-du-an thiếu đối chứng dương. | Ở S3, người làm sửa resolve.ts để bóc tiền tố, và luật khớp của căn hộ đổi mà không ai đo. Hoặc lô thứ hai nạp hỏng nên ca hai-du-an xanh suông. | Design trích dòng của resolve.ts. Nếu sửa nó thì thêm ca căn hộ vẫn khớp. Ca hai-du-an đếm đúng 2 dòng mã gốc trước khi khớp. | fixed: design trích phép so `upper(split_part(value, '/', 2)) = $1` có sẵn của resolve.ts, nên không sửa resolve.ts. E3 thêm đối chứng dương 2 dòng 'LK2-01' và ca «khop: can-ho-van-khop»; E3 nay đòi 5 ca. |
| P1 | contract | Dòng sổ d-…-3 (máy quyết, nguồn mục-tiêu) trích một câu không quyết việc dùng khuôn v1. AC-9 và E6 chỉ so với tệp đã đổi khuôn, không so với nguồn gốc. | Bảng tính đổi sang khuôn v1 làm rơi dòng mà E6 vẫn xanh. Chủ kho ký «nạp được danh mục thật» trong khi Bảng hàng thiếu căn. | Đổi căn cứ của d-3. AC-9 và E6 so ba số: nguồn · tệp v1 · số in ra. | fixed: dòng mới thay d-3, căn cứ một-lối (khoá ổn định: đọc thẳng bảng tính thì mỗi lần nạp cấp khoá mới). Hỏi-3 viết lại có so ba số. AC-9 thêm số của nguồn gốc. E6 và chay.sh đòi NAP_SO_DAY_NGUON và NAP_SO_CAN_NGUON. |
| P1 | design | Lối chỉ-thêm không có dòng sổ. Tệp đã sửa nạp lại thì im lặng. Mục khác active không có luật. | Chủ đầu tư sửa loại một căn. Nạp lại thoát 0, in «căn: 0», và loại sai vẫn nằm trong danh mục. Một căn retired vào danh mục như căn đang bán. | Có dòng sổ, mục Out of scope, và luật cho mục khác active. | fixed: dòng sổ một-lối «chỉ thêm, từ chối mục trùng khoá khác giá trị và mục khác active». AC-3 thêm hai lớp lỗi (E2 nay 8 ca). Out of scope thêm «cập nhật dòng danh mục đã có». |
| P1 | design | Lệnh nạp nối bằng vai chủ bảng (new pg.Client trong db/**) khớp dấu hiệu của SP-1, mà sổ và contract không nói. | Cổng Bằng chứng dừng vì SP-1 mà chủ kho không được báo trước. Hoặc lệnh chạy vai chủ bảng trên production mà chưa ai duyệt. | Một dòng sổ nêu SP-1; ghi chú trong contract. | human-gate1: Hỏi-5 (pham_luat SP-1, kho_dao true) — khuyên chấp nhận có tên, AC-8 giữ. Contract Notes báo Cổng Bằng chứng sẽ có câu SP-1. |
| P2 | evals | E4 ghi 2 ca × 4 khổ trong khi ca ảnh bị bỏ, và không ghim số ca. Căn chờ của E4 không rõ tạo bằng gì. E2 «tot» không đo số nút và số mã gốc. | E4 đỏ dù tính năng đúng, hoặc xanh với 0 ca chạy. Căn chờ chèn tay làm AC-6 xanh giả. Dòng in sai mà E2 vẫn xanh. | E4 một ca × 4 khổ, ghim dòng đếm; căn chờ qua handler thật; E2 đo đủ bốn dòng. | fixed: E4 đòi «chay.sh: 4 passed case(s) named «phan-khu-day»» (hàm pw mới trong chay.sh); căn chờ nhập qua handler /api/v1/imports và matchPendingUnits thật. E2 «tot» đo 'nút: 3', 'dãy: 3', 'căn: 9', 'mã gốc: 9'. |
