# Thiết kế — gui-can-qua-zalo-cua-san (hàng ZL-8)

Đầu khách gửi các căn đã chọn, bằng chữ, cho một khách qua Zalo của sàn, ngay trong ngăn «Gửi cho khách». Không màn mới, không loại lời gọi mới tới Zalo. Chưa có mã nào; trang này nói cách làm để người duyệt thấy chỗ rủi ro.

## Cách làm

| Bước | Ai làm | Điều giữ chặt |
| --- | --- | --- |
| 1. Mở ngăn | Máy chủ dựng chữ từng căn bằng luật che đang có | Trình duyệt chỉ nhận thứ khách sẽ nhận, như hàng 16a |
| 2. Chọn khách | Khối của mô-đun liên hệ và Hộp thư, ghép vào ngăn ở tầng màn | Mô-đun gửi căn không đọc danh bạ |
| 3. Tìm, kết bạn | Đúng khối và đúng cửa của ZL-8a | Cùng phần lượt, cùng câu, cùng khoá |
| 4. «Gửi» | Trình duyệt gửi mã lần bấm, mã khách, mã căn theo thứ tự, lời nhắn, dấu băm của cả tin đã xem | Mã lần bấm xét trước: đã có tin cùng khách, cùng căn, cùng lời thì trả kết cục của tin ấy; mã cũ mà khách hay nội dung khác thì từ chối. Trình duyệt nhớ mã theo từng bộ khách, căn, lời, và chỉ khi chưa biết kết cục: thấy kết cục rồi thì bỏ mã, lần bấm kế lấy mã mới; «Chưa rõ» do máy chủ trả về cũng là một kết cục, nên lần bấm kế là một tin mới; đổi bộ thì lấy mã mới; quay lại đúng bộ còn chưa rõ kết cục thì dùng lại mã của bộ ấy. Chưa có mới dựng lại từ đầu; băm khác thì không gửi, trả chữ mới |
| 5. Ghi tin | Một giao dịch, khoá các căn trước khi đọc nên chữ và dấu cùng một lần đọc; khoá nằm trong hàm đặc quyền, vì dưới vai API luật dòng có thể khiến Đầu khách khoá được 0 dòng: dòng tin, các căn của tin theo thứ tự kèm dấu, một việc cho dịch vụ | Ràng buộc ở cơ sở dữ liệu: có người bấm, đúng một khách, tối đa 10 căn, 2.000 ký tự |
| 6. Cho đi | Lúc dịch vụ nhận việc, cơ sở dữ liệu so lại dấu của mọi căn trong tin | Một căn khác thì cả tin «Chưa đi»; căn nào khác ghi ở dòng căn của tin, không trả cho dịch vụ |
| 7. Đã gửi | Đọc các dòng tin có căn, qua luật ai đọc được cuộc | Không có luật đọc thứ hai |

