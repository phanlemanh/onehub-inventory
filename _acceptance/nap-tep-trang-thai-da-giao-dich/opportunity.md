---
schema_version: 1
slug: nap-tep-trang-thai-da-giao-dich
feature: Đầu chủ nạp bảng hàng có căn ghi «Đã cọc», «Đã bán» hay «Đang thuê» thì trả lời được từng nhóm chữ ấy đúng một lần, kể cả khi tệp không có cột lý do, và sau khi nạp vẫn thấy chữ trạng thái gốc trên căn
owner: phanlemanh@gmail.com
stage: decided                   # discovery | decided | archived
decision: build     # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T03:55:05Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-S
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-S của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca`
Mốc: Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức — 25/12/2026.

Đầu chủ nạp bảng hàng có căn ghi «Đã cọc», «Đã bán» hay «Đang thuê» thì trả lời được từng nhóm chữ ấy đúng một lần, kể cả khi tệp không có cột lý do, và sau khi nạp vẫn thấy chữ trạng thái gốc trên căn

Vì sao: Dãy U đọc mã và chạy bộ đọc tệp trên main d2639df8a ngày 22/12: các căn này không tự thành tin đang bán và không gửi khách được, nhưng nạp xong màn không còn cho biết căn đã cọc hay đã bán, nên Đầu chủ có thể chuyển nhầm sang «Đang bán». Ba chỗ hỏng: nút «Ngừng hẳn» không có tác dụng khi tệp thiếu cột lý do; nhóm «Đã bán» báo «Máy chưa hiểu chữ này» trong khi máy hiểu mà không đặt được trạng thái ấy; chữ gốc không hiện trên căn, và không được lưu khi người dùng đã bấm một nút trạng thái. Chủ kho ngày 2026-12-22, trả lời câu giám sát hỏi mở hàng này trước 25/12 hay để sau: «Mở hàng Đã cọc / Đã bán»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Nút «Ngừng hẳn» có tác dụng khi tệp thiếu cột lý do, trả lời một lần cho cả nhóm và không bị hỏi lại từng dòng; câu ở nhóm «Đã bán» nói đúng điều máy làm; căn đã nạp hiện chữ trạng thái gốc của tệp, kể cả khi người dùng đã bấm một nút trạng thái cho nhóm ấy; không căn nào như vậy thành tin gửi khách được» chưa?
- Kết quả nào là SỐNG: [đề xuất] Nút «Ngừng hẳn» có tác dụng khi tệp thiếu cột lý do, trả lời một lần cho cả nhóm và không bị hỏi lại từng dòng; câu ở nhóm «Đã bán» nói đúng điều máy làm; căn đã nạp hiện chữ trạng thái gốc của tệp, kể cả khi người dùng đã bấm một nút trạng thái cho nhóm ấy; không căn nào như vậy thành tin gửi khách được
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Nút «Ngừng hẳn» có tác dụng khi tệp thiếu cột lý do, trả lời một lần cho cả nhóm và không bị hỏi lại từng dòng; câu ở nhóm «Đã bán» nói đúng điều máy làm; căn đã nạp hiện chữ trạng thái gốc của tệp, kể cả khi người dùng đã bấm một nút trạng thái cho nhóm ấy; không căn nào như vậy thành tin gửi khách được» khi hết timebox
- Timebox: [đề xuất] 2026-12-25 (mốc Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức)

## Cổng Đáng

Giám sát hỏi trong phiên giám sát của Mac Studio (`local_ca05a7ad-2749-41ea-aa44-51a788fa815a`) lúc 2026-12-22T02:47:17Z: «**Hàng mới:** **mở** một hàng trước 25/12 để sửa ba chỗ trên, hay **để sau mốc**? Tôi khuyên mở, vì các sàn sắp đưa bảng hàng thật vào. Có cho nạp thẳng thành «Đang giao dịch» hay «Đã bán» không thì để anh quyết sau, trên thẻ phạm vi của hàng.» Ba chỗ ấy là nút «Ngừng hẳn», ô «Đã bán» và chữ gốc. Câu được nhắc lại lúc 03:27:04Z: «Hàng cho căn «Đã cọc / Đã bán» khi nạp tệp: **mở** trước 25/12 (tôi khuyên), hay **để sau**?»

Chủ kho trả lời lúc 2026-12-22T03:55:05Z: «Mở hàng Đã cọc / Đã bán, cho sửa tay CM-3». Vế sau trả lời một câu khác, về tên hồ sơ CM-3. «Mở» ghi ở đây là `build`; lời này không duyệt việc nạp thẳng thành «Đang giao dịch» hay «Đã bán».
