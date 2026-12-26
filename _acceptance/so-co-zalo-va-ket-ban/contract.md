---
schema_version: 1
feature: Đầu chủ ghi số chủ nhà thì thấy số ấy có Zalo không, và tự bấm gửi lời mời kết bạn từ Zalo của sàn
slug: so-co-zalo-va-ket-ban
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [inventory, contacts, inbox]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-24
design_doc: _acceptance/so-co-zalo-va-ket-ban/design.md
---

# Acceptance Contract: so-co-zalo-va-ket-ban

## Context

Hàng ZL-4 của lộ trình (đợt `zalo-1`, mã Z3). Lộ trình ghi: «Đề xuất của máy, chủ kho chưa chốt riêng mục này»; bốn điều máy đề
xuất là Hỏi-1 đến Hỏi-4 trên thẻ. Bản này sửa theo lời chủ kho ngày 24/12: mời được ở mọi nơi có liên hệ, cách dùng quen như Zalo và khớp
Hộp thư, và điều rút từ video tiếp cận. Hàng đứng trên ZL-2 (phạm vi đã duyệt 24/12) và chỉ dựng sau khi ZL-2 vào bản chính: việc tìm một số và khung gửi có người
bấm là của ZL-2, giao thức chung bản 3.2. Ba nơi mời là Bảng hàng, Liên hệ và Hộp thư; màn Hộp thư chưa có trong sổ màn hôm nay, xem Notes. Luật chạm: SP-1 (bảng mới), SP-3 (mỗi lời mời một lần bấm), SP-4. Thiết kế: `_acceptance/so-co-zalo-va-ket-ban/design.md`.

«Chủ nhà của A» là người đang là chủ nhà của ít nhất một căn A giữ, đúng điều kiện đọc cuộc trò chuyện ở Hộp thư. A và B là hai Đầu chủ của sàn S. «Zalo giả» là bản thay cho thư viện trong bài kiểm. Zalo thật chỉ có ở AC-11. Mọi số trong bài là `0900 000 0xx`. «Dòng có ổ khoá» là một dòng chữ
nói lý do, đứng thay nút; hàng này không có nút mờ nào ngoài lúc đang gửi.

## Criteria

- **AC-1 — Tìm một số ở mọi nơi có số.** (cross-layer) Given sàn đã nối Zalo, một chủ nhà của A · When A bấm «Tìm trên Zalo» ở từng lối: dưới ô số khi đang ghi chủ nhà; «…» của dòng chủ nhà ở hồ
  sơ căn; cạnh số ở hồ sơ liên hệ; «…» của dòng ở bảng Liên hệ · Then trong 10 giây, kể cả khi dịch vụ đang rảnh, ngay dưới số ấy hiện tên, ảnh trên Zalo và quan hệ với Zalo của sàn; dịch vụ nhận
  đúng một việc với đúng số ấy; gõ đủ số mà không bấm thì không có việc nào; lối thứ tư mở luôn hồ sơ của người ấy. Lưu chủ nhà, kể cả lúc còn «Đang tìm…» hay khi Zalo báo không thấy, thì kết quả xuống dòng của người ấy, không hỏi
  Zalo lần hai. Đóng rồi mở lại hồ sơ thì còn một dòng quan hệ, không tên, không ảnh, và «Kết bạn» bấm được ngay mà không phải tìm lại. Tìm số đã ghi không làm số hiện ra, không tính là một lần xem số và không
  đổi thứ tự của Hôm nay; dòng việc giữ ai tìm, liên hệ nào, lúc nào.
- **AC-2 — Không thấy, lỗi, chậm, hết lượt.** (cross-layer) Given như AC-1 · When Zalo không có người ấy; Zalo từ chối; Zalo mất kết nối hay dịch vụ im quá 90 giây; dịch vụ dừng ngay trước, và ngay sau, khi
  nhận việc; A sửa số trong lúc chờ; A bấm khi số chưa đủ; sàn đã tìm đủ 100 lần trong ngày, tính cả Hộp thư · Then lần lượt: «Số này không có Zalo, hoặc người ấy chặn tìm bằng số.»; câu từ chối; câu mất kết
  nối, hiện ngay trong 5 giây; chậm nhất 2 phút thì một câu «Chưa tìm được:» đúng lý do và nút «Tìm trên Zalo», trong lúc chờ vẫn lưu và sang người khác được; kết quả của số cũ không bao giờ hiện dưới số
  mới; lỗi của ô số; dòng có ổ khoá hết lượt thay nút ở cả bốn lối. Ở hai ca cuối không có việc nào được đặt. Ở mọi ca, ô tên và số còn nguyên chữ và vẫn lưu được.
