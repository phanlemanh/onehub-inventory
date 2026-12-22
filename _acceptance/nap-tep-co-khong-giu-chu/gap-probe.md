---
slug: nap-tep-co-khong-giu-chu
at: 2026-12-21T16:40:00Z
verdict: findings
p0: 1
p1: 3
p2: 1
claims_input: ok
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Dòng sổ «bỏ design-pass» (d-20261221T161843Z-4) ghi nguồn một-lối, trong khi hợp đồng vẫn coi việc chạy design-pass ngắn là một lối sống. | Chủ kho duyệt cách hiện ô có/không chỉ bằng chữ, rồi thấy màn lần đầu ở E6 sau khi mã đã viết. Cách hiện không hợp ý thì tốn thêm một vòng. | Chạy design-pass ngắn trước Cổng Phạm vi, hoặc đưa lựa chọn thành câu hỏi cho người ở Cổng Phạm vi. | human-gate1: thành Hỏi-3 (d-20261221T162202Z-11, supersedes d-20261221T161843Z-4), Notes hợp đồng sửa theo |
| P1 | contract | Luật chữ trùng tên trường không ghim ô vừa có chữ trùng tên trường vừa có chữ khác («có 2 ảnh» ở trường «Có ảnh»). | Mã tách từng chữ: «ảnh» rơi vào nơi chữ tên trường, ghi chú chỉ còn «2». E2 vẫn xanh. | Ghim luật bằng chữ; thêm hàng «có 2 ảnh» → ghi chú «2 ảnh» vào E1; thêm assert quan hệ vào E2. | fixed: AC-1, AC-2 ghim luật «mọi chữ đều có trong tên trường, không thì cả đuôi vào ghi chú»; E1 thêm hàng và đáp án; E2 thêm assert quan hệ kèm chiều đỏ |
| P1 | contract | Trục «chữ khác trước từ có/không» và «không có từ có/không» không có AC nói ô đi đâu. | Mã hiểu «có từ có/không» là chứa: ô «chủ k nghe máy, có» đọc ra không vì chữ «k», giá trị đoán sai ghi vào tin. | Thêm vế vào AC-3; E1 ghim đáp án cho các ô ấy, kèm chiều đỏ. | fixed: AC-3 thêm vế «không tách, hỏi wrong-kind, không đoán từ chữ giữa ô»; E1 có đáp án viết trước và chiều đỏ |
| P1 | evals | Dữ liệu người chỉ đo ở bản xem trước (E4); ma trận DB hai lô (E3) không có trục dữ liệu người. | Lô cuối bỏ kiểm holdsPersonalData ở nhánh yes-no: số điện thoại vào ghi chú của tin trong DB, E4 vẫn xanh. | Thêm trục dữ liệu người vào E3 ở hai lô và hai loại trường; AC-6 gắn (cross-layer). | fixed: AC-6 gắn (cross-layer); E3 thêm trục dữ liệu người; thêm E4b (backend-effect) cho AC-6 kèm chiều đỏ ở lô cuối |
| P2 | evals | `paths` của E5 thiếu tệp tách ô và table.ts. | Một lượt sửa ở split-cell.ts làm kiểu khác bỏ đuôi chữ, E5 được mang sang nên không bắt. | Mở `paths` của E5 ra src/modules/imports/**. | fixed: `paths` của E5 = src/modules/imports/** |
