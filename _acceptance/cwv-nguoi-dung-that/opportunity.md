---
schema_version: 1
slug: cwv-nguoi-dung-that
feature: Core Web Vitals của người dùng thật được thu theo từng sàn, và lệnh số đo của hàng 20 đọc được chúng
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T01:35:52Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 20a
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 20a của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e` — chưa có trang: mã R2
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Core Web Vitals của người dùng thật được thu theo từng sàn, và lệnh số đo của hàng 20 đọc được chúng

Vì sao: Mã R2 của bản phạm vi MVP đợt 1: số đo tốc độ của bản ra mắt phải đến từ người dùng thật của sàn đầu tiên. Lát sau của hàng 20 theo lượt cắt 17/12 (chủ kho: «Đồng ý cách cắt»)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Trang đang chạy gửi LCP, INP và CLS của người dùng thật về qua một cửa của /api/v1; số được ghi theo sàn và qua bộ kiểm cách ly; bản ghi không có tên, số điện thoại hay nội dung màn; gửi hỏng thì màn không đổi gì; lệnh của hàng 20 in các số ấy theo từng sàn, đúng trên dữ liệu mẫu có đáp án» chưa?
- Kết quả nào là SỐNG: [đề xuất] Trang đang chạy gửi LCP, INP và CLS của người dùng thật về qua một cửa của /api/v1; số được ghi theo sàn và qua bộ kiểm cách ly; bản ghi không có tên, số điện thoại hay nội dung màn; gửi hỏng thì màn không đổi gì; lệnh của hàng 20 in các số ấy theo từng sàn, đúng trên dữ liệu mẫu có đáp án
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Trang đang chạy gửi LCP, INP và CLS của người dùng thật về qua một cửa của /api/v1; số được ghi theo sàn và qua bộ kiểm cách ly; bản ghi không có tên, số điện thoại hay nội dung màn; gửi hỏng thì màn không đổi gì; lệnh của hàng 20 in các số ấy theo từng sàn, đúng trên dữ liệu mẫu có đáp án» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
