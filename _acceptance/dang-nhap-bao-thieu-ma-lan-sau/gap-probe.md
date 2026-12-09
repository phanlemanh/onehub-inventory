---
slug: dang-nhap-bao-thieu-ma-lan-sau
at: 2026-12-03T09:25:00Z
verdict: findings
p0: 0
p1: 1
p2: 4
claims_input: skipped
---

# Phản biện context sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract | Lối «Dùng email khác» ở màn «chưa thuộc sàn» không có AC hay eval; dòng sổ bỏ quét độ phủ đếm hai lối | Bấm thiếu, gõ đủ, rơi vào màn chưa thuộc sàn, đổi email, bước mã mới hiện sẵn câu đỏ | Thêm AC-4 và một ca E1 đỏ trên ecb95919 | fixed: AC-4, ca E1 «AC-4: from the no-company screen», dòng sổ mới thay dòng đếm hai lối |
| P2 | evals | Gửi mã mới lỗi chỉ thử máy chủ 500, không thử quá số lần | Nhánh quá số lần xoá cờ hay ô mà E1 vẫn xanh | Thêm ca 429 rate-limited vào E1 | fixed: ca «a resend refused for too many tries» |
| P2 | evals | E2 không đo mã dùng để vào là mã của lần gửi sau | Bài lấy nhầm thư mã cũ mà vẫn vào được | Ghi hai mã, đòi khác nhau và số thư tăng | fixed: E2 đòi số thư tăng một và mã mới khác mã đầu |
| P2 | evals | E3 chỉ có ảnh sau, không thấy tiền đề câu đỏ đã hiện | Ảnh một bước mã mở lần đầu cũng qua E3 | Cặp ảnh trước và sau cùng lượt | fixed: E2 chụp ảnh trước (câu đỏ) và sau cho mỗi lối; E3 chấm cả cặp |
| P2 | contract | Ô lỗi của trục Coverage không đo ở trình duyệt | Câu đỏ và báo lỗi chồng nhau ở 360 px | Thêm ca lỗi ở E2 hoặc sửa trục | deferred: trục Coverage sửa cho đúng phần đã đo; dòng descope «ô lỗi chỉ ở lớp mã» |
