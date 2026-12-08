---
verdict: findings
p0: 1
p1: 1
p2: 2
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Bản thiết kế và sổ lệch nhau về lối nào trình người: thiết kế nói «một trang gộp» trình ở Hỏi-1 và «nhóm chọn một» không trình; sổ ghi ngược (d-3 máy quyết bằng ghi chú của sổ IA-1, d-7 hỏi người về nút hay nhóm chọn một). | Thẻ hỏi chủ kho một lối thiết kế đã bỏ, lối thiết kế hứa trình thì không hiện. | Mỗi «Trình ở Hỏi-n» của thiết kế khớp một dòng sổ `chi-nguoi`, và ngược lại. | Đã sửa: dòng sổ mới d-20261207T224819Z-16 thay d-3, căn cứ là lời chủ kho duyệt lối A 04/12 («Duyệt cả theo khuyên», opportunity.md); thiết kế nay ghi «một trang gộp: không trình, lối A đã chốt» và «nhóm chọn một: trình bằng ảnh ở Hỏi-1». |
| P1 | evals | E5 hỏi «ba trang cùng dáng» và «không bị cắt ở 360» mà không có ảnh Giao diện và ảnh tên dài. | Khối hàng làm Giao diện lệch dáng, hay tên dài bị cắt, mà người chấm không thấy. | E5 có ảnh giao-dien và ảnh tên dài 60 ký tự, mỗi điểm nêu tên ảnh. | Đã sửa: E5 chụp thêm giao-dien (từ E2) và ten-dai-ho-so, ten-dai-cac-san (từ E4); câu hỏi đòi tên ảnh cho từng điểm. |
| P2 | evals | «Phiên chưa chọn sàn» và «danh sách rỗng» của AC-6 chỉ đo bằng dữ liệu viết tay. | Bản thật ở trạng thái ấy cho khác bài đơn vị. | Đo trên Postgres, hoặc ghi ra trạng thái không tới được. | Đã sửa: E2 thêm ca [Tên] Hai Sàn đăng nhập chưa chọn sàn rồi mở thẳng /settings/companies. Danh sách rỗng chỉ tới được khi người bị gỡ khỏi sàn cuối cùng lúc phiên còn sống — E2 dựng đúng ca ấy; ghi ở Coverage của hợp đồng. |
| P2 | design | Vùng tệp của câu hỏi d-11 (Hồ sơ đầu nhóm) và d-12 (nhãn) thiếu tệp mà lời đáp đổi. | Dựng trước khi chủ kho đáp, rồi phải gỡ mà không lưới nào báo. | Vùng của câu hỏi gồm tệp nó đổi. | Ghi nhận, không sửa: vùng tệp do giám sát cấp (G-0712-67) đã gồm `nav.ts`, `settings/**`, `ontology/labels.yaml`; `next.config.ts` và `layout.tsx` chỉ chạm khi chủ kho chọn Hồ sơ đứng đầu. Mã dựng trước cổng là bản để chụp ảnh lối; chủ kho chọn khác thì đổi theo trước S3. |
