---
schema_version: 1
slug: cua-ghi-theo-cot
feature: Bảng quyền theo vai khai và đo được cả cửa ghi theo từng cột ở cơ sở dữ liệu, bắt đầu từ việc đổi căn mà một tin trỏ tới
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 9f
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 9f của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Bảng quyền theo vai khai và đo được cả cửa ghi theo từng cột ở cơ sở dữ liệu, bắt đầu từ việc đổi căn mà một tin trỏ tới

Vì sao: Chủ kho 2026-11-29 ở Cổng Bằng chứng của hàng 3h «Tin rao giữ giá trị riêng» chọn «mở hợp đồng mới» cho mục Ngoài-14 (`_acceptance/tin-rao-giu-gia-tri-rieng/decisions.jsonl` d-20261129T074333Z-69, Manh Phan): «Authorization doors: the new listing_units upi write is missing from updateListing's db doors and the role x door matrix» — hàng 3h mở một quyền ghi mới ở cơ sở dữ liệu (đổi căn của tin, cột upi của listing_units) mà bảng quyền chỉ khai và đo cửa theo cả bảng. Hôm nay vai không có quyền vẫn bị chặn đúng. Cùng chuyện: Ngoài-23 (cửa ấy chưa khai trong ontology/actions.yaml — chủ kho «chấp nhận, không sửa», quyết ở mục này) và Ngoài-4 (luật khoá và phiên bản của cửa ấy chỉ nằm trong mã ứng dụng — chủ kho «ghi Known limits»)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Bảng quyền khai được một cửa ghi theo cột ở cơ sở dữ liệu, và việc đổi căn của tin (cột upi của listing_units) có dòng của nó dưới thao tác sửa tin; bài kiểm vai × cửa đo cửa ấy với từng vai, vai không có quyền bị chặn, và bài đỏ khi cửa mở thêm cột không khai; sàn khác không ghi được (SP-1)» chưa?
- Kết quả nào là SỐNG: [đề xuất] Bảng quyền khai được một cửa ghi theo cột ở cơ sở dữ liệu, và việc đổi căn của tin (cột upi của listing_units) có dòng của nó dưới thao tác sửa tin; bài kiểm vai × cửa đo cửa ấy với từng vai, vai không có quyền bị chặn, và bài đỏ khi cửa mở thêm cột không khai; sàn khác không ghi được (SP-1)
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Bảng quyền khai được một cửa ghi theo cột ở cơ sở dữ liệu, và việc đổi căn của tin (cột upi của listing_units) có dòng của nó dưới thao tác sửa tin; bài kiểm vai × cửa đo cửa ấy với từng vai, vai không có quyền bị chặn, và bài đỏ khi cửa mở thêm cột không khai; sàn khác không ghi được (SP-1)» khi hết timebox
- Timebox: …
