---
schema_version: 1
slug: hom-nay
feature: Đầu chủ mở Hôm nay, thấy một danh sách việc và ghi kết quả cuộc gọi
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build           # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-06T22:29:15Z       # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 14
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 14 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e` · `wiki/chu-de/hom-nay.md#80945ddc14338f0efd3454bf9f679ffe15193c05`

Đầu chủ mở Hôm nay, thấy một danh sách việc và ghi kết quả cuộc gọi

Vì sao: Giữ hàng luôn tươi. Chủ kho 2026-12-04 («Mở hàng mới», trang https://claude.ai/artifact/7MFvNcmHPfBM3eRuJKtaFh): hàng này nhận từ Quỹ hàng lý do «giá giữ N ngày» của nhóm «Nên gọi điều chỉnh giá» (PR #70, 386f4fb6; mặc định 10 ngày, sàn chỉnh 7–14), bốn kết quả cuộc gọi Hạ giá · Giữ giá · Đã cọc / bán · Không nghe máy (PR #92, dd8e4545) và «Gọi» một chạm trên điện thoại mở sẵn ngăn kết quả (PR #134, f14cde1c); màn lúc gọi trên máy tính ở hàng 14a

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Màn mới: hàng dựng màn này để lại nhóm khuôn của màn trong design/patterns/ (nhận diện trỏ tệp của màn, khe bắt buộc, màn mẫu đang chạy) trước khi hàng khác thêm vào nó (chủ kho 2026-11-29 «Chuẩn hoá đi trước»). Màn Hôm nay hôm nay chưa thuộc nhóm khuôn nào (sổ màn ghi họ trống)» chưa?
- Kết quả nào là SỐNG: [đề xuất] Màn mới: hàng dựng màn này để lại nhóm khuôn của màn trong design/patterns/ (nhận diện trỏ tệp của màn, khe bắt buộc, màn mẫu đang chạy) trước khi hàng khác thêm vào nó (chủ kho 2026-11-29 «Chuẩn hoá đi trước»). Màn Hôm nay hôm nay chưa thuộc nhóm khuôn nào (sổ màn ghi họ trống)
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Màn mới: hàng dựng màn này để lại nhóm khuôn của màn trong design/patterns/ (nhận diện trỏ tệp của màn, khe bắt buộc, màn mẫu đang chạy) trước khi hàng khác thêm vào nó (chủ kho 2026-11-29 «Chuẩn hoá đi trước»). Màn Hôm nay hôm nay chưa thuộc nhóm khuôn nào (sổ màn ghi họ trống)» khi hết timebox
- Timebox: …
