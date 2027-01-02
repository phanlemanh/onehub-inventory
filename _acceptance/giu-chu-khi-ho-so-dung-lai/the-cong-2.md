# Thẻ ký Cổng Bằng chứng · Đang gõ trong hồ sơ thì chữ còn nguyên

> **Máy kết luận: ĐẠT.** Bản được chấm: `553142841`, lượt thứ ba và là lượt cuối.
> Chưa đẩy lên GitHub, nên CI chưa chạy. Gộp sau PR 491, hạn 10:00 sáng 2/1, khi CI xanh.

## Cần anh một điều: ký hay trả

Khuyến nghị: ký. Các ô đã điền theo khuyến nghị; anh điền một chữ vào `___` rồi gõ ở phiên này:

```text
/acceptance-gate:signoff giu-chu-khi-ho-so-dung-lai Ngoài-1: ghi Known limits; Ngoài-2: ghi Known limits; Ngoài-3: ghi Known limits; Ngoài-4: ghi Known limits; Ngoài-5: ghi Known limits; cắt/hoãn: đồng ý cắt; Treo: phê hết; gộp: khi CI xanh; ký hay trả: ___
```

## Hàng này làm gì

| Đang gõ dở trong hồ sơ, rồi… | Trước | Nay |
| --- | --- | --- |
| Chọn, đổi hay bỏ trạng thái ở danh sách bên cạnh | Hồ sơ đóng hoặc vẽ lại, chữ mất | Hồ sơ và chữ đứng yên, danh sách vẫn lọc |
| Xoay điện thoại khi đang ghi cuộc gọi | Ngăn đóng, chữ mất | Ngăn còn mở, chữ còn nguyên |
| Căn mở bằng liên kết, bấm một dự án ở cột trái | Sang dự án luôn, chữ mất | Màn hỏi trước |
| Người khác gỡ đúng căn ấy | Hồ sơ tự đóng, chữ mất | Thông tin căn rời màn, khung nói lý do, chữ ở lại để chép |

## Đọc trước khi ký

**Còn lại, chưa chữa ở hàng này**

1. **Máy chủ tạm không đọc được phiên đăng nhập thì chữ đang gõ vẫn có thể mất, như trước nay.** Việc này chuyển cho hàng NQ-I.
2. **Người vừa bị khoá khỏi sàn khi đang ở Hôm nay chỉ thấy trang trống có tên «Hôm nay», không câu nào nói vì sao.** Có từ trước hàng này, và không lộ gì của căn. Lời đã duyệt nói «màn không có quyền», nên Hôm nay chưa đúng hẳn lời ấy. Ở Bảng hàng thì họ thấy màn đăng nhập kèm lý do. Khuyến nghị: nhận, và thêm câu lý do ở NQ-I, vì hàng ấy sửa đúng chỗ này.
3. **Lưu ở một thẻ còn mở của sàn trước** thì hộp «Việc vừa bấm chưa được làm» hiện, và hộp nói trước là chữ sẽ mất. Đây là luật của hàng chống ghi nhầm sàn, giữ nguyên.

**Người dùng thấy khác, mà trang duyệt chưa nói hoặc nói khác**

4. Căn bị gỡ thì khung nói lý do hiện **cả khi không gõ gì**. Trước đây hồ sơ tự đóng kèm một dòng ở góc.
5. Trên điện thoại, đang gõ trong ngăn ghi cuộc gọi hay ô sửa nhanh giá mà bấm Quay lại thì **màn hỏi trước**. Trước đây mất không hỏi.
6. Người khác **cùng sàn** đăng nhập ở trình duyệt ấy thì hồ sơ mở lại cho họ, không còn chữ của người trước.
7. Xoay ngang khi ngăn còn mở thì hồ sơ phía sau vẫn choán cả màn, đóng ngăn mới về cột bên phải. Ở màn 844×390, ô giá bị che một phần.
8. Chọn trạng thái xong, bàn phím về lại nút sau 98–276 ms, không tức thì như trước.

**Về phạm vi và bài đo**

