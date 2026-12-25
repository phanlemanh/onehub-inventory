# Thiết kế — hop-thu-doc-va-tra-loi (hàng ZL-2)

Đầu chủ mở Hộp thư, đọc tin chủ nhà của căn mình giữ nhắn tới Zalo của sàn, và tự bấm gửi câu trả lời.

## Cách làm

Dịch vụ giữ kết nối Zalo (ZL-1) nay đưa nội dung tin về sản phẩm, và làm đúng những việc người bấm trong sản phẩm. Sản phẩm vẫn
không gọi vào dịch vụ: việc nằm chờ ở sản phẩm, dịch vụ hỏi rồi nhận. Giao thức đầy đủ, dùng chung với ZL-4:
[giao-thuc-dich-vu.md](giao-thuc-dich-vu.md).

- **Một cuộc trò chuyện** là một người dùng Zalo trên số Zalo đang nối của sàn. Cuộc gắn với một liên hệ khi đã nhận ra người ấy.
- **Ai thấy cuộc nào** không phải một danh sách riêng: Đầu chủ thấy cuộc của liên hệ đang là chủ nhà của ít nhất một căn mình giữ.
  Bàn giao căn thì người nhận thấy trọn lịch sử, người cũ hết thấy, không phải làm gì thêm. Hai Đầu chủ cùng giữ căn của một
  chủ nhà thì cùng thấy một cuộc. Cột «Căn của chủ nhà này» cũng theo luật ấy: chỉ hiện căn mình giữ, đọc thẳng từ căn chứ không chép vào cuộc.
- **Mỗi lần bấm «Gửi»** tạo một tin mang tên người bấm và một việc nhắm đúng một người. Dịch vụ làm việc ấy nhiều nhất một lần.

## Nhận ra chủ nhà

Tin Zalo không kèm số điện thoại, chỉ kèm mã người dùng. Hai lối, theo thứ tự:

1. **Tự nhận ra.** Người lạ nhắn tới thì dịch vụ đọc hồ sơ Zalo của đúng người ấy, một lần. Zalo cho thấy số và số ấy là của một liên
   hệ đang dùng thì cuộc gắn vào liên hệ ấy.
2. **Đầu chủ tìm.** Zalo giấu số thì tin được giữ, không hiện cho ai. Hộp thư của mọi Đầu chủ trong sàn chỉ nói một câu: «Có tin từ người chưa nhận ra. Gõ tên chủ nhà rồi bấm «Tìm trên Zalo».» Đầu chủ gõ tên hay mã căn ở ô tìm của Hộp thư, chọn một chủ nhà của căn mình giữ rồi bấm «Tìm trên Zalo»;
   dịch vụ tra đúng số ấy trên Zalo. Khớp thì cuộc hiện ra kèm mọi tin đã giữ. Mỗi lần bấm tra một số.

Người Zalo đã gắn với một liên hệ thì lần tìm khác không kéo cuộc đi: màn nói «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp
hai liên hệ.» Một số nằm ở hai liên hệ thì máy không tự gắn. Số của liên hệ bị sửa thì cuộc còn đọc được mà khoá gửi tới khi «Tìm trên Zalo» bằng số mới.

Tin chưa nhận ra ai được giữ 30 ngày rồi xoá (Hỏi-2). Cuộc của người chưa từng là chủ nhà trong sàn cũng theo hạn ấy. Chủ nhà không còn căn nào thì cuộc ở lại sàn,
chưa ai thấy cho tới ZL-3; gắn lại vào căn thì hiện lại. Kho không có lịch chạy nền: quá hạn là không lối nào đọc được, và xoá hẳn ở lần dịch vụ hay người dùng gọi kế tiếp. ZL-3 sẽ cho Trưởng nhóm thấy chúng ở «Chưa giao».

