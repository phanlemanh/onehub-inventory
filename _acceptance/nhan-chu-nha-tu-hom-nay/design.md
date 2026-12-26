# Thiết kế — nhan-chu-nha-tu-hom-nay (hàng ZL-5)

Đầu chủ mở Hôm nay, bấm «Nhắn» cạnh nút gọi, sửa câu hỏi có sẵn rồi tự bấm «Gửi». Việc ở lại danh sách với dấu đã nhắn; chủ nhà
trả lời thì câu trả lời hiện ngay ở việc ấy.

## Cách làm

- **Dùng lại, không dựng lần hai.** Ô viết, khung đọc, cách gửi, ba kết cục và câu nói lý do là của Hộp thư (ZL-2). Tìm trên Zalo, kết
  bạn và khối «người Zalo» là của ZL-4. Hàng này chỉ thêm: chỗ bấm ở Hôm nay, câu điền sẵn, và dấu trên việc.
- **Tin nhớ nó hỏi về căn nào.** Thêm một cột tuỳ chọn «căn» vào tin của Hộp thư, ghi trong cùng lần đặt việc gửi. Không lập thực
  thể mới: quyền đọc, cách ly sàn, chuyển căn và xoá dữ liệu cá nhân đi theo tin như ZL-2 đã làm.
- **Dấu là kết quả của một luật, không phải một cột trạng thái.** Dấu tính từ mọi lần hỏi về căn ấy trong lượt, tức các lần muộn hơn mốc đã
  đưa căn vào danh sách (giá đặt, lần xác nhận, lúc vào trạng thái, cuộc gọi có người nghe). Ghi kết quả gọi làm mốc mới, nên dấu tự
  hết và lượt sau không còn dấu cũ. Nhiều lần hỏi thì gộp theo thứ tự: có người trả lời, rồi có tin đang chờ, rồi tin chưa rõ hay chưa đi.
- **Câu trả lời** là tin mới nhất của chủ nhà đến sau lần hỏi. Zalo không cho biết tin trả lời về căn nào, nên hai căn cùng hỏi một
  chủ nhà thì cả hai cùng hiện, và ngăn nói rõ điều ấy.
- **Thứ tự trong khung:** chủ nhà đã trả lời, rồi chưa nhắn, rồi đang chờ chủ nhà. Trong mỗi nhóm giữ thứ tự hôm nay. Hai con số đầu
  trang không đổi vì nhắn: chỉ một kết quả ghi lại mới làm hàng tươi.
- **Tin mới tới** bằng cách hỏi lại theo nhịp của ZL-2 (15 giây khi có việc đang chờ), dừng khi thẻ trình duyệt bị ẩn.
- **Việc kế trong Hộp thư** đọc chính luật của Hôm nay (`todayQueue`), không có luật thứ hai.

| Đang ở | Chuyện xảy ra | Dòng ghi |
| --- | --- | --- |
| Chưa nhắn | Bấm «Gửi» | «Đang gửi» rồi theo kết cục |
| Đang gửi | Đã chuyển | «Đã nhắn 09:30 · chờ chủ nhà» |
| Đang gửi | Bị từ chối, mất kết nối | «Chưa đi», giữ chỗ như chưa nhắn |
| Đang gửi | Người bấm mất căn | Dòng rời màn của người bấm kèm một câu báo; người mới thấy như chưa nhắn |
| Đang gửi | Không rõ | «Chưa rõ tin đã đi chưa», giữ chỗ như chưa nhắn |
| Đã nhắn | Chủ nhà trả lời | «Chủ nhà đã trả lời · …», lên đầu |
| Đã nhắn, đã trả lời | Ghi kết quả gọi khác «Không nghe máy» | Căn rời khung như hôm nay |
| Bất kỳ | Căn đổi người giữ | Người mới thấy dấu, người cũ hết thấy |

## Tin đầu tiên và lượt của sàn

Ngăn hỏi cửa đọc «gửi được không, vì sao» rồi mới vẽ ô viết; không suy từ dấu «đã là bạn». Cửa đặt việc là nơi quyết, cửa đọc trả cùng lý do. ZL-3 thêm lý do «đang bị khoá sau khi gộp» vào cả hai cửa.

ZL-2 khoá tin đầu ở cơ sở dữ liệu (`never-wrote`). Hàng này nới đúng một điều kiện: lần tìm gần nhất báo là bạn với số Zalo hiện nay của sàn, số của chủ nhà chưa đổi từ lần ấy, và người bấm giữ căn của chủ nhà ấy. Luật nằm ở cơ sở dữ liệu nên Hộp thư theo cùng.

