---
slug: loi-dua-ban-noi-dung-loi-goc
at: 2026-12-08T14:02:00Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

# Phản biện context sạch — loi-dua-ban-noi-dung-loi-goc

Tác tử tươi chỉ đọc design.md, contract.md, evals.yaml, decisions.jsonl, opportunity.md và tệp bài học từ hồ sơ trước.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Ô cơ hội viết «lượt đỏ thì dòng cuối nói lỗi gốc»; hợp đồng tự đọc thành «dòng đỏ», máy quyết ở d-…-8 với lối khác chưa chết | Người chỉ đọc dòng DỪNG cuối vẫn không thấy lỗi gốc mà E5 xanh | Đưa thành câu Hỏi ở Cổng Phạm vi | human-gate1: Hỏi-1 (dòng sổ d-20261208T140315Z-12 thay d-…-8); hợp đồng AC-5 và bảng Đường đo ghi «chờ Hỏi-1» |
| P0 | design | 28P01 là mã duy nhất của sai mật khẩu chưa có căn cứ qua bộ gom; hàng sổ tay khẳng định lỗi khác không phải mật khẩu | Bộ gom trả mã khác khi sai mật khẩu, sổ tay bảo không xoay, người vận hành đi kiểm mạng sai chỗ | Bỏ lời khẳng định; ghi rõ ngoài vùng đo | fixed: dòng d-20261208T140316Z-13 thay d-…-5; nhãn 28P01 chỉ là gợi ý, lý do in nguyên văn; hàng sổ tay ca lỗi khác bảo đọc lý do và chỉ làm như ca mật khẩu khi lý do nhắc xác thực; Out of scope thêm «không đo qua bộ gom thật» |
| P1 | evals | E1, E2, E5 đo bằng chuỗi vắng mặt, phân biệt hoa thường; design lại chứa «không đợi, không xoay» | Sổ tay đúng thiết kế làm bài đỏ; hàng cách ly ghi «đợi» thường vẫn xanh | Đo theo mệnh đề, không phân biệt hoa thường, kèm bản phá | fixed: «câu dặn» = vế mở đầu bằng đợi · chạy lại · xoay mà không có «không» ngay trước; thêm bản phá «đợi năm phút» chữ thường và «không xoay» → «xoay» |
| P1 | evals | E2 quét lớp bằng bốn lý do gõ tay, không chạy lượt đưa bản | Mô-đun sức khoẻ thêm lý do thứ năm hay trả lý do rỗng mà E2 vẫn xanh | Rút tập từ mô-đun, lấy dòng đỏ từ lượt thật, thêm ca rỗng | fixed: health.ts xuất VAI_LY_DO; health.test đòi mọi lý do thuộc tập; E2 chạy một lượt make deploy cho mỗi lý do cộng lý do rỗng; paths thêm len-ban.mjs |
| P2 | evals | E8 «không chứa mật khẩu» không có đối chứng dương; E6 không quét dạng mã hoá phần trăm | Bỏ redact mà E8 vẫn xanh; mật khẩu mã hoá phần trăm lọt nhật ký | Bỏ phép ấy khỏi E8; E6 quét thêm dạng mã hoá, có đối chứng dương | fixed: E8 ghi «che khoá đo ở E6»; E6 thêm encodeURIComponent(LOGIN_DB_PASSWORD) và đối chứng dương không qua redact |
