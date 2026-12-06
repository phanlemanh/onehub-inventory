---
slug: e2e-main-only
at: 2026-12-01T09:47:00Z
verdict: findings
p0: 0
p1: 2
p2: 3
---

# Gap-probe: e2e-main-only

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | E5 chỉ đọc cấu hình và tìm chuỗi «playwright test»; không đọc tệp cấu hình Playwright, nên không chứng bộ ở máy bằng bộ CI từng chạy | Cấu hình Playwright lọc bài theo biến CI; ở máy chạy một phần, E5 vẫn xanh | Đọc playwright.config.ts, ghim không grep, testIgnore, shard, biến CI; ca đỏ có thông điệp ghim | fixed: E5 đọc playwright.config.ts và đỏ khi có bộ lọc theo môi trường; ca hai chiều thứ 18 (bản sao thêm grepInvert theo CI đỏ với «E5 HONG: playwright.config.ts loc bai: grep, env.CI»); phần so số bài với lượt CI: deferred — CI không còn chạy e2e trên PR |
| P1 | contract | Trục Coverage «lượt main sau gộp» gán cho AC-1 nhưng không AC nào đo việc e2e đỏ trên main có người thấy | e2e đỏ trên main, check vẫn xanh, lỗi Linux trôi qua nhiều hàng | Sửa Coverage hoặc thêm AC đo bên đọc | fixed: Coverage ghi «lượt main: chưa có AC»; Notes nêu check trên main không chờ e2e, ai đọc lượt push đầu tiên, và vòng này không đo bên đọc — lên thẻ cho người duyệt |
| P2 | contract | AC-4, AC-7 đi qua GitHub mà không mang nhãn (cross-layer) | Người ký không biết kết quả phụ thuộc quyền gh và lượt CI đã xong | Gắn (cross-layer), ghim thông điệp hết giờ chờ | rejected: (cross-layer) của kit là AC đi qua giao diện tới backend; hai AC này chỉ đọc GitHub. E7 đã in đầu lượt đọc được và có thông điệp đỏ riêng khi hết giờ chờ («chua co luot CI xong cho …») |
| P2 | design | Luật nhánh đã bỏ e2e trước Cổng Phạm vi mà sổ không ghi, không có lối lùi | Chủ kho từ chối PR, luật nhánh vẫn thiếu e2e | Dòng sổ nêu ai đổi, lối lùi, người giữ | fixed: dòng sổ d-20261201T094823Z-15 và Notes của hợp đồng — PR không gộp thì phiên giám sát đặt lại e2e |
| P2 | design | Dòng máy quyết «chấm sau khi làm» dùng căn cứ một-lối mà lối kia chỉ đắt hơn, không chết | Chủ kho ký mà không biết thứ tự code trước, phạm vi sau đã được máy quyết | Đổi thành câu chỉ-người | fixed: thành Hỏi-3 (dòng d-20261201T094801Z-11 thay d-20261201T094510Z-3) |
