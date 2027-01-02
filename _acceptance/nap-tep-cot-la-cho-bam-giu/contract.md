---
schema_version: 1
feature: Cột máy không nhận ra thì chờ người nạp bấm giữ, không tự thành trường riêng của sàn
slug: nap-tep-cot-la-cho-bam-giu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [nhap-tep]
status: signed-off
design_doc: _acceptance/nap-tep-cot-la-cho-bam-giu/design.md
approved_by: phanlemanh@gmail.com
approved_at: 2026-12-31T10:10:43Z
---

# Acceptance Contract: nap-tep-cot-la-cho-bam-giu

KÍN: không đẩy lên GitHub khi chưa có lời chủ kho.

## Context

Hôm nay cột nào không ghép được vào trường chuẩn thì tự thành trường riêng của sàn, cả bốn vai đọc được, và người nạp không bấm gì. «Người bán», «Email chủ», «CCCD chủ», «Chủ Trung» đều vào như vậy. Ngày 25/12 chủ kho đặt điều kiện: chưa sàn nào nạp tệp thật trên bản chính thức cho tới khi hàng này lên.

**Câu hứa:** không trường riêng mới nào được tạo khi chưa có người bấm; cột trùng tên trường sàn đã có thì vào trường ấy.

Từ dùng ở dưới:

- «Cột chờ»: cột không vào trường chuẩn nào, chưa có người bấm giữ hay bỏ. Gồm cả cột vượt trần 20 trường, cột thứ ba cùng tên trong tệp, cột vừa bị lấy khỏi một trường chuẩn, và cột bị trả lời «Không phải».
- «Trông như của người»: tên cột nói về người, hoặc trong ô có họ tên, số máy, email hay dãy từ 9 chữ số. Số tiền và ngày giờ đọc được trọn thì không coi là dữ liệu của người; riêng số có dấu chấm hoặc phẩy, từ 9 chữ số, không tròn trăm và không có chữ «đ» theo sau thì nghi là dữ liệu của người. Phép đoán này chỉ xếp nhóm trên màn; đoán sai không làm cột nào tự vào.

## Criteria

