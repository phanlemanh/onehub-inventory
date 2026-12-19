---
slug: bang-hang-ma-can-tron
at: 2026-12-18T03:15:20Z
verdict: findings
p0: 2
p1: 3
p2: 0
claims_input: ok
---
# Phản biện context sạch — bang-hang-ma-can-tron

Một tác tử tươi đọc design.md, contract.md, evals.yaml, decisions.jsonl, opportunity.md, design-pass.md và bài học từ
hồ sơ trước; soát riêng những chỗ máy suy ngoài bản thử chủ kho đã chốt.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Luật bỏ toà giả định mã luôn dựng trên mã toà; sai với mã riêng của sàn (Hỏi-1) và số trần (Hỏi-2 lối khác) | Căn mang mã riêng «A-0501» hiện thẻ «A-0501 / dự án», mất toà; E4 vẫn xanh | E4 thêm hai dòng có đối chứng, thông điệp ghim 'building dropped from code without building' | fixed: một luật theo chữ trong ô (dòng sổ mới thay d-8), AC-6 và E4 thêm hai dòng |
| P0 | design | Đổi chữ trong trường mà góc nhìn cũ đang lọc làm lọc số ngắn ra rộng hơn; là cân giá trị nhưng sổ ghi máy quyết | Góc nhìn «Căn: 01» nay ra thêm mọi căn toà S1.01; E3, E5 chỉ thử «0501» nên vẫn xanh | E3 thêm ca «01» viết trước theo lối đã ký, thông điệp ghim 'old view widened' | human-gate1: thành Hỏi-3 kèm ảnh hoi3-loc-01-1440.jpg; E3 thêm ca «01» |
| P1 | contract | Hợp đồng viết cứng lối máy khuyên của Hỏi-1, Hỏi-2; không có nhánh khi chủ kho chọn lối khác | Chủ kho chọn «như bản thử», hợp đồng đã duyệt vẫn đòi căn hộ trọn mã | Mỗi Hỏi ghi AC và eval đổi theo từng lối | fixed: mục Notes «Nhánh theo câu trả lời» cho Hỏi-1, Hỏi-2, Hỏi-3 |
| P1 | design | Mã sàn gõ tự do không có trần bề rộng; «không cắt» và «Về tay trong 1440» không cùng đúng | Mã sàn 26 ký tự đẩy Về tay ra ngoài hoặc bị cắt, E6 vẫn xanh trên sàn mẫu | E6 thêm dòng mã dài ở cuối vùng, cuộn tới rồi đo | fixed: trần 14 ký tự theo luật «Chữ dài» (dòng sổ mới), AC-7 và E6 sửa theo |
| P1 | evals | Tìm bằng mã gốc của căn mang mã riêng chỉ đo trên dòng viết tay | readInventory bỏ mất mã gốc, ⌘K gõ «S1.03-0501» không ra mà E3 xanh | E1 khẳng định dòng mang mã gốc; E3 dựng từ kết quả E1; E5 thêm ca ⌘K | fixed: E1, E3, E5 sửa theo |
