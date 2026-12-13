---
slug: nang-kit-3-8-0
at: 2026-12-13T06:24:53Z
verdict: findings
p0: 2
p1: 1
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Dòng sổ cắt E11 ghi một-lối, mà lối đo ở S5 sau khi đẩy chưa chết; AC-6 chứng hai kit in cùng lời phán nên CI xanh không nói kit nào chạy | Việc gate vẫn kéo v3.7.0 (bản vá áp sai job), CI vẫn xanh vì lõi giống hệt, mốc «kho kéo kit ở thẻ v3.8.0» chưa đạt mà không phép đo nào bắt | E11 chạy ở S5 sau khi đẩy, đòi nhật ký có KIT_TAG v3.8.0 và rules ran > 0 trên HEAD | fixed: AC-8, E11, design mục «Máy chạy vòng» — E11 chạy ở S5 sau khi đẩy, thoát khác 0 thì PR không xin lời gộp; dòng sổ mới thay dòng cắt cũ |
| P0 | design | Dòng cắt tiêu chí cho sáu đổi hành vi dựa trên câu trích tiền lệ 3.7.0; NM8 không có khoá tắt và tiêu hạn mức GitHub chung | Cổng Phạm vi duyệt như việc đã nhận, hạn mức chung cạn giữa đợt mà không ai quyết | Thành câu hỏi cho chủ kho, có chi phí NM8 | fixed: dòng sổ mới thay căn cứ bằng một-lối (không khoá nào tắt được; lối duy nhất là không nâng, trái lời giao); chi phí NM8 ghi vào Known limit (5) và sẽ ghi vào mô tả PR. Không thành câu hỏi: chủ kho đã giao nâng và giao nêu rõ các đổi ấy |
| P1 | design | Thẻ chưa có; luật «lệch thì sửa ma trận» không nói khi nào quay lại cổng | Thẻ gắn vào commit sau 5c653064 có sửa lõi cổng, máy sửa ma trận mà cổng đã duyệt tiền đề cũ | Chiều đỏ ở E2 buộc quay lại cổng khi diff chạm ngoài CHANGELOG và plugin.json | fixed: thẻ Cổng Phạm vi chỉ trình sau khi thẻ có và E2 xanh, nên số trên thẻ là số của thẻ thật; luật sửa ma trận khi thẻ lệch ghi ở design mục «Vì sao» |
| P2 | evals | Vế «sáu plugin của chợ» (AC-1) và «diagram-design giữ 3.0.0» (AC-2) không có chiều đỏ | Bộ đọc chợ trả tập rỗng hay diagram-design bị nâng mà E1, E2 vẫn xanh | Thêm hai bài hai chiều | fixed: settings.mjs đòi chợ liệt đúng sáu plugin của ma trận; two-way E1 (c), E2 (c); E10 nay pass 63 |