| Bấm gì | Tốn của sàn |
| --- | --- |
| «Nhắn», mở ngăn, «Gửi» | không |
| «Tìm trên Zalo», có khi chưa biết là bạn: chưa tìm, chưa là bạn, đã mời, số vừa đổi, sàn đổi số; và khi đang khoá sau khi gộp, dù đã là bạn | 1 trong 100 lượt tìm một ngày |
| «Gửi lời mời» | 1 trong 20 lời mời một ngày |

## Việc kế trong Hộp thư (Hỏi-4)

Bản mẫu ZL-2 có vẽ ba phần này, dáng chưa ai chốt. Khuyên: nhãn viền ghi việc đầu tiên và mã căn trên từng dòng; nút «Lọc» ở đầu danh sách, đang lọc thì ghi tên việc («Lọc: Gọi chỉnh giá») thay cho số như «Lọc · 2», vì chủ kho không muốn số đếm ở đây;
cột căn có dòng «Việc kế», chưa có hai nút «Soạn câu hỏi», «Giữ giá» của bản mẫu cũ. Chỉ có hai việc Hôm nay đang có; «Thiếu ảnh» chưa phải việc của Hôm nay nên không vẽ. Lối khác: một hàng ba nút chọn luôn hiện, bớt một chạm nhưng tốn một hàng của
danh sách hẹp vốn đã có các thẻ «Chờ trả lời», «Đang mở», «Đã xong». Chỉ người giữ căn thấy ba phần này; Trưởng nhóm, Quản trị sàn và người được giao thì không.

## Câu điền sẵn (Hỏi-2)

| Việc | Căn bán | Căn cho thuê |
| --- | --- | --- |
| Giá giữ lâu, chưa từng xác nhận | «Chào anh chị, em ở sàn [Tên sàn]. Căn S1.01-0905 mình còn bán giá 5,71 tỷ không ạ? Có đổi gì anh chị nhắn em với ạ.» | «… còn cho thuê giá 15 triệu/tháng không ạ? …» |
| Đang giao dịch | «Chào anh chị, em ở sàn [Tên sàn]. Căn S1.01-0905 mình giao dịch tới đâu rồi ạ?» | như bên trái |
| Tạm ngừng | «Chào anh chị, em ở sàn [Tên sàn]. Căn S1.01-0905 mình đang tạm ngừng bán. Giờ anh chị muốn bán lại chưa ạ?» | «… tạm ngừng cho thuê. Giờ anh chị muốn cho thuê lại chưa ạ?» |

Căn chưa có giá thì bỏ vế giá. Không ký tên người bấm: chủ kho đã chốt «Không, tên chỉ trong sổ» (08/12).

## Dữ liệu và mô-đun

- Một migration: cột căn của tin (chỉ tin đi, cùng sàn, căn người bấm đang giữ, người nhận đứng tên căn), và cho đặt tin đầu tiên vào
  cuộc trống khi đã là bạn. Bộ kiểm cách ly thêm ca.
- `workspace` đứng trên `messaging`; `messaging` đã đứng trên `listings`, `contacts` nên đọc được luật của Hôm nay. Không có chiều ngược.
  «Mở Hộp thư» ở hồ sơ là chỗ cắm do `src/app` đưa vào, để `listings` và `contacts` không phải biết `messaging`.
- Quyền: không thêm dòng nào. Gửi dùng quyền gửi của ZL-2, cộng điều kiện của căn.

## Luật sản phẩm

- **SP-1:** giữ. Cột mới nằm trong bảng đã ép luật theo sàn; mọi truy vấn qua `withCompany`; phép đo riêng E8.
- **SP-3:** giữ. Mỗi tin một lần bấm, một người nhận; Enter ở ngăn này chỉ xuống dòng, vì chữ có sẵn là máy soạn và không được đi khi
  người chưa đọc. Phép đo riêng E4.
- **SP-4:** giữ. Trang khách không đọc bảng nào của hàng này; phép đo riêng E9.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Hôm nay → «Nhắn» ở một dòng → ngăn mở với câu có sẵn → sửa → «Gửi» → ngăn đóng, dòng ghi «Đã nhắn 09:30 · chờ chủ nhà» →
  chủ nhà trả lời, dòng lên đầu → mở lại đọc → «Ghi cuộc gọi» như hôm nay (điểm ra: dòng kế, hay Hộp thư).
