# Thiết kế — so-co-zalo-va-ket-ban (hàng ZL-4)

Ở phần «Chủ nhà» của hồ sơ căn, người ghi số xem được số ấy có Zalo không, và tự bấm gửi một lời mời kết bạn từ Zalo của sàn.

## Cách làm

| Việc | Người làm gì | Máy làm gì |
| --- | --- | --- |
| Xem số | Bấm «Xem trên Zalo» cạnh số đang gõ, hoặc trong «…» của một chủ nhà đã ghi | Hỏi Zalo đúng một số, hiện tên, ảnh và quan hệ tại chỗ |
| Mời | Bấm «Kết bạn», đọc hay sửa lời chào, bấm «Gửi lời mời» | Gửi đúng một lời mời, ghi ai mời và lúc nào |
| Thấy đã mời | Không làm gì | Dòng chủ nhà ghi «Đã mời kết bạn 24/12 · [Tên]»; ai của sàn xem được số chủ nhà ấy đều thấy |

- **Hai việc của dịch vụ:** `find-user` (ZL-2 dựng) và `ask-friend` (hàng này thêm vào bảng việc của dịch vụ). Hình dạng lời gọi theo
  «Giao thức chung bản 3.1» của ZL-2; hàng này không có giao thức riêng và chỉ dựng sau khi ZL-2 đã gộp.
- **Chỗ đặt mã:** phần «Chủ nhà» thuộc mô-đun liên hệ và không biết gì về Zalo. Nó chừa một khe; trang Bảng hàng đặt vào khe ấy
  khối Zalo của mô-đun `messaging`. Không thêm phụ thuộc từ liên hệ sang nhắn tin.
- **Trình duyệt không cầm mã người dùng Zalo.** Lúc mời nó chỉ đưa mã chủ nhà; máy chủ tự lấy người nhận.
- **Lấy người nhận ở đâu:** xem một số đã ghi thì ZL-2 gắn luôn người dùng Zalo vào liên hệ. Xem một số đang gõ thì chưa có liên hệ để gắn,
  nên lúc lưu, máy chủ gắn kết quả vừa xem vào liên hệ mới, nếu lần xem ấy chưa quá 15 phút và đúng người bấm, đúng số. Gắn rồi thì soạn lời chào lâu
  bao nhiêu cũng mời được. Quá hạn mới lưu thì không gắn và không tự xem lại: dòng chủ nhà trở về có «Xem trên Zalo», người bấm xem lần nữa. Sửa số thì mối gắn
  cũ hết hiệu lực. Bước gắn (`linkFound`), bước khoá khi đổi số và cửa đọc kết cục cho đồng nghiệp (`readOutcome`) là của ZL-2, có trong
  giao thức bản 3. Người Zalo đã gắn với liên hệ khác của sàn thì không tự chuyển sang liên hệ mới.
- **Hai giới hạn:** mỗi người 30 lần xem một phút (dùng lại giới hạn của ô tra số ở màn Liên hệ, chặn máy tra dồn); cả sàn 100 lần xem và
  20 lời mời một ngày (Hỏi-4), vì cả sàn, kể cả Hộp thư, sống trên một số Zalo. ZL-2 đếm ở một chỗ cho cả hai hàng, nên 100 lần xem gồm
  cả lần tra từ «Tìm chủ nhà» của Hộp thư.

## Dữ liệu nào đi, dữ liệu nào ở

| Dữ liệu | Đi tới Zalo | Ở lại sàn |
| --- | --- | --- |
| Số điện thoại của chủ nhà | Có, khi người bấm «Xem trên Zalo» | Có, như hôm nay, trong liên hệ. Xem mà không lưu chủ nhà thì số và mã người dùng ở bản tạm hết hạn sau 15 phút |
| Lời chào | Có, khi người bấm «Gửi lời mời» | Không; bản tạm xoá trong 2 phút sau khi việc xong |
| Tên và ảnh trên Zalo | Zalo đưa về | Không; bản tạm xoá trong 2 phút sau khi việc xong, chỉ người bấm đọc được. Ảnh do trình duyệt tải thẳng từ Zalo, nên bộ nhớ đệm của trình duyệt có thể còn giữ một lúc |
| Mã người dùng Zalo của chủ nhà | Có, khi mời | Có, gắn với liên hệ (chỗ ZL-2 giữ), để biết mời ai và để Hộp thư nhận ra người này |
| Ai mời, lúc nào, kết quả | Không | Có |
| Tên người của sàn, mã căn, giá | Không | |

Mã người dùng Zalo được ghi vào sàn ngay khi xem một số thuộc một liên hệ, chưa cần mời. Trang cổng nói thẳng điều này.

