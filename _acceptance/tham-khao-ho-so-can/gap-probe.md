---
slug: tham-khao-ho-so-can
at: 2026-12-12T10:03:51Z
verdict: findings
p0: 3
p1: 2
p2: 0
---

# Phản biện context sạch

Đầu vào: design doc, contract.md, evals.yaml, decisions.jsonl, và 4,9 KB bài học từ hồ sơ trước (claim-scan).

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | ledger | Gỡ hàng `plug-reference` khỏi `design/decisions.yaml` là rút lại một câu chủ kho đã trả lời để hỏi lại: lựa chọn chỉ người có, mà sổ không ghi; AC-5 còn ghim nó thành kết quả mong đợi | Cổng 1 duyệt AC-5 như việc kỹ thuật, chủ kho không thấy câu trả lời cũ bị rút; sau gộp sổ mất quyết định plug mà không ai chọn bỏ | Một câu Hỏi ở Cổng 1, nêu ai trả lời hàng cũ và ngày nào, kèm khuyến nghị; AC-5 ghi «theo Hỏi-n» | human-gate1: dòng d-…-9 thành Hỏi-1 (khuyên giữ hỏi lại; khôi phục là một commit); AC-5 ghi «theo Hỏi-1» và nói tiêu chí đổi ra sao nếu khôi phục |
| P0 | ledger | Dòng bỏ coverage-scan ghi một-lối, nhưng bảng Vai × Màn khẳng định cả bốn vai thấy hồ sơ như trước mà E10 không chạy theo vai; lối quét không chết. Tương tự [e2e-main-het-gio#F1] | Một vai dựng tên phần qua nhánh khác của listing-record-full.tsx, trang của vai ấy lệch mà bảng vẫn ghi «được» | AC-6 và E10 chạy bốn vai trên /inventory, đếm 4 vai × 4 cỡ | fixed: lần đầu bằng bài thử bốn vai × bốn cỡ (d-…-10); sau khi chủ kho tách trang thử ra (12/12), nhánh không đổi tệp nào dưới src/ nên không vai nào thấy khác — AC-6 đo điều đó, dòng d-…-18 thay d-…-10 |
| P0 | ledger | Dòng bỏ design-pass ghi một-lối trong khi tự nhận Cổng 1 duyệt UI bằng chữ; lối kia chỉ thừa hay đắt hơn. Tương tự [upgrade-design-assembly-0-140-2#F1] | Cổng 1 duyệt trang thử chỉ qua chữ AC-7 và AC-8; ảnh tới tay chủ kho sau khi PR đã gộp | Đính tám ảnh và hai đường trang thử vào thẻ Cổng 1 | fixed: tám ảnh đi kèm lời mời Cổng 1; dòng d-…-11 thay d-…-5 |
| P1 | evals | E4 chỉ đo tệp ảnh có mặt; lời hứa là quan hệ ảnh ↔ trang (keep là màn không thử, change là đúng điểm, đúng cỡ) | change-1440 chụp trước khi mã thử xong hay nhầm điểm, E4 E5 vẫn xanh, chủ kho chọn trên ảnh sai | Một ui-check đặt tám ảnh cạnh trang của nó, đếm 8 | fixed: E10 (ui-check, AC-3) so 8 trên 8 ảnh — keep-* với hồ sơ đang chạy cùng cỡ, change-* với câu khuyến nghị (trang thử đã rời PR) — và bề ngang tên tệp nói; AC-3 nêu quan hệ |
| P1 | evals | Ảnh nằm trong thư mục dùng chung của một bản sao; AC-3 không có biến chỉ chỗ chấm | Chấm trên bản sao khác, E4 đỏ dù việc đúng, hoặc người chấm chụp lại ảnh để làm xanh | Ghim chỗ chấm và đường thư mục, hay thêm biến DA_SHOTS; ca đỏ khi thư mục thuộc bản sao khác | fixed: lần đầu bằng biến DA_SHOTS và ghim máy chấm; sau khi chủ kho trả lời (13/12), decide chép bốn ảnh change-* vào design/shots/ trong cây, nên máy nào cũng thấy chúng, và E4 đo chúng ở đó; ảnh keep-* bị decide xoá, E4 không còn đòi (chỗ hở 6 của plugin, AC-2 nói cách đo) |