- Biên: hai chủ nhà thì chọn người; chưa là bạn thì sang lối kết bạn; chưa tìm thì «Tìm trên Zalo».
- Lỗi & quay lại: tin chưa đi hay chưa rõ → dòng nói rõ, mở ngăn thấy lý do và chữ còn nguyên, người tự bấm lại.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Today (today) | Làm việc của ngày với chủ nhà: gọi hoặc nhắn, rồi ghi kết quả | Mở sản phẩm / Hộp thư, hồ sơ căn |
| Inbox (inbox, ZL-2 dựng) | Biết cuộc nào còn việc phải làm | Dải, hồ sơ căn, hồ sơ liên hệ / hồ sơ căn |
| Inventory, Contacts | Thêm một lối sang đúng cuộc trò chuyện | như cũ / Hộp thư |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-today-goi-bo-thay-doi | today | Như hôm nay; ngăn nhắn dùng cùng câu hỏi khi chữ đã sửa mà bấm đóng | Bỏ hay viết tiếp |
| ST-today-goi-con-thieu | today | Như hôm nay; ô viết trống mà bấm «Gửi»: «Chưa có chữ nào để gửi.» | Viết rồi gửi |
| ST-today-nhan-soan | today | Ngăn: tên căn, tên chủ nhà, tin gần nhất, ô viết có câu sẵn | Sửa, «Gửi» |
| ST-today-nhan-dang-gui | today | Dòng: «Đang gửi» | Chờ, làm việc khác |
| ST-today-nhan-cho | today | Dòng: «Đã nhắn 09:30 · chờ chủ nhà» | Làm việc khác |
| ST-today-nhan-tra-loi | today | Dòng: «Chủ nhà đã trả lời · Vẫn giá cũ em nhé.» | Mở đọc, «Ghi cuộc gọi» |
| ST-today-nhan-chua-di | today | Dòng: «Chưa đi»; ngăn: lý do của ZL-2, chữ còn nguyên | «Gửi lại» |
| ST-today-nhan-chua-ro | today | Dòng: «Chưa rõ tin đã đi chưa» | Xem điện thoại của sàn rồi tự quyết |
| ST-today-nhan-chua-tim | today | Ngăn: tên chủ nhà, «Tìm trên Zalo» | Bấm tìm |
| ST-today-nhan-so-vua-doi | today | Ngăn: tin cũ, «Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi.», «Tìm trên Zalo» | Tìm lại, hoặc gọi |
| ST-today-nhan-san-doi-so | today | Ngăn: tin cũ, «Cuộc này thuộc số Zalo trước của sàn. Gọi chủ nhà, hoặc tìm lại trên Zalo.», «Tìm trên Zalo» | Gọi, hoặc tìm lại. Tìm lại chưa mở lối gửi: ra người đã là bạn với số mới thì nhắn được, chưa là bạn thì chờ họ nhắn hay nhận lời mời |
| ST-today-nhan-nhac-so-moi | today | Ngăn có ô viết; trên ô viết là câu nhắc của ST-inbox-nhac-so-moi ở ZL-3: «Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà. Gọi chủ nhà bằng số không lấy từ cuộc trò chuyện này.» | Gọi trước, hay gửi; sàn gửi tin đầu tiên thì câu nhắc tắt |
| ST-today-nhan-khoa-sau-gop | today | Ngăn: tin cũ, cùng câu với ST-inbox-khoa-sau-gop của ZL-3: «Liên hệ này đã được gộp. Tìm lại trên Zalo bằng số của chủ nhà trước khi gửi.», «Tìm trên Zalo»; không còn số riêng để tìm: «Liên hệ này đã được gộp. Thêm số của chủ nhà rồi tìm trên Zalo. Đừng lấy số trong cuộc trò chuyện này, có thể là số của người khác.», không có nút tìm; người không sửa được liên hệ thấy «Liên hệ này đã được gộp. Nhờ Trưởng nhóm thêm số của chủ nhà.» | Tìm lại, hoặc gọi |
| ST-today-nhan-chua-ban | today | Ngăn: «Chưa kết bạn với Zalo của sàn.», «Kết bạn», «Tìm trên Zalo» | Mời, tìm lại nếu họ đã kết bạn, hoặc gọi |
| ST-today-nhan-da-moi | today | Ngăn: «Đã mời kết bạn 24/12 · [Tên]», «Họ đồng ý rồi thì tìm lại để nhắn.», «Tìm trên Zalo» | Tìm lại, hoặc gọi |
| ST-today-nhan-het-ban | today | Dòng: «Chưa đi»; ngăn: Zalo từ chối, chữ còn nguyên, «Tìm trên Zalo» | Tìm lại, hoặc gọi |
| ST-today-nhan-moi-chua-ro | today | Ngăn: «Chưa rõ lời mời đã đi chưa.», «Tìm trên Zalo» | Tìm rồi mới mời lại, hoặc gọi |
| ST-today-nhan-het-luot-tim | today | Ngăn: chỗ nút là «Hôm nay sàn đã hết lượt tìm trên Zalo.» | Gọi |
| ST-today-nhan-het-luot-moi | today | Ngăn: chỗ nút là «Hôm nay sàn đã hết lượt mời kết bạn.» | Gọi |
| ST-today-nhan-khong-zalo | today | Ngăn: «Số này không có Zalo, hoặc người ấy chặn tìm bằng số.» | Gọi |
| ST-today-nhan-mat-noi | today | Ngăn: chỗ nút «Gửi» là «Zalo của sàn mất kết nối từ 09:12, đang tự nối lại.» | Chờ, chữ còn nguyên |
| ST-today-nhan-mat-can | today | Lời báo: «Tin chưa đi: bạn không còn giữ căn S1.01-0905.» | Đóng |
| ST-today-nhan-het-phien | today | Ngăn: chỗ nút «Gửi» là «Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.»; «Tìm trên Zalo», «Kết bạn» cũng vậy | Nhờ Quản trị sàn, hoặc gọi |
| ST-inbox-viec-ke | inbox | Dưới tin mới nhất: «Gọi chỉnh giá · S1.01-0905»; cột căn: «Việc kế: Gọi chỉnh giá» | Mở cuộc, hỏi, ghi kết quả |
| ST-inbox-gui-lai-cua-nguoi-khac | inbox | Ở tin hỏi về căn mà chưa đi: «Tin này hỏi về căn của [Tên] E. Để [Tên] E gửi lại.», tên là người đang giữ căn lúc xem | Nhắc người ấy, hay viết tin mới |
| ST-inbox-gui-lai-chua-ai-giu | inbox | Như trên, căn chưa ai giữ: «Căn này chưa có ai giữ. Nhận căn rồi gửi lại.» | Nhận căn, hay viết tin mới |
| ST-inbox-khong-viec | inbox | Không có dòng nào về việc | Đọc, trả lời |
| ST-inbox-dang-loc | inbox | Nút «Lọc: Gọi chỉnh giá», danh sách chỉ còn cuộc có việc ấy | Mở cuộc, hay bỏ lọc |
| ST-inbox-loc-rong | inbox | «Không có cuộc nào có việc này.» | Bỏ lọc |
| ST-inventory-mo-hop-thu | inventory | Phần Chủ nhà của hồ sơ căn: nút phụ «Mở Hộp thư» | Mở đúng cuộc |
| ST-contacts-mo-hop-thu | contacts | Hồ sơ liên hệ: nút phụ «Mở Hộp thư» | Mở đúng cuộc |
| ST-inventory-loading | inventory | Như hiện nay, không có «Mở Hộp thư» khi chưa mở được hồ sơ | Như hiện nay |
| ST-inventory-empty | inventory | Như hiện nay, không có «Mở Hộp thư» khi chưa mở được hồ sơ | Như hiện nay |
| ST-inventory-error | inventory | Như hiện nay, không có «Mở Hộp thư» khi chưa mở được hồ sơ | Như hiện nay |
| ST-inventory-no-results | inventory | Như hiện nay, không có «Mở Hộp thư» khi chưa mở được hồ sơ | Như hiện nay |
| ST-contacts-loading | contacts | Như hiện nay, không có «Mở Hộp thư» khi chưa mở được hồ sơ | Như hiện nay |
| ST-contacts-empty | contacts | Như hiện nay, không có «Mở Hộp thư» khi chưa mở được hồ sơ | Như hiện nay |
| ST-contacts-error | contacts | Như hiện nay, không có «Mở Hộp thư» khi chưa mở được hồ sơ | Như hiện nay |
| ST-contacts-no-results | contacts | Như hiện nay, không có «Mở Hộp thư» khi chưa mở được hồ sơ | Như hiện nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Ngăn mở bên phải từ 768 trở lên, từ đáy trên điện thoại, như ngăn kết quả cuộc gọi. Mỗi lúc chỉ một ngăn mở.
- Mở ngăn thì tiêu điểm ở ô viết, con trỏ cuối câu; Enter xuống dòng; gửi bằng nút, hay bằng bàn phím khi tiêu điểm ở nút.
- Nút đang có không đổi chỗ: máy tính «Nhắn» đứng bên trái «Ghi cuộc gọi», điện thoại «Nhắn» đứng bên phải «Gọi».

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `FramedList`, `ListFace`, `Badge`, `Button` | dùng | Hôm nay đang dùng |
| Ô viết, khung đọc của Hộp thư; khối «người Zalo» | dùng | ZL-2, ZL-4 dựng; chỉ mở thêm ở cửa `ui` |
| Ngăn nhắn | ghép | Khung ngăn của kết quả cuộc gọi, ruột của Hộp thư |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: khuôn Trang chủ của kho (`design/patterns/trang-chu.md`): khung việc và ngăn kết quả; luồng hiển nhiên nên không tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Hỏi chủ nhà về căn cần làm hôm nay mà không phải gọi đúng lúc |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Lối của nút (Hỏi-1)