- **AC-3 — Mời kết bạn, một lần bấm một lời mời.** (cross-layer) Given chủ nhà đã lưu, Zalo báo chưa là bạn, kể cả số tìm trước khi lưu, người đã tìm từ hôm trước, lời chào soạn lâu hơn 2 phút, và chủ nhà có
  hai số ra hai người Zalo · When A, ở từng nơi trong ba nơi mời, bấm «Kết bạn», sửa lời chào, bấm «Gửi lời mời»; bấm đúp từng nút; bấm Enter trong ô; trình duyệt gọi lại cùng lời gọi; dịch vụ chết ngay sau khi
  gửi · Then Zalo giả nhận đúng một lời mời, tới đúng người mà màn đang nói tới, chữ đúng từng ký tự A thấy trên màn; ô có sẵn câu của Hỏi-3 với đúng tên sàn, giống nhau ở cả ba nơi, không có mã căn; «Kết bạn»,
  Enter, Esc và «Thôi» không gửi gì; lời chào trống hay quá 150 ký tự thì màn nói sai gì và không gửi. Sàn đã mời đủ 20 người trong ngày thì dòng có ổ khoá thay «Kết bạn»; người khác dùng mất lượt thứ 20 trong lúc A
  đang soạn thì dòng ấy thay nút gửi, chữ còn nguyên; cửa từ chối lời mời thứ 21. Trước khi lưu chủ nhà thì không có «Kết bạn». Tìm xong quá 15 phút mới lưu thì dòng chủ nhà không có «Kết bạn», và máy không tự
  hỏi Zalo lần hai.
- **AC-4 — Đã mời thì đồng nghiệp thấy, và không mời lại được ngay.** (cross-layer) Given A vừa mời xong ở một màn; B giữ một căn khác của cùng chủ nhà · When A tải lại; A và B mở người ấy ở Bảng hàng, Liên hệ
  và Hộp thư; hai người cùng bấm «Gửi lời mời» một lúc, mỗi người một màn; gọi thẳng cửa mời; tới ngày 29 và ngày 31 · Then cả hai, ở mọi nơi, thấy «Đã mời kết bạn 24/12 · [Tên]» mà không ai phải hỏi Zalo; Zalo
  giả nhận đúng một lời mời; cửa từ chối tới hết ngày 30; ngày 31 thì tìm rồi mời lại được, trừ khi Zalo báo lời mời cũ còn chờ. A đóng trang trước khi có kết quả thì dấu B thấy vẫn đúng, ở cả ba kết cục: nhận, từ
  chối, chưa rõ. Bỏ số cũ của chủ nhà, kể cả số ghi sai đã lỡ tìm, hay sàn đổi số Zalo, thì cột về «Chưa tìm», dấu cũ thôi khoá, và lời mời mới không đi tới người của số cũ; tìm lại mà ra đúng người cũ thì dấu trở
  lại. Gộp hai liên hệ thì dấu theo sang người được giữ, và màn thôi đòi gộp. Lời mời trong hạn mà ở số kia của chủ nhà thì màn nói rõ như vậy.
- **AC-5 — Các kết cục khác nói đúng sự thật.** (cross-layer) Given các bảng ở mục «Lời mời: các trạng thái» của thiết kế · When Zalo giả đưa ra từng ô: từng điều Zalo báo trên từng dấu, bảy lý do × (tìm, mời);
  người đã thấy mà chưa biết quan hệ; và người Zalo đang thuộc liên hệ khác · Then mỗi ô hiện đúng câu, đúng nút, đúng chữ ở cột «Zalo», và B thấy đúng câu và nút ấy mà không có tên hay ảnh Zalo; bị từ chối thì lời chào còn nguyên và bấm lại được; mời
  mà không có trả lời thì «Chưa rõ lời mời đã đi chưa. Tìm trên Zalo để biết trước khi mời lại.», không tự gửi lại, và A hay B tìm lại mà Zalo không báo đã mời hay đã là bạn thì mời được; Zalo vẫn không nói rõ thì màn
  ghi «Zalo không cho biết lời mời trước đã đi chưa.» cạnh «Kết bạn». Tìm lại mà không thấy người trước đó đã thấy thì điều đã biết còn nguyên, ở khối cũng như ở cột.
  Đã thấy mà chưa biết quan hệ, kể cả người Hộp thư thấy từ trước hàng này, thì mời được ngay. Người Zalo đang thuộc liên hệ khác thì không mời được, và cuộc trò chuyện không bị kéo đi, cả khi liên hệ kia chưa từng mang số ấy;
  trừ khi liên hệ kia đã bị xoá khỏi sàn: khi đó tìm xong thì người ấy, cuộc trò chuyện và dấu mời cũ sang liên hệ đang mang số. Liên hệ kia chỉ bỏ số ấy thì không chuyển, và màn hiện đúng câu «đang gắn với một liên hệ khác».
- **AC-6 — Chưa nối Zalo thì không hiện gì thừa; hết phiên thì nói nhờ ai.** (cross-layer) Given sàn chưa nối, đã ngắt, hoặc hết phiên · When A mở hồ sơ căn, thêm chủ nhà, mở bảng và
  hồ sơ Liên hệ, mở «…» · Then chưa nối và đã ngắt: không có cột, nút, mục, câu hay khoảng trống nào của Zalo, phần «Chủ nhà» và màn Liên hệ giống từng điểm ảnh với bản trước hàng này, kể cả
  khi có dấu cũ. Hết phiên: cột và dấu cũ vẫn đọc được, chỗ nút là dòng có ổ khoá ghi tên Quản trị sàn. Ở cả ba, gọi thẳng ba cửa thì bị từ chối và không có việc nào. Nối lại cùng số
  Zalo thì mọi thứ trở lại.
