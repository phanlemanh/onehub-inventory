---
schema_version: 1
slug: lien-he-da-gui-tim-va-the
feature: Đầu chủ tìm người theo tên hoặc số ngay trên Liên hệ, và đọc trọn danh sách người trên điện thoại
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build         # build | iterate | park | kill — theo lời chủ kho, mục «Cổng Đáng»
decided_by: Phan Le Manh
decided_at: 2026-12-25T14:31:22Z     # ISO UTC
prototype:
  base_commit:
  disposition:
lo_trinh_ma: BH-10
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BH-10 của lộ trình, đợt `bo-cuc-bang-hang`.

Đầu chủ nhận cuộc gọi và cần biết người gọi là ai. Hôm nay phải gõ vào ô lọc nhỏ dưới cột Tên hoặc cột Số, còn ô ⌘K chỉ tìm căn. Trên điện thoại, số, căn
và người phụ trách nằm ngoài khung, phải kéo ngang. Chủ kho nêu cả hai điều ngày 25/12: «Contact cũng tương tự bảng hàng. Nhưng có giữ thanh search như
trong reui data-grid hay có,..» và «cách nhìn trên mobile lại chưa tương thích» (`docs/tri-thuc/raw/2026-12-25-the-bang-hang/loi-chu-kho.md`).

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: có tìm ra đúng một người bằng tên không dấu, ba số cuối hoặc số đủ, trên máy tính và điện thoại, mà không phải kéo ngang không?
- Kết quả nào là SỐNG: Liên hệ có một ô tìm thay hai ô lọc dưới Tên và Số, giữ đủ ba cách tìm; số điện thoại không vào địa chỉ trang; trên điện
  thoại Liên hệ là danh sách thẻ; Bảng hàng không có thêm ô tìm
- Kết quả nào là CHẾT: thiếu một điều trên khi hết timebox
- Timebox: sau mốc 31/12, chưa có ngày; ngày đặt khi lộ trình xếp hàng này vào một mốc

Phần «Tối thiểu» của hàng trên lộ trình còn đòi thẻ Tất cả, Đã mở, Chưa mở và dạng thẻ ở Đã gửi. Chủ kho đã nhận Hỏi-1: dạng thẻ đã nằm trong ZL-8, còn
thẻ lọc thành một hàng riêng sau ZL-8.

## Cổng Đáng

**Chủ kho quyết làm, sau 31/12; 25/12/2026 21:31**, nguyên văn: «/acceptance-gate:approve lien-he-da-gui-tim-va-the duyệt; Cổng Đáng: làm, sau 31/12». Câu ấy do máy điền sẵn theo
lời chủ kho lúc 20:48 («Điền sẵn khuyến nghị»), và chủ kho tự gửi. Tin ngay trước nói rõ «làm, sau 31/12» là làm hàng này nhưng không đưa vào mốc 31/12.
Các ngưỡng ở trên được chốt cùng lời này; ngày của timebox thì chưa.

Các lời trước đó về hàng này, chép nguyên văn:

- 25/12/2026 11:24, khi được hỏi hướng chung cho chín màn: «Chốt hướng này».
- 25/12/2026 17:39: «Soạn tiếp phạm vi cho Liên hệ và Đã gửi».

Cả hai là lời chốt hướng và lời giao soạn, chưa phải lời quyết làm. Vì vậy ô quyết ở đầu tệp để trống tới lời 21:31.
