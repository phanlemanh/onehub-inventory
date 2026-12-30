# Thẻ ký Cổng Bằng chứng · Trang cũ không ghi nhầm

> **Máy kết luận: ĐẠT**, ở vòng chấm hai trên ba. Bản được chấm: `903264bd7`.
> Hàng này nhắm bản thật **1/1**. Bản 31/12 ra với lỗi này theo lời anh lúc 20:56:57 ngày 30/12. Lời ấy dựa trên cảnh hai trang; đêm nay đo ra thêm cảnh một trang, giám sát sẽ hỏi anh riêng.
> Chưa đẩy lên GitHub, nên CI chưa chạy.

## Cần anh hai điều

**1. Ký hay trả.** Khuyến nghị: ký. Điền một chữ vào ô `___` rồi gõ ở phiên C:

```text
/acceptance-gate:signoff trang-cu-khong-ghi-nham Ngoài-1: ghi Known limits; Ngoài-2: ghi Known limits; Ngoài-3: ghi Known limits; Ngoài-4: chấp nhận, không sửa; Ngoài-5: mở hợp đồng mới; Ngoài-6: ghi Known limits; Ngoài-7: ghi Known limits; Ngoài-8: ghi Known limits; Ngoài-9: ghi Known limits; Ngoài-10: ghi Known limits; Ngoài-11: ghi Known limits; Ngoài-12: ghi Known limits; Ngoài-13: ghi Known limits; cắt/hoãn: đồng ý cắt; Treo: phê hết; gộp: khi CI xanh; ký hay trả: ___
```

**2. Có cho đẩy nhánh lên GitHub không: `___`.** Khuyến nghị: cho đẩy, nhưng **sau khi bản 31/12 đã lên**.
Kho công khai: đẩy lên là ai cũng đọc được cách lỗi này xảy ra, trong lúc bản thật còn lỗi cho tới khi bản 1/1 ra. Không đẩy thì CI không chạy và hàng này không gộp được.

Ô «gộp: khi CI xanh» chỉ có hiệu lực khi anh đã cho đẩy, và sau khi PR 480 (kết bạn, nhắn tin với khách) vào bản chính. Muốn tự bấm gộp thì xoá ô ấy.

## Hàng này làm gì

Chặn hai cách ghi nhầm công ty.

| Người dùng làm gì | Trước | Nay |
| --- | --- | --- |
| **Một trang.** Xem trước tệp Excel ở công ty cũ, đổi công ty ngay trên trang, rồi bấm Áp | **Cả tệp vào công ty mới** (đo: 372 trên 372 dòng), màn báo «Đã thêm 372 dòng» | Đổi công ty là màn về bước chọn tệp; không ghi gì |
| **Hai trang.** Ở trang thứ hai, đổi công ty hoặc người khác đăng nhập; rồi bấm lưu ở trang thứ nhất | Ghi vào công ty mới, dưới tên người mới. Màn báo «Đã thêm …», vẫn mang tên công ty cũ | Máy chủ từ chối, không ghi gì. Một hộp báo, chỉ có nút «Tải lại trang» |

**Cảnh một trang là điều mới biết đêm nay**; tối 30/12 em chỉ báo anh cảnh hai trang. Nó có sẵn ở mã của bản thật đang chạy (`a668d8b89`, đo trên bản dựng ở máy này), không phải lỗi mới của bản 31/12.

Ai lỡ nạp nhầm thì bấm «Hoàn tác lần nạp tệp» ngay ở màn vừa nạp xong: gỡ hết 372 dòng. Rời màn ấy rồi thì không màn nào còn nút này; hàng này không đổi điều đó.

Bốn ảnh hộp báo: `evidence/hop-bao-360.png`, `-414`, `-1024`, `-1440`. Lời trong hộp anh đã duyệt; **hình thì chưa**, ký là nhận cả hình.

## Đọc trước khi ký