- **AC-7 — Đúng người, đúng sàn (SP-1).** (cross-layer) Given bốn vai của sàn S, một người kiêm Trưởng nhóm và Đầu chủ, một người đã hết vai Đầu chủ mà còn đứng tên căn, và một Đầu chủ của sàn khác · When từng người tìm, mời, đọc dấu, đọc cột, đọc kết quả của người khác, qua hai màn, qua cửa và dưới
  vai API; căn chuyển từ A sang B · Then chỉ Đầu chủ đang giữ căn của chủ nhà ấy làm được và đọc được, dù liên hệ do đồng nghiệp phụ trách; người kiêm vai cũng vậy với căn mình giữ, người đã hết vai thì không; chuyển căn xong thì B thấy dấu và A hết thấy; Trưởng nhóm, Đầu khách và
  Quản trị sàn không thấy gì của Zalo; mọi lời gọi khác trả 403, và người sàn khác đọc ra 0 dòng. Với khách mua, người chưa là chủ căn nào, chủ nhà cũ và chủ nhà của căn người khác giữ, A thấy «—» ở cột, một dòng ổ
  khoá ở hồ sơ, không có «Tìm trên Zalo», và không biết người ấy có Zalo hay không. Tìm theo số đang gõ chỉ được ở căn mình giữ; số ấy vốn đã có trong sàn thì A chỉ thấy điều Zalo trả. Hai sàn cùng ghi một số và
  cùng nối Zalo: sàn S tìm và mời xong thì ở sàn kia không có kết quả, không có dấu, và vẫn mời được. Ai được tìm thì biết sàn có nối Zalo hay không, và không biết thêm tên Zalo của sàn.
- **AC-8 — Dữ liệu cá nhân không nằm lại.** (cross-layer) Given một lần tìm và một lần mời mang chuỗi đánh dấu ở số, tên, địa chỉ ảnh và lời chào · When qua 2 phút, qua 15 phút, lúc dịch vụ đang chạy và lúc dịch vụ
  đã dừng, đọc qua mọi lối và tìm chuỗi trong bản đổ cơ sở dữ liệu, nhật ký hai phía, tệp dịch vụ, bộ nhớ của trang và trang khách; rồi, với một người đã được mời và đã nhắn tới sàn, xoá liên hệ theo yêu cầu · Then
  quá 2 phút thì không lối nào đọc được tên, ảnh, lời chào, kể cả khi dịch vụ đã dừng, và ở lần gọi kế tiếp chúng không còn ở đâu; quá 15 phút thì số chỉ còn ở liên hệ, và tìm một số chưa có trong sàn mà không lưu thì
  mã người dùng cũng không còn ở đâu; dịch vụ bỏ giới tính, ngày sinh, ảnh bìa trước khi trả lời; sau khi xoá liên hệ thì, trong cùng một lần xoá, mã Zalo và quan hệ Zalo của người ấy không còn ở bảng nào, kể cả bảng của Hộp thư, và kể cả khi người ấy chỉ từng được tìm mà không thấy. Một ca hẹp hơn, chủ kho chọn ngày 25/12 («Nhắc xoá cả hai»): cuộc trò chuyện đã theo người ấy sang một liên hệ khác thì ở lại đó, và lúc xoá liên hệ cũ, màn nhắc «Người này còn ở liên hệ [Tên]. Xoá cả liên hệ ấy thì mới hết.»; xoá nốt liên hệ ấy thì hết như trên. Bộ nhớ đệm ảnh của trình
  duyệt nằm ngoài lời hứa này.
- **AC-9 — Người luôn bấm gửi: không hàng loạt, không tự gửi (SP-3).** (cross-layer) Given `src/**` và `services/zalo/**` · When quét mã, gọi ba cửa, và mở bảng, lọc, sắp xếp, đi «Sau» ở Liên hệ ·
  Then hàm mời của thư viện chỉ được gọi ở tệp nối thư viện, và chỉ bảng việc gọi tới tệp ấy; không vòng lặp nào đặt việc tìm hay mời; hàm tra nhiều số của thư viện không có ở đâu; cửa từ chối danh
  sách số, danh sách chủ nhà, giờ hẹn và lời gọi không có người bấm; bảng Liên hệ không có ô chọn dòng, không màn nào có nút tìm hay mời cho nhiều dòng; các thao tác xem ấy đặt 0 việc, và «Sau»
  không mở sẵn ô lời chào của người kế. Thêm một lối tắt nào trong số ấy thì bài đỏ.