Xoá liên hệ theo yêu cầu thì mã Zalo của người ấy bị xoá trong cùng một lần xoá, ở cả lời mời lẫn Hộp thư; dòng lời mời của người ấy cũng bị xoá.

## Lời mời: các trạng thái

| Trạng thái | Khi nào | Mời lại được không |
| --- | --- | --- |
| Đang gửi | Vừa bấm, chưa có kết quả | Không |
| Đã mời | Zalo nhận | Sau 30 ngày (Hỏi-2). Nếu lúc ấy Zalo vẫn báo đang chờ thì vẫn là «đã mời» |
| Đã là bạn | Zalo báo đã là bạn | Không cần |
| Chưa gửi | Zalo từ chối, hoặc mất kết nối trước khi gửi | Được ngay, bằng một lần bấm mới |
| Chưa rõ | Đã gọi Zalo mà không đọc được trả lời | Phải «Xem lại trên Zalo» trước; Zalo báo chưa mời thì mới mời được |

Lần xem cho biết quan hệ. Quan hệ ấy (không tên, không ảnh) được ghi vào lời mời gần nhất, để đồng nghiệp thấy đúng. Màn hiện gì:

| Zalo báo | Chưa có dấu | Đã mời, trong 30 ngày | Chưa rõ | Quá 30 ngày |
| --- | --- | --- | --- | --- |
| Chưa là bạn | «Kết bạn» | «Đã mời», khoá | «Kết bạn» | «Kết bạn» |
| Sàn đã mời, còn chờ | «Zalo của sàn đã mời, đang chờ trả lời.», khoá | «Đã mời», khoá | Thành «Đã mời» của người đã bấm | «Đã mời», khoá |
| Đã là bạn | «Đã là bạn» | «Đã là bạn», thay dấu | «Đã là bạn» | «Đã là bạn» |
| Họ đã mời sàn | «Người này đã mời kết bạn với Zalo của sàn.» và «Kết bạn» | như bên trái | như bên trái | như bên trái |
| Không rõ quan hệ | «Kết bạn» | «Đã mời», khoá | Vẫn «Chưa rõ», khoá | «Kết bạn» |

| Lý do không làm được | Khi xem | Khi mời |
| --- | --- | --- |
| Zalo từ chối | «Zalo chưa cho xem lúc này.» | «Zalo không nhận lời mời này. Chưa gửi gì.» |
| Mất kết nối | «Zalo của sàn đang mất kết nối. Chưa xem được.» | «Zalo của sàn đang mất kết nối. Chưa gửi gì.» |
| Sàn vừa đổi số Zalo | Không xảy ra | «Sàn vừa đổi số Zalo. Xem lại trên Zalo rồi mời.» |
| Dịch vụ còn bản cũ | «Zalo của sàn chưa làm được việc này.» | Như bên trái, «Chưa gửi gì.» |
| Có nhiều việc đang chờ trước | «Zalo của sàn đang bận. Chưa xem được.» | «Zalo của sàn đang bận. Chưa gửi gì.» |
| Người bấm vừa mất quyền xem số | «Bạn không còn được xem số của chủ nhà này.» | Như bên trái, «Chưa gửi gì.» |
| Hết lượt trong ngày | «Hôm nay sàn đã xem đủ 100 số. Mai xem tiếp.» | «Hôm nay sàn đã mời đủ 20 người. Mai mời tiếp.» |

- Hết lượt mời thì báo ngay lúc bấm «Kết bạn», trước khi soạn: câu hết lượt hiện dưới tên, không mở ô lời chào, nút tắt. Lượt cuối bị người khác
  dùng trong lúc đang soạn thì câu ấy hiện khi bấm «Gửi lời mời», nút tắt, chữ còn nguyên. Báo sớm bằng `dayHasRoom("ask-friend")`,
  chỉ đọc nên có thể cũ vài giây; chỗ chặn thật là `placeTask` trả `day-full`, không có dòng việc nào. Lần xem cũng vậy với `"find-user"`; lúc bấm
  «Kết bạn» chỉ hỏi lượt mời, vì bước mời không tra số lần nữa. Lời mời bị Zalo từ chối vẫn tính một lượt; chưa đi vì mất kết nối thì không tính.
