---
schema_version: 1
slug: gui-can-qua-zalo-cua-san
feature: Đầu khách gửi các căn đã chọn bằng chữ cho một khách qua Zalo của sàn, ngay trong ngăn «Gửi cho khách», và thấy các lần gửi ở Đã gửi
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-25T13:55:18Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: ZL-8
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng ZL-8 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f` — chưa có trang: mã Z7, mã GC1
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Đầu khách gửi các căn đã chọn qua Zalo của sàn ngay trong ngăn «Gửi cho khách», kèm ảnh và tin dựng từ luật ẩn, lưu được khách thành liên hệ, và thấy các lần gửi này ở Đã gửi

Chủ kho nhận chia ba phần ngày 24/12 (Hỏi-2 của ZL-8a): kết bạn và nhắn tin, gửi căn bằng chữ, rồi kèm ảnh. Ô này là phần thứ hai; phần ảnh trong câu giao trên là ZL-8b.

Vì sao: Ý của chủ kho 2026-12-08: «nếu tích hợp zalo thì bảng hàng có thể copy mang luôn cả thông tin và hình ảnh để gửi cho người dùng», rồi «Dựng thử cho tôi cùng ngăn» và «Mở sẵn như vậy». Đối chiếu với hàng 16 ở docs/zalo-inbox/co-hoi.md mục 6: không lệch quyết định nào, dùng lại ngăn, chữ và quyền của hàng 16. Chủ kho 2026-12-11 tại phiên giám sát: «Mở phiên độc lập thảo luận về hướng 17 Trang Khách tôi muốn đổi hoàn toàn hướng chia sẻ link cho đầu khách hoặc nội bộ. Đối với chia sẻ cho khách chỉ có một đường còn lại đó là chia sẻ thông qua zalo hoặc copy để tránh làm phức tạp hoá hệ thống trong khi hiệu quả có thể không cao.»; cùng ngày tại phiên thảo luận, sau bản phân tích (bỏ hàng 17, bỏ lượt mở và tắt link của hàng 18, hàng 16 thành «Chép cho khách», trong sàn dùng chính Bảng hàng): «Phân tích 2 lựa chọn giữ link nội bộ với bỏ như hướng trên.» rồi «Chốt, nội bộ để chờ»: tin không còn mang link, và hàng này nhận việc lưu khách và màn Đã gửi đọc dữ liệu thật từ hàng 18 đã rời lộ trình (quyết định 0078)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Đầu khách tích căn trên Bảng hàng, chọn một khách rồi bấm một lần, và khách ấy nhận đúng một tin có đủ các căn, chỉ mang phần gửi được, đúng từng chữ đã xem trước; căn đổi giá sau khi xem thì tin không đi; người chưa có trong Liên hệ lưu được ngay trong ngăn; lần gửi hiện ở Đã gửi với kết quả và giờ khách trả lời; sàn chưa nối Zalo thì ngăn như cũ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Đầu khách tích căn trên Bảng hàng, chọn một khách rồi bấm một lần, và khách ấy nhận đúng một tin có đủ các căn, chỉ mang phần gửi được, đúng từng chữ đã xem trước; căn đổi giá sau khi xem thì tin không đi; người chưa có trong Liên hệ lưu được ngay trong ngăn; lần gửi hiện ở Đã gửi với kết quả và giờ khách trả lời; sàn chưa nối Zalo thì ngăn như cũ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Đầu khách tích căn trên Bảng hàng, chọn một khách rồi bấm một lần, và khách ấy nhận đúng một tin có đủ các căn, chỉ mang phần gửi được, đúng từng chữ đã xem trước; căn đổi giá sau khi xem thì tin không đi; người chưa có trong Liên hệ lưu được ngay trong ngăn; lần gửi hiện ở Đã gửi với kết quả và giờ khách trả lời; sàn chưa nối Zalo thì ngăn như cũ» khi hết timebox
- Timebox: [đề xuất] hai tuần kể từ ngày hàng này lên bản chính
