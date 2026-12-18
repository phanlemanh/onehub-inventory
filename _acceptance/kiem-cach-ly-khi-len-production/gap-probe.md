---
slug: kiem-cach-ly-khi-len-production
at: 2026-12-18T06:10:00Z
verdict: findings
p0: 1
p1: 2
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design (sổ S1, dòng -5) | Câu trích nguồn mục-tiêu chỉ kể một nguyên nhân đỏ ở bản thử, không quyết chặn hay cảnh báo trên production | Người duyệt tưởng mục tiêu đã quyết; bộ kiểm đỏ oan chặn mọi lượt lên production mà chủ kho chưa chấp nhận giá | Căn cứ quyết được, hoặc đưa thành câu hỏi | Đã sửa: dòng mới thay dòng -5, thành câu hỏi chi-nguoi (chon-cach-lam) với khuyến nghị «chặn»; lên thẻ thành Hỏi-1 |
| P1 | contract AC-6 · evals E3, E6 | Không đối chứng dương cho đường đỏ in lại chuỗi kết nối | psql in LOGIN_DATABASE_URL khi lỗi, mật khẩu lộ ra nhật ký job, eval vẫn xanh | Ca đỏ bộ kiểm in hai chuỗi, markerLeak null; bỏ redact thì đỏ | Đã sửa: AC-6 mở rộng; ca «E6 · <env>: bộ kiểm in lại hai chuỗi kết nối…» thêm vào deploy.test.ts; chiều đỏ đã chạy (bỏ redact → 2 ca đỏ «giá trị của MIGRATE_DATABASE_URL lộ ra»). Mật khẩu chỉ chữ và số nên dạng mã hoá URL trùng dạng thô |
| P1 | design · contract AC-2 · evals | Tính chỉ đọc của bộ thật chỉ là lời khẳng định | Ca phiên đăng nhập ghi lên cơ sở thật; mọi eval giả vẫn xanh | Chạy cach-ly-dich.sh thật trên Postgres làn, đếm trước bằng sau | Đã sửa: AC-8 + E8 dùng lại phép đo hàng 22 (executors.script.cach_ly_dich: đếm cơ sở và dòng mọi bảng trước = sau, ba bản phá) |
| P2 | contract Context · design | Con số «30 bảng, ba ca đạt» không có tệp bằng chứng; không ghi cách gỡ nếu lượt đầu đỏ oan | Người duyệt duyệt trên con số không kiểm lại được | evidence/ + Known limits | Đã sửa: evidence/kiem-truoc-production.md (câu hỏi và kết quả, không dữ liệu cá nhân); Known limits (3) trỏ hàng cach-ly của «Đỏ thì làm gì» |
