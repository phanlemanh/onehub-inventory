---
schema_version: 1
slug: nhap-tep-qua-nhieu-dong
feature: Đầu chủ nạp một tệp quá nhiều dòng và được báo ngay tệp vượt giới hạn dòng, màn nhập tệp không kẹt ở trạng thái đang bận
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-04T10:50:47Z   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 11b
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 11b của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Đầu chủ nạp một tệp quá nhiều dòng và được báo ngay tệp vượt giới hạn dòng, màn nhập tệp không kẹt ở trạng thái đang bận

Vì sao: Chủ kho 2026-11-29 ở Cổng Bằng chứng của hàng 3h «Tin rao giữ giá trị riêng» chọn «mở hợp đồng mới» cho mục Ngoài-17 (`_acceptance/tin-rao-giu-gia-tri-rieng/decisions.jsonl` d-20261129T074333Z-72, Manh Phan): «A file with very many rows throws RangeError before the row limit is checked; the screen stays busy and shows no message». Hiếm gặp, không mất dữ liệu, tải lại trang là thoát, nhưng không có lời báo. Cùng màn với hàng 11a mà khác cửa (đọc tệp ở trình duyệt, không qua máy chủ) nên là hàng riêng

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: đã đạt «Tệp vượt giới hạn dòng, kể cả tệp rất nhiều dòng ngắn, được đếm dòng trước khi đọc hết và màn báo «quá nhiều dòng» kèm giới hạn, không kẹt ở trạng thái đang bận; tệp dưới giới hạn đọc như cũ» chưa?
- Kết quả nào là SỐNG: Tệp vượt giới hạn dòng, kể cả tệp rất nhiều dòng ngắn, được đếm dòng trước khi đọc hết và màn báo «quá nhiều dòng» kèm giới hạn, không kẹt ở trạng thái đang bận; tệp dưới giới hạn đọc như cũ
- Kết quả nào là CHẾT: chưa đạt «Tệp vượt giới hạn dòng, kể cả tệp rất nhiều dòng ngắn, được đếm dòng trước khi đọc hết và màn báo «quá nhiều dòng» kèm giới hạn, không kẹt ở trạng thái đang bận; tệp dưới giới hạn đọc như cũ» khi hết timebox
- Timebox: …
