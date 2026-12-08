# Hộp thư Zalo — cắt thành hàng lộ trình

Ngày 08/12/2026. Trang này trình bản cắt để chủ kho chốt. Bản cắt vào lộ trình khi PR chứa trang này được gộp; trước đó
nó là đề xuất. Căn cứ: lời chủ kho ở `docs/zalo-inbox/quyet-dinh.md`, mô hình hộp thư chung ở
`docs/zalo-inbox/phan-tich.md`, các cơ hội ở `docs/zalo-inbox/co-hoi.md`. Bản phạm vi máy đọc: `docs/plan/pham-vi-zalo-1.md`.

## 1. Tám hàng, theo thứ tự làm

Đợt mang tên `zalo-1`. Cột «Nguồn» nói hàng ấy đứng trên lời chủ kho hay mới là đề xuất của máy.

| Hàng | Người dùng làm được gì                                                                                                         | Đứng trên             | Cỡ  | Nguồn                           |
| ---- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------- | --- | ------------------------------- |
| ZL-1 | Quản trị sàn nối Zalo của sàn bằng quét mã, thấy kết nối còn sống hay đã mất, và ngắt được                                     | 9, 22                 | 10  | Lời chủ kho 08:32, 08:43        |
| ZL-2 | Đầu chủ mở Hộp thư, đọc tin chủ nhà của căn mình giữ nhắn tới Zalo của sàn, và tự bấm gửi câu trả lời                          | ZL-1, 13              | 10  | Lời chủ kho 07:57 đến 08:35     |
| ZL-3 | Trưởng nhóm thấy cuộc trò chuyện chưa giao, giao cho một người, và mỗi vai chỉ thấy đúng phần của mình                         | ZL-2, 9e, 18a         | 10  | Lời chủ kho 08:18               |
| ZL-4 | Đầu chủ ghi số chủ nhà thì thấy số ấy có Zalo không, và tự bấm gửi lời mời kết bạn từ Zalo của sàn                             | ZL-1, 13              | 8   | Đề xuất của máy (Z3)            |
| ZL-5 | Đầu chủ bấm «Nhắn» ở một việc của Hôm nay, sửa câu hỏi điền sẵn rồi tự bấm gửi, và thấy câu trả lời của chủ nhà ngay ở việc ấy | ZL-2, 14              | 9   | Đề xuất của máy (Z1)            |
| ZL-6 | Đầu chủ bấm một lần để ghi câu trả lời của chủ nhà thành kết quả cuộc gọi mà máy gợi ý                                         | ZL-5, 14a             | 9   | Đề xuất của máy (Z2)            |
| ZL-7 | Đầu chủ kèm thẻ căn vào tin nhắn và đưa ảnh chủ nhà gửi vào ảnh của căn                                                        | ZL-2, 15              | 8   | Lời chủ kho 08:37               |
| ZL-8 | Đầu khách gửi các căn đã chọn qua Zalo của sàn ngay trong ngăn «Gửi cho khách», kèm ảnh, tin và link, và thấy lần gửi ở Đã gửi | ZL-1, ZL-4, 16 đến 18 | 10  | Lời chủ kho 09:07, 10:02, 10:11 |

«Cỡ» là số điều người duyệt sẽ kiểm ở Cổng Bằng chứng; khoảng mục tiêu của kho là 8 đến 10. Cả tám hàng thuộc hạng nặng
nhất (T3) vì đều chạm dữ liệu của sàn.

### Vì sao thứ tự này

- **ZL-1 trước hết.** Mọi hàng sau đứng trên kết nối, và toàn bộ rủi ro kỹ thuật của lối nối không chính thức nằm ở đây.
  Hàng này hỏng thì biết sớm, chưa tốn công dựng màn.
- **ZL-2 rồi ZL-3.** Hộp thư đọc và trả lời được trước; giao việc và phân quyền theo vai là hàng riêng ngay sau, vì quyền
  là lớp khó đảo và kho không cho một hàng chạm hai lớp khó đảo.
- **ZL-4 đến ZL-6** nối hộp thư vào việc hằng ngày của Đầu chủ. Đây là chỗ hộp thư tiết kiệm công nhiều nhất.
- **ZL-7 và ZL-8** đứng trên ảnh của căn (hàng 15) và gửi link (hàng 16 đến 18) nên chỉ làm được sau khi các hàng ấy giao
  xong.

Sau ZL-2, bốn nhánh ZL-3, ZL-4, ZL-5 và ZL-7 không chờ nhau nên chạy song song được.

### Chỗ đứng so với ba mốc MVP

Không hàng nào của đợt này gắn vào ba mốc 14/12, 18/12 và 21/12. Các hàng ấy đứng trên hàng 13 đến 18a và hàng 22, tức
là trên bản chạy thật, nên tự nhiên đi sau Ra mắt. Đợt không mang ngày: kho chưa có sự kiện nào tạo hạn cho Hộp thư Zalo.

## 2. Bảy mục chờ điều kiện