**Dòng báo không mở thêm quyền nào.** Hàm nhận báo cáo của dịch vụ vốn ghi cả dòng kênh lẫn cuộc trò chuyện. Trong cùng lần ghi ấy nó đặt một mốc ở dòng kênh: giờ hết hạn của tin
giữ muộn nhất thuộc tài khoản đang nối, trống khi không còn cuộc nào chưa nhận ra; gắn cuộc hay đổi tài khoản thì tính lại. Cửa hẹp trả trạng thái kết nối (mục Mô hình) trả thêm
một giá trị có hay không. Không ai đọc được cuộc đang giữ. Khách hay người lạ nhắn tới cũng làm dòng ấy hiện, tới 30 ngày. Lúc chưa tìm được vì chưa nối, mất kết nối
hay hết phiên thì dòng ẩn, nối lại thì hiện lại.
Chưa kiểm với Zalo thật: Zalo cho thấy số trong trường hợp nào. AC-11 trả lời; lối 2 chạy được trong cả hai trường hợp.

## Trạng thái của tin đi

| Trên màn | Nghĩa | Người làm gì |
| --- | --- | --- |
| Đang gửi | Chưa có kết quả | Chờ |
| Đã chuyển | Zalo đã nhận tin và trả mã tin | |
| Chưa đi | Chắc chắn chưa có gì tới chủ nhà: Zalo từ chối, hoặc 60 giây không có dịch vụ nào nhận việc | «Gửi lại» nếu muốn |
| Chưa rõ đã đi chưa | Lời gọi đã đi mà không có trả lời: rớt mạng giữa chừng, dịch vụ chết | Xem Zalo của sàn trên điện thoại, rồi mới «Gửi lại» |

Máy không bao giờ tự gửi lại. «Gửi lại» là một lần bấm mới, một tin mới, mang tên người bấm lần này. Zalo không có khoá chống
trùng, nên trường hợp thứ tư là có thật và màn nói thẳng thay vì đoán.

## Xong, mở lại, ghi chú

- «Xong» chỉ đổi trạng thái cuộc, không tạo việc nào cho dịch vụ. Chủ nhà nhắn lại thì cuộc tự về «Đang mở».
- «Chờ trả lời» là cuộc đang mở mà lời cuối đã tới nơi là của chủ nhà (bỏ qua ghi chú, tin «Chưa đi» và tin «Chưa rõ»): tin của sàn chưa chắc tới nơi thì chủ nhà vẫn đang chờ. Không giữ dấu đã đọc của từng người.
- Ghi chú nội bộ là một loại dòng khác tin. Việc gửi chỉ trỏ được tới dòng loại «tin đi»: cơ sở dữ liệu chặn, không chỉ màn chặn.
  Ghi chú không sửa, không xoá ở hàng này.

## Dữ liệu (migration 072)

- `conversations`: sàn, kênh, dấu băm tài khoản Zalo đang nối, mã người dùng Zalo, liên hệ (trống khi chưa nhận ra), trạng thái, giờ tin cuối.
- `conversation_entries`: sàn, cuộc, loại (tin đến, tin đi, ghi chú), người viết (bắt buộc với tin đi và ghi chú), chữ, trạng thái chuyển,
  mã tin của Zalo, giờ. Tin không phải chữ (ảnh, tệp, thoại) chỉ ghi loại.
- `messaging_tasks`: việc cho dịch vụ, theo giao thức.
- Cả ba có `company_id`, luật theo dòng ép buộc, luật thu hẹp theo bảng quyền và theo người giữ căn.
- Hộp thư không hỏi, không lưu tên hay ảnh Zalo của chủ nhà. Số điện thoại chỉ nằm trong việc tra, hết hạn 15 phút sau khi việc kết thúc.
- Bảng kênh thêm dấu băm tài khoản đang nối, hai giờ của lần đứt gần nhất, giờ xoá dữ liệu cá nhân gần nhất, và mốc còn tin đang giữ.
- **Gộp liên hệ:** cuộc trò chuyện chuyển sang liên hệ được giữ lại. **Xoá dữ liệu cá nhân theo yêu cầu:** cuộc trò chuyện, tin và ghi chú
  của người ấy, cùng việc đang chờ dịch vụ, bị xoá trong một lần.

## Phần dịch vụ được chạm thêm (Hỏi-4)

Vai `quy_hang_messaging` hôm nay chỉ đọc và sửa hai bảng của kết nối. Hai hàm đặc quyền của nó:

