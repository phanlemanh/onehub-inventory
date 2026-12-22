---
schema_version: 1
slug: cham-cho-e2e-qua-30-phut
feature: Lượt chấm chờ bộ bài trình duyệt chung quá 30 phút mà vẫn ra phán quyết, để một lượt thôi mất trắng vì đồng hồ
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: CM-1
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng CM-1 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/cum-may-1.md#2c2c6ea822c1b1b3b663005afbba7dd745ec0a10` — chưa có trang: mã CM1
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Lượt chấm chờ bộ bài trình duyệt chung quá 30 phút mà vẫn ra phán quyết, để một lượt thôi mất trắng vì đồng hồ

Vì sao: Từ 09/12 tới 15/12 bộ bài trình duyệt chung chạy 79 lần ở 30 hồ sơ, 17 lần không ra phán quyết: 12 lần ghi quá mốc 30 phút, 5 lần ghi lệnh bị đẩy xuống nền sau 600 giây; ngày 15/12 cả hai lần chạy đều như vậy. Mỗi lần mất khoảng 30 phút khoá chấm mà không có kết quả. Bộ bài nay dài 30,6 phút trên máy chính. Kit 3.8.0 có khoá `feature_loop.suite_long_running`; kho đang ghim 3.7.0 và bản ấy bỏ qua khoá này mà không báo, nên hàng này làm sau khi hồ sơ `nang-kit-3-8-0` vào nhánh chính. 44 hồ sơ đang chữa tạm bằng một phép đo riêng gọi cùng lệnh. Chủ kho ngày 2026-12-16: «Có, khai ngay»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Khối `feature_loop` của cấu hình nghiệm thu khai số phút chờ cho khoá `executors.script.e2e`; tệp đối số lượt chấm sinh cho một hồ sơ có trường bộ bài dài của khoá ấy; một lượt chấm thật có bộ bài chạy quá 30 phút vẫn ra phán quyết; một tuần sau, đếm lại sổ chạy không còn dòng bộ bài trình duyệt nào «không chạy được» vì đồng hồ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Khối `feature_loop` của cấu hình nghiệm thu khai số phút chờ cho khoá `executors.script.e2e`; tệp đối số lượt chấm sinh cho một hồ sơ có trường bộ bài dài của khoá ấy; một lượt chấm thật có bộ bài chạy quá 30 phút vẫn ra phán quyết; một tuần sau, đếm lại sổ chạy không còn dòng bộ bài trình duyệt nào «không chạy được» vì đồng hồ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Khối `feature_loop` của cấu hình nghiệm thu khai số phút chờ cho khoá `executors.script.e2e`; tệp đối số lượt chấm sinh cho một hồ sơ có trường bộ bài dài của khoá ấy; một lượt chấm thật có bộ bài chạy quá 30 phút vẫn ra phán quyết; một tuần sau, đếm lại sổ chạy không còn dòng bộ bài trình duyệt nào «không chạy được» vì đồng hồ» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có CM-1. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
