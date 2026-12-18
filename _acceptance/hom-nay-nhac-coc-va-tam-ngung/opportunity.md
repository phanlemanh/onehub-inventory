---
schema_version: 1
slug: hom-nay-nhac-coc-va-tam-ngung
feature: Đầu chủ mở Hôm nay và thấy căn mình giữ đã cọc hay đã tạm ngừng quá lâu để gọi lại chủ nhà
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-3
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-3 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã VG6, mã VG7
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ mở Hôm nay và thấy căn mình giữ đã cọc hay đã tạm ngừng quá lâu để gọi lại chủ nhà

Vì sao: Issue #326: Hôm nay chỉ nhắc căn «Đang bán» giữ giá lâu; căn Đã cọc và Tạm ngừng không quay lại danh sách của ai nên dễ bị bỏ quên

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Hôm nay có thêm lời nhắc cho căn Đã cọc quá N ngày và Tạm ngừng quá N ngày, đếm từ lúc vào trạng thái ấy; ghi một cuộc gọi từ lời nhắc thì căn rời danh sách theo kết quả; danh sách giữ giá cũ không đổi; mỗi người chỉ thấy căn mình được xem như hôm nay; đúng ở bốn khổ màn» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Hôm nay có thêm lời nhắc cho căn Đã cọc quá N ngày và Tạm ngừng quá N ngày, đếm từ lúc vào trạng thái ấy; ghi một cuộc gọi từ lời nhắc thì căn rời danh sách theo kết quả; danh sách giữ giá cũ không đổi; mỗi người chỉ thấy căn mình được xem như hôm nay; đúng ở bốn khổ màn
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Hôm nay có thêm lời nhắc cho căn Đã cọc quá N ngày và Tạm ngừng quá N ngày, đếm từ lúc vào trạng thái ấy; ghi một cuộc gọi từ lời nhắc thì căn rời danh sách theo kết quả; danh sách giữ giá cũ không đổi; mỗi người chỉ thấy căn mình được xem như hôm nay; đúng ở bốn khổ màn» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