| Hàm | Nay làm thêm | Vẫn không làm được |
| --- | --- | --- |
| nhận báo cáo của dịch vụ | ghi tin tới, kết quả của việc, gắn cuộc với liên hệ | sửa hay xoá tin đã có; tạo tin đi; đụng ghi chú |
| giao việc cho dịch vụ | đưa chữ của đúng tin đang chờ, hay đúng một số cần tra | đưa lịch sử cuộc, ghi chú, tên người bấm |

Kèm hai câu hỏi hẹp vào phần dữ liệu khác: «số này là liên hệ nào của sàn này» (trả mã), và «người bấm còn giữ căn của chủ nhà này không» (trả có hay không). Nó
vẫn không đọc được bảng liên hệ, căn hay thành viên. Hai lệnh sẵn có của Trưởng nhóm, gộp liên hệ và xoá dữ liệu cá nhân, kéo theo cuộc trò chuyện trong cùng một lần ghi mà
không cho Trưởng nhóm đọc cuộc. Sàn luôn lấy từ dòng
của kênh hay của việc, không từ lời dịch vụ. Một trang quyết định mới ghi việc này, nối tiếp 0093.

## Mô hình

- Ba thực thể mới, đều của mình vì RESO không có: `Conversation` «Cuộc trò chuyện», `ConversationEntry` «Tin trong cuộc trò chuyện»,
  `MessagingTask` (không hiện). Nhãn thêm: `Inbox` «Hộp thư», `InternalNote` «Ghi chú nội bộ».
- Năm thao tác mới, chỉ Đầu chủ, phạm vi «của mình»: xem cuộc, gửi tin, ghi chú, đổi Xong/Đang mở, tìm chủ nhà trên Zalo. «Của mình» là
  căn mình giữ, như quyền xem số chủ nhà hôm nay. Đầu chủ ghi một người làm chủ căn của mình thì thấy luôn lịch sử cũ với người ấy: Hỏi-3.
- Trạng thái kết nối cho người không phải Quản trị sàn là một cửa hẹp: đang nối, mất kết nối từ mấy giờ, không nối, tên Quản trị sàn, và sàn có tin đang giữ hay không. Không ảnh mã, tên tài khoản, email.
- `messaging` phụ thuộc thêm `contacts` (tên, số) và `listings` (căn, trạng thái, giá chào, lần xác nhận gần nhất).
- Luật `no-key-no-message` của `MessagingChannel` giữ nghĩa «kênh không giữ chìa, không giữ tin»; tin nằm ở thực thể mới.

## Luật sản phẩm

- **SP-1:** ba bảng mới đi qua `withCompany` và luật ép buộc. Phần dịch vụ chạm thêm là Hỏi-4.
- **SP-3:** mỗi tin là một lần bấm của một người, tới một người. Lời luật chưa nói về gửi hàng loạt và dấu hiệu dò chưa bắt được lời gọi gửi
  của thư viện: Hỏi-6.
- **SP-4:** không chạm trang khách. Ghi chú nội bộ không có đường ra ngoài.

Lời đề nghị cho SP-3, một câu chung cho ZL-2 và ZL-4 để tệp luật chỉ sửa một lần. Có lời chủ kho trên đúng câu chữ này thì máy mới soạn lần gộp riêng, và chủ kho là người gộp.
Thêm vào cuối dòng «Vì sao»:

> Mỗi lần bấm gửi một tin hay một lời mời kết bạn tới đúng một người; sản phẩm không gửi hàng loạt.

và thêm vào cuối dòng «Dấu hiệu»: `|\.(sendMessage|sendFriendRequest|forwardMessage)\(`. Dấu hiệu mới cố ý bắt đúng dòng gửi của ZL-2, để
mỗi vòng chạm nó đều có người duyệt ở Cổng Bằng chứng.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: dải biểu tượng › Hộp thư → chọn cuộc «Chờ trả lời» → đọc → viết → «Gửi» → «Đã chuyển» → «Xong» (điểm ra: hồ sơ căn, từ cột
  «Căn của chủ nhà này»).
