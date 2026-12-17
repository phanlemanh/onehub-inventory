---
slug: gan-can-tra-mot-tin
at: 2026-12-17T10:34:49Z
verdict: findings
p0: 1
p1: 3
p2: 1
claims_input: ok
---

# Gap-probe: gan-can-tra-mot-tin

Một tác tử mới đọc đúng sáu tệp (thiết kế, hợp đồng, eval, sổ quyết định, bài học từ hồ sơ trước, ô cơ hội), không đọc mã
và không thấy cuộc trao đổi.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | evals | Chiều đỏ của phép đếm chưa có: ở lượt đo 1 luật cũ cũng chỉ hỏi 3 lần; thiết kế nói nguyên nhân như đã chắc | Duyệt xong mới thấy bản phá không đỏ, E1 trượt hoặc xanh mà không chứng gì | Lượt đo 2 có số trước khi ký; điểm dừng nằm trong hợp đồng | human-gate1: thiết kế tách điều đã thấy với điều suy ra; hợp đồng có mục «Điểm dừng trước khi viết migration»; lượt đo 2 không chậm, chờ số của lượt đo 3 |
| P1 | contract | AC-2 đòi mọi luật trong khi bảng rà có luật cùng dạng không sửa; E1 dò chữ | Luật viết bằng JOIN lọt qua; hoặc AC-2 phải nới sau khi ký | Cột «tra bảng nào»; đọc pg_depend | fixed: đã tra, trong các luật thêm chỉ hai luật gắn căn tra bảng tin; AC-2, E1 phần (b), bảng rà |
| P1 | contract | Hai vế của AC-4 không có phép đo | 053 đổi lỡ một luật thứ ba mà E2 vẫn xanh | Chụp mọi luật trước và sau, từ 048 và từ 052 | fixed: E1 phần (d), kèm ca đổi tay một luật thứ ba |
| P1 | evals | Không có ca tin của sàn khác; bản phá quyền chỉ nêu một bảng | Người hai sàn gắn căn vào tin ở sàn kia mà bảng đáp án không có ô ấy | Thêm loại tin, đối chứng dương, bản phá cả hai bảng | fixed: AC-3, trục Coverage, E1 phần (c), bản phá gan-can-khong-xet-san |
| P2 | contract | Câu hỏi của ngưỡng rộng hơn thứ được đo; số dòng đọc không có dòng sổ; E4 không cho biết cả lượt nạp hỏi bao nhiêu lần | Chủ kho ký vì tưởng hết hẳn chậm | Thu câu hỏi; dòng descope; số cả lượt nạp | fixed: ô cơ hội, dòng sổ d-20261217T103449Z-7, mục Đường đo hẹn đo một lần cả lượt nạp |