Bản bấm được: `ban-mau/hom-nay-nhan.html` (mở thẳng bằng trình duyệt, dữ liệu mẫu, không gọi máy chủ).

- **A (khuyên)** — hai nút viền cạnh nhau. Đúng chữ của lộ trình; thấy ngay hai cách. Khuôn Trang chủ đang ghi «đúng một nút mỗi dòng», nên
  phải đổi luật ấy thành «một nút ghi việc, kèm nhiều nhất một nút nhắn».
- **B** — một nút «Hỏi chủ nhà», trong ngăn có hai thẻ «Nhắn», «Gọi». Giữ luật một nút; trên điện thoại gọi mất một chạm, mà gọi một chạm là lời
  hứa của hàng 14.
- **C** — «Nhắn» là nút hình cạnh nút chữ. Gọn hơn; người mới phải đoán hình.

## Ghi chú cho người dựng

Ghi sau khi chủ kho duyệt phạm vi, 24/12. Không đổi tiêu chí nào.

- **Đợi hàng NQ-B vào nhánh chính rồi mới viết màn** (giám sát, 24/12; đọc lại mã của hàng ấy trước khi viết). Từ đó bộ kiểm đỏ nếu thiếu một trong bốn điều:
  - ô gõ chữ mới phải nối câu hỏi «Bỏ thay đổi?», hoặc khai lý do không nối;
  - mở thứ khác đè lên chỗ đang gõ phải đi qua câu hỏi ấy;
  - nút khoá vì lý do khác «đang lưu» phải khai;
  - ngày giờ phải viết qua hàm chung.
  Ở hàng này chạm: ô viết của ngăn «Nhắn», việc mở ngăn hay hồ sơ khác khi đang gõ dở, mọi chỗ nút «Gửi» bị khoá có lý do, và giờ trong «Đã nhắn 09:30 · chờ chủ nhà».
  Tên hàm theo kế hoạch của NQ-B, chưa có mã, đọc lại khi hàng ấy vào: hộp có ô gõ dùng `FormDialog`, để nguyên `askBeforeDiscard`; ngăn tự dựng dùng `useLeaveAsk(true)`; mở hồ sơ khác qua `openRecordAddress`, `openSendAddress`, `openDraftAddress`; việc khác bọc trong `leaveOpenRecord`; miễn trừ là một dòng ở `tests/mot-khoi-mot-kieu/declared.ts`.
- **«Số vào sổ sau tin đầu tiên» ở AC-2 và E2 đọc theo AC-7 của ZL-3:** ZL-3 nay gọi là số vào sổ sau **mốc của cuộc**, tức lúc cuộc bắt đầu, hoặc lúc sàn nối Zalo lần đầu nếu cuộc bắt đầu sau khi sàn đã đổi số Zalo. Ngăn «Nhắn» dùng chung luật và câu nhắc của ZL-3, không viết luật thứ hai.
- **Kế hoạch dựng:** `docs/superpowers/plans/2026-12-24-nhan-chu-nha-tu-hom-nay.md`.
- **Màn Hộp thư chưa có trong sổ màn.** Khi ZL-2 vào nhánh chính thì thêm `inbox` vào `screens:` của hợp đồng và một mục `## Màn inbox` vào `chung-minh-man.md`, trước khi viết mã.

## Rủi ro

- Số của sàn nhắn nhiều chủ nhà mỗi ngày có thể bị Zalo hạn chế. Giảm bằng: chỉ nhắn người đã là bạn hay đã nhắn sàn, mỗi tin một lần bấm.
- Hai căn một chủ nhà: người đọc phải tự hiểu câu trả lời về căn nào. Màn nói rõ, không đoán.
