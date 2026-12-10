---
schema_version: 1
slug: trang-khach
feature: Khách mở link trên điện thoại, kể cả trong Zalo, và chỉ thấy các căn được gửi với thông tin công khai
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 17
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 17 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e` · `wiki/chu-de/da-gui-va-trang-khach.md#68998889c1428b2780b0a9a47a5702ec7074bbae`
Mốc: Gửi link cho khách: Đầu khách gửi căn và theo được link đã gửi — 18/12/2026.

Khách mở link trên điện thoại, kể cả trong Zalo, và chỉ thấy các căn được gửi với thông tin công khai

Vì sao: Luật SP-4: dữ liệu công khai dựng từ luật ẩn

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Màn mới: hàng dựng màn này để lại nhóm khuôn của màn trong design/patterns/ (nhận diện trỏ tệp của màn, khe bắt buộc, màn mẫu đang chạy) trước khi hàng khác thêm vào nó (chủ kho 2026-11-29 «Chuẩn hoá đi trước»). Trang khách chưa thuộc nhóm khuôn nào» chưa?
- Kết quả nào là SỐNG: [đề xuất] Màn mới: hàng dựng màn này để lại nhóm khuôn của màn trong design/patterns/ (nhận diện trỏ tệp của màn, khe bắt buộc, màn mẫu đang chạy) trước khi hàng khác thêm vào nó (chủ kho 2026-11-29 «Chuẩn hoá đi trước»). Trang khách chưa thuộc nhóm khuôn nào
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Màn mới: hàng dựng màn này để lại nhóm khuôn của màn trong design/patterns/ (nhận diện trỏ tệp của màn, khe bắt buộc, màn mẫu đang chạy) trước khi hàng khác thêm vào nó (chủ kho 2026-11-29 «Chuẩn hoá đi trước»). Trang khách chưa thuộc nhóm khuôn nào» khi hết timebox
- Timebox: [đề xuất] 2026-12-18 (mốc Gửi link cho khách: Đầu khách gửi căn và theo được link đã gửi)