1. **Nạp tệp Excel mà đổi công ty ngay trên trang: đỡ một lỗi nặng, thêm một bất tiện.** Đã đo trên trình duyệt với tệp mẫu 372 dòng; trọn số đo ở `evidence/do-nap-excel.md`.

   | | Bản chính hôm nay | Bản sửa |
   | --- | --- | --- |
   | Xem trước ở A, đổi sang B, rồi bấm Áp | **Cả 372 dòng vào B** | Màn về bước chọn tệp; B không thêm dòng nào |
   | Đã bấm Áp, đổi sang B khi đang nạp | 200 dòng vào A, dừng; B không thêm dòng nào. Còn nút «Thử lại»: về A bấm là nạp đủ | Cũng 200 dòng vào A, dừng; B không thêm dòng nào. **Màn về trống, không báo gì, mất nút «Thử lại»** |

   Gặp dòng dưới ở bản sửa thì về A nạp lại đúng tệp ấy: máy thêm nốt 172 dòng, không căn nào bị trùng. Màn không tự nhắc còn thiếu; người dùng chỉ thấy «200 dòng» ở mục Lần nạp tệp gần đây, và nút ghi «Áp 172 dòng» khi nạp lại. Khuyến nghị: nhận, và mở một hàng riêng sau phát hành để màn báo lại (Ngoài-5). Hai cảnh này đo tay ngoài vòng chấm, chưa có bài tự động giữ; bài sẵn có (E15) đo đổi công ty ở màn Zalo và biểu phí. Hàng riêng ấy sẽ thêm bài.
2. **Khi trang nhất thời không đọc được phiên, lời ghi bị từ chối dù phiên có thể vẫn còn.** Màn nói câu lưu lỗi sẵn có của nó: có màn nói hết phiên, có màn chỉ mời bấm lại. Bấm lại không được; tải lại trang là dùng tiếp, nhưng chữ đang gõ sẽ mất. Chỉ xảy ra khi máy chủ hỏi cơ sở dữ liệu bị lỗi đúng lúc vẽ trang; tần suất chưa đo.
3. **Trang mở từ trước bản này chưa được bảo vệ** tới khi tải lại. Anh đã chọn cho qua (20:56:57 ngày 30/12).
4. **Nạp tệp Excel hay tải nhiều ảnh thì trang gửi từng lô.** Trang cũ bị chặn giữa chừng thì các lô trước đã vào công ty cũ, dù hộp nói «Việc vừa bấm chưa được làm». Nạp lại đúng tệp Excel ấy thì không trùng căn (đã đo ở mục 1, với mã căn có trong danh mục chung; mã lạ chưa đo). Ảnh thì chưa đo.
5. **Hộp có thể hiện khi không ai vừa bấm**, ở hai chỗ trang tự gửi: hộp mã nối Zalo đang mở, và ô lọc số ở Liên hệ.
6. **Đổi công ty ngay trên trang thì màn cài đặt tải lại, mất chữ gõ dở.** Anh đã đồng ý lúc 22:05:07 ngày 30/12. Tiêu chí này viết sau khi đã sửa mã; bài của nó được chứng minh bằng cách tháo bản sửa ra cho đỏ.
7. **Thêm một ngoại lệ vào bài canh của hàng đã ký `hop-hoi-mot-cach-tra-loi`.** Hộp này chỉ có một nút và không đóng được. Khung hộp hỏi chung luôn có lối «Thôi», mà «Thôi» thì để lại một trang không ghi được nữa. Hồ sơ đã ký không bị sửa.
8. **CI không chạy bài hai trang trên trình duyệt**; bài ấy chạy tay và ở lượt chấm. CI có chạy bài gọi thật mọi cửa ghi.
9. **Không có phiên chấm nhìn ảnh.** Bài trình duyệt đo hộp nằm trên cùng, giữ tiêu điểm, không đóng được, ở bốn khổ.

## Kết quả vòng hai

