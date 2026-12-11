---
slug: english-query-words-12b
at: 2026-12-09T07:16:57Z
verdict: findings
p0: 1
p1: 2
p2: 2
claims_input: used
---

# Phản biện context sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ chọn từ khoá code ghi nguồn mot-loi nhưng chỉ loại ma và unit; seed hay draft còn sống | Thẻ Cổng Phạm vi trình một lối trong khi máy đã chọn giữa nhiều tên [sua-nhanh-tren-dien-thoai#F1] | Thay dòng bằng nguồn muc-tieu có câu trích quyết lựa chọn | fixed: dòng mới thay d-20261209T071128Z-3, nguồn muc-tieu trích unit-search.ts:173 (bộ tìm mã của bản nháp đọc code) |
| P1 | contract | Lý do bỏ ui-observed «không điểm ảnh nào đổi» trong khi lỗi người dùng thấy là tải lại mất mã; E2 chỉ đo chữ viết tay | Bảng hàng lúc tải lại vẫn ghi lại địa chỉ mà E1, E2 xanh | Một phép đo trình duyệt tải lại, hoặc đo đúng đường tải lại | fixed: ca AC-3 đưa chính địa chỉ seededDraftHref ghi ra vào englishQuery, hàm duy nhất quyết chuyển hướng ở page.tsx:178; dòng bỏ ui-observed thay bằng lý do mới trỏ đường ấy |
| P1 | evals | Phép quét đã ký không bắt kiểu đọc tách khoá, nên không phải ma trận toàn phần | Một chỗ đọc vai hay ma bằng tách khoá ở tệp khác còn sót mà E1 xanh | Phép dò riêng kiểu tách khoá trên src, có đối chứng đỏ trên main | fixed: E3 rang/doc-tach-khoa.mjs, đỏ trên main 701f309a đúng them-can-tren-luoi.tsx:9, xanh sau khi sửa; dòng bỏ coverage-scan thay |
| P2 | evals | Ca AC-3 thử chuỗi viết tay, không thử địa chỉ thật | Hằng đổi về từ cũ mà ca vẫn xanh | Dùng seededDraftHref thật | fixed: cùng sửa với P1 đầu; đỏ trên main với thông điệp ghim «draft address: rewritten as an old link» |
| P2 | evals | Chiều ghi của ô chọn vai không có phép đo dương | Ô chọn vai ghi khoá sai mà E1, E2 xanh | Vòng khép ghi rồi đọc | fixed: protoHref tách ra ở them-can-tren-luoi-data.ts, ca AC-4 khép vòng; phá thử chỗ ghi đỏ «prototype: role picker writes another word» (evidence/e2-pha-thu.txt) |