- Biên: chủ nhà đã nhắn mà không thấy → gõ tên hay mã căn ở ô tìm → «Tìm trên Zalo» → tin đã giữ hiện ra; căn vừa bàn giao cho người khác lúc đang viết →
  không gửi, nói rõ căn không còn do mình giữ; đã bấm «Gửi» mà dịch vụ chưa nhận thì cũng không đi.
- Lỗi & quay lại: Zalo từ chối → «Chưa đi», «Gửi lại»; không có trả lời → «Chưa rõ đã đi chưa», nhắc xem điện thoại trước; mất kết nối hay
  hết phiên → chỗ nút «Gửi» là dòng «Chưa gửi được lúc này.», phần đang viết còn nguyên, câu báo chỉ tới Quản trị sàn.
  Bấm «Gửi» mà mất câu trả lời của sản phẩm → «Chưa rõ đã lưu chưa. Chữ bạn viết còn nguyên, bấm lại vẫn chỉ tính một lần.»; bấm «Gửi lại» mà
  mất câu trả lời → «Chưa rõ đã gửi lại chưa. Bấm lại vẫn chỉ tính một lần.» Bấm lại đúng chữ ấy là cùng một tin, kể cả sau khi sang màn khác
  hay viết ghi chú. Mất câu trả lời rồi hết phiên → «Chưa rõ đã lưu chưa. Đăng nhập lại xong, xem cuộc trò chuyện đã có chưa rồi hãy gửi.»,
  vì đăng nhập lại là nạp lại trang: chữ đang viết và mã của lần bấm đều mất (ba câu thêm 24/12/2026, sau Cổng Phạm vi, từ lượt soát mã; chủ kho
  chưa duyệt).