- **AC-10 — Một khối, bốn khổ, mọi trạng thái, mô hình.** Given ba nơi mời trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái `zalo-*` của bảng trạng thái, và mỗi dòng ZL-4 của bảng
  «Trong Hộp thư», hiện đúng câu viết trước, không cuộn ngang, không vi phạm axe, dùng được trọn bằng bàn phím; tên Zalo dài không đẩy vỡ dòng; ba nơi dùng cùng một bộ chữ và một luật nút, khác đúng hai chỗ: mất kết
  nối thì Hộp thư nói sẵn thay nút, hai màn kia nói sau khi bấm; hết phiên thì Hộp thư mở đầu câu bằng «Chưa mời được:», hai màn kia không. `MessagingRelation`, một thao tác mới, sổ màn, nhãn và trang wiki khai đủ; `make ontology` xanh.
- **AC-11 — Zalo thật.** (cross-layer) Given Zalo thử của sàn đã nối và một số Zalo thứ hai của chủ kho, chưa là bạn · When chủ kho gõ số ấy ở Bảng hàng, tìm, lưu; mở người ấy ở Liên hệ, mời; bấm đồng ý
  trên điện thoại; tìm lại; rồi tìm một số chủ kho biết là không có Zalo · Then lần lượt: đúng tên và ảnh; điện thoại nhận đúng một lời mời với đúng lời chào; «Đã là bạn»; câu không có Zalo. Lần thử còn
  hiệu lực khi phần máy chủ nói chuyện với Zalo chưa đổi từ bản đã thử; phần màn, cách đọc danh sách và công cụ thử đổi sau đó thì bản đang chấm phải diễn lại đạt đủ 11/11 với Zalo giả. Phải thử lại thì chủ kho huỷ kết bạn trên điện thoại, máy dựng sàn thử mới. Nhật ký thử chỉ có tên bước, giờ, kết quả và commit, không
  có số hay tên.
- **AC-12 — Bảng Liên hệ cho biết ai chưa mời, và đi lần lượt được.** (cross-layer) Given 60 liên hệ phủ đủ sáu chữ của cột «Zalo», có khách mua, người chưa là chủ căn nào và chủ nhà của căn người khác giữ · When A
  mở bảng; lọc «Chưa tìm»; tìm và mời năm người liền bằng «Sau»; danh sách tải lại làm hai dòng cùng rời; khi hồ sơ còn mở thì đổi bộ lọc, kể cả bộ lọc mới chỉ ẩn đúng người đang mở · Then cột ghi đúng chữ, «—» cho
  người A không tìm được; danh sách và cột tới trong cùng một lời gọi; ô đổi chữ ngay khi có kết quả, đang chờ thì giữ chữ cũ; người vừa đổi rời khỏi bộ lọc mà hồ sơ không tự đóng và «Sau» mở đúng người đứng kế; năm
  người là đúng năm lần tìm và năm lời mời. Đổi bộ lọc, cách sắp hay cách gộp nhóm làm dòng đang mở biến mất thì «Trước», «Sau» tắt như hôm nay, ở mọi bảng.

## Coverage

Quét bằng morphological-scan (preset entity-feature cho lời mời, test-matrix cho kết quả và quyền); quét lại phần «nơi mời» và «bảng» sau lời chủ kho 24/12.

- Trục nơi có liên hệ: ô «Ghi chủ nhà» | chủ nhà ở hồ sơ căn | hồ sơ liên hệ | dòng ở bảng Liên hệ | Hộp thư | Hôm nay, Nạp tệp, khách mua → AC-1 ×4, AC-3 | AC-3, AC-4, AC-10 | ngoài phạm vi, có tên ở dưới.
- Trục nguồn số: đang gõ | đang gõ mà vốn đã có trong sàn | đã ghi | nhiều số | số đã sửa | số ghi sai → AC-1 | AC-7 | AC-1 | AC-1 (số đầu), AC-3 | AC-4 ×2.
- Trục kết quả tìm: có, chưa là bạn | đã là bạn | đã mời | họ mời trước | không rõ quan hệ | không thấy | đang thuộc liên hệ khác | từ chối | mất kết nối | chậm | hết lượt → AC-1 |
  AC-5 ×4 | AC-2, AC-5 | AC-5 | AC-2 ×4. Từng điều Zalo báo trên từng dấu, và tìm lại mà không thấy: viết đủ ở thiết kế, đo ở AC-5.
- Trục kết quả mời: nhận | đã là bạn | từ chối | chưa đi | chưa rõ | trùng → AC-3 | AC-5 ×4 | AC-3, AC-4.
- Trục trạng thái kênh: đã nối | mất kết nối | hết phiên | đã ngắt | chưa nối | đổi số → AC-1 | AC-2, AC-5 | AC-6 ×3 | AC-4.
- Trục vai × lớp: (4 vai, người kiêm vai, người đã hết vai) × (hai màn, cửa, dữ liệu), sàn khác → AC-7. Trục người được mời: chủ nhà căn mình giữ | căn người khác giữ | chủ nhà cũ | chưa là chủ căn nào | khách mua | căn vừa chuyển người → AC-7.
- Trục chỗ dữ liệu có thể lộ: cơ sở dữ liệu | nhật ký | tệp | trình duyệt | trang khách; lúc dịch vụ chạy | đã dừng → AC-8.
- Trục thời gian: lưu lúc đang tìm | ngay sau | đóng trang | ngày 29 | ngày 31 → AC-1 | AC-4 ×4. Trục đời liên hệ: bỏ số | gộp | liên hệ kia bị xoá khỏi sàn | liên hệ kia bỏ số | liên hệ kia chưa từng mang số | xoá theo yêu cầu → AC-4 ×2 | AC-5 ×3 | AC-8.
- Trục đi trong bảng: mở | lọc | sắp xếp | «Sau» khi dòng rời bộ lọc | hai dòng cùng rời | đổi bộ lọc khi hồ sơ mở | bộ lọc chỉ ẩn dòng đang mở → AC-9, AC-12.
- Trục khổ × trạng thái × sáng tối → AC-10. Trục Zalo: giả | thật → AC-1–AC-6 | AC-11. [CE chưa kiểm chứng: mã trả lời của Zalo giả lấy từ mã
  nguồn thư viện; AC-11 đối chứng bốn kết quả chính]

