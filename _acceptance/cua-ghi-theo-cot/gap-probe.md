---
slug: cua-ghi-theo-cot
at: 2026-12-04T14:37:04Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ d-…-3 ghi «một lối» cho khuôn một cột mỗi cửa, nhưng lối gom cột không chết vì lý do đã nêu | Chủ kho duyệt khuôn ontology mà không biết còn lối gom cột | Lối chết phải là ràng buộc kiểm lại được | fixed: dòng mới thay d-…-3, thành câu chỉ-người «chon-cach-lam» có khuyến nghị và lối khác; trợ lý quyết định mặc-ký theo khuyến nghị, chủ kho phủ quyết được ở Cổng Phạm vi |
| P0 | design | Dòng sổ d-…-4 trích mã migration không có tên thao tác và không chạm bảng của 015 | Hai cửa open bị khai sai thao tác mà không ai thấy trước lượt chấm | Câu trích phải tự quyết lựa chọn | fixed: thay bằng hai dòng — cửa upi trích câu giao của hàng 9f, hai cửa open trích luật thu hẹp sửa của 015 (cùng điều kiện updateListing với 013) |
| P1 | evals | Ca phá sàn khác chỉ nới luật sửa, trong khi UPDATE có WHERE còn qua luật đọc theo sàn | Bản phá vẫn ra 0 dòng, bài không bao giờ đỏ | Bản phá gỡ cả luật đọc và luật sửa theo sàn; in số dòng đổi được trên bản phá | fixed: ma trận ca phá nới cả listing_units_read và listing_units_update, bài in số dòng Y đổi được (phải là 1) trước khi khẳng định đỏ |
| P1 | evals | Phần API của E4, E5 chỉ đo phủ định (không 403, không 2xx) | Lỗi 500 hay phiên hỏng vẫn qua | Vai có quyền nhận 2xx và upi đổi; Y có đối chứng dương trên tin sàn B | fixed: E4 đòi 2xx và upi đổi sang căn đích (đọc bằng vai chủ) cho ĐC, ĐK, TN trên tin thật; E5 đòi Y 2xx trên tin sàn B, 404 trên tin sàn A |
| P2 | evals | Khuôn chưa có ca dương select, insert và ca âm references; hai chiều đỏ của E1, E2 chưa vào ma trận | Kiểm khuôn chỉ nhận update mà E1 vẫn xanh | Ma trận đủ trục quyền, thông điệp ghim tên thao tác | fixed: thêm dương select/insert, âm references, ghim «action 'updateListing'», thêm pha-thu-sinh-thieu-cot và pha-thu-bo-cua-upi |
