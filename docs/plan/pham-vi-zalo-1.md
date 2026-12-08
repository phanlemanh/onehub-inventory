# Bản phạm vi đợt zalo-1: Hộp thư Zalo của sàn

Lấy từ phiên thảo luận ngày 08/12/2026: lời chủ kho ở `docs/zalo-inbox/quyet-dinh.md`, mô hình hộp thư chung ở
`docs/zalo-inbox/phan-tich.md` và các cơ hội Z1 đến Z12 ở `docs/zalo-inbox/co-hoi.md`. Chỉ gồm việc phát triển. Mã `Z`
giữ nguyên mã của trang cơ hội; `KN` là kết nối, `HT` là hộp thư, `GC` là gửi căn.

Ba cơ hội không vào bản này vì ngược luật sản phẩm và đã ghi «không làm» ở trang cơ hội: Z10 (số của sàn tự nhắn báo nội
bộ), Z11 (danh mục căn trên hồ sơ Zalo của sàn), Z12 (trả lời tự động, tạo nhóm, đăng nhóm, đăng nhập bằng Zalo).

<!-- <<<PHAM-VI-MA -->

```
dot: zalo-1
dang: chuoi
nguon: wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f

- `KN1` — Quản trị sàn nối Zalo của sàn bằng quét mã, thấy trạng thái kết nối và ngắt được
- `KN2` — dịch vụ giữ kết nối chạy liên tục: nhận tin đến, chuyển tin đi, tự nối lại; chìa phiên mã hoá và để ngoài dữ liệu của sàn
- `KN3` — mất kết nối thì báo Quản trị sàn ngay trong sản phẩm; tin đang soạn không mất và không tự gửi lại
- `KN4` — hạ tầng giữ kết nối đặt hoàn toàn ở Việt Nam khi nhiều sàn dùng
- `HT1` — tin chủ nhà nhắn tới vào cuộc trò chuyện của đúng liên hệ theo số điện thoại, lưu ở sàn
- `HT2` — người phụ trách đọc và tự bấm gửi câu trả lời; mỗi tin đi mang tên người bấm, chỉ người trong sàn thấy
- `HT3` — cuộc trò chuyện có trạng thái Mở và Xong; chủ nhà nhắn lại thì cuộc tự mở lại
- `HT4` — ghi chú nội bộ trong cuộc trò chuyện, không có đường ra ngoài
- `HT5` — giao cuộc trò chuyện: mặc định cho người giữ căn, Trưởng nhóm giao lại; ba lối nhìn Của tôi, Chưa giao, Tất cả theo vai
- `HT6` — số lạ nhắn tới vào Chưa giao và lưu được thành liên hệ
- `HT7` — báo khi người khác đang mở cùng cuộc trò chuyện
- `HT8` — kèm thẻ căn vào tin nhắn, chỉ phần gửi được
- `HT9` — hoãn một cuộc trò chuyện tới giờ, chỉ nhắc người, không gửi gì
- `Z1` — nhắn chủ nhà từ một việc của Hôm nay, câu hỏi điền sẵn, câu trả lời hiện ngay ở việc ấy
- `Z2` — câu trả lời của chủ nhà thành kết quả cuộc gọi: máy gợi ý, người bấm mới ghi
- `Z3` — ghi số chủ nhà thì thấy số ấy có Zalo không, và tự bấm gửi lời mời kết bạn
- `Z4` — ảnh chủ nhà gửi được đưa vào ảnh của căn, nhóm Nội bộ
- `Z5` — hẹn xem nhà tạo nhắc hẹn trong cuộc trò chuyện Zalo
- `Z6` — câu mẫu của sàn chèn vào ô soạn
- `Z7` — gửi link cho khách bằng số của sàn, Đã gửi biết tin đã đến
- `Z8` — nhãn Zalo theo người được giao
- `Z9` — đọc bài trong nhóm môi giới thành căn chờ khớp, người duyệt
- `GC1` — gửi các căn đã chọn qua Zalo của sàn trong ngăn «Gửi cho khách»: ảnh, tin và link
- `GC2` — khách trả lời số của sàn: Đầu khách đọc và trả lời khách của mình trong Hộp thư
```

<!-- PHAM-VI-MA>>> -->
