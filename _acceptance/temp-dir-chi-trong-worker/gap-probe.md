---
slug: temp-dir-chi-trong-worker
at: 2026-12-10T12:52:00Z
verdict: findings
p0: 1
p1: 3
p2: 1
---

# Phản biện context sạch — temp-dir-chi-trong-worker

Một tác tử tươi đọc design.md, contract.md, evals.yaml, decisions.jsonl và bài học hồ sơ trước (claim-scan); không đọc mã.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ d-…-3 ghi một-lối nhưng lối «bỏ afterAll, chỉ dọn khi thoát» còn sống; lối chọn dựa vào biến nội bộ của vitest (tương tự [xlsx-sinh-lenh-con-treo#F1]) | Chủ kho ký mà không thấy giá phụ thuộc biến nội bộ và không thấy lối đơn giản hơn | Dòng mới nêu lối thứ ba và vì sao nó chết, hoặc thành câu chỉ-người | fixed: dòng S1 mới supersedes d-…-3, căn cứ là câu đầu tests/support/temp-dir.ts (mỗi thư mục mất khi tệp bài kiểm xong — lối chỉ dọn khi thoát trái lời hứa ấy); design.md nêu cả ba lối và giá của lối chọn |
| P1 | evals | Phía worker chỉ đo biến toàn cục có mặt, không đo hook thật sự dọn thư mục cuối tệp | Bản sửa gõ sai tên biến: hook không bao giờ gắn trong worker mà E1 vẫn xanh | Bản sao «phép xét worker luôn sai» phải đỏ với câu ghim nhờ một ca đòi thư mục đã mất sau afterAll của tệp | fixed: AC-3 + E3 — hai tệp thăm dò trong một worker dùng lại không cô lập; bản sao luôn-sai đỏ với «the folder outlived its test file» |
| P1 | evals | Phép đo «thư mục không còn» là phủ định thiếu đối chứng dương | Lệnh con chưa kịp tạo thư mục thì existsSync false từ đầu, ca xanh oan; lưới exit hỏng không ai bắt | Lệnh con báo thư mục có thật khi còn chạy; bản sao bỏ lưới exit phải đỏ | fixed: bài kiểm đòi existed = true khi lệnh con chạy; E1 thêm bản sao bỏ lưới exit, đỏ với «the folder outlived the child process» |
| P1 | contract | Đường của sự cố thật (playwright --list với VITEST) không có eval | Bộ nạp của Playwright xử lý import vitest khác Node: E1 xanh mà CI quick vẫn đỏ | Eval chạy playwright test --list thật với VITEST=true, cặp với bản sao dòng cũ | fixed: AC-2 + E2 — spec dựng trong thư mục tạm, nạp bản sao dòng cũ thì đỏ, nạp tệp thật thì liệt kê được |
| P2 | design | Không nói e1.mjs tìm gốc kho bằng cách nào | Chạy từ thư mục khác thì đo nhầm checkout | Ghi rằng gốc suy từ import.meta.url và in gốc | fixed: rang/cham.mjs suy gốc từ vị trí của chính nó và in dòng «repo root …»; design.md ghi rõ |
