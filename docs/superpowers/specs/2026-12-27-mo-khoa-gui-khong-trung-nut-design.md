# Nút xác nhận của hộp «Mở khoá gửi» không hiện ở chỗ nút vừa bấm — thiết kế

Ngày 27/12/2026 · hồ sơ `_acceptance/mo-khoa-gui-khong-trung-nut/` · dãy Z đợt studio · nền: ZL-3 đã ký, `eca1f2418`. Dãy K đo và viết bản
vá đầu; dãy Z tiếp nhận.

## Vấn đề

Trên điện thoại, chân hộp xếp hai nút chồng lên nhau, mỗi nút dài hết bề ngang, nút chính ở trên. Hộp đứng giữa màn, nên bề cao của cửa sổ
quyết định nút nào nằm dưới ngón tay. Ở bề cao 500 tới 710, đó là «Đúng là họ nhắn».

ZL-3 đã chặn cú chạm trong 0,6 giây sau khi số hiện. Cú chạm muộn hơn thì qua: máy ghi một cuộc gọi chưa ai gọi, mở khoá gửi, và không gỡ
được.

## Cách làm

Trên điện thoại (dưới 640):

- «Mở khoá gửi» xuống dưới câu lý do khoá, ở bên trái, thẳng với hình đầu câu chứ không thẳng với chữ: thụt vào thì ở chữ phóng 125 % nó lấn sang
  chỗ nút xác nhận.
- Hai nút của hộp đứng cạnh nhau: «Chưa chắc» bên trái, «Đúng là họ nhắn» bên phải, đúng thứ tự của màn rộng. Khi hẹp quá, «Chưa chắc»
  nhường chỗ trước; chữ của nút xác nhận chỉ xuống dòng khi không còn chỗ.

Ở mọi bề rộng:

- Trong lúc đọc số, chỗ của «Đúng là họ nhắn» được giữ trống, để nút ấy không hiện ra dưới ngón tay đang tới «Đóng».
- Đồng nghiệp đã mở khoá thì hộp nói ra và giữ lời ấy tới khi đóng. Trước đây, cuộc bị khoá lần nữa thì nút xác nhận hiện lại đè lên «Đóng».

Chạm lại chỗ cũ, dù muộn bao nhiêu, thì gặp nút đóng hoặc chỗ trống. Hai nút khác nhau theo bề ngang, nên bề cao không còn quyết định gì.

Khung hộp dùng chung `FormDialog` nhận hai lựa chọn, mặc định tắt: `sideBySide` và `hideSubmit="room"`. Phần sau lấy từ bản vá của hàng
ZL-7. Thanh báo của Hộp thư cho một nút xin riêng một dòng; mọi thanh khác giữ nguyên. Từ bề rộng 640 trở lên, hai nút và nút mở giữ nguyên
chỗ; chỉ khoảng trống lúc đọc số là mới.

Cách này theo đúng quyết định 3/12 của chủ kho, dòng `commit-place-by-container`: nút chính đứng ở cuối, bên phải.

| Lối khác                                             | Vì sao không chọn                                                                                                                            |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Giữ nút mở ở chỗ cũ, đặt nút chính của hộp sang trái | ngược quyết định 3/12; ai quen màn rộng, tìm nút thoát ở bên trái, có thể trúng nút ghi. Được: thanh báo khoá không đổi. Đã dựng và chụp ảnh |
| Neo hộp lên đầu hoặc xuống đáy màn                   | nút mở đứng cao thấp tuỳ câu lý do khoá, nên vẫn có bề cao trùng; và hộp này khác mọi hộp                                                    |
| Thêm ô tick «Tôi đã gọi» trước nút                   | thêm một bước cho mọi lần mở khoá đúng, thêm chữ mới; ô tick cũng có thể nằm dưới ngón tay                                                   |
| Kéo dài 0,6 giây                                     | chỉ dời lỗi đi: chạm lại muộn hơn vẫn ghi; người bấm đúng thì phải chờ                                                                       |

## Đặc tả UX

Không thêm màn, luồng, trạng thái hay chữ nào. Trên điện thoại: một nút của thanh báo khoá xuống dòng, hai nút của
một hộp đứng cạnh nhau. Ở mọi bề rộng: một chỗ trống được giữ trong lúc đọc.

## Giới hạn

- Chưa thử trên máy thật.
- Chữ phóng to 200 % ở máy hẹp hơn 430: nút xác nhận tràn một phần khỏi hộp. Ở 360 và 393 đây là điều mới: trước hàng này nút không tràn. Đã thử xếp dọc và thử ngắt chữ cả hai nút: hết tràn ngang nhưng đẩy cả hai nút xuống dưới mép màn ở 360×616, vì khung hộp dùng chung không cuộn được. Tới 150 % thì chữ của nút tự xuống dòng, không tràn.
- Chạm lại chỗ cũ có thể trúng «Chưa chắc»: hộp đóng, phải mở lại. Không có gì bị ghi.
- Trên điện thoại, các hộp khác vẫn xếp hai nút chồng lên nhau, nên hộp này trông khác chúng.
- Thanh báo khoá đổi chiều cao vì nút có dòng riêng. Với câu lý do dài nhất: cao thêm khoảng 32 điểm ở bề rộng 360, thấp đi khoảng 7 điểm ở 320.
