---
slug: nap-tep-cot-la-cho-bam-giu
at: 2026-12-31T11:30:00Z
verdict: findings
p0: 1
p1: 5
p2: 2
---

## Findings

Dãy C phản biện thẻ phạm vi và tự soát hợp đồng với mã; không phải một tác tử độc lập.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Xử lý |
| --- | --- | --- | --- | --- |
| P0 | thẻ phạm vi | Cột chờ mang dấu hỏi vẫn Áp được | Tên chủ nhà nằm nguyên văn ở bản ghi lần nạp | fixed: dấu chặn, máy chủ từ chối mở (AC-1, AC-4) |
| P1 | thẻ phạm vi | Cột vượt trần 20 giữ nguyên văn mà không ai bấm | Sàn đủ 20 trường, cột «Người bán» vẫn được lưu | fixed: AC-1 |
| P1 | thẻ phạm vi | Cột thứ ba cùng tên trong tệp đứng ngoài mọi nhánh | Ba cột «Lưu ý», cột thứ ba bị giữ nguyên văn | fixed: AC-1 |
| P1 | thẻ phạm vi | Lần nạp mở trước lúc lên bản ghi tiếp theo cột đã ghim | Đợt cuối vẫn sinh trường không ai bấm | fixed: 409 table-changed (AC-1) |
| P1 | contract | Ô có tên người thành danh sách lựa chọn | Giữ «Phụ trách» thì tên người thành lựa chọn của sàn | fixed: AC-11 |
| P1 | màn | Nút «Tiếp» đếm cột chờ hai lần | Bốn câu mà nút ghi 8 | fixed: bài màn bắt được lúc viết, có bản phá |
| P2 | contract | Cột đang hỏi trường chuẩn mà bỏ qua | Chữ gốc vẫn ở bản ghi lần nạp | nêu ở Known limits |
| P2 | contract | Chương trình khác gửi sẵn lựa chọn giữ | Máy chủ coi là đã bấm | nêu ở Known limits |