| Mục | Việc                                                       | Vì sao chưa cắt                                                    | Mở lại khi                                          |
| --- | ---------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------- |
| ZH1 | Hẹn xem nhà tạo nhắc hẹn trong cuộc trò chuyện Zalo (Z5)   | Chưa có lịch xem; Zalo tự nhắc chủ nhà nên chủ kho cần xét         | Có hàng lịch xem và chủ kho đã xét                  |
| ZH2 | Câu mẫu của sàn chèn vào ô soạn (Z6)                       | Chưa biết người dùng gõ lặp câu nào                                | Hộp thư dùng thật hai tuần, thấy câu gõ lặp         |
| ZH3 | Nhãn Zalo theo người được giao (Z8)                        | Giá trị thấp                                                       | Có trả lời trùng giữa điện thoại số sàn và Hộp thư  |
| ZH4 | Hoãn một cuộc trò chuyện tới giờ                           | Hôm nay đã là nơi nhắc việc                                        | Thấy cuộc bị quên khi chủ nhà hẹn trả lời sau       |
| ZH5 | Đầu khách đọc và trả lời khách của mình trong Hộp thư      | Chủ kho chọn «Chủ nhà trước»; quan hệ với khách thuộc ai chưa chốt | ZL-8 dùng thật và chủ kho mở Hộp thư cho phía khách |
| ZH6 | Đọc bài trong nhóm môi giới thành căn chờ khớp (Z9)        | Dữ liệu cá nhân của người ngoài sàn; điều khoản Zalo nặng          | Chủ kho xét riêng và cho mở                         |
| ZH7 | Dịch vụ giữ kết nối chạy hoàn toàn trên hạ tầng ở Việt Nam | Lời chủ kho 08:43: nhiều sàn mới chuyển; hôm nay mới một sàn       | Sàn thứ hai nối Zalo của sàn                        |

## 3. Không làm

Ba cơ hội ngược luật sản phẩm, không vào bản phạm vi: số của sàn tự nhắn báo nội bộ (Z10); danh mục căn tự cập nhật trên
hồ sơ Zalo của sàn (Z11); trả lời tự động, tạo nhóm, đăng nhóm, đăng nhập bằng Zalo (Z12).

## 4. Ra khỏi kho: việc của người

Bốn việc này không thành hàng vì máy không làm và không chứng được:

- Sửa chữ của luật «Người luôn là người bấm gửi», hiện còn nói «tài khoản Zalo của chính mình». Chủ kho sửa, trước Cổng
  Bằng chứng của ZL-1.
- Chuẩn bị một số Zalo riêng cho sàn, không dùng số cá nhân của ai. Chủ sàn làm, trước khi ZL-1 chạy thử.
- Quét mã nối lần đầu, và không mở Zalo trên trình duyệt bằng số ấy (mở là kết nối của sản phẩm bị ngắt). Quản trị sàn làm.
- Chọn chỗ chạy dịch vụ luôn bật, mở tài khoản và đặt khoá bí mật. Chủ kho làm; máy soạn sẵn phần còn lại. Chi phí hằng
  tháng trình ở Cổng Phạm vi của ZL-1.

## 5. Câu để dành cho Cổng Phạm vi của từng hàng

Máy không hỏi các câu này bây giờ; mỗi câu được hỏi một lần khi hàng của nó mở.

- ZL-1: dịch vụ luôn bật chạy ở đâu và tốn bao nhiêu mỗi tháng.
- ZL-2: Hộp thư là họ màn mới, trình ứng viên bằng ảnh. Bản bấm được của phiên thảo luận ở nhánh `claude/zalo-inbox-ban-mau`.
- ZL-6: ngưỡng đúng của gợi ý trên bộ tin mẫu.
- ZL-8: ngưỡng số căn kèm ảnh trong một lần gửi (mẫu dùng 10); và khách trả lời số của sàn thì ai thấy khi mục ZH5 chưa mở.

## 6. Máy đã soát gì

- Độ phủ: 24 mã của bản phạm vi, mỗi mã ở đúng một chỗ (17 mã vào tám hàng, 7 mã vào mục chờ). Lệnh soát của kho thoát xanh.
- Sáu luật cắt: mỗi hàng một kết quả và mở bằng vai; hàng sau đứng trên hàng trước đã giao; không hàng nào chạm hai lớp
  khó đảo (ZL-1 chạm đăng nhập, ZL-2 chạm dữ liệu người dùng, ZL-3 chạm quyền); cỡ từ 8 đến 10; không đặt ngày; mã chưa cắt
  có lý do và điều kiện mở lại.
- Trang tri thức của đợt và nguồn của nó: lệnh kiểm tri thức báo 0 lỗi.
- Chưa soát: ba hàng ZL-4, ZL-5, ZL-6 đứng trên đề xuất của máy, chủ kho chưa chốt từng mục. Gộp PR này là chốt cả ba vào
  lộ trình; bỏ hàng nào thì nói trước khi gộp.