## Đường đo

Ngưỡng SỐNG của ô cơ hội, mỗi vế một nguồn số:

- Số có Zalo thì hiện tên và ảnh, không có thì nói rõ: AC-1, AC-2; nhật ký thử của AC-11.
- Tên và ảnh không lưu: AC-8.
- «Kết bạn» kèm lời chào, mỗi lời mời một lần bấm: AC-3, AC-9; nhật ký thử của AC-11.
- «Đã mời», không mời lại được ngay: AC-4.
- Chưa nối thì không hiện gì thừa: AC-6. Không tra hàng loạt: AC-9.
- Hạn 27/12 của ô cơ hội: hàng chỉ dựng được sau khi ZL-2 gộp. ZL-2 đã được duyệt phạm vi 24/12 và đang dựng, nên 27/12 gần như chắc không kịp. Đó là chậm, không phải CHẾT; ngày
  mới do chủ kho đặt.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — tìm và mời ở căn mình giữ (AC-1, AC-3) | chặn — không thấy phần «Chủ nhà» (AC-7) | chặn — phần «Chủ nhà» như hôm nay, không có gì của Zalo; mở ở ZL-3 (AC-7) | chặn — không thấy phần «Chủ nhà» (AC-7) |
| contacts | được — cột «Zalo», tìm và mời chủ nhà của căn mình giữ (AC-1, AC-12) | chặn — vào màn như hôm nay, không có cột hay nút nào của Zalo (AC-7) | chặn — vào màn như hôm nay, không có cột hay nút nào của Zalo; mở ở ZL-3 (AC-7) | chặn — không vào màn Liên hệ (AC-7) |
| inbox | được — tìm và mời chủ nhà của căn mình giữ (AC-3, AC-7) | chặn — «Không đủ quyền», như ZL-2 (AC-7) | chặn — «Không đủ quyền», mở ở ZL-3 (AC-7) | chặn — «Không đủ quyền», như ZL-2 (AC-7) |

Hộp thư: chỉ Đầu chủ, với chủ nhà của căn mình giữ, đúng như phạm vi ZL-2 đã duyệt (AC-3, AC-7). Người kiêm vai tính theo vai Đầu chủ, với căn mình giữ (AC-7).

## Out of scope

- Tự tìm khi vừa gõ xong số (Hỏi-1), tìm hay mời nhiều người một lần, hẹn giờ, tự nhắc.
- Trưởng nhóm tìm và mời: ZL-3, cùng lúc họ đọc được Hộp thư. Khách mua: ZL-8. Người chưa là chủ căn nào: ZL-3. Nạp tệp: số vừa nạp thì tìm ở Liên hệ.
- «Kết bạn» ở cuộc đã có tin trong Hộp thư: mời ở hồ sơ căn hay hồ sơ liên hệ.
- Nhắn tin cho chủ nhà: ZL-2. Mời hay nhắn từ màn Hôm nay, «Mở Hộp thư» từ hồ sơ, nhắc người chưa trả lời: ZL-5. Nhận hay từ chối lời mời người khác gửi tới Zalo của sàn.
- Câu mẫu lời chào dùng chung của sàn (mã Z6); nhật ký từng lần tiếp cận một người.
- Chọn số thứ hai trở đi của một chủ nhà có nhiều số.
- Lấy tên trên Zalo điền vào tên chủ nhà: tên ấy chỉ để đối chiếu.
- Cho từng sàn tự đổi trần mỗi ngày: hai con số nằm một chỗ trong mã, đổi khi có số đo.
- Rút lại lời mời đã gửi; báo khi họ đồng ý.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Việc của chủ kho trước Cổng Bằng chứng: một lần thử khoảng 5 phút với hai số Zalo của mình (AC-11), gộp được với lần thử của ZL-2; có thể
  phải thử lại nếu phần máy chủ nói chuyện với Zalo bị sửa sau đó.
- Tiêu chí viết theo lối khuyên. Hỏi-1 chọn khác thì đổi AC-1, AC-2, E1, E2; Hỏi-2 đổi con số ở AC-4, E4; Hỏi-3 đổi chữ có sẵn ở AC-3, E3;
  Hỏi-4 đổi con số ở AC-3, E3.