- Đang đọc một cuộc thì khung giữ đúng cuộc ấy, kể cả khi liên hệ có cuộc khác mới hơn; muốn sang cuộc kia thì bấm nó ở danh sách.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inbox | Đọc và trả lời chủ nhà của căn mình giữ | Dải biểu tượng / hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inbox-loading | inbox | Khung chờ của kho, đúng bố cục | Chờ |
| ST-inbox-not-connected | inbox | «Sàn chưa nối Zalo», «Nhờ Quản trị sàn [Tên] nối ở Cài đặt › Zalo của sàn.» | Nhờ người ấy |
| ST-inbox-empty | inbox | «Chưa có cuộc trò chuyện nào», câu nói tin nào sẽ vào đây; ô tìm vẫn có | Gõ tên chủ nhà ở ô tìm |
| ST-inbox-ready | inbox | Danh sách, cuộc đang mở, cột «Căn của chủ nhà này», ô viết | Đọc, viết |
| ST-inbox-waiting | inbox | Thẻ «Chờ trả lời»: các cuộc đang mở mà chủ nhà còn chờ; hết thì «Không còn cuộc nào ở đây» | Trả lời |
| ST-inbox-no-match | inbox | «Không có cuộc nào khớp», câu «Thử tên khác hoặc mã căn khác.» | Gõ lại |
| ST-inbox-done | inbox | Danh sách «Đã xong»; cuộc có nút «Mở lại» | «Mở lại», hoặc viết tiếp |
| ST-inbox-sending | inbox | Tin mới, «Đang gửi…» | Chờ, hoặc viết tiếp |
| ST-inbox-delivered | inbox | Tên người bấm, giờ, «Đã chuyển» | |
| ST-inbox-not-sent | inbox | Tin viền đỏ, «Chưa đi:» kèm một trong sáu lý do: «Zalo từ chối tin này.» · «Zalo của sàn đang mất kết nối.» · «Các tin trước chưa gửi xong.» · «Bạn không còn giữ căn của chủ nhà này.» · «Sàn đã đổi số Zalo.» · «Số của chủ nhà đã đổi.» (lý do thứ sáu thêm 24/12/2026, sau Cổng Phạm vi, từ lượt soát mã; chủ kho chưa duyệt) | «Gửi lại» |
| ST-inbox-unclear | inbox | «Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.» | Xem điện thoại, «Gửi lại» |
| ST-inbox-lost | inbox | Câu báo trên ô viết: mất kết nối từ mấy giờ, đang tự nối lại | Viết tiếp, gửi sau |
| ST-inbox-expired | inbox | Câu báo trên ô viết: hết phiên, nhờ Quản trị sàn [Tên] quét lại mã | Nhờ người ấy |
| ST-inbox-gap | inbox | Một câu trên danh sách, trong 24 giờ sau lần đứt từ 60 giây: «Zalo của sàn mất kết nối từ … tới …, có thể thiếu tin.» | Xem Zalo của sàn trên điện thoại |
| ST-inbox-held | inbox | Một dòng trên danh sách, kể cả khi danh sách trống: «Có tin từ người chưa nhận ra. Gõ tên chủ nhà rồi bấm «Tìm trên Zalo».» | Gõ tên hay mã căn, «Tìm trên Zalo» |
| ST-inbox-old-account | inbox | «Cuộc này thuộc số Zalo trước của sàn.» Đọc được, không gửi được | «Tìm trên Zalo» bằng số mới |
| ST-inbox-old-account-found | inbox | «Cuộc này thuộc số Zalo trước của sàn. Đã thấy trên Zalo. Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.» Đọc được, không gửi được, không còn nút tìm. Chủ nhà đã nhắn ở cuộc mới thì chỉ còn «Cuộc này thuộc số Zalo trước của sàn.» (thêm 24/12/2026, sau Cổng Phạm vi, từ lượt đối chiếu của ZL-4) | Gọi điện, hoặc nhắn từ điện thoại của sàn |
| ST-inbox-finding | inbox | Dưới ô tìm: «Chủ nhà chưa có cuộc trò chuyện», người khớp là chủ nhà của căn mình giữ; bấm thì «Đang tìm…» | Chờ |
| ST-inbox-found-silent | inbox | «Đã thấy trên Zalo. Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.» Người ấy còn trong kết quả tìm, không còn nút tìm | Gọi điện, hoặc nhắn từ điện thoại của sàn |
| ST-inbox-find-failed | inbox | «Chưa tìm được:» kèm một trong bốn lý do: «Zalo từ chối lần tìm này.» · «Zalo của sàn đang mất kết nối.» · «Các việc trước chưa xong.» · «Zalo không trả lời.» Hai ca khác dùng câu sẵn có: căn vừa rời tay người bấm thì «Bạn không còn giữ căn của chủ nhà này.»; hỏng vì lý do khác thì «Chưa tìm được. Bạn thử lại.» (hai ca thêm 25/12/2026, sau Cổng Phạm vi, từ lượt chấm 2; chủ kho chưa duyệt) | Tìm lại sau |
| ST-inbox-not-found | inbox | «Số này không có Zalo, hoặc người ấy chặn tìm bằng số.» | Gọi điện, hoặc chọn số khác |
| ST-inbox-attached | inbox | «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.» | Nhờ Trưởng nhóm |
| ST-inbox-day-full | inbox | «Hôm nay sàn đã hết lượt tìm trên Zalo.» Câu này đứng thay mọi nút «Tìm trên Zalo». Cuộc khác vẫn gửi được; cuộc đang khoá vì đổi số thì thêm «Mai tìm lại rồi nhắn.» | Gọi điện, hoặc tìm lại ngày mai |
| ST-inbox-number-changed | inbox | «Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi nhắn.» Đọc được, chưa gửi được | «Tìm trên Zalo» |
| ST-inbox-number-changed-found | inbox | «Số của chủ nhà đã đổi. Đã thấy trên Zalo. Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.» Đọc được, chưa gửi được, không còn nút tìm. Chủ nhà đã nhắn ở cuộc mới thì chỉ còn «Số của chủ nhà đã đổi.» (thêm 24/12/2026, sau Cổng Phạm vi, từ lượt đối chiếu của ZL-4) | Gọi điện, hoặc nhắn từ điện thoại của sàn |
| ST-inbox-no-longer-mine | inbox | «Bạn không còn giữ căn của chủ nhà này.» Tên, tin, ghi chú và căn mất khỏi màn; chỉ phần đang viết còn để chép | Về danh sách |
| ST-inbox-not-connected-history | inbox | Như chưa nối, câu báo nằm trên danh sách; cuộc cũ đọc được, không gửi được | Nhờ Quản trị sàn |
| ST-inbox-signed-out | inbox | «Phiên đăng nhập đã hết hạn» của kho, cũng là màn của người vừa bị khoá khỏi sàn. Tên, tin, ghi chú, căn và danh sách mất khỏi màn; chỉ phần đang viết còn, dưới câu «Chữ bạn viết còn ở đây: chép lại trước khi đăng nhập lại.» (hàng thêm 25/12/2026, sau Cổng Phạm vi, từ lượt rà AC-3; câu của kho và câu đã có, chủ kho chưa xem) | «Đăng nhập lại» |
| ST-inbox-offline | inbox | Câu của kho khi mất mạng, phần đang viết còn nguyên | «Thử lại» |
| ST-inbox-error | inbox | Lời báo lỗi của kho | «Thử lại» |
| ST-inbox-no-find | inbox | Mất kết nối: «Chưa tìm được: Zalo của sàn đang mất kết nối.» Hết phiên: «Chưa tìm được: Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.» Câu này đứng thay nút «Tìm trên Zalo» | Chờ nối lại, hoặc nhờ Quản trị sàn |
| ST-inbox-no-resend | inbox | Mất kết nối, hết phiên, đổi số: «Chưa gửi lại được lúc này.» đứng thay nút «Gửi lại» ở tin chưa đi và chưa rõ | Đọc lý do ở trên ô viết |
| ST-inbox-too-long | inbox | Bấm «Gửi» thì hiện «Dài quá 2.000 ký tự. Rút bớt hoặc chia làm hai tin.» | Rút bớt |
| ST-inbox-blank-draft | inbox | Bấm «Gửi» lúc chưa viết gì thì hiện «Viết tin trước khi gửi.» | Viết |
| ST-inbox-unit-blank | inbox | Ở cột căn: «Chưa có giá», «Chưa xác nhận» | Mở hồ sơ căn |
| ST-inbox-long-text | inbox | Tin dài xuống dòng, tên dài cắt gọn có cách đọc đủ | Đọc |
| ST-inbox-forbidden | inbox | «Không đủ quyền» của kho | Về trang đầu |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Gửi bằng nút «Gửi»; trên máy tính Enter cũng là gửi, Shift+Enter là xuống dòng, như Zalo. Bộ gõ đang ghép chữ thì Enter chỉ chốt chữ, kể cả ở Safari. Enter làm đúng việc của nút đang hiện: ở ngăn ghi chú thì lưu ghi chú, lúc chưa gửi được thì không làm gì.
- Không có nút mờ (chuẩn nút dùng chung câu 2, `design/behaviors.md`; luật `submit-not-disabled`): việc bị chặn thì một dòng chữ có ổ khoá đứng thay nút; tin trống
  hay quá dài thì nút vẫn bấm được và màn nói thiếu gì.
