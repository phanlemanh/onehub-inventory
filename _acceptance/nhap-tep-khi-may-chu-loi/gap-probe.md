---
slug: nhap-tep-khi-may-chu-loi
at: 2026-12-04T11:40:00Z
verdict: findings
p0: 2
p1: 1
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Hai câu lỗi người dùng đọc, kèm lời hứa giữ tệp, ghi là máy quyết; câu trích của design/language.md chỉ cho khuôn ba phần, và câu lỗi là danh sách đóng do người soát [wiki-index-member-owner#F1] | Chủ kho không được hỏi chữ ở Cổng Phạm vi, danh sách câu lỗi đóng nới thêm hai câu không ai soát | Dòng chi-nguoi thay d-5, khuyến nghị giữ bản nháp | human-gate1: dòng d-20261204T110210Z-11 (chi-nguoi, supersedes d-5) lên thẻ thành câu hỏi |
| P0 | design | Chỗ đặt câu lỗi (tại ô chọn hay băng trên đầu bước) ghi là máy quyết; câu trích của ô cơ hội không quyết được, lối băng lỗi vẫn sống; d-7 nói không có lựa chọn thẩm mỹ, mâu thuẫn d-3 [ledger-checks-0412#F2] | Cổng Phạm vi duyệt chỗ đặt bằng chữ; chủ kho chỉ thấy ở Cổng Bằng chứng, đổi ý thì sửa mã và chụp lại | Dòng chi-nguoi kèm hai ảnh đặt cạnh nhau | human-gate1: dòng d-20261204T110210Z-10 (chi-nguoi, supersedes d-3) kèm hai ảnh lối A, lối B ở 1024 px; d-20261204T110210Z-12 thay d-7 |
| P1 | evals | AC-3 hứa giữ các bước đã làm nhưng E1 chỉ kiểm số dấu mặc định | Bản dựng lại bước khi Thử lại xoá dòng đã bỏ mà E1, E2 vẫn xanh | Bỏ một dòng trước khi lỗi, kiểm sau Thử lại và trong thân gói ghi | fixed: E1 ca AC-3 bỏ dòng 1 trước, kiểm nút vẫn «Lấy lại dòng» và choices.skipRows [0] trong thân gói ghi; AC-3 nêu thêm dòng đã bỏ |
| P2 | evals | Quan hệ «ghi cho đúng Đầu chủ đã chọn» đo khi chỉ một ứng viên; E2 không ghim tập căn khác rỗng; AC-5 thiếu nhãn cross-layer | Mã luôn gửi người đầu danh sách vẫn qua | Hai Đầu chủ, chọn người thứ hai; tập căn không rỗng | fixed: E1 trả hai Đầu chủ, chọn người thứ hai (u2); E2 so đúng tập email với sàn đã dọn; AC-5 thêm (cross-layer). deferred: E2 vẫn một Đầu chủ trong dữ liệu mẫu của tệp spec (thêm người thứ hai đổi các ca khác của hàng 11) |
| P2 | design | Trạng thái đang tải lại sau Thử lại không có trong bảng, AC hay ảnh | Ô chọn rỗng hiện lúc tải mà không phép đo nào đỏ | Dòng ST đang tải, AC-4 nói rõ, E1 kiểm lúc treo | fixed: thêm ST-nhap-tep-dau-chu-dang-tai; AC-4 nêu câu cũ giữ, nút tạm tắt, không ô chọn rỗng; E1 kiểm không combobox và nút disabled khi lời gọi treo |