- AC-1: Given một cột chờ, kể cả cột vượt trần, When gọi đủ ba cửa xem trước, mở, ghi, Then không trường riêng nào sinh ra, và không ô nào của cột ấy nằm ở tin, danh sách lựa chọn hay `import_runs`. Given một lần nạp mở ở mã cũ mà cột đã ghim có trường mới, When gửi đợt sau, Then máy chủ trả 409 `table-changed`, không trường nào sinh ra, và màn bảo mở lại tệp.
- AC-2: Given một cột chờ, When bấm giữ, Then cột vào đúng trường ghi trên dòng ấy, đúng kiểu, đủ giá trị như trước hàng này, trừ khi kiểu cũ làm mất chữ: mã `012` nay giữ là chữ, trước thành số 12; số dài quá 15 chữ số cũng vậy; số có phần lẻ như 1,9 nay là số, trước bị đoán là có/không. Trừ nữa: cột bị hỏi riêng vì trong ô có thể có dữ liệu của người thì giữ thành trường chữ, không có danh sách lựa chọn, kể cả khi máy nghi nhầm; kiểu ấy không đổi lại được. Cột có/không thì theo AC-11. Given cột chờ nhiều hơn chỗ còn lại của trần 20, Then màn nói còn chỗ cho mấy trường và phải bỏ ít nhất mấy cột; nút giữ cả nhóm chưa nhận cho tới khi bỏ đủ, và mỗi cột có nút giữ riêng. Sàn đã dùng hết 20 chỗ thì cột không có nút giữ; màn nói đã đủ và bảo bỏ cột.
- AC-3: Given một cột trông như của người, When ở bước Ghép cột, Then nó được hỏi riêng, không nằm trong nút giữ cả nhóm, và màn nói cả sàn sẽ đọc được. Số tiền và ngày giờ đọc được trọn thì không coi là dữ liệu của người, nên cột chỉ có chúng nằm trong nhóm; riêng số có dấu chấm hoặc phẩy, từ 9 chữ số, không tròn trăm và không có chữ «đ» theo sau thì nghi là dữ liệu của người. Cột tên có chữ «DT» mà mọi ô đều là số dưới năm chữ số thì nằm trong nhóm; một ô khác đi là hỏi riêng. Trừ cột toàn họ tên đi vào một trường sàn đã có: cột nằm trong nhóm có nút giữ cả nhóm, dòng của nó ghi sẽ vào trường nào kèm ví dụ trong ô; ô có số máy hay email thì vẫn hỏi riêng.
- AC-4: Given còn cột chờ, When gọi cửa mở lần nạp, Then bị từ chối và không lần nạp nào sinh ra. When bấm Áp trên màn, Then màn nêu cột còn chờ, và số chỗ chặn đếm theo cột, không theo ô.
- AC-5: Given một cột mà luật chủ nhà nhận ra, When bấm giữ hay gửi thẳng lựa chọn «giữ», Then máy chủ từ chối như trước.
- AC-6: Given một tệp đã trả lời và Áp xong, When nạp lại tệp ấy, Then cột đã giữ vào đúng trường đã chọn, cột đã bỏ tự bỏ, không hỏi lại; trừ cột không có tên, và cột có số máy hay email nêu ở AC-10.
- AC-7: Given 87 tệp mẫu có đáp án, When ghép cột, Then mọi cột chuẩn ghép y như trước, trừ một cột trong 87 tệp mẫu: trước phải hỏi, nay máy tự nhận đúng là diện tích thông thuỷ; và số lần bấm không quá bốn mỗi tệp khi sàn còn đủ chỗ.
- AC-8: Given gợi ý của AI hay dán khối vào lưới, When người dùng bỏ qua gợi ý hay chỉ dán, Then không trường riêng nào sinh ra.
- AC-9: Given một cột có tên mà số tăng đều, When ghép cột, Then nó không tự bỏ. Máy chỉ tự bỏ cột không tên, hoặc tên nói là số thứ tự («STT», «Số TT», «Số thứ tự», «Thứ tự», «No.», «#»).
- AC-10: Given một cột trùng tên trường riêng sàn đã có, When ghép cột, Then nó vào trường ấy, không hỏi, không chiếm thêm chỗ, và bước Ghép cột nói cột nào vào trường nào. Given trong ô có số máy hay email mà tên trường không nói tới loại ấy, Then cột về khối chờ, hỏi riêng, và giữ thì vào đúng trường cũ. Ô chỉ ghi 10 hay 12 chữ số trông giống số máy hay căn cước, nên cũng bị hỏi, một lần mỗi tệp.
- AC-11: Given một cột có ô mang dữ liệu người, When được giữ, Then nó thành trường chữ và không ô nào nằm trong danh sách lựa chọn. Trừ tên mà máy không nhận ra: tên ghi trơ, như «Lan», và họ tên viết thường, như «nguyễn văn mẫu», vẫn có thể thành lựa chọn khi người nạp bấm giữ cột ấy. Trừ cột có/không: cột vẫn là trường có/không, ô của người không vào tin, và người nạp thấy ô ấy ở mục «Cần người». Máy nhận tên theo mười sáu họ, chưa có nhiều họ phổ biến như «Trương», «Đinh», «Trịnh», «Đoàn», «Mai»: tên mang họ ấy, cũng như mọi tên máy không nhận ra, có thể thành lựa chọn khi được giữ, và vẫn có thể vào ghi chú của tin, như bản đang chạy; khách không thấy. Given một cột đã bỏ, Then `import_runs.columns` không mang lựa chọn hay ví dụ nào của nó.
- AC-12: Given luật `owner-column-never-imported` của ontology và trang wiki, When đọc lời của chúng, Then nói đúng điều sản phẩm làm, và bài đo đọc cả hai chỗ.

## Coverage

Trục: cột thành cột chờ bằng cách nào (máy không biết · vượt trần · trùng tên trong tệp · cột trục không ghép được mã · đổi cột cho trường · «Không phải» · bỏ qua gợi ý AI · trùng trường cũ nhưng có số máy) × trả lời (chưa · giữ · bỏ · hỏi lại) × cửa (xem trước · mở · ghi · mã cũ ghi dở).

Mỗi ca của vòng 4 NT-U chạy với ô là số máy, họ tên, một tên trơ, và giá.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào, không màn mới.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — giữ hay bỏ cột lạ | chặn — không có mục Nạp tệp | được — giữ hay bỏ cột lạ | chặn — không có mục Nạp tệp |

## Out of scope

- Dọn trường riêng đã có từ trước hàng này.
- Trường người dùng tự tạo ở phần cài đặt.
- Nút đưa lại cột bị luật chủ nhà chặn nhầm.
- Tên người nằm trong từ điển của sàn (hàng riêng, Mốc 3).
- Che số máy trong ô của cột được giữ (NT-C4).
- Thư viện trường có sẵn (hàng riêng); hàng này chỉ chừa chỗ.

## Known limits

- Bấm giữ một cột có số máy thì số ấy vẫn vào, cho tới khi NT-C4 lên.
- Trái AC-10 và AC-3 ở ba nhóm cách viết số máy, tìm thấy sáng 2/1/2027, sau chữ ký 05:09:50. Máy không hỏi riêng cột có số viết như vậy.
  - Nhóm 1, số máy bàn đủ mã vùng, tận cùng 000, phần sau viết như tiền: như «024-30.120.000», «(024) 30.120.000», «0305 123.000». Cột trùng tên một trường chữ sàn đã có thì cả ô vào tin, cả sàn đọc được.
  - Nhóm 2, số viết kiểu mũ của bảng tính hay bị chen ký hiệu lạ: như «LH 9.0000001E+8», «9.0000001E+008», «900.00001E+6», «1,900000011», «90,000,001,100.00%», «0900&nbsp;000&nbsp;011». Trường chữ sàn đã có thì cả ô vào tin. Riêng «9.0000001E+8» đứng một mình, đúng dạng bảng tính hay ghi, thì máy có hỏi.
  - Nhóm 3, chỉ ở cột trùng tên một trường **số** sàn đã có: số có phần thập phân và ngăn hàng nghìn hay kèm dấu, như «900.000.011,00», «(900000011.0)»; số máy bàn mất số 0 đầu và ngăn hàng nghìn, như «2.839.000.011»; số viết liền không đủ dạng mười số, như «01690000011», «00900000011», «090000011», «0305123.000». Có dạng vào thẳng tin, có dạng không vào mà nằm ở mục «Cần người».
  - Ở cột mới, nhóm 1 và nhóm 2 vẫn chờ người bấm, nhưng máy không báo là có số máy. Cột nằm trong nút giữ cả nhóm, và ô ấy có thể thành lựa chọn khi được giữ. Ở trường số và trường chọn một, hai nhóm này thường không vào tin mà nằm ở mục «Cần người»; riêng «1,900000011» thì vào trường số.
  - Email viết rời («abc ＠example.com», «abc%40example.com») cũng không bị nhận ra, như hạn chế về email ở dưới.
  - Các cách viết thường gặp thì máy có hỏi ở mọi loại cột: «0900000011», «0900 000 011», «900000011», «900.000.011», «024 3012 0000».
  - Bản đang chạy (`main` `49c68b745`) không hỏi cách viết nào trong các nhóm này.
  - Đo bằng hàm tính: 26.048 ca, và các dạng mà tác tử phá của hàng NT-C4 tìm ra. Chưa qua màn hay cơ sở dữ liệu. Có thể còn cách viết khác cùng nhóm.
  - Ai chữa: mã của hàng NT-C4 nay hỏi ở nhóm 1, nhóm 3, số viết kiểu mũ và số thành phần trăm («90,000,001,100.00%»); đã đo bằng hàm tính, chưa qua lượt chấm của hàng ấy. NT-C4 không chữa bốn loại hiếm. Email viết rời: hàng «Che số, phần hai» nhận, chưa viết mã. Ba loại kia chưa hàng nào nhận: số nhỏ, dấu phẩy rồi chín chữ số ở trường số («1,900000011»); ký hiệu trang web chen giữa («0900&nbsp;000&nbsp;011», «0900<br>000<br>011»); vài cách viết mũ hiếm («9.0000011D+8»). Số chen ký hiệu trang web thì cửa gửi khách hôm nay cũng chưa chặn; lỗi có từ trước, không do hàng này.
- Số có phần lẻ khác 0 («900000011.5», «900000011.0000001», «900000010.99999999») không bị nghi ở mọi loại trường. AC-3 viết rộng hơn thế: «số có dấu chấm hoặc phẩy, từ 9 chữ số».
- Sàn đã có trường tên «Chủ», «Ghi chú» hay «Email» từ trước thì tên hay email chủ nhà ở cột trùng tên vẫn tự vào. Tệp mẫu có 3 cột như thế ở 3 trên 87 tệp.
- Cột ghi tên người mà cả tên cột lẫn ô đều không lộ nằm trong nhóm giữ chung.
- Cột ghi «Cô Mẫu», «Cô Thử» bị đọc là có/không, vì «Cô» bỏ dấu thì như «có». Giữ cột thì nó là trường có/không để trống, và người nạp thấy mọi ô ở mục «Cần người». Bản đang chạy cũng vậy.
- Một người ngừng dùng mẫu đã nhớ đúng lúc lần nạp đang ghi thì câu trả lời của lần ấy không được nhớ; tệp sau hỏi lại.
- Cột gõ không dấu như «CO MAU», «CO THU»: «CO» đọc thành «có», nên «MAU», «THU» vào ghi chú của tin. Bản đang chạy ra y hệt. Đã đo: chữ ấy không có trong «Chép cho khách» và thẻ căn Zalo.
- Máy nhận họ tên theo danh sách mười sáu họ. Nhiều họ phổ biến nằm ngoài danh sách. Tên mang họ ấy, như «Trương Văn Mẫu», «Đinh Thị Thử», thì như tên mà máy không nhận ra ở AC-11: vào nhóm giữ chung, lặp lại thì có thể thành lựa chọn. Ở trường có/không, ô «có, Trịnh Văn Mẫu», «có, nguyễn văn mẫu» ghi phần tên vào ghi chú của tin. Bản đang chạy cũng vậy.
- Chọn lại cột ở bước Ghép cột có ba chỗ sai, bản đang chạy cũng vậy: đổi chéo hai cột thật nhanh, khi bảng chưa vẽ lại, thì lời chọn đầu mất và cột ấy về khối chờ; chọn cột khác làm mã căn rồi chọn lại cột «Căn» thì máy thôi ghép Tòa và Tầng; chọn lại «Giá KBP», hay bấm ô nhớ tên cột, thì tin mất chữ chưa gồm phí.
- Cột máy đang hỏi mà người nạp chọn «Tệp không có» ở hàng ấy thì không có gì đổi; bản đang chạy cũng vậy.
- Cột máy đang hỏi «có phải trường chuẩn này không» mà người nạp bỏ qua thì chữ gốc vẫn nằm trong bản ghi lần nạp, như trước. Tệp mẫu có 12 cột ở 10 tệp.
- Sàn đã nhớ cột mã căn mà người nạp chọn cột khác thì tệp dừng lại, và hàng «Căn» ghi «Tệp chưa có cột mã căn — chọn cột». Chủ kho đã duyệt câu nói rõ hơn; câu ấy để hàng sau.
- Sàn đã nhớ cột mã căn mà tệp chỉ ghi số trục như `01`, toà lại mang tên máy không ghép được thành mã, như «Block 1»: nạp lần sau thì tệp dừng, kể cả khi nạp lại đúng tệp cũ, và không lựa chọn nào trên màn mở được. Điều này trái AC-6 đã ký của `nap-tep-ghep-cot-theo-chuan` («nạp lại đúng tệp đã nhập thì bước Ghép cột không có dòng vàng nào»), và chạm AC-6 của hồ sơ này ở cột mã căn. Bản đang chạy (`main` `6fc67dca7`) cũng vậy, đã đo ngày 1/1/2027; hàng `nap-tep-ma-can-hoi-toa-tang` nhận sửa. Lối ra hiện có: ghi mã đầy đủ trong tệp, như `B1.14.01`. Đừng xoá cột Toà, cũng đừng đổi tên cột mã căn rồi chọn tay: khi sàn đã có căn `01` ở tầng 12 thì `01` của tầng 14 vào căn ấy mà không ai được hỏi, ở bản đang chạy cũng vậy.
- Chương trình khác gọi thẳng máy chủ và gửi sẵn lựa chọn «giữ» thì máy chủ coi là đã bấm.
- Lựa chọn dài tới 2.000 chữ hiện đủ chữ ở bước Giá trị, nên nút có thể cao hơn màn hình; người nạp cuộn xuống để tới nút kế.
- Ở khổ 768, màn nạp rộng hơn trang 72 điểm và phải cuộn ngang, kể cả khi chưa chọn tệp nào. Có từ trước hàng này.
- Ô sửa ở Bảng hàng không xuống dòng: lựa chọn 311 chữ làm danh sách rộng 1.929 điểm, tràn ra ngoài mép trái màn hình ở khổ 1024 và 1440, nên người sửa không đọc được đầu câu. Trang không cuộn ngang. Lựa chọn 41 chữ rộng 297 điểm và vẫn đủ chỗ; trước hàng này dài nhất là 40. Đề nghị một hàng sau.
- Cột tên lạ ghi «33,3 tr», «35,5 tỷ» được đoán là trường số, mà trường số không đọc được «tr», «tỷ»: giữ cột thì không ô nào vào tin, mọi ô nằm ở mục «Cần người». Bản đang chạy cũng vậy.
- Ba dạng ô trước hàng này ra trường số, nay ra trường chữ: số lẻ từ 16 chữ số kèm «tr» hay «tỷ» (trước đó không ghi được ô nào), số lẻ dài hơn một số giữ được (trước đó mất chữ số cuối), và `1.9000000000000000`.
- Tệp rộng hơn 200 cột, hay có hàng tên cột dài quá một khoá Postgres chứa được (như 200 cột tên 45 chữ), ghi như thường nhưng không được nhớ: lần sau người nạp trả lời lại.
- Máy nghi nhầm thì cột mất danh sách lựa chọn, hay cột số và cột ngày thành trường chữ, và giữ rồi thì không đổi lại được. Đây là ngoại lệ chủ kho thêm vào AC-2 lúc 16:43:55 ngày 1/1/2027. Dạng ô hay bị nghi nhầm, đã đo: tiền kèm chữ hay phần trăm («50.000.000 (5%)», «3.350.125.500/căn»), tiền kiểu kế toán không tròn hàng tỷ («3,250,000.00»), đợt thanh toán («30/20/20/15/15»), hai diện tích trong một ô («105,25/98,50»), dãy số tầng hay số căn, giờ có cả giây («08:00:00 - 17:30:00»), số chín chữ số có gạch chéo («12345/2026»), toạ độ, chữ mở đầu giống họ người («Hồ Bơi», «Đường Lê Văn Lương»), số từ chín chữ số ngăn bằng chấm hay phẩy mà không tận cùng 00, nên giá tỷ lẻ như «2.050.300.450» cũng thành chữ («530.434.559»), số đúng chín chữ số có đầu như số máy mà không tròn nghìn («350.125.500»), và dãy trần từ chín chữ số không tròn («7730434559»), kể cả ở cột số. Dạng cuối có thể hay gặp: Excel trả số không có dấu ngăn, nên một giá tính bằng công thức và không tròn nghìn đủ làm cả cột số thành chữ. Cũng bị nghi: «Anh Đào», «Bà Triệu», «Chú Ý», mã «SP000123451», đường dẫn có từ chín chữ số. Người nạp thấy lý do nghi và chữ «chữ» ngay trên dòng trước khi bấm. Tệp của sàn thật thì chưa đo.
- Ngoại lệ có/không của AC-2 gồm mọi ô mở đầu bằng 0 hay 1 rồi tới dấu chấm, phẩy hay gạch chéo và một chữ số: «1.000.000đ», «1/13», «0/2», không chỉ «1,9». Trước hàng này chúng bị đọc là có hay không và mất chữ; nay cột ra kiểu mà các giá trị nói lên.
- Cột mà mọi ô là số lẻ có hình số máy mất số 0 («3,01754386»), hay cột chữ lẫn đúng một số lẻ như thế («380,808511»), cũng bị nghi.
- Chủ kho nhận ngày 1/1/2027: lúc 17:44:36 hạn chế «số mất số 0 đầu, tận cùng 000», lúc 17:59:30 việc giá lẻ bị giữ thành chữ và hạn chế «số tận cùng 00 hoặc có chữ «đ» theo sau». Số của người mà máy đọc là số tiền, nên không nghi, và lặp lại thì có thể thành lựa chọn, như bản đang chạy: số máy mất số 0 đầu hay viết với 84, và số căn cước mất số 0 đầu, mà tận cùng là 000 («912345000», «912.345.000», «84.912.345.000», «79.090.000.000»); số máy mất số 0 đầu có chữ «đ» theo sau («900.000.011 đ»); số tài khoản, căn cước ngăn bằng chấm hay phẩy mà tận cùng là 00 («101.000.011.100»), hay có chữ «đ» theo sau. Có chữ «SĐT», «Zalo» đứng trước số từ chín chữ số, hay «STK», «CCCD», «CMND», «hộ chiếu» đứng trước số từ sáu chữ số, thì máy nghi. Chỉ cần một ô khác trong cột bị nghi thì cả cột bị hỏi riêng và thành trường chữ.
- Dữ liệu của người mà máy không nhận ra, như bản đang chạy: số hộ chiếu đứng một mình («B1234511»); số dưới chín chữ số không có chữ «STK», «CCCD», «CMND» hay «hộ chiếu» đứng trước («3800 0011», «SĐT 3800 0011», «VCB 1010011», «1010011 (STK)»); địa chỉ thư gõ thiếu («mau@gmail», «mau@example,com»); họ tên viết tắt, viết ngược hay có chữ viết thường («Ng. Văn Mẫu», «Mẫu Nguyễn», «Nguyễn văn mẫu»); đường dẫn hay tên trang cá nhân. Số máy chỉ có một dấu chấm sau ba số («900.000011») lẫn với số lẻ thường thì đọc là số lẻ.
- Số máy viết lẫn chữ («O9OO OOO O12», «0900 000 0l2»), viết hẳn bằng chữ, chen ký tự vô hình tiếng Hàn hay chữ nước ngoài trông như gạch, và email viết «mau(at)example.com», «mau @ example.com» hay có dấu chấm kiểu Hán thì máy không nhận ra. AC-10: ở cột trùng tên trường cũ, ô ấy tự vào, không hỏi. AC-3 và AC-11: ở cột mới, cột vẫn chờ người bấm, nhưng có thể nằm trong nút giữ cả nhóm, và ô ấy có thể thành lựa chọn khi được giữ. Bản đang chạy cũng vậy. Chủ kho nhận hạn chế này lúc 14:56:26 ngày 1/1/2027; chữa ở hàng riêng.
- Bỏ một cột sàn đã nhớ, bấm «hỏi lại», rồi giữ: máy chỉ tìm trường cũ theo tên cột. Sàn đã đổi tên trường ấy thì máy tạo trường thứ hai. Tệp có hai cột cùng tên mà hỏi lại cột thứ hai thì cả hai bị chặn, không ghi gì; ca này không cần đổi tên trường. Trước khi bấm Giữ, màn ghi tên trường sẽ thành nhưng không nói đó là trường mới; sau khi bấm thì không nhắc lại. Sớm nhất là lần nạp thứ hai của sàn, với tệp giống tệp đã nạp. Sàn đã có lần nạp cũ thì có thể gặp ngay. Hoàn tác ngay lần nạp ấy thì sạch; hoàn tác sau khi lần nạp khác cũng đã vào trường mới thì trường ấy ngừng dùng, chữ của lần sau còn trong dữ liệu nhưng cột không hiện trên bảng hàng, như mọi trường do lần nạp tạo.
- Người nạp đã bấm giữ một cột, rồi người khác tạo trường cùng tên trước khi người ấy bấm «Áp»: nếu tệp chung dưới một nửa số tiêu đề với tệp sàn đã nhớ thì cột bị chặn, và màn hỏi đặt tên khác hay bỏ cột. Đặt tên khác thì sàn có hai trường gần giống nhau. Bỏ cột, bấm «hỏi lại» rồi giữ thì vào chung, nhưng màn không chỉ lối ấy. Không ô nào sai hay mất.

## Lời hứa cũ được đổi (chủ kho duyệt ở câu 4 và câu 5)

- `nap-tep-ghep-cot-theo-chuan` AC-1, AC-4, AC-7, AC-8, AC-9: trường riêng chỉ sinh ra từ cột được bấm giữ.
- `nap-tep-ai-de-xuat` AC-3, vế Hỏi-4: bỏ qua gợi ý thì cột chờ bấm.
- `nap-tep-loi-excel-moi` AC-5: cột có tên mà số tăng đều thôi tự bỏ, trừ tên nói là số thứ tự.
- `nap-tep-ai-de-xuat`, một câu kiểm: máy chủ nhận lựa chọn tới 2.000 chữ và từ chối 2.001; trước là từ chối 41. Phần máy tự đoán vẫn chỉ đề nghị lựa chọn tới 40 chữ. Chủ kho duyệt lúc 07:17:55 ngày 1/1/2027.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2027-01-02:
  - Ngoài-1: tài liệu về việc sàn nhớ cách ghép cột chưa nói rằng cột chưa ai trả lời sẽ được đọc lại, và mẫu cũ có thể bị thay hay khôi phục.
  - Ngoài-2: lời ghi trong mã nói như thể số máy đã được chặn lúc ghi, trong khi giữ cột thì số vẫn vào.
  - Ngoài-3: nếu luật ghép cột đổi, hai phép kiểm có thể không được chạy lại.
  - Ngoài-5: lời ghi trong mã bỏ sót danh sách lựa chọn của trường mới, nơi cả sàn đọc được; hàng che dữ liệu người cần biết.
  - Ngoài-7: phép kiểm ô ghi vào tin không so theo từng căn, nên không thấy khi ô của căn này sang căn khác.
  - Ngoài-8: phép kiểm diện rộng về nạp lại tệp chạy trên bản mô phỏng của phần ghi nhớ; chỉ vài ca đo trọn vòng.
  - Ngoài-9: phép kiểm «cột đã bỏ không để lại chữ trong lịch sử nạp» chưa chứng minh được là nó nhìn đúng chỗ.
  - Ngoài-10: phép kiểm «cột vượt giới hạn không để lại chữ trong lịch sử nạp» cũng vậy.
  - Ngoài-11: lời nói điện thoại không hiện nội dung tệp chưa thật sự được kiểm.
  - Ngoài-12: mô tả phép kiểm ghi 128 lần bấm; số đo được là 126.
  - Ngoài-13: số máy viết theo ba nhóm ở phần «Known limits» thì máy không hỏi riêng; chưa sàn nào nạp tệp thật trước khi NT-C4 lên bản thật.