- Trên điện thoại phím
  xuống dòng chỉ xuống dòng, gửi bằng nút.
- Ba vùng: danh sách, cuộc trò chuyện, cột «Căn của chủ nhà này» (đóng mở được). Hẹp hơn 1280 thì cột thành một dải trên cuộc, bấm vào mở ngăn. Hẹp hơn 768 thì
  danh sách và cuộc trò chuyện là hai bước.
- «Hộp thư» nằm ngay dưới «Hôm nay» trên dải. Ở điện thoại, thanh đáy của Đầu chủ thêm Hộp thư sau Bảng hàng. «Đã gửi» vẫn ẩn tới ZL-8 như
  hàng 16a đã quyết. Ba vai kia không đổi.
- Địa chỉ của Hộp thư mang mã liên hệ của cuộc đang mở, không mang số hay tên. Liên hệ có nhiều cuộc thì mở cuộc mới nhất.
- Chỗ «Tìm trên Zalo» dùng khối «người Zalo» của ZL-4 khi khối ấy có, ở dáng không ảnh: chữ đầu tên và tên trong danh bạ. Chữ chung hai hàng theo bảng của ZL-4.
- Ô tìm lọc danh sách theo tên hay mã căn, chỉ dò trên căn mình giữ, và cho thấy chủ nhà của căn mình giữ mà chưa có cuộc.
  Khi sàn đang giữ tin của người chưa nhận ra, chủ nhà có từ hai số trở lên vẫn tìm được bằng số còn lại dù đã có cuộc: họ đứng ở nhóm «Chủ nhà còn số khác để tìm».
