---
slug: ghep-cot-noi-ro-ly-do-chan
at: 2026-12-13T01:18:27Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ «sàn đủ 20 thì chỉ có Bỏ cột» ghi một-lối trong khi lối khác còn sống; kết cục ấy trái lời đã ký «cột cũ về nhóm trường riêng» [vong-doi-them-do-he-thong#F2] | Sàn đủ 20 trường, người nạp lấy giá từ «Giá gốc»: chữ của «Giá chào» không vào hệ thống, chủ kho duyệt cổng mà không được báo | Đưa thành câu hỏi có khuyến nghị, giá và ảnh | human-gate1: Hỏi-3, dòng sổ mới thay dòng cũ; AC-4, thiết kế và Out of scope viết theo khuyến nghị; ảnh hai lối ở evidence/cong-pham-vi |
| P0 | design | Hai dòng ghi mục-tiêu mà câu trích chỉ liên quan: chữ «chủ nhà của căn», và cột bị chặn rời nhóm thành dòng [vong-doi-them-do-he-thong#F1] | Câu đã ký «4 cột hồ sơ chủ nhà» đổi chữ mà thẻ trình như luật buộc | Chữ thành câu hỏi; dòng «Chặn» có căn cứ quyết được | human-gate1 + fixed: chữ là Hỏi-2; dòng «Chặn» trỏ câu quyết được của thiết kế đã duyệt ở NT-B («dòng vàng với câu lý do và nút trả lời một chạm; «Còn N câu»») |
| P1 | evals | Chỗ nối từ màn tới dữ liệu không được đo bằng quan hệ; AC-4 và AC-5 thiếu tag cross-layer; nút «Giữ với tên …» chưa bấm trên ứng dụng thật | Màn gửi nhầm tên giữa hai cột «Lưu ý»; mọi bài vẫn xanh mà dữ liệu nằm sai trường | E4 đọc SQL từng dòng × từng cột; đếm tin và trường quanh lần bấm Áp bị chặn; ca và ảnh của nút giữ tên khác | fixed: E4 ca (1), (2) đọc SQL, ca (3) mới; E2 ca (10) so thân lời Áp; ảnh mới ở E7; tag và E12 cho AC-5. AC-3 không gắn tag: nó nói về điều màn hiện, không ghi gì |
| P1 | evals | Trần 20 chỉ đo một ca; thiếu 19 + 2, trùng trường × đủ 20, hai lối giữ khác × đủ 20, tên trống, tên quá dài | Hai cột một trường đang dùng ở sàn đủ 20: bấm «Giữ với tên …» lại bị chặn, trái AC-4 | Ca cho từng ô, số ca bằng số ô | fixed: E1 có 17 ca, E2 có 10 ca và luật «không nút nào dẫn tới một lần chặn nữa»; bản nháp mã sửa đúng kịch bản này; câu lý do nói «tính cả cột mới của tệp này» |
| P1 | evals | E6, E11 tuyên chiều đỏ mà không lệnh nào sinh ra [ghi-cuoc-goi#F1] | 422 đến từ thân sai khuôn, không phải từ luật; bài vẫn xanh khi nhánh từ chối bị gỡ | Lệnh phá thử trên cây tạm, số cặp viết trước; so mã lý do | fixed: E13 chín cặp phá trên cây tạm; E3 ca (c), (d) so đúng cột và lý do, có đối chứng 200. E5 quét thêm thư mục màn |