9. **Tôi chạm `record-panel.tsx`, tệp mà trang duyệt ghi là không chạm.** Không chạm thì xoay ngang rồi xoay lại, hồ sơ nằm đè lên ngăn, không bấm tới chữ được.
10. Năm tệp bài cũ phải sửa vì chọn trạng thái không còn dựng lại danh sách; không bỏ ca nào. **Ba câu đo nay đòi ít hơn** câu cũ; trọn bảng ở `bai-cu-da-sua.md`.
11. **Vì sao có ba lượt.** Lượt 1 xanh nhưng không dùng được: một tệp phụ do Python tự sinh làm bộ đo coi thước đã đổi. Lượt 2 tôi dừng vì người soát tìm ra một chỗ hàng này làm danh sách dựng lại khi không đáng; đã sửa. Lượt 3 là lượt này.
12. Hai sửa đổi nhỏ kèm theo: bảng trên máy vừa xoay ngang nay tự đo lại bề rộng (lỗi có sẵn), và mở lại một căn thì bàn phím luôn vào tên căn.
13. Chưa đo riêng: nhóm đang gập và chỗ đang cuộn khi chọn trạng thái.
14. Mốc so là đầu PR 489, vì hàng này dựng trên PR ấy.

## Các điểm người soát nêu ở lượt này

Không điểm nào là lỗi người dùng gặp.

| | Điều gì | Mức | Khuyến nghị |
| --- | --- | --- | --- |
| Ngoài-1 | Hai dòng ghi chú trong mã còn tả cách danh sách chạy trước hàng này. Người dùng không thấy gì khác | thấp | ghi hạn chế, sửa ở NQ-I |
| Ngoài-2 | Ca «người khác gỡ căn» trên trình duyệt thật do chính người đang gõ gỡ ở thẻ thứ hai, chưa có người thứ hai. **Chưa thấy lỗi, chỉ là bài đo chưa tới** | vừa | ghi hạn chế, thêm ca hai người ở NQ-I |
| Ngoài-3 | Ca «tự gỡ từ nút …» chỉ đo với máy chủ giả, chưa đo trên cơ sở dữ liệu thật dù hồ sơ có kê. **Chưa thấy lỗi, chỉ là bài đo chưa tới** | vừa | ghi hạn chế, thêm ca ở NQ-I |
| Ngoài-4 | Hồ sơ còn kê một phép phá không làm được nữa vì thiết kế đã đổi | thấp | ghi hạn chế |
| Ngoài-5 | Đang ghi cuộc gọi mà căn bị gỡ: câu đo «không còn tên chủ nhà» luôn xanh, vì tên vốn không hiện lúc đó. Giá thì đo đúng | thấp | ghi hạn chế |

Máy đã ghi cả năm vào mục hạn chế của hồ sơ. Anh muốn khác mục nào thì đổi chữ ở ô ấy trong dòng ký.

## Kết quả lượt ba

| Phép | Đo điều gì | Kết quả |
| --- | --- | --- |
| E1 | Chọn, đổi, bỏ trạng thái khi đang gõ | đạt, 103 ca |
| E2 | Xoay điện thoại khi đang gõ | đạt, 85 ca |
| E3 | Căn mở bằng liên kết rồi bấm dự án | đạt, 10 ca |
| E4 | Căn bị gỡ, đổi người, đổi sàn, mất quyền | đạt, 58 ca |
| E5 | Các việc trên ở trình duyệt thật | đạt, 16 ca |
| E6 | Gỡ căn, mất quyền, đổi sàn trên cơ sở dữ liệu thật | đạt, 10 ca |
| E7 | Bài cũ của các màn dùng chung | đạt, 2.274 ca |
| E8 | Cài lại từng lỗi thì bài phải đỏ | đạt, 29 trên 29 |
| E9 | Người soát nhìn sáu ảnh | đạt |
| E10, E11 | Màu và khuôn màn. Bản cũ cũng đạt, nên chỉ giữ cho khỏi hỏng | đạt |
| Bộ chung | `make check`, bản dựng, trọn bộ trình duyệt | đạt; trình duyệt 3.645 ca, 0 đỏ |

Ảnh `evidence/E9-step1.png` đã giảm số màu để vừa mức 500 KB của kho, sau khi người soát xem bản gốc.

Các ca trình duyệt chạy bằng Chromium trên dữ liệu mẫu; chưa thử Safari và máy điện thoại thật.
