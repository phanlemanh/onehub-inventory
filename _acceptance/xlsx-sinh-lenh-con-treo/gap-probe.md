---
slug: xlsx-sinh-lenh-con-treo
at: 2026-12-10T02:50:01Z
verdict: findings
p0: 2
p1: 1
p2: 1
---

# Phản biện context sạch — xlsx-sinh-lenh-con-treo

Một tác tử tươi đọc design.md, contract.md, evals.yaml, decisions.jsonl và tệp bài học của các hồ sơ trước; không đọc mã.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ d-20261210T024331Z-5 ghi «chỉ một lối» cho cách đo băm, nhưng lối ghim mtime trong xlsxOf vẫn sống: nó chỉ đổi đúng hai trường giờ mà AC-4 đã đặt về 0 [english-query-words-12b#F1] [loi-dua-ban-noi-dung-loi-goc#F1] | Thẻ trình cách đo băm như việc máy đã quyết; chủ kho phê AC-4 mà không thấy lối kia | Một dòng S1 mới thay d-…-5, kê hai lối kèm giá, thành câu hỏi ở Cổng Phạm vi | human-gate1: dòng thay thế d-20261210T024857Z-10 (chỉ-người, khuyên đặt về 0 lúc đo, lối khác ghim mtime); AC-4 ghi «chờ chủ kho phê ở Cổng Phạm vi» |
| P0 | design | Dòng sổ d-20261210T024331Z-4 trích `const SLOW = 120_000;` làm căn cứ cho 90 giây, nhưng câu trích chỉ cho cận trên; con số 90 đến từ một lần đo không lưu [bang-quyen-va-nhat-ky#F1] [gui-link#F2] | Máy chấm chậm hơn cắt nhầm một lần nén lành, ca 1.600.000 dòng đỏ giả, mà cổng đã duyệt như việc không có giá | Dòng S1 mới thay d-…-4, nguồn là số đo lưu trong rang/, kèm giá mỗi phía; E5 in thời gian ca lớn cạnh giới hạn | human-gate1: số đo lưu ở rang/do-thoi-gian.md (6 lần, chậm nhất 32,6 s); dòng thay thế d-20261210T024857Z-11 (chỉ-người, ngưỡng số, khuyên 90 s, lối khác 60 s hay 110 s); E5 in thời gian (4) và (11b) cạnh CHILD_LIMIT_MS |
| P1 | evals | expected của E1–E4 đòi chiều đỏ, nhưng lệnh chỉ chạy bản thật; ở S4 không gì sinh ra đầu ra cho mệnh đề đỏ | Người chấm chỉ thấy exit 0, phải chọn FAIL vì thiếu bằng chứng hoặc PASS bỏ qua mệnh đề; bài kiểm bị nới sau S3 không ai bắt | chay.sh tự dựng bản phá, đòi đỏ có thông điệp ghim, rồi chạy bản thật | fixed: rang/chieu-do.mjs dựng bản phá dưới .acceptance-runs/, trỏ vào bằng alias vitest, đòi ca đỏ với thông điệp ghim rồi ca xanh trên tệp thật; E1–E4 đã chạy xanh cả hai chiều |
| P2 | evals | E5 chỉ đo exit 0; hai ca 1.600.000 dòng bị bỏ qua thì vẫn xanh | AC-5 ký mà đường lệnh con ở cỡ lớn qua người gọi thật không chạy | E5 đòi (4) và (11b) passed, không ca nào skipped | fixed: rang/e5.mjs đọc báo cáo JSON của vitest, đỏ khi có ca không passed hay vắng (4), (11b) |