| Phép | Đo điều gì | Kết quả |
| --- | --- | --- |
| E1, E2 | 44 cửa ghi: trang của công ty khác, của người khác, đều bị từ chối; không bảng nào đổi | đạt |
| E3 | Trang đúng, và trang mở từ trước, ghi như cũ | đạt |
| E4 | Cửa ghi mới mà chưa ai xếp thì máy báo đỏ | đạt |
| E5 | Mọi lời ghi của trang mang dấu chủ trang | đạt |
| E6, E7, E8 | Hai trang thật, bốn khổ: thêm khách, thêm căn, ngắt Zalo bị từ chối, đúng một hộp | đạt |
| E9 | 20 cửa Hộp thư: trang cũ bị từ chối, trang đúng ghi được | đạt |
| E10 | Câu từ chối và nhật ký không lộ tên, số | đạt |
| E11 | Người cùng công ty đăng nhập: giá, hồ sơ, khách không mang tên họ | đạt |
| E12, E13 | Tháo từng lớp chặn thì bài phải đỏ: 12 phép ở máy chủ, 3 ở trình duyệt | đạt |
| E14 | Đúng khuôn màn. Bản cũ cũng đạt, nên phép này chỉ giữ cho khỏi hỏng | đạt |
| E15 | Đổi công ty ngay trên trang | đạt |
| Bộ chung | `make check`, dựng, trọn `make e2e` (0 đỏ) | đạt |

**Vòng một (31/12, 0:36) bị trả về** dù mọi phép đều đạt: người soát nêu hai điểm trong hợp đồng, nay đã chữa. Một là điều ở mục 2; trước đó lời ghi ấy được cho qua. Hai là Hộp thư thiếu đối chứng «trang đúng thì ghi được».

## Mười ba điểm ngoài hợp đồng

Không điểm nào nói sản phẩm ghi nhầm sang công ty khác. Các điểm này chưa qua người kiểm chéo thứ hai. Ngoài-5 là điều người dùng gặp; mười hai điểm kia nói về bài đo, mã trùng, tài liệu. **Chín điểm đánh dấu ✔ đã có bản vá viết sẵn**, từng chạy đạt cùng `make check`; làm thành một PR nhỏ sau phát hành.

| | Điều gì | Mức | Có vá | Khuyến nghị |
| --- | --- | --- | --- | --- |
| Ngoài-1 | Bảng kê tệp của các phép đo cửa ghi còn thiếu, nên lần sửa sau có thể dùng lại kết quả cũ | vừa | ✔ | ghi hạn chế |
| Ngoài-2 | Luật mới cho mọi cửa ghi chưa có trang quyết định (đã viết, giữ số 0115) | thấp | ✔ | ghi hạn chế |
| Ngoài-3 | Phép so dấu viết ở hai chỗ, hôm nay cho cùng kết quả; sau này sửa một chỗ thì lệch | thấp | | ghi hạn chế |
| Ngoài-4 | Một dòng ghi chú trong bài đo chỉ sai thư mục | thấp | ✔ | chấp nhận |
| **Ngoài-5** | **Đang nạp Excel mà đổi công ty trên trang thì việc nạp dừng, màn không báo và mất nút «Thử lại» (mục 1, đã đo)** | thấp | | **mở hàng riêng** |
| Ngoài-6 | Bài đo chưa chứng minh nó nghe được câu báo thành công | vừa | ✔ | ghi hạn chế |
| Ngoài-7 | Phép tháo lớp chặn trên trình duyệt chưa ghim lý do đỏ | vừa | ✔ | ghi hạn chế |
| Ngoài-8 | Bài đọc từ trang cũ chỉ đo «không bị từ chối», chưa đo nội dung | vừa | ✔ | ghi hạn chế |
| Ngoài-9 | Bài canh chưa bắt hết các cách một cửa tự nói «hết phiên»; sót thì có ngày hộp hiện sai | vừa | ✔ | ghi hạn chế |
| Ngoài-10 | Bài đo nhật ký chưa chứng minh nó nghe được nhật ký | thấp | ✔ | ghi hạn chế |
| Ngoài-11 | Chưa có bài quét cách gửi mới không đi qua đường gắn dấu | thấp | ✔ | ghi hạn chế |
| Ngoài-12 | Bộ đếm «tên công ty mới đứng cạnh dữ liệu cũ» chưa từng được thấy tăng | thấp | | ghi hạn chế |
| Ngoài-13 | Phép đúng khuôn màn (E14) chưa chứng minh nó đỏ được | thấp | | ghi hạn chế |

## Sau khi anh ký

- Hàng này đứng trên PR 480, nên chỉ gộp sau PR ấy. PR 468 và 459 vào trước thì máy ghép bản chính, xem phép nào cũ và đo lại đúng phép ấy; phải sửa mã sản phẩm thì máy xin anh ký lại.
- Đưa lên bản thật là một lời riêng của anh, không nằm trong chữ ký này.