- Màn Hộp thư: khi ZL-2 vào bản chính thì thêm màn ấy vào `screens:` cùng phần chứng minh của nó, và chép bảng «Trong Hộp thư» của thiết kế vào bảng trạng thái, trước khi viết mã. Không tiêu chí nào đổi vì việc
  ấy. ZL-2 đổi chỗ «Tìm trên Zalo» trong Hộp thư so với bản đã duyệt thì trình lại chỗ «Kết bạn» ở đó.
- AC-5 hẹp lại sau khi duyệt phạm vi: bản duyệt 14:02 ngày 24/12 ghi «đã bị xoá khỏi sàn hay đã bỏ số ấy». Chủ kho trả lời ở phiên giám sát cùng ngày: «Không giữ dấu». Ngày và người duyệt ở đầu tệp là của bản 14:02.
- Chuyển cuộc khi liên hệ kia đã bị xoá khỏi sàn (AC-5) do hàng này làm, giám sát giao 24/12: thêm vào hai hàm sẵn có của Hộp thư, không viết hàm thứ hai cho cùng sự kiện. Mọi bài của Hộp thư phải còn xanh, và không đổi
  điều bài nào đang hỏi (E5).
- Hàng 3i và DT-11 đang sửa vùng bảng, kiểu cột và «…» của dòng: hàng này đứng trên cả hai và không sửa kiểu cột chung.
- AC-12 sửa vùng bảng dùng chung. Hồ sơ đã ký phải ghim lại sau khi gộp: 174 vì các tệp màn chắc chắn chạm, thêm 4 vì vùng bảng. Gom vào đúng một lượt ghim lúc hàng ở đầu lượt gộp, không ghim giữa chừng.
- Không dựng trước khi ZL-2 gộp. Một migration mới, số do giám sát cấp (đang giữ 073); đổi số thì đổi `paths` của các phép đo cùng lúc.

### Giới hạn đã biết của AC-2, khai trước vòng chấm một (26/12)

Câu hứa «kết quả của số cũ không bao giờ hiện dưới số mới» giữ nguyên chữ và **chưa đạt trọn**. Sáu chỗ dưới đây đã biết; thẻ Cổng Bằng chứng trình từng chỗ cho chủ kho
chọn. Ở mọi chỗ, máy chủ từ chối lời mời tới người của số cũ hay của tài khoản cũ.

1. Nhóm «Số khác» của Hộp thư: chủ nhà có hai số, một số vừa đổi. Phải sửa máy chủ, đề nghị ZL-3.
2. Cuộc đã có tin trong Hộp thư, số đổi thêm lần nữa sau khi đã tìm: máy chủ không gửi dấu hiệu nào khác cho màn. Đề nghị ZL-3.
3. Số mới trùng ba số cuối với số cũ: người của số cũ còn trên màn trong lúc chờ máy chủ của sàn trả lời, rồi mất.
4. Số đổi đúng lúc đang tìm, với chủ nhà mới về tay sau khi trang đã mở.
5. Số đổi hai lần mà lần hỏi ở giữa máy chủ không trả lời.
6. Sàn đổi tài khoản Zalo khi trang đang mở sẵn: điều đã biết bằng tài khoản cũ còn tới khi tải lại trang hay tìm lại.

Ngoài câu hứa, có từ trước hàng này: đóng rồi mở lại đúng một căn thì trang không đọc lại chủ nhà, nên màn còn số cũ cùng người của số cũ. Đường «số đổi trước lần mở hồ sơ đầu tiên»
và «số đã đổi» trong Hộp thư mới có bài với máy chủ giả.

### Giới hạn đã biết của AC-5, khai trước vòng chấm hai (26/12)

Câu hứa của AC-5 giữ nguyên chữ và **chưa đạt trọn** ở một chỗ. Chủ nhà có hai số, người Zalo đã biết ở số thứ hai; lời mời tới người ấy đã đi quá 30 ngày, hay chưa rõ đã đi chưa.
Bấm «Tìm trên Zalo» thì sàn chỉ hỏi số thứ nhất. Số ấy không có ai mà lần tìm vẫn được tính là đã tìm lại người ở số thứ hai, nên «Kết bạn» mở lại dù Zalo chưa được hỏi lại về người
ấy: chủ nhà có thể nhận hai lời mời.

Vòng chấm một nêu ra; mới đọc mã, chưa dựng lại. Không gửi nhầm người, không sai quyền, không lộ hay mất dữ liệu. Chỗ sửa nằm ở `073_quan_he_zalo.sql`, và sửa thì chủ kho phải thử Zalo
thật lại, nên hàng này không sửa; đề nghị một hàng sau, trước khi nối Zalo ở bản chạy thật. Thẻ Cổng Bằng chứng trình riêng một dòng cho chủ kho chọn.

### Khác ảnh duyệt ở phạm vi, khai trước vòng chấm hai (26/12)

Soát 109 khung của `rang/anh.pw.ts` cạnh ảnh duyệt cùng tên, khổ 360 và 1440, sáng và tối: mọi khung đúng trạng thái đã duyệt. Những điều dưới đây khác ảnh duyệt, đã biết, và thẻ Cổng Bằng
chứng trình cho chủ kho; E10U không tính chúng là lỗi, và vẫn đỏ với mọi khác biệt không có ở đây.

