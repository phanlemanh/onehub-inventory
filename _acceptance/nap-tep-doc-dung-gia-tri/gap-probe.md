---
slug: nap-tep-doc-dung-gia-tri
at: 2026-12-17T00:47:20Z
verdict: findings
p0: 2
p1: 3
p2: 0
---
## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Số có một nhóm chấm ba chữ số: ngoại lệ ở cột diện tích không có trong hợp đồng, sổ ghi máy tự quyết, «4.650» ở cột giá chưa có kết quả | Diện tích «10.500» thành 10,5 m² mà không hỏi; chủ kho duyệt AC-4 tưởng mọi số hai nghĩa đều được hỏi | E1 ghim «9.500», «10.500», «75.125» và «4.650» ở hai loại cột giá | Đã sửa: bỏ ngoại lệ, thành câu hỏi trên thẻ; AC-1, AC-4, E1 ghi rõ từng ca |
| P0 | design | Căn cứ bỏ design-pass là câu «chỉ thêm dấu», trong khi màn thêm câu chọn dòng, dòng gộp, dòng lý do và dòng tổng | Chủ kho ký vì tưởng màn chỉ thêm dấu, ảnh đầu tiên chỉ có sau khi làm xong | Thiết kế liệt phần màn mới và phác cả hai bước, có ca ba dòng | Đã sửa: dòng bỏ thành câu hỏi trên thẻ, thiết kế thêm bản phác Xem trước và ca ba dòng |
| P1 | design | Ngày hôm nay quyết định năm của ngày thiếu năm nhưng không được ghim | Mở lần nhập 23:50 ngày 31/12, lô sau ghi 00:10: «07/05» đổi năm giữa hai lô | E6 tiêm đồng hồ qua giao thừa; E1 thêm ngày xác nhận đúng hôm nay | Đã sửa: ghim readOn cùng cột; phần múi giờ không phải lỗi, store.ts đã tính theo giờ Việt Nam |
| P1 | evals | E4 chỉ thả một dạng số điện thoại; thiết kế nói dòng trùng giữ chữ gốc, ngược với AC-5 | Số 9 chữ số, +84 hay ghi chú của dòng không lấy nằm nguyên trong bản ghi lần nhập mà bài vẫn xanh | E4 thả đủ năm dạng, thêm dòng trùng không lấy và dòng hỏng mã căn, quét theo 9 chữ số cuối | Đã sửa: E4, AC-5 và thiết kế mục 4 |
| P1 | contract | Ngưỡng của ô cơ hội ghi «một căn hai tin», hợp đồng đo «một căn một tin» mà không nói ra | Chủ kho ký tưởng ngưỡng gốc đã được bảo đảm | Mục Đường đo ghi thẳng chỗ lệch và các bài phải viết lại nếu chọn hai tin | Đã sửa: Đường đo ghi chỗ lệch, chờ câu trả lời ở Cổng Phạm vi |
