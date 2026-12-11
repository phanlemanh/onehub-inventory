---
slug: nap-tep-doc-dung-hinh-dang
at: 2026-12-10T03:56:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
claims_input: ok
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design (sổ d-20261210T031808Z-8) | «Dòng có ô lỗi ở cột mã căn không thành tin» do máy quyết; câu trích không quyết lựa chọn ấy; bỏ dòng hàng thật là phán xét về dữ liệu [gui-link#F2] [bang-quyen-va-nhat-ky#F1] | Tệp thật có vài chục dòng #N/A ở cột mã do VLOOKUP; chủ kho chỉ thấy thiếu căn sau Áp | Dòng chi-nguoi thành Hỏi-4, AC-7 ghi «theo Hỏi-4» | human-gate1: dòng d-20261210T035902Z-15 thay d-8, thành Hỏi-4 trên thẻ; AC-7 đã ghi «theo Hỏi-4» |
| P0 | design (sổ d-20261210T031808Z-11) | Bỏ coverage-scan mà lối khác không chết; Coverage tự kê sót ca | Cổng Phạm vi duyệt Coverage tưởng đủ, ca sót lộ ở lần nạp thật 14/12 | Thêm trục đường đọc và trục trang quá trần theo vị trí | fixed: dòng d-20261210T035902Z-16 thay d-11; Coverage thêm ba trục (đường đọc, trang quá trần × vị trí, cách ghi tệp của Excel), mỗi trục có ca đo |
| P1 | contract AC-8 · evals E1, E5 | Nửa «không ô nào mất sau xem trước» không có eval; AC-8 thiếu cross-layer | Cột tên ghép từ dòng nhóm bị bỏ cả cột ở xem trước mà E1 vẫn xanh | Ca bảo toàn ô trên nhieu-trang.xlsx qua bộ chấm thật | fixed: E3 thêm ca nhieu-trang.xlsx qua readTable và markTable thật, 28.500 ô đếm độc lập, mỗi ô thành giá trị hay được giữ, trừ cột đã bỏ; đối chứng đỏ đã chạy (bỏ luật giữ ô lỗi → sáu ô mất); AC-8 mang cross-layer, E4 giữ phép so kept của máy chủ với keptCount |
| P1 | contract AC-1 · evals E1, E2, E5, E6 | Trang quá trần chỉ đo ở hàm thuần, không qua bộ đếm sớm và màn | Bộ đếm sớm báo cả tệp quá dài, người không tới được trang 40 dòng | Ca màn sổ 6.000 và 40 dòng, đối chứng mọi trang quá trần | fixed: E2 thêm hai ca (trang 6.000 tắt có lý do, trang 40 được đọc; mọi trang quá trần vẫn báo tệp quá dài). Bộ đếm sớm chỉ từ chối trên 50.000 dòng nên không chặn ca này; ảnh trạng thái quá trần: deferred, chụp ở lượt chấm nếu chủ kho muốn |
| P1 | evals E1 | Tệp thử, bộ đọc và đáp án chung một giả định về XML | Excel bỏ dòng trống, ô #REF! rơi lệch một hàng trên tệp thật | Tệp ghi bằng bộ ghi thật, so vị trí với read-excel-file | fixed một phần: E1 ca (19) ghi theo thói quen của Excel (chữ dùng chung, dòng trống không có thẻ, ô lỗi kèm công thức) và so từng ô không lỗi với chính read-excel-file; đối chứng đỏ đã chạy (lệch một hàng → đỏ). Máy không có Excel hay LibreOffice và không được thêm gói (package-lock ngoài vùng) — giới hạn đã khai từ hàng 11 (NGUON.md); lần nạp thật 14/12 là phép đo còn lại |