- Người Zalo này đã gắn với liên hệ khác của sàn: vẫn hiện tên, ảnh, kèm «Người này đang gắn với một liên hệ khác của sàn.», không có «Kết bạn».
- «Đang gửi» mà đồng nghiệp mở hồ sơ thì họ thấy «[Tên] đang gửi lời mời…», không có nút. Quá 2 phút không có kết cục thì thành «Chưa rõ».
- Hai người cùng mời một chủ nhà: cơ sở dữ liệu chỉ nhận một, người sau thấy «Đã mời» của người trước.
- Dấu gắn với đúng người dùng Zalo và đúng số Zalo của sàn lúc ấy. Sửa số chủ nhà, hay sàn đổi sang số Zalo khác, thì dấu cũ thôi khoá.
- Zalo báo «chưa là bạn, chưa mời» trong 30 ngày thì màn vẫn ghi «đã mời», không suy ra là họ đã từ chối.

## Dữ liệu và mô hình

- Thực thể mới `FriendRequest` (của mình; RESO không có), nhãn «Lời mời kết bạn», mô-đun `messaging`. Bảng `friend_requests`:
  `company_id`, liên hệ, tài khoản Zalo của sàn, mã người dùng Zalo, người mời, lúc mời, dòng việc, kết quả. Luật theo dòng ép buộc theo sàn, luật
  thu hẹp theo bảng quyền. Một migration mới, số do giám sát cấp.
- Hai thao tác mới, cùng phạm vi với `viewOwnerPhone` và `addListingOwner` hôm nay (Đầu chủ: căn mình giữ; Trưởng nhóm: cả sàn):
  `lookUpOnMessaging` «Xem trên Zalo» và `sendFriendInvitation` «Kết bạn».
- Kết cục đọc từ dòng việc của ZL-2, không chép sang bảng này, nên hàm đặc quyền của dịch vụ không chạm thêm bảng nào vì hàng này.

## Luật sản phẩm

- **SP-1:** bảng mới có `company_id` và luật ép buộc; mọi truy vấn qua `withCompany`; thêm ca vào bộ kiểm cách ly. Kết quả xem số và dấu «đã mời» của
  sàn này không bao giờ tới sàn khác, kể cả khi hai sàn ghi cùng một số. Phép đo riêng: AC-7, E7.
- **SP-3:** luật viết «nhắn và trả lời»; hàng này hiểu lời mời kết bạn kèm lời chào là một lần nhắn do người bấm gửi, và nói rõ cách hiểu ấy
  trên thẻ để chủ kho thấy. Mỗi lời mời sinh ra từ một lần bấm của một người, cho một người. Không danh sách, không hẹn giờ, không tự gửi lại. Bài canh
  «không dòng nào gửi» do ZL-2 đổi thành «chỉ tệp nối thư viện được gọi hàm gửi, và chỉ khi bảng việc bảo»; hàng này thêm đúng một tên hàm. Phép đo riêng: AC-9, E9.
- **SP-4:** trang khách không nhập gì từ `messaging` hay `contacts`.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: hồ sơ căn › Chủ nhà › «Ghi chủ nhà» → gõ tên, số → «Xem trên Zalo» → thấy tên, ảnh để đối chiếu → «Lưu» → «Kết bạn» trên
  dòng chủ nhà → lời chào → «Gửi lời mời» → «Đã mời kết bạn 24/12 · [Tên]».
