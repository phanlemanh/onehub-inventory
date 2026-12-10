---
slug: can-cho-khop-muon-du-an
at: 2026-12-10T05:11:40Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

# Phản biện context sạch — can-cho-khop-muon-du-an

Tác tử chấm-đọc mới, đầu vào: design.md, contract.md, evals.yaml, decisions.jsonl, rang/chay.sh và tệp bài học của
claim-scan (5 bài học, chỉ tham khảo).

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Hàng hẹp đi thay lát chủ kho gõ «Có» (tên dự án từ dòng tên tài liệu) mà sổ không ghi thành câu cho người; dòng descope viện G-1012-6 cho điều nó không quyết. Tương tự [cot-thu-hai-chi-noi-chon#F1] | Chủ kho ký vì tin đây là lát cho 14/12; dự án nạp thử chưa vào danh mục thì không căn nào khớp, cột Dự án vẫn trống, hồ sơ vẫn xanh | Thêm Hỏi-2 chi-nguoi; sửa trích dẫn của dòng descope | human-gate1: Hỏi-2 (d-20261210T051354Z-18); dòng descope thay bằng d-20261210T051210Z-12; contract nêu Hỏi-2 và việc máy không đo được số căn sẽ khớp |
| P0 | contract | Dòng máy quyết toà của sàn trích câu chỉ quyết mã căn; cùng câu ấy đang chờ người ở Hỏi-1 mà AC-3 đã chốt đáp án. Tương tự [bang-quyen-va-nhat-ky#F1] | Chủ kho chọn lối khác ở Hỏi-1 mà AC-3 và E3 vẫn đòi chữ toà của tệp | Cho dòng cũ bị thay bởi Hỏi-1; đưa vế toà trống vào Hỏi-1; AC-3, E3 ghi «theo Hỏi-1» | human-gate1: Hỏi-1 viết lại ba lối (d-20261210T051354Z-17), dòng máy quyết thay bằng d-20261210T051210Z-14; AC-3 và E3 ghi «theo Hỏi-1, dựng theo khuyến nghị (a)» |
| P1 | evals | E2 phủ định không có đối chứng dương; E1 không ghim giá trị danh mục có thật | E2 xanh oan khi căn không có trong lời đọc; E1 xanh oan khi null bằng null | E2 khẳng định căn có mặt; E1 khẳng định hai tên khác rỗng và bằng đúng của căn được gắn bí danh | fixed: E2 khẳng định unitNumber SA5-99.99 có mặt; bài khẳng định tên dự án, phân khu khác rỗng và toà khác chữ tệp; truy vấn chọn căn có phân khu |
| P1 | evals | Ca toà trống dựng bằng sửa thẳng bảng, không do bộ nhập thật ghi; không ghim chữ toà tệp khác tên toà danh mục | Bộ nhập ghi '' còn bài ghi NULL: nhánh lấy toà danh mục xanh trong bài mà hỏng với tệp thật | Nhập qua API một dòng ô toà trống; ghim hai giá trị khác nhau | fixed: ca mới toa-trong-lay-danh-muc nhập qua /api/v1/imports với ô toà trống; bài khẳng định toà danh mục khác chữ toà tệp |
| P2 | contract | Coverage thiếu trục thứ tự trong khi design khẳng định căn đã khớp tự vào đúng chỗ | Căn đã khớp nằm cuối lưới mà mọi eval vẫn xanh | Thêm AC thứ tự hoặc ghi ngoài phạm vi | fixed: bỏ câu khẳng định khỏi design, thêm dòng ngoài phạm vi và dòng Coverage «thứ tự — ngoài phạm vi»; sổ descope d-20261210T051210Z-16 |
