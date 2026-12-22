---
slug: nhan-can-va-doi-nguoi-giu
at: 2026-12-18T11:40:00Z
verdict: findings
p0: 1
p1: 3
p2: 1
claims_input: ok
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Dòng sổ cắt bốn việc (lọc hay cột «Người giữ», Đầu chủ tự trả căn, nhận hay đổi nhiều căn, Nhật ký quản trị) ghi máy quyết theo nguồn mục-tiêu, nhưng câu trích của ô cơ hội giao phần vượt mức tối thiểu cho Cổng Phạm vi; Out of scope gán Nhật ký quản trị cho Hỏi-3 trong khi Hỏi-3 chỉ nói Lịch sử của căn [so-do-bo-nguoi-da-khoa#F1] | Chủ kho ký Gate 1 tưởng sáu câu Hỏi đã gồm mọi lần cắt; ra mắt 21/12 Đầu chủ không tìm được căn chưa ai giữ ngoài mở từng hồ sơ, số lần «Nhận căn» gần 0 mà không ai đã chọn kết cục ấy | Đổi dòng cắt sang nguồn chỉ-người có khuyến nghị và lối khác, đưa lên thẻ; sửa nhãn «theo Hỏi-3» | human-gate1: thành Hỏi-7 (dòng sổ mới supersedes d-20261218T112330Z-11, khuyên cắt cả bốn và mở ngay hàng lọc «Chưa ai giữ»); Out of scope sửa nhãn sang Hỏi-7 |
| P1 | evals | Màn người dùng thấy (nút «Nhận căn», hộp đổi người giữ, ngăn dưới đáy, sáng và tối) không có eval ui-check nào | Ở 360 tối ô Select trong ngăn dưới đáy bị che hay nút lệch khuôn đáy, E11 vẫn xanh vì chỉ kiểm câu chữ, tràn chữ và axe | Một eval ui-check với ảnh 360 và 1440, sáng và tối, câu hỏi cụ thể | fixed: thêm E16 (ui-check, ui-observed, phủ AC-1 và AC-3) chụp đáy trước và sau khi nhận và hộp đổi người giữ ở 1440 và 360, sáng và tối |
| P1 | evals | E2 chỉ đo vế phủ định sau khi nhận; đối chứng K, T, S xếp sau lần nhận nên tự mâu thuẫn | Cờ người giữ phía trang cũ làm đáy của P trống hẳn mà E2 vẫn xanh; đối chứng chạy đúng thứ tự viết thì đỏ dù sản phẩm đúng | Assert dương ghim nút việc của người giữ; đối chứng chạy trước lần nhận | fixed: AC-1 và E2 thêm vế dương (đáy của P có nút việc của người giữ theo trạng thái X, cả sau tải lại); đối chứng K, T, S ghi rõ chạy trước lần nhận |
| P1 | design | Bốn ca biên của hộp đổi (người nhận bị khoá, không còn là Đầu chủ, căn đóng hay bị xoá, sàn hết Đầu chủ) không có dòng trạng thái, câu chữ hay eval; Coverage trỏ E10 thay vì E11 | T chọn Q, Q bị khoá xen giữa, API trả recipient-locked mà màn hiện câu chung của việc nhận hay không hiện gì, không eval bắt được | Dòng trạng thái, câu cho từng mã, Then trong AC-3, ca trình duyệt trong E6; sửa Coverage | fixed: thêm ST-inventory-doi-nguoi-giu-tu-choi và ST-inventory-doi-nguoi-giu-het-dau-chu với câu cho từng mã; AC-3 thêm When/Then; E6 thêm ca doi-nguoi-giu-tu-choi và het-dau-chu ghim từng câu; E11 đếm sáu trạng thái; Coverage trỏ E11 và E16 |
| P2 | evals | Bản phá thử pha-thu-khong-khoa-dong chỉ ghi «bỏ for update» nên đỏ hay không tuỳ cách viết; E5 dùng người R2 không có trong danh sách người | Bản dựng an toàn dùng update có điều kiện, bỏ for update vẫn đúng nên bản phá xanh và E3 đỏ dù sản phẩm đúng | Thân hàm hỏng định sẵn; thay R2 | fixed: bản phá thử thành thân hỏng định sẵn (đọc không khoá, pg_sleep, update không điều kiện); E5 thay R2 bằng P |