- **Mọi căn trong một tin (Hỏi-1).** Câu chủ kho duyệt cho SP-3 là «Mỗi lần bấm gửi một tin hay một lời mời kết bạn tới đúng một người». Bản nháp cũ gửi lời nhắn rồi mỗi căn một tin từ một lần bấm, tức một lần bấm ra nhiều tin. Gộp vào một tin thì đúng câu ấy, và bỏ được cả lớp lỗi «đi được một phần»: tin hoặc đi trọn, hoặc không.
- **Trùng với «Chép tất cả».** Tin là `copyAllText`: lời nhắn, một dòng trống, rồi `1. …`, `2. …`. Lời điền sẵn giữ nguyên câu hàng 16a đã duyệt: «Em gửi anh/chị 3 căn phù hợp:». Không tên người, không mã căn.
- **Trần 10 căn (Hỏi-2).** Một căn đủ chín phần dài 120 đến 160 ký tự, nên mười căn dài nhất khoảng 1.640, còn chỗ cho lời nhắn dưới trần 2.000 của một tin ở ZL-2. Lối chép vẫn 30 căn như hôm nay.
- **So dấu của căn.** Dùng hàm của ZL-7, mở cho nhiều căn và cho tin gửi khách. Khác hai chỗ: người giữ căn và chủ nhà đổi thì tin cho khách vẫn đi, vì khách không liên quan; năm phần lấy từ danh mục (loại hình, phòng ngủ, diện tích, hướng, tầng) phải nằm trong dấu, vì chữ của căn thiếu phần riêng thì lấy từ danh mục. Dấu tính trên giá trị gốc: tầng sửa từ 12 sang 15 mà chữ vẫn là «Tầng trung», hay giá sửa một ít mà chữ vẫn «4,43 tỷ», thì trước lúc bấm tin vẫn đi, còn trong lúc chờ thì tin dừng. Dừng thừa một lần chấp nhận được; đi nhầm thì không. Chủ kho chọn «A» ngày 26/12: danh mục đổi trong lúc tin chờ gửi (nhiều nhất khoảng một phút) thì tin vẫn đi với chữ người gửi đã xem; trước lúc bấm thì vẫn so như mọi phần khác.
- **Không vòng mô-đun.** ZL-7 cho `messaging` dựa vào `sharing` để dựng thẻ. Ngăn nằm ở `sharing` mà lại dựa vào `messaging` thì thành vòng. Nên lối Zalo là một phần của `messaging/ui`, màn Bảng hàng đưa vào ngăn như một khe.
- **Đã gửi đọc từ tin, không thêm sổ thứ hai.** Dòng tin đi và các căn của nó là lần gửi. Giờ khách trả lời là lúc khách viết câu đầu tiên sau tin ấy và trước lần gửi kế tiếp, trong những câu người xem đọc được. Xoá dữ liệu cá nhân thì tin mất, lần gửi mất theo, không sót tên ở chỗ khác.
- **Link cũ (Hỏi-4).** Link của hàng 16 không mở được gì từ quyết định 0078. Bảng `share_links` và di trú 029 giữ nguyên, chỉ thôi hiện; căn nằm trong link cũ vẫn không xoá được như hôm nay, câu từ chối đã nói «trong một link»; ba cột lượt mở, lượt quan tâm, mở gần nhất rời màn vì không còn nguồn. Ô «xem» trong vòng đời của `ShareLink` đổi theo lời chủ kho ở câu này.
- **Căn đã gửi thì không xoá được.** Luật hàng 18b giữ căn đã nằm trong một link đã gửi. Căn trong tin Zalo đang gửi, đã chuyển hay chưa rõ cũng vậy, với câu của nó: «căn đã gửi cho khách qua Zalo của sàn. Hỏi Trưởng nhóm để biết lần gửi nào.», vì Đầu chủ giữ căn không mở được Đã gửi; tin chưa đi thì không giữ. Muốn thôi chào thì đổi trạng thái, như hôm nay.

## Bảng quyền

| Việc | Đầu khách | Đầu chủ | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| Gửi căn qua Zalo của sàn | khách của mình | — | mọi khách mua của sàn | — |
| Chép, chia sẻ bằng máy (16a) | có | có | có | — |
| Lưu khách trong ngăn | có | — | có | — |
| Đọc Đã gửi | lần gửi cho khách của mình | — | cả sàn | — |

Người có cả vai Đầu chủ và Đầu khách được cộng quyền. Đầu chủ hôm nay mở được Đã gửi để xem link của mình; link không còn hiện nên màn ấy không có gì cho Đầu chủ, địa chỉ cũ nói «Không đủ quyền». Quản trị sàn đọc được tin với khách ở Hộp thư (ZL-8a), không có Đã gửi, như hôm nay.

## Dịch vụ Zalo được hỏi thêm gì (Hỏi-5)

Một câu: «các căn của tin đang chờ này còn như lúc người ta bấm không». Hàm chỉ trả có hay không và một lý do trong danh sách đóng. Dịch vụ không đọc được bảng căn, giá, chủ nhà hay danh mục, không biết tin có mấy căn. ZL-7 cũng cần câu này cho một căn trong tin gửi chủ nhà, nhưng ở đó máy tự quyết, thẻ chưa hỏi riêng chủ kho. Lời đáp ở đây áp cho cả hai hàng: «không cho» thì ZL-7 cũng bỏ phần so sau lúc bấm. Trang quyết định mới nối tiếp 0101 và chép lời chủ kho.

Căn nào đổi thì cơ sở dữ liệu ghi vào tin để người trong sàn đọc, không nói cho dịch vụ.

Không cho thì sao: giá đổi đúng trong lúc tin đang chờ thì khách nhận giá cũ. Tin chờ thường vài giây, nhiều nhất khoảng một phút; mất kết nối thì tin «Chưa đi» ngay, không chờ.

## Rủi ro và cách chặn

