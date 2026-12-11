---
schema_version: 1
slug: gui-link
feature: Đầu khách chọn căn, tạo link và tự bấm gửi qua bảng chia sẻ của thiết bị
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-07T20:02:00Z   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 16
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 16 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e` · `wiki/chu-de/gui.md#3e7aefb2a1363a307f11b5a19e3a5f79642556be`
Mốc: Gửi link cho khách: Đầu khách gửi căn và theo được link đã gửi — 18/12/2026.

Đầu khách chọn căn, tạo link và tự bấm gửi qua bảng chia sẻ của thiết bị

Vì sao: Luật SP-3: người luôn là người bấm gửi. Cổng Phạm vi của hàng 1t ngày 2026-11-15, bảng vòng đời đã duyệt: dòng quyền xem lần gửi trỏ về hàng này

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Bảng quyền có dòng quyền xem lần gửi (hôm nay chưa có): mỗi vai xem được lần gửi của mình hay của cả sàn, ghi rõ từng ô; ai không có quyền thì không thấy lần gửi của người khác» chưa?
- Kết quả nào là SỐNG: [đề xuất] Bảng quyền có dòng quyền xem lần gửi (hôm nay chưa có): mỗi vai xem được lần gửi của mình hay của cả sàn, ghi rõ từng ô; ai không có quyền thì không thấy lần gửi của người khác
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Bảng quyền có dòng quyền xem lần gửi (hôm nay chưa có): mỗi vai xem được lần gửi của mình hay của cả sàn, ghi rõ từng ô; ai không có quyền thì không thấy lần gửi của người khác» khi hết timebox
- Timebox: [đề xuất] 2026-12-18 (mốc Gửi link cho khách: Đầu khách gửi căn và theo được link đã gửi)
