---
schema_version: 1
slug: so-do-dot-bo-sheet
feature: Một lệnh đọc được số đo của đợt bỏ Sheet theo từng sàn
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T01:35:52Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 20
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 20 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e` — chưa có trang: mã R3
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Một lệnh đọc được số đo của đợt bỏ Sheet theo từng sàn

Vì sao: Đọc kết quả đợt, thay trang vận hành đầy đủ. Lượt cắt 17/12 (chủ kho: «Đồng ý cách cắt») tách hàng 20 làm hai: hàng này giữ lệnh đọc số đo (R3), thu Core Web Vitals sang 20a

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Lệnh in đúng số trên dữ liệu mẫu có đáp án, theo từng sàn; số chỉ là tổng hợp, không có tên hay số điện thoại; lệnh chỉ đọc, không ghi gì vào cơ sở dữ liệu» chưa?
- Kết quả nào là SỐNG: [đề xuất] Lệnh in đúng số trên dữ liệu mẫu có đáp án, theo từng sàn; số chỉ là tổng hợp, không có tên hay số điện thoại; lệnh chỉ đọc, không ghi gì vào cơ sở dữ liệu
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Lệnh in đúng số trên dữ liệu mẫu có đáp án, theo từng sàn; số chỉ là tổng hợp, không có tên hay số điện thoại; lệnh chỉ đọc, không ghi gì vào cơ sở dữ liệu» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