| Rủi ro | Hậu quả | Chặn bằng |
| --- | --- | --- |
| Trường nội bộ lọt vào tin | Khách thấy mã căn, giá đáy hay số chủ nhà | Một chỗ dựng chữ; AC-1 soi thứ Zalo giả nhận, không soi màn |
| Khách nhận giá cũ | Mất uy tín, cãi nhau về giá | So hai lần, lúc bấm và lúc cho đi (AC-3) |
| Gửi nhầm người | Lộ việc tìm nhà của một khách | Tìm trước, thấy đúng người; nút ghi tên khách (AC-2, AC-4) |
| Khách nhận hai lần | Phiền khách | Không bao giờ tự gửi lại (AC-6) |
| Đầu khách coi Zalo của sàn là lối gửi dở vì không có ảnh | Quay lại Zalo riêng, sàn không biết đã gửi gì | Nói rõ «chưa có ảnh» ngay trong ngăn, lối chép cách một lần bấm; ZL-8b làm liền sau |
| Lối tắt để dò chủ nhà: ai vắng khỏi danh sách chọn | Đầu khách đoán ra khách mình là chủ nhà một căn | Không câu nào nói vì sao; phần đoán được đã ghi ở Hạn chế của ZL-8a |

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng, tích căn → «Gửi cho khách» → chọn khách → xem «Khách sẽ nhận» → «Gửi 3 căn cho [Tên] M» → «Đã chuyển» (điểm ra: Bảng hàng, hoặc «Xem ở Đã gửi»)
- Biên: khách chưa tìm hay chưa là bạn → tìm, kết bạn ngay trong ngăn; khách chưa có → «Lưu khách mới»; quá mười căn → bỏ bớt; cần ảnh → «Chép hoặc chia sẻ»
- Lỗi & quay lại: căn đổi sau khi xem → nói căn nào đổi, giữ khách và lời nhắn → bấm lại; tin không đi → «Gửi lại» ở Hộp thư

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inventory | Ngăn «Gửi cho khách»: gửi các căn đã chọn cho một khách | Dải chọn của Bảng hàng / Bảng hàng, Đã gửi |
| sent | Biết đã gửi căn nào cho ai, tới chưa, khách trả lời chưa | Trình đơn, câu báo sau khi gửi / Hộp thư, hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-zalo-not-connected | inventory | Ngăn đúng như hàng 16a, không có «Gửi qua» | Chép hoặc chia sẻ |
| ST-inventory-zalo-pick | inventory | «Gửi cho ai», ô «Gõ tên hoặc ba số cuối», dưới ô «Lưu khách mới»; chỗ nút: «Chọn khách để gửi.» | Chọn khách |
| ST-inventory-zalo-no-customer | inventory | «Bạn chưa phụ trách khách nào.» và «Lưu khách mới» | Lưu khách |
| ST-inventory-zalo-no-match | inventory | «Không có khách nào khớp. Ở đây chỉ có khách mua, khách thuê bạn phụ trách.» | Gõ lại, hoặc lưu khách |
| ST-inventory-zalo-save | inventory | Khối «Lưu khách mới»: tên, số, Người mua hay Người thuê, «Lưu», «Thôi» | Nhập, lưu |
| ST-inventory-zalo-save-mine | inventory | «Số này đã là của [Tên] M.» và «Chọn [Tên] M» | Chọn |
| ST-inventory-zalo-save-taken | inventory | Câu của màn Liên hệ hôm nay | Chọn khách khác |
| ST-inventory-zalo-find | inventory | «Chưa tìm [Tên] N trên Zalo.» và «Tìm trên Zalo»; chỗ nút: «Tìm trên Zalo để thấy đúng người trước khi gửi.» | Tìm |
| ST-inventory-zalo-relation | inventory | Khối quan hệ của ZL-8a, nguyên câu và nút: chưa là bạn, đã mời, không rõ, không có Zalo, hết lượt, bị khoá; chỗ nút: «Chưa nhắn được cho khách này.» và «Sang «Chép hoặc chia sẻ»» | Kết bạn, hoặc sang lối chép |
| ST-inventory-zalo-ready | inventory | Tên khách, «Đã là bạn với Zalo của sàn.» hay «Khách đã nhắn tới Zalo của sàn.»; «Khách sẽ nhận» nguyên văn; «Gửi từ Zalo của sàn, khách không thấy tên bạn. Tin này chưa có ảnh.»; nút «Gửi 3 căn cho [Tên] M» | Gửi |
| ST-inventory-zalo-changed | inventory | «Căn S1.01-1303 vừa đổi. Xem lại tin rồi bấm «Gửi».», chữ mới | Xem, gửi |
| ST-inventory-zalo-unit-gone | inventory | «Đã bỏ S1.01-1303 (không còn đang chào) — không gửi được.»; lý do khác: «chưa sẵn sàng bán», «đã xoá khỏi sàn»; tin còn các căn kia | Xem, gửi |
| ST-inventory-zalo-words-count | inventory | Lời đã sửa mà số căn đổi: «Tin còn 2 căn. Xem lại lời nhắn.», «Dùng câu có sẵn» | Sửa lời |
| ST-inventory-zalo-over-units | inventory | «Một tin gửi tối đa 10 căn — bỏ bớt 1 căn.» | Bỏ căn, hoặc sang lối chép |
| ST-inventory-zalo-too-long | inventory | «Tin dài quá 2.000 ký tự. Rút lời nhắn hoặc bỏ bớt căn.» | Rút |
| ST-inventory-zalo-sending | inventory | «Đang gửi…» | Chờ, hoặc đóng ngăn |
| ST-inventory-zalo-sent | inventory | «Đã chuyển 3 căn cho [Tên] M.», «Xem ở Đã gửi» | Đóng |
| ST-inventory-zalo-not-sent | inventory | «Chưa đi:» kèm lý do của ZL-2 hay ZL-7, «Mở cuộc trò chuyện» | Mở, gửi lại; căn đã đổi thì «Soạn lại» |
| ST-inventory-zalo-unclear | inventory | «Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.» | Xem điện thoại |
| ST-inventory-zalo-unsure | inventory | «Chưa rõ đã gửi chưa. Bấm lại vẫn chỉ tính một lần.»; đóng rồi mở lại ngăn vẫn ở trạng thái này | Bấm lại |
| ST-inventory-zalo-offline | inventory | Mở sẵn «Chép hoặc chia sẻ»; ở «Zalo của sàn»: câu của ZL-2 cho mất kết nối hay hết phiên | Chép hoặc chia sẻ |
| ST-inventory-zalo-customer-moved | inventory | «Bạn không còn gửi được cho khách này.», tin chưa đi, các căn còn nguyên | Chọn khách khác |
| ST-sent-loading | sent | Khung xương của Lưới | Chờ |
| ST-sent-empty | sent | «Chưa gửi căn nào qua Zalo của sàn. Lần chép không ghi ở đây.», «Mở Bảng hàng» | Mở Bảng hàng |
| ST-sent-ready | sent | Sáu cột: Khách, Kết quả, Khách trả lời, Gửi lúc, Số căn, Người gửi | Mở một dòng |
| ST-sent-record | sent | Nguyên văn tin; tin chưa đi vì căn đổi: «Chưa đi: căn S1.01-1303 vừa đổi.», «Soạn lại»; «Căn 1: S1.03-0703», bấm mở hồ sơ căn; «Mở cuộc trò chuyện» | Mở cuộc trò chuyện |
| ST-sent-no-results | sent | Câu chung của Lưới khi lọc không ra dòng nào | Bỏ lọc |
| ST-sent-error | sent | Câu lỗi chung của Lưới, «Thử lại» | Thử lại |
| ST-sent-forbidden | sent | «Không đủ quyền» | Về Bảng hàng |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- «Gửi qua» có hai thẻ: «Zalo của sàn», «Chép hoặc chia sẻ». Sàn gửi được thì mở sẵn thẻ đầu (Hỏi-3). Chọn thẻ kia thì giữ tới khi đóng ngăn.
- Lời nhắn dùng chung cho hai thẻ, tối đa 1.000 ký tự như hôm nay; Enter xuống dòng; không phím tắt nào gửi tin.
- Ở thẻ Zalo mọi căn nằm trong một khối «Khách sẽ nhận», đúng như một tin; trên khối là hàng mã căn có nút bỏ từng căn, ghi «Mã căn không gửi đi».
- Đổi khách, hay gửi xong, thì lời nhắn về câu có sẵn; đang viết dở mà đổi khách thì có «Lấy lại lời vừa viết», để lời viết cho người này không tự sang người kia.
- «Soạn lại» ở Hộp thư và Đã gửi mở ngăn trên Bảng hàng với đúng khách và các căn còn gửi được của tin ấy.
- Bấm «Gửi» xong nút khoá tới khi có kết cục; đóng ngăn không dừng tin; gửi xong các căn đã tích vẫn còn để gửi khách kế tiếp, mỗi khách một lần bấm.
- Không nút mờ: chưa gửi được thì chỗ nút là một câu nói vì sao.
- Tiêu điểm: mở ngăn vào ô «Gửi cho ai»; chọn khách xong tới dòng quan hệ; gửi xong tới câu kết quả, đọc được bằng trình đọc màn.
- Điện thoại: «Gửi» ở đáy ngăn, cao 44 px; bàn phím mở thì nút vẫn thấy.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Ngăn «Gửi cho khách» | mở rộng | Đã có từ hàng 16a, thêm một lối gửi |
| Tabs «Gửi qua» | dùng | `src/components/ui/tabs.tsx` |
| Ô chọn khách | dùng | `src/components/ui/combobox.tsx` |
| Khối quan hệ Zalo, tìm, kết bạn | dùng | ZL-4 dựng, ZL-8a mở cho khách |
| Khối lưu khách | ghép | Ô nhập và câu lỗi của màn Liên hệ |
| Lưới Đã gửi | dùng | Cùng Lưới với Bảng hàng |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: chủ kho đã chọn cùng ngăn ngày 08/12 («Dựng thử cho tôi cùng ngăn»); không mở màn mới.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu khách |
| Việc chính | Gửi các căn hợp ý cho một khách và biết khách đã nhận |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