- Trần 2.000 ký tự; tin trống không gửi được. Bấm hai lần liền chỉ ra một tin. Chưa biết lần trước đã gửi được chưa thì bấm lại cùng chữ vẫn là tin ấy, cả khi vừa gõ thêm rồi xoá; xoá hết ô rồi viết lại là một tin mới.
- Màn tự hỏi tin mới mỗi 3 giây khi một cuộc đang mở, mỗi 15 giây khi chỉ có danh sách, dừng khi thẻ trình duyệt bị che.
- Phần đang viết giữ riêng cho từng cuộc và từng ngăn, trong bộ nhớ của App Shell, nên mở hồ sơ căn rồi quay lại vẫn còn. Không ghi xuống máy: tải lại, đăng xuất, đổi sàn thì mất.
- Ở 360: danh sách, rồi cuộc trò chuyện chiếm trọn vùng dưới thanh trên và che thanh đáy, để ô viết có chỗ; nút quay lại trả về đúng dòng.
- Tin mới và đổi trạng thái được đọc cho trình đọc màn; trạng thái có chữ, không chỉ có màu.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `Frame`, `Item`, `Avatar`, `Badge`, `Tabs`, `InputGroup`, `Empty`, `PageState` | dùng | có sẵn trong kho |
| Bong bóng tin, dòng tin, vùng cuộn tin (shadcn `bubble`, `message`, `message-scroller`) | dùng, cài mới | kho chưa có; là thành phần của nhà cung cấp, giữ nguyên dáng |
| Vùng nội dung của App Shell | mở rộng | cho một màn lấp trọn chiều cao còn lại, để danh sách và dòng tin tự cuộn; hôm nay vùng ấy chỉ cao bằng nội dung |
| Khung ba vùng danh sách, cuộc trò chuyện, căn | ghép theo ReUI `app-shell-20` | lấy ba vùng và đầu thao tác; dải và thanh trên là App Shell của kho |
| Cột căn khi hẹp | dùng `Sheet` | có sẵn trong kho |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: chủ kho chọn Hộp thư là một màn riêng (08/12); ba ứng viên ReUI của loại màn này (`app-shell-4`, `app-shell-20`, `ai-chat-1`) đều chia danh
sách và phần đọc. Dáng ba vùng chủ kho chọn 24/12 trên bản mẫu bấm được («Chốt như vậy»). Màn chỉ có một chỗ nên chưa có cột thứ hai (luật C-2); «Của tôi», «Chưa giao», «Tất cả» là của ZL-3.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Đọc tin chủ nhà của căn mình giữ và trả lời |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Thử thật với Zalo

Bài kiểm tự động dùng Zalo giả. Chủ kho thử một lần khoảng 10 phút trước Cổng Bằng chứng, với số Zalo thử của sàn và một số thứ hai đóng
vai chủ nhà. Lần ấy cũng trả lời các điều chưa kiểm ở mục 10 của giao thức.

## Rủi ro

- Zalo có thể giấu số ở phần lớn trường hợp: khi ấy Đầu chủ phải tìm từng chủ nhà một lần, sau đó thì tự nhận ra.
- Dịch vụ dừng thì tin trong lúc ấy chỉ bù được phần Zalo chịu gửi lại; Hộp thư nói khoảng mất kết nối để người đọc xem điện thoại.
- Tin gửi từ điện thoại giữ số của sàn không hiện trong Hộp thư, nên cuộc vẫn «Chờ trả lời» và đồng nghiệp có thể trả lời lần nữa. Khuyên để hàng sau (Hỏi-1); ở hàng
  này mọi cuộc đang chờ có câu «Tin trả lời từ điện thoại của sàn không hiện ở đây. Đã trả lời rồi thì bấm «Xong».»
- Lối nối không chính thức: chủ kho đã ghi nhận 06/12.