1. Menu «…» của chủ nhà ở Bảng hàng (`bh-menu-1`): ảnh duyệt xếp Hiện số, Tìm trên Zalo, Sửa, Gỡ khỏi căn; sản phẩm xếp «Sửa» trước «Tìm trên Zalo», như ở Liên hệ. Đủ bốn việc.
2. Khổ 360, các nút «Tìm trên Zalo», «Kết bạn», «Thôi», «Gửi lời mời» của khối Zalo ở Bảng hàng và Liên hệ (`bh-`, `lh-`) trông thấp hơn ảnh duyệt, khoảng 28 đến 30 điểm thay vì 44; vùng chạm vẫn đủ 44 (E10 đo). Khoảng cách từ dòng chủ nhà tới khối Zalo lệch vài điểm (`bh-moi-1`, `bh-da-moi-1`, `ht-thay`).
3. Khổ 360, «Tìm trên Zalo» dưới ô số đang gõ (`bh-co-1`, `bh-thieu-1`) sát mép trái; ảnh duyệt đặt thẳng cột với ô số. Khổ 1440 thì thẳng cột.
4. «Đang tìm…» có thêm vòng quay ở đầu dòng (`bh-khong-1`).
5. Hộp thư, sau khi mời (`ht-moi`): dưới dòng «Đã mời kết bạn» còn ô «Trả lời», «Ghi chú nội bộ»; trong ô
   có dòng ổ khoá «Chưa gửi được lúc này.», nói về tin nhắn: chưa là bạn thì chưa nhắn được. Ở khổ 360 thông báo vừa hiện che gần hết ô ấy. Đầu cuộc có nút «Xong».
6. Hộp thư, lúc soạn lời chào (`ht-soan`): có thêm nút «Thôi», và nút «Xong» ở đầu cuộc; câu «Gửi từ Zalo của sàn…» nằm dưới ô thay vì trong ô, số đếm chữ sang bên trái; ở 1440 dòng bên danh sách còn nút «Kết bạn», mở đúng lời chào ấy.
7. Hộp thư, cuộc chưa có tin (`ht-soan`, `ht-moi`): câu «Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.» ở đầu khung thay cho «Chưa có tin nào.» ở cuối khung.
8. Hộp thư, lúc đang tìm, là mọi khung `ht-` (`ht-thay`, `ht-soan`, `ht-moi`): không có ba thẻ Đang mở, Chờ trả lời, Đã xong; dòng chủ nhà không có «số đuôi»; dòng đang chọn không tô nền; khung «Chọn một cuộc trò chuyện để đọc.» (`ht-thay` khổ 1440) nền
   trắng (đen ở bản tối), có biểu tượng, chữ đậm hơn. Ở `ht-soan` và `ht-moi`, dòng dưới tên ở đầu cuộc là mã căn thay cho «Chủ bán · số đuôi», nhãn trạng thái của căn là chữ của bản chính, và cỡ nút mở căn, nút mở cột phải, dải
   căn theo bản chính.
9. Ảnh đại diện của người Zalo, ở mọi khung có thẻ người ấy, là vòng tròn có chữ: người thử không có ảnh Zalo.
10. Do dữ liệu thử: tên, số, căn, ngày, tên sàn; mỗi căn một chủ nhà. Vài khung có hay không có thông báo vừa hiện (`bh-co-3`, `bh-moi-3`, `ht-moi`), và viền hay nền xám của ô, nút đang được chọn, đang trỏ.
    Phần quanh khối Zalo theo bản chính hôm nay: cột trái của Liên hệ, mục Hộp thư và mục Tài khoản ở thanh dưới (360), biểu tượng Hộp thư, Liên hệ và vòng tròn chữ của tài khoản ở thanh trái (1440), tên sàn ở đầu trang Bảng hàng và Liên hệ, bảng Liên hệ vì có cột trái nên hẹp hơn và phải cuộn ngang, ô «Gõ mã căn…» ở đầu Hộp thư (360 là nút kính lúp), «Lịch sử» của căn, câu «Chưa có căn nào trên Bảng hàng.» ở cột trái Bảng hàng vì căn thử không gắn dự án (`bh-toan-` khổ 1440). Chỗ cuộn của trang trong khung có thể khác (`bh-toan-co-2`).
11. Bảng Liên hệ chỉ có một liên hệ, chữ «Đã mời» (`lh-moi` khổ 1440): cột «Zalo» hẹp hơn nút lọc của nó, nút «Chọn» bị cắt mép phải và vẫn bấm được. Bảng dùng chung tính bề rộng cột theo chữ dài
    nhất của mọi dòng, không theo bộ lọc; bảng có một liên hệ «Chưa kết bạn» thì nút hiện đủ (`lh-thay`, `lh-lai`, `lh-loc`). Chữ của cột đọc trọn. Khuyên sửa ở bảng dùng chung, hàng sau.