- Biên: chủ nhà đã ghi từ trước thì xem từ «…» của dòng ấy; sửa số đang gõ thì kết quả cũ mất; người này nhiều số thì xem số đầu.
- Lỗi & quay lại: Zalo không trả lời trong 15 giây → «Zalo chưa trả lời.» và «Thử lại»; lời mời không đi → câu lý do, lời chào còn nguyên.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inventory | Phần «Chủ nhà» của hồ sơ căn: đối chiếu số với Zalo và mời kết bạn | Bấm một căn / đóng hồ sơ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Như hôm nay; chưa biết sàn có nối Zalo không thì chưa hiện nút | Chờ |
| ST-inventory-empty | inventory | Như hôm nay | Như hôm nay |
| ST-inventory-error | inventory | Như hôm nay | Như hôm nay |
| ST-inventory-no-results | inventory | Như hôm nay | Như hôm nay |
| ST-inventory-zalo-chua-noi | inventory | Không hiện gì của Zalo; phần «Chủ nhà» y như hôm nay | Ghi chủ nhà như thường |
| ST-inventory-zalo-san-sang | inventory | «Xem trên Zalo» dưới ô số; mờ khi số chưa đủ | Bấm |
| ST-inventory-zalo-dang-xem | inventory | «Đang xem trên Zalo…» | Chờ, vẫn lưu được |
| ST-inventory-zalo-co | inventory | Ảnh, tên trên Zalo, «Chưa là bạn với Zalo của sàn.» | «Kết bạn» (sau khi lưu) |
| ST-inventory-zalo-la-ban | inventory | Ảnh, tên trên Zalo, «Đã là bạn với Zalo của sàn.» | Không cần làm gì |
| ST-inventory-zalo-khong-thay | inventory | «Không tìm thấy Zalo qua số này.» và «Số này không dùng Zalo, hoặc người này tắt tìm bằng số.» | Kiểm lại số |
| ST-inventory-zalo-loi | inventory | «Zalo chưa trả lời.», «Zalo của sàn đang mất kết nối.» hay «Bạn vừa xem nhiều số liền nhau.» | «Thử lại» |
| ST-inventory-zalo-ho-moi | inventory | Ảnh, tên trên Zalo, «Người này đã mời kết bạn với Zalo của sàn.» | «Kết bạn» |
| ST-inventory-zalo-lien-he-khac | inventory | Ảnh, tên trên Zalo, «Người này đang gắn với một liên hệ khác của sàn.» | Kiểm lại số; mời từ liên hệ kia |
| ST-inventory-zalo-het-luot | inventory | «Hôm nay sàn đã mời đủ 20 người. Mai mời tiếp.»; nút «Kết bạn» hay «Gửi lời mời» tắt | Để hôm sau |
| ST-inventory-zalo-soan-moi | inventory | Ô «Lời chào» có sẵn chữ, đếm ký tự, «Zalo của sàn gửi lời mời này.» | «Gửi lời mời» hoặc «Thôi» |
| ST-inventory-zalo-dang-moi | inventory | «Đang gửi…» trên nút | Chờ |
| ST-inventory-zalo-da-moi | inventory | «Đã mời kết bạn 24/12 · [Tên]» | Không mời lại được trong 30 ngày |
| ST-inventory-zalo-moi-khong-di | inventory | «Zalo không nhận lời mời này. Chưa gửi gì.» | Sửa lời chào, bấm lần nữa, hoặc «Thôi» |
| ST-inventory-zalo-chua-ro | inventory | «Chưa rõ lời mời đã đi chưa.» | «Xem lại trên Zalo» |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- «Xem trên Zalo» chỉ bấm được khi số đủ 10 chữ số (theo luật đọc số của kho). Sửa số thì kết quả mất và trả lời tới muộn bị bỏ.
- «Kết bạn» chỉ có sau khi đã lưu chủ nhà. Lưu xong, kết quả đang hiện chuyển xuống dòng chủ nhà, không hỏi Zalo lần nữa;
  xem quá 15 phút rồi mới lưu thì kết quả không theo xuống, muốn mời thì bấm «Xem trên Zalo» lại.
- Xem số đã lưu không mở số ra màn, nhưng vẫn ghi vào dấu «ai đã xem số» như một lần mở số.
- Lời chào tối đa 150 ký tự; trống thì không gửi được. «Gửi lời mời» khoá ngay từ lần bấm đầu.
- Đóng hồ sơ hay sang căn khác thì tên và ảnh mất khỏi màn. Muốn thấy lại thì bấm lại.
- Kết quả và lỗi được báo cho trình đọc màn; ảnh là trang trí, tên bằng chữ; nút cao 44 px ở điện thoại.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `Item`, `Avatar`, `Textarea`, `Button`, `RecordField`, `RowActions`, `notifyResult` | dùng | có sẵn trong kho |
| Khối kết quả Zalo và ô lời chào | ghép từ `Item`, `Avatar`, `RecordField`, `Textarea` | một chỗ dùng, đặt ở `src/modules/messaging/ui/` |
| Khe Zalo của phần «Chủ nhà» | mở rộng `owner-part` | phần ấy chưa có chỗ cho nội dung của mô-đun khác |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: khuôn `ho-so-can` của kho, phần 9 «Chủ nhà» đã có; không thêm phần, ngăn hay hộp thoại nào.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Đối chiếu số chủ nhà với Zalo và mời kết bạn |
| Tần suất | mỗi ngày |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Chưa biết, chỉ Zalo thật trả lời được

- Zalo có phân biệt «số không dùng Zalo» với «người này tắt tìm bằng số» không. Vì vậy màn nói cả hai khả năng.
- Mời một người đã mời sàn trước thì có thành bạn ngay không. Màn chỉ ghi «Đã là bạn» khi Zalo báo như vậy.
- Lời mời hết hạn ở phía Zalo sau bao lâu, và Zalo cho một số xem hay mời bao nhiêu lần một ngày.
- Chủ kho thử một lần trước Cổng Bằng chứng, bằng một số Zalo thứ hai của mình (AC-11). Máy không tra số thật nào.

## Rủi ro

- Lối nối không chính thức: chủ kho đã ghi nhận 06/12.
- Hàng đứng trên ZL-2. ZL-2 đổi giao thức thì hợp đồng này sửa theo trước khi dựng.
