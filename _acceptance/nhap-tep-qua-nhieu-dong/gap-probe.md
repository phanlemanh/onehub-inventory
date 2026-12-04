---
slug: nhap-tep-qua-nhieu-dong
at: 2026-12-04T15:20:00Z
verdict: findings
p0: 3
p1: 1
p2: 1
claims_input: ok
---

# Phản biện context sạch — nhap-tep-qua-nhieu-dong

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Dòng sổ «ô chỉ có dấu cách tính là có giá trị» ghi một-lối, mà lối lai (đếm sớm chỉ chặn khi vượt xa giới hạn, khoảng giữa đếm chính xác) vẫn sống; lối cũ trái vế «tệp dưới giới hạn đọc như cũ». | Tệp .xlsx 4.000 dòng dữ liệu và 2.000 dòng chỉ còn dấu cách hôm nay nạp được, sau vòng này bị báo quá nhiều dòng. | Ca E1: 4.000 dòng dữ liệu + 2.000 dòng dấu cách ra ok 4.000. | fixed: lối lai — .xlsx chỉ từ chối sớm khi vượt 50.000 dòng mang giá trị, dưới mốc ấy bộ đọc đầy đủ đếm chính xác; dòng sổ thay d-3 và d-9; AC-3, AC-4 và ca E1 (9c) |
| P0 | evals | Vế «đếm trước khi đọc hết» chưa đo qua đường thật: ca readCsv tự truyền trần; vế .xlsx ngừng giải nén không có phép đo. | Mã chỉ sửa bề rộng mà vẫn tách trọn .csv 5 triệu dòng và giải nén trọn trang tính; mọi eval vẫn xanh. | Bọc readCsv thật và lớp Inflate của fflate qua readTable; kiểm số dòng thô ≤ 5.002 và số byte nhả ra < 1/10 cỡ trang tính; đối chứng dương ở tệp 5.000 dòng. | fixed: ca E1 (11) qua readTable thật, thêm (11b) đếm byte giải nén kèm đối chứng dương |
| P0 | contract | Dùng lại câu «Không đọc được tệp này…» cho mọi lỗi lạ ghi máy-quyết với câu trích chỉ liên quan; câu lỗi là danh sách đóng do người soát. | Tệp .csv hỏng vì lý do khác nhận lời khuyên «mở bằng Excel» không trúng mà chủ kho chưa được hỏi. | Một câu hỏi ở Cổng Phạm vi. | human-gate1: Hỏi-1 (dòng sổ chỉ-người thay d-11), khuyên dùng lại câu đã soát |
| P1 | evals | Tệp .xlsx mẫu tự viết đúng khuôn bộ đếm; thiếu ca dòng có ô mang định dạng không giá trị, thứ tự trang khác tên tệp, tiền tố namespace, trang phụ lớn; thiếu quan hệ với tệp do chương trình ghi thật. | Tệp Excel thật bị đếm nhầm hay đếm sang trang phụ, từ chối nhầm tệp hợp lệ. | Thêm ca và phép quan hệ trên tệp có sẵn. | fixed: ca E1 (9b), (9d), (13), (14), (15) — (15) so bộ đếm sớm với bộ đọc đầy đủ trên mọi tệp .xlsx có sẵn do Excel và Google Sheet ghi |
| P2 | evals | E3 đếm 0 lời gọi xem trước mà không đối chứng dương. | Bộ lắng nghe khớp sai đường dẫn, luôn đếm 0. | Sau gon.xlsx kiểm đúng 1 lời gọi, ghim thông điệp. | fixed: E3 thêm đối chứng dương «preview call counter» |