Không chụp 22 ảnh của `anh/`: 16 ảnh khổ 414 và 1024, ngoài hai khổ của E10U; và `bh-tu-1`, `bh-trong-1`, `bh-co-can-1`, mỗi cảnh hai khổ, là ba lối chủ kho không chọn ở Cổng Phạm vi 24/12.

### Giới hạn nhận ở Cổng Bằng chứng

- Known limits — chọn ở Cổng Bằng chứng 2026-12-27:
  - Mù-1: tiêu chí 4 không có kết quả máy ở lượt chấm cuối; lượt đầu của cùng vòng, trên cùng bản, đạt.
  - 1.2: chủ nhà có hai số có thể nhận hai lời mời, vì tìm số thứ nhất không thấy ai vẫn mở lại nút mời người ở số thứ hai. Sửa trước khi nối Zalo thật ở bản phát hành.
  - SP-1: chấp nhận có tên. Tệp phá thử tắt ép bảo vệ của bảng quan hệ Zalo, chỉ chạy trên cơ sở dữ liệu nháp; bảng thật vẫn ép.
  - SP-3: chấp nhận có tên. Chỗ gửi lời mời kết bạn, mỗi lần một người nhận, sau một lần người bấm. Căn có hai chủ nhà: kết quả tìm người trên về, hoặc tên người trên hết hạn sau 2 phút, đúng lúc đang viết lời chào cho người dưới, thì hộp lời chào dời chỗ và ngón tay đang bấm có thể trúng «Gửi lời mời». Lời mời vẫn tới đúng chủ nhà của hộp ấy, đúng lời đang hiện. Đọc mã mà biết, chưa ai dựng được.
  - Ngoài-1: tài liệu khái niệm còn ghi cuộc trò chuyện chỉ đổi liên hệ khi Trưởng nhóm gộp, trong khi đã có thêm một lối. Sửa trước khi làm tiếp phần Hộp thư.
  - Ngoài-2, Ngoài-13: tài liệu khái niệm ghi sai quyền xem quan hệ Zalo; máy đang dùng đúng quyền.
  - Ngoài-3, Ngoài-15: chữ nút «Gửi lời mời» lấy chung với nút mời thành viên; đổi bên kia thì nút này đổi theo.
  - Ngoài-4: một ghi chú trong mã nói rộng hơn quyền thật khi đọc kết quả tìm và mời.
  - Ngoài-5, Ngoài-10: chạy các phép cạnh nhau có thể làm một phép báo hỏng oan; không cho qua nhầm.
  - Ngoài-6: bài kiểm ở Liên hệ chưa làm danh sách tải lại thật giữa lúc soạn; một bài riêng của khối Zalo đo đúng việc ấy và đạt.
  - Ngoài-7: bài kiểm đọc từng chỗ của dấu đã mời, chưa so sáu chỗ với nhau và với ngày mời thật.
  - Ngoài-8, Ngoài-12: khung Hộp thư, bảng Liên hệ và bộ lọc không được máy tự so trạng thái trước khi chụp; người chấm ảnh đã xem từng khung.
  - Ngoài-11: năm tình huống hiếm chưa có bài đo tràn ngang hay cỡ nút trên điện thoại.
  - Ngoài-14: con số 20 lời mời mỗi ngày có thêm một bản chép không ai đọc.
  - Ngoài-16, Ngoài-17, Ngoài-18: ba bài kiểm yếu của vòng một, đã siết trong bản đã chấm.
  - 4.1, 4.2, 6.8: ba chỗ màn có thể còn chữ của số cũ hoặc mất tên vừa hiện, đã tả ở thẻ; sửa cùng hàng với 1.2.
  - Viết lời chào quá 2 phút sau lúc tìm: tên và ảnh Zalo hết hạn, hộp lời chào dựng lại. Chữ đã gõ còn trong bản nháp; bấm gửi đúng khoảng 0,6 giây ấy thì không ăn. Con trỏ có thể nhảy, chữ Telex đang gõ dở có thể mất: chưa đo. Không gửi sai.
  - Kết nối Zalo mất rồi có lại trong lúc đang viết lời chào: bấm «Gửi lời mời» trong khoảng 0,6 giây sau khi nút hiện lại thì cú bấm bị bỏ qua, màn không báo. Chữ còn nguyên, bấm lại là gửi.
  - Mở hộp lời chào, sửa chữ rồi bấm «Gửi lời mời» trong 0,6 giây: có lúc cú bấm bị coi là bấm đúp, không gửi. Chờ 0,7 giây hoặc bấm lại thì gửi đúng một lần.
  - 5.6: Trang Liên hệ có thể chậm khi vừa thêm nhiều chủ nhà mà cơ sở dữ liệu chưa kịp đếm lại bảng. Ở mức sát thực tế, 45 chủ nhà chưa được đếm, trang mở mất khoảng 0,8 tới 1 giây. Dữ liệu và quyền đều đúng. ZL-3 mang bản sửa. Chèn thẳng 60 tới 110 chủ nhà cùng lúc thì mất 4 tới 16 giây, quá 15 giây trên máy GitHub; màn hình hiện không làm được việc này. Câu này thay «khoảng 6 giây» ở ô 5.6 của thẻ.
