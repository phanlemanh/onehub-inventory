---
schema_version: 1
slug: ket-ban-va-nhan-tin-khach
feature: Đầu khách kết bạn và nhắn tin với khách mình phụ trách bằng Zalo của sàn, ngay trong Hộp thư và hồ sơ liên hệ
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-24T14:27:53Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: ZL-8a
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng ZL-8a của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f` — chưa có trang: mã GC2
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Đầu khách kết bạn và nhắn tin với khách mình phụ trách bằng Zalo của sàn, ngay trong Hộp thư và hồ sơ liên hệ

Vì sao: Tách từ ZL-8 ngày 24/12 khi soạn phạm vi: hàng ZL-4 đã duyệt chỉ cho Đầu chủ kết bạn với chủ nhà và ghi «Khách mua: ZL-8», còn tin khách mua nhắn tới sàn thì không Đầu khách nào đọc được. Gửi căn cho khách mà không kết bạn được và không đọc được câu trả lời thì chưa dùng được, nên phần này đi trước. Đề xuất của máy, chủ kho quyết ở Cổng Phạm vi

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Đầu khách thấy trong Hộp thư đúng các cuộc với khách mình phụ trách và không thấy cuộc nào với chủ nhà; tìm một khách trên Zalo rồi mời kết bạn, mỗi lần bấm một số, một lời mời; nhắn được cho khách đã là bạn hay đã nhắn tới sàn, mỗi tin một lần bấm; khách trả lời thì tin vào đúng cuộc trong 30 giây; khách đổi người phụ trách thì cuộc đi theo; phía khách dùng hết phần lượt của mình thì Đầu chủ vẫn còn lượt» chưa?
- Kết quả nào là SỐNG: [đề xuất] Đầu khách thấy trong Hộp thư đúng các cuộc với khách mình phụ trách và không thấy cuộc nào với chủ nhà; tìm một khách trên Zalo rồi mời kết bạn, mỗi lần bấm một số, một lời mời; nhắn được cho khách đã là bạn hay đã nhắn tới sàn, mỗi tin một lần bấm; khách trả lời thì tin vào đúng cuộc trong 30 giây; khách đổi người phụ trách thì cuộc đi theo; phía khách dùng hết phần lượt của mình thì Đầu chủ vẫn còn lượt
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Đầu khách thấy trong Hộp thư đúng các cuộc với khách mình phụ trách và không thấy cuộc nào với chủ nhà; tìm một khách trên Zalo rồi mời kết bạn, mỗi lần bấm một số, một lời mời; nhắn được cho khách đã là bạn hay đã nhắn tới sàn, mỗi tin một lần bấm; khách trả lời thì tin vào đúng cuộc trong 30 giây; khách đổi người phụ trách thì cuộc đi theo; phía khách dùng hết phần lượt của mình thì Đầu chủ vẫn còn lượt» khi hết timebox
- Timebox: [đề xuất] hai tuần kể từ ngày hàng này lên bản chính. Hàng đứng sau ZL-5, ZL-6 và ZL-7 nên không kịp mốc 27/12
