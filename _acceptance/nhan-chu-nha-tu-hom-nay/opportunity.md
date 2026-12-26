---
schema_version: 1
slug: nhan-chu-nha-tu-hom-nay
feature: Đầu chủ bấm «Nhắn» ở một việc của Hôm nay, sửa câu hỏi điền sẵn rồi tự bấm gửi, và thấy câu trả lời của chủ nhà ngay ở việc ấy
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-24T10:37:15Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: ZL-5
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng ZL-5 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f` — chưa có trang: mã Z1
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Đầu chủ bấm «Nhắn» ở một việc của Hôm nay, sửa câu hỏi điền sẵn rồi tự bấm gửi, và thấy câu trả lời của chủ nhà ngay ở việc ấy

Vì sao: Cơ hội Z1, bậc giá trị cao: Đầu chủ hỏi hàng chục chủ nhà mỗi ngày, nhắn thì chủ nhà trả lời lúc rảnh, đỡ cuộc gọi không ai nghe. Đề xuất của máy, chủ kho chưa chốt riêng mục này

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: đã đạt «Việc «gọi điều chỉnh giá» và «cần gọi lại» của Hôm nay có «Nhắn» cạnh «Gọi»; ô soạn điền sẵn câu hỏi về đúng căn ấy và người sửa được trước khi gửi; mỗi tin một lần bấm, không có nút hỏi nhiều chủ nhà một lần; câu trả lời của chủ nhà hiện ở chính việc ấy và trong Hộp thư; việc đã nhắn mang dấu «đã nhắn, chờ trả lời» và không tự biến mất; chủ nhà chưa là bạn thì chỉ sang lối kết bạn; chưa nối Zalo thì không có «Nhắn»» chưa?
- Kết quả nào là SỐNG: Việc «gọi điều chỉnh giá» và «cần gọi lại» của Hôm nay có «Nhắn» cạnh «Gọi»; ô soạn điền sẵn câu hỏi về đúng căn ấy và người sửa được trước khi gửi; mỗi tin một lần bấm, không có nút hỏi nhiều chủ nhà một lần; câu trả lời của chủ nhà hiện ở chính việc ấy và trong Hộp thư; việc đã nhắn mang dấu «đã nhắn, chờ trả lời» và không tự biến mất; chủ nhà chưa là bạn thì chỉ sang lối kết bạn; chưa nối Zalo thì không có «Nhắn»
- Kết quả nào là CHẾT: chưa đạt «Việc «gọi điều chỉnh giá» và «cần gọi lại» của Hôm nay có «Nhắn» cạnh «Gọi»; ô soạn điền sẵn câu hỏi về đúng căn ấy và người sửa được trước khi gửi; mỗi tin một lần bấm, không có nút hỏi nhiều chủ nhà một lần; câu trả lời của chủ nhà hiện ở chính việc ấy và trong Hộp thư; việc đã nhắn mang dấu «đã nhắn, chờ trả lời» và không tự biến mất; chủ nhà chưa là bạn thì chỉ sang lối kết bạn; chưa nối Zalo thì không có «Nhắn»» khi hết timebox
- Timebox:

## Lời chủ kho ở Cổng Đáng

2026-12-24, lúc 17:37, tại phiên soạn hồ sơ, trả lời chung cho hai thẻ. Nguyên văn: «ZL-3 và ZL-5: có làm, duyệt phạm vi, không đổi câu nào».

Lời ấy quyết có làm hàng ZL-5 và duyệt phạm vi. Nó không nhắc các dòng ngưỡng ở trên, nên lúc ấy các dòng này còn là đề xuất của máy.

## Lời chủ kho ở Cổng Kế hoạch

2026-12-24, lúc 21:26, tại phiên soạn hồ sơ, trả lời chung cho hai thẻ. Nguyên văn: «ZL-3 và ZL-5: duyệt kế hoạch, nhận, không đổi câu nào».

Lời ấy duyệt kế hoạch hàng ZL-5 và các dòng ngưỡng ở trên như máy đề xuất. Hạn để trống theo đúng thẻ, tới khi chủ kho chia lại mốc.
