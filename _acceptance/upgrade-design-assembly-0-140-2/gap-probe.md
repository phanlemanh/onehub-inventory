---
slug: upgrade-design-assembly-0-140-2
at: 2026-12-11T09:06:00Z
verdict: findings
p0: 1
p1: 2
p2: 2
---

# Phản biện context sạch — upgrade-design-assembly-0-140-2

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | decisions | Hai dòng bỏ design-pass (d-20261211T085238Z-4) và bỏ ui-observed (d-20261211T085238Z-6) ghi căn cứ một-lối, mà lối khác (dựng và chụp màn, ui-check đếm phần tử) không chết, chỉ đắt hơn: đây là câu chỉ người có | Gate 1 duyệt một lựa chọn phạm vi như thể máy đã chứng không còn lối nào, chủ kho không thấy mình đang được hỏi | Dòng S1 mới mang supersedes, căn cứ chi-nguoi, khuyến nghị và giá của lối khác | human-gate1: d-20261211T090540Z-10 và -11 thay hai dòng ấy, thành hai câu cho chủ kho ở Gate 1 (khuyên giữ bỏ, lý do và giá ghi trong dòng) |
| P1 | evals | E14 chỉ bắt `data-slot="table-row"` dạng thuộc tính nháy kép trong src/, bỏ sót khoá object, nháy đơn, biến, và mọi gói phụ thuộc hay stylesheet được @import vẽ hàng mang slot | Một gói (vd data-grid) render hàng có slot, khối đổi chiều cao hàng trên màn thật trong khi E14 vẫn xanh | Quét chuỗi "table-row" mọi dạng trong src/, quét dependencies cùng gói được @import, ca đỏ cho từng dạng | fixed: rang/do.mjs lengths quét src/ (571 tệp) và 29 gói (11685 tệp); two-way.mjs thêm năm ca đỏ (khoá object, nháy đơn, biến, gói phụ thuộc, stylesheet @import); AC-8, E14, E15 cập nhật |
| P1 | contract | Phép soát release-notes chưa được đo ở bản checkout nông như CI lấy một commit: không rõ nó đỏ có lý do hay lặng lẽ cho qua | CI checkout nông không đọc được main, phép soát bỏ qua, một nhánh đổi quy tắc không có entry vẫn gộp | Ca hai chiều trên fixture nông không tới được remote, ghim thông điệp | fixed: GATE_NOTES thêm ca nông, cổng đỏ với `release-notes: a shallow checkout, and git could not fetch its branches from origin`; AC-4, E7, Coverage cập nhật |
| P2 | evals | E5 không có ca đỏ cho tem ghi mã cây khác và cho bước cổng bị thêm một dòng | Tem ghi đúng version mà sai cây, hoặc mk bị sửa, phép đo tool vẫn xanh mà không ai thấy nó có bắt được không | Hai ca đỏ ghim thông điệp | fixed: two-way.mjs thêm hai ca (`tool: the stamp names tree 0000…, not 9e5c8244…`, `tool: mk/design-assembly.mk is not the plugin's gate step`); AC-3, E5 cập nhật |
| P2 | evals | E16 (sàn thiết kế) chỉ một chiều: không ca nào cho thấy lệnh đỏ khi có hex thô | Sàn luôn thoát 0 vì không quét gì (vd không tìm được kit trong bản sao), E16 xanh mà không chứng gì | Ca hai chiều trên bản sao HEAD với hex thô commit vào tệp giao diện | fixed: E17 (`two-way.mjs --only floor`) chạy đúng lệnh của E16, xanh trên HEAD, đỏ với `hex thô src/app/globals.css:` và `hex thô src/app/probe-hex.tsx:1 #ff0000`; kit được truyền qua CLAUDE_PLUGIN_ROOT vì bản sao tạm không có trong sổ plugin; AC-9 cập nhật |
