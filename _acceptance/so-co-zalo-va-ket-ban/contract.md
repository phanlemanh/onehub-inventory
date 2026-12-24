---
schema_version: 1
feature: Đầu chủ ghi số chủ nhà thì thấy số ấy có Zalo không, và tự bấm gửi lời mời kết bạn từ Zalo của sàn
slug: so-co-zalo-va-ket-ban
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [inventory, contacts]
status: draft
approved_by:
approved_at:
design_doc: _acceptance/so-co-zalo-va-ket-ban/design.md
---

# Acceptance Contract: so-co-zalo-va-ket-ban

## Context

Hàng ZL-4 của lộ trình (đợt `zalo-1`, mã Z3). Lộ trình ghi: «Đề xuất của máy, chủ kho chưa chốt riêng mục này»; bốn điều máy đề
xuất là Hỏi-1 đến Hỏi-4 trên thẻ. Bản này sửa theo lời chủ kho ngày 24/12: mời được ở mọi nơi có liên hệ, cách dùng quen như Zalo và khớp
Hộp thư, và điều rút từ video tiếp cận. Hàng đứng trên ZL-2 (phạm vi đã duyệt 24/12) và chỉ dựng sau khi ZL-2 vào bản chính: việc tìm một số và khung gửi có người
bấm là của ZL-2, giao thức chung bản 3.2. Ba nơi mời là Bảng hàng, Liên hệ và Hộp thư; màn Hộp thư chưa có trong sổ màn hôm nay, xem Notes. Luật chạm: SP-1 (bảng mới), SP-3 (mỗi lời mời một lần bấm), SP-4. Thiết kế: `_acceptance/so-co-zalo-va-ket-ban/design.md`.

«Zalo giả» là bản thay cho thư viện trong bài kiểm. Zalo thật chỉ có ở AC-11. Mọi số trong bài là `0900 000 0xx`. «Dòng có ổ khoá» là một dòng chữ
nói lý do, đứng thay nút; hàng này không có nút mờ nào ngoài lúc đang gửi.

## Criteria

- **AC-1 — Tìm một số ở mọi nơi có số.** (cross-layer) Given sàn đã nối Zalo, Đầu chủ A giữ căn của chủ nhà · When A bấm «Tìm trên Zalo» ở từng lối: dưới ô
  số khi đang ghi chủ nhà; «…» của dòng chủ nhà ở hồ sơ căn; cạnh số ở hồ sơ liên hệ; «…» của dòng ở bảng Liên hệ · Then trong 10 giây, kể cả khi dịch vụ đang
  rảnh, ngay dưới số ấy hiện tên, ảnh trên Zalo và quan hệ với Zalo của sàn; dịch vụ nhận đúng một việc với đúng số ấy; gõ đủ số mà không bấm thì không có việc
  nào; lối thứ tư mở luôn hồ sơ của người ấy. Lưu chủ nhà xong thì kết quả xuống dòng của người ấy, không hỏi Zalo lần hai. Đóng rồi mở lại hồ sơ thì còn một dòng quan
  hệ, không tên, không ảnh, và «Kết bạn» bấm được ngay mà không phải tìm lại. Tìm số đã ghi không làm số hiện ra và để lại một dấu «đã xem số».
- **AC-2 — Không thấy, lỗi, chậm, hết lượt.** (cross-layer) Given như AC-1 · When Zalo không có người ấy; Zalo từ chối; Zalo mất kết nối hay dịch vụ im quá 90
  giây; dịch vụ vừa tắt nên 15 giây không có trả lời; A sửa số trong lúc chờ; A bấm khi số chưa đủ; sàn đã tìm đủ 100 lần trong ngày, tính cả Hộp thư · Then lần lượt: «Số
  này không có Zalo, hoặc người ấy chặn tìm bằng số.»; câu từ chối; câu mất kết nối, hiện ngay trong 5 giây; «Chưa tìm được: Zalo không trả lời.» và nút «Tìm trên Zalo»; kết
  quả của số cũ không bao giờ hiện dưới số mới; lỗi của ô số; dòng có ổ khoá hết lượt thay nút ở cả bốn lối. Ở hai ca cuối không có việc nào được đặt. Ở mọi ca, ô tên và số còn
  nguyên chữ và vẫn lưu được.
- **AC-3 — Mời kết bạn, một lần bấm một lời mời.** (cross-layer) Given chủ nhà đã lưu, Zalo báo chưa là bạn, kể cả số tìm trước khi lưu, người đã tìm từ hôm trước và lời
  chào soạn lâu hơn 2 phút · When A, ở từng nơi trong ba nơi mời, bấm «Kết bạn», sửa lời chào, bấm «Gửi lời mời»; bấm đúp từng nút; bấm Enter trong ô; trình duyệt gọi lại cùng lời gọi; dịch vụ
  chết ngay sau khi gửi · Then Zalo giả nhận đúng một lời mời, tới đúng người, chữ đúng từng ký tự A thấy trên màn; ô có sẵn câu của Hỏi-3 với đúng tên sàn, giống nhau ở cả ba nơi, không có mã căn; «Kết bạn»,
  Enter, Esc và «Thôi» không gửi gì; lời chào trống hay quá 150 ký tự thì màn nói sai gì và không gửi. Sàn đã mời đủ 20 người trong ngày thì dòng có ổ khoá thay «Kết bạn»; người khác
  dùng mất lượt thứ 20 trong lúc A đang soạn thì dòng ấy thay nút gửi, chữ còn nguyên; cửa từ chối lời mời thứ 21. Trước khi lưu chủ nhà thì không có «Kết bạn». Tìm xong quá 15 phút
  mới lưu thì dòng chủ nhà không có «Kết bạn», và máy không tự hỏi Zalo lần hai.
- **AC-4 — Đã mời thì đồng nghiệp thấy, và không mời lại được ngay.** (cross-layer) Given A vừa mời xong ở một màn · When A tải lại; Trưởng nhóm mở căn ấy; Đầu chủ khác mở một căn
  khác của cùng chủ nhà; cả ba mở người ấy ở Liên hệ; A mở Hộp thư; hai người cùng bấm «Gửi lời mời» một lúc, mỗi người một màn; gọi thẳng cửa mời; tới ngày 29 và ngày 31 · Then mọi người, ở
  mọi nơi, thấy «Đã mời kết bạn 24/12 · [Tên]» mà không ai phải hỏi Zalo; Zalo giả nhận đúng một lời mời; cửa từ chối tới hết ngày 30; ngày 31 thì tìm rồi mời lại được, trừ khi Zalo báo lời mời
  cũ còn chờ. A đóng trang trước khi có kết quả thì dấu người khác thấy vẫn đúng, ở cả ba kết cục: nhận, từ chối, chưa rõ. Sửa số chủ nhà, hay sàn đổi số Zalo, thì dấu cũ thôi
  khoá, và lời mời mới không đi tới người của số cũ. Gộp hai liên hệ thì dấu theo sang người được giữ.
- **AC-5 — Các kết cục khác nói đúng sự thật.** (cross-layer) Given hai bảng ở mục «Lời mời: các trạng thái» của thiết kế · When Zalo giả đưa ra từng ô: năm quan hệ × bốn dấu, bảy lý
  do × (tìm, mời), và người Zalo đã gắn với liên hệ khác · Then mỗi ô hiện đúng câu, đúng nút, đúng chữ ở cột «Zalo», đúng dấu đồng nghiệp thấy; bị từ chối thì lời chào còn nguyên và bấm lại
  được; mời mà không có trả lời thì «Chưa rõ lời mời đã đi chưa. Tìm trên Zalo để biết trước khi mời lại.», không tự gửi lại, và bất kỳ ai có quyền tìm lại mà Zalo
  không báo đã mời hay đã là bạn thì mời được; Zalo vẫn không nói rõ thì màn ghi «Zalo không cho biết lời mời trước đã đi chưa.» cạnh «Kết bạn».
- **AC-6 — Chưa nối Zalo thì không hiện gì thừa; hết phiên thì nói nhờ ai.** (cross-layer) Given sàn chưa nối, đã ngắt, hoặc hết phiên · When A mở hồ sơ căn, thêm chủ nhà, mở bảng và
  hồ sơ Liên hệ, mở «…» · Then chưa nối và đã ngắt: không có cột, nút, mục, câu hay khoảng trống nào của Zalo, phần «Chủ nhà» và màn Liên hệ giống từng điểm ảnh với bản trước hàng này, kể cả
  khi có dấu cũ. Hết phiên: cột và dấu cũ vẫn đọc được, chỗ nút là dòng có ổ khoá ghi tên Quản trị sàn. Ở cả ba, gọi thẳng hai cửa thì bị từ chối và không có việc nào. Nối lại cùng số
  Zalo thì mọi thứ trở lại.
- **AC-7 — Đúng người, đúng sàn (SP-1).** (cross-layer) Given bốn vai của sàn S và một Đầu chủ của sàn khác · When từng người tìm, mời, đọc dấu, đọc cột, đọc kết quả của người khác, qua hai màn,
  qua cửa và dưới vai API · Then Đầu chủ làm được với chủ nhà của căn mình giữ, dù liên hệ ấy do đồng nghiệp phụ trách; Trưởng nhóm với mọi chủ nhà; Đầu khách vào Liên hệ mà không thấy gì của
  Zalo; Quản trị sàn không vào hai chỗ này; mọi lời gọi khác trả 403, và người sàn khác đọc ra 0 dòng. Với chủ nhà của căn người khác giữ, A thấy «—» và không biết người ấy có Zalo hay không. Liên
  hệ chưa là chủ căn nào thì không tìm và không mời được, ở màn và ở cửa. Hai sàn cùng ghi một số và cùng nối Zalo: sàn S tìm và mời xong thì ở sàn kia không có kết quả, không có dấu, và vẫn mời
  được. Ai được tìm thì biết sàn có nối Zalo hay không, và không biết thêm tên Zalo của sàn.
- **AC-8 — Dữ liệu cá nhân không nằm lại.** (cross-layer) Given một lần tìm và một lần mời mang chuỗi đánh dấu ở số, tên, địa chỉ ảnh và lời chào · When 2 phút sau tìm chuỗi trong bản đổ cơ sở
  dữ liệu, nhật ký hai phía, tệp dịch vụ, bộ nhớ của trang và trang khách; rồi, với một người đã được mời và đã nhắn tới sàn, xoá liên hệ theo yêu cầu · Then tên, ảnh, lời chào không ở đâu; sau
  15 phút thì số chỉ ở liên hệ, và tìm mà không lưu thì mã người dùng cũng không còn; dịch vụ bỏ giới tính, ngày sinh, ảnh bìa trước khi trả lời; sau khi xoá liên hệ thì, trong cùng một lần
  xoá, mã Zalo và quan hệ Zalo của người ấy không còn ở bảng nào, kể cả bảng của Hộp thư. Bộ nhớ đệm ảnh của trình duyệt nằm ngoài lời hứa này.
- **AC-9 — Người luôn bấm gửi: không hàng loạt, không tự gửi (SP-3).** (cross-layer) Given `src/**` và `services/zalo/**` · When quét mã, gọi hai cửa, và mở bảng, lọc, sắp xếp, đi «Sau» ở Liên hệ ·
  Then hàm mời của thư viện chỉ được gọi ở tệp nối thư viện, và chỉ bảng việc gọi tới tệp ấy; không vòng lặp nào đặt việc tìm hay mời; hàm tra nhiều số của thư viện không có ở đâu; cửa từ chối danh
  sách số, danh sách chủ nhà, giờ hẹn và lời gọi không có người bấm; bảng Liên hệ không có ô chọn dòng, không màn nào có nút tìm hay mời cho nhiều dòng; các thao tác xem ấy đặt 0 việc, và «Sau»
  không mở sẵn ô lời chào của người kế. Thêm một lối tắt nào trong số ấy thì bài đỏ.
- **AC-10 — Một khối, bốn khổ, mọi trạng thái, mô hình.** Given hai màn trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái `zalo-*` của bảng trạng thái hiện đúng câu viết
  trước, không cuộn ngang, không vi phạm axe, dùng được trọn bằng bàn phím; tên Zalo dài không đẩy vỡ dòng; ba nơi mời dùng cùng một bộ chữ và một luật nút, nên cùng một trạng thái thì cùng câu. `MessagingRelation`,
  hai thao tác, sổ màn, nhãn và trang wiki khai đủ; `make ontology` xanh.
- **AC-11 — Zalo thật.** (cross-layer) Given Zalo thử của sàn đã nối và một số Zalo thứ hai của chủ kho, chưa là bạn · When chủ kho gõ số ấy ở Bảng hàng, tìm, lưu; mở người ấy ở Liên hệ, mời; bấm đồng ý
  trên điện thoại; tìm lại; rồi tìm một số chủ kho biết là không có Zalo · Then lần lượt: đúng tên và ảnh; điện thoại nhận đúng một lời mời với đúng lời chào; «Đã là bạn»; câu không có Zalo. Lần thử còn
  hiệu lực khi các tệp của luồng Zalo chưa đổi từ bản đã thử. Phải thử lại thì chủ kho huỷ kết bạn trên điện thoại, máy dựng sàn thử mới. Nhật ký thử chỉ có tên bước, giờ, kết quả và commit, không
  có số hay tên.
- **AC-12 — Bảng Liên hệ cho biết ai chưa mời, và đi lần lượt được.** (cross-layer) Given 60 liên hệ phủ đủ sáu chữ của cột «Zalo», có người chưa là chủ căn nào và chủ nhà của căn người khác giữ · When A
  mở bảng; lọc «Chưa tìm»; tìm và mời năm người liền bằng «Sau»; và khi hồ sơ còn mở thì đổi bộ lọc · Then cột ghi đúng chữ, «—» cho người A không tìm được; danh sách và cột tới trong cùng một lời gọi; ô đổi chữ ngay
  khi tìm hay mời xong; người vừa đổi rời khỏi bộ lọc mà hồ sơ không tự đóng và «Sau» mở đúng người đứng kế; năm người là đúng năm lần tìm và năm lời mời. Đổi bộ lọc làm dòng đang mở biến mất thì «Trước»,
  «Sau» vẫn tắt như hôm nay, ở mọi bảng.

## Coverage

Quét bằng morphological-scan (preset entity-feature cho lời mời, test-matrix cho kết quả và quyền); quét lại phần «nơi mời» và «bảng» sau lời chủ kho 24/12.

- Trục nơi có liên hệ: ô «Ghi chủ nhà» | chủ nhà ở hồ sơ căn | hồ sơ liên hệ | dòng ở bảng Liên hệ | Hộp thư | Nạp tệp, khách mua → AC-1 ×4, AC-3 | AC-3, AC-4 | ngoài phạm vi, có tên ở dưới.
- Trục nguồn số: đang gõ | đã ghi | nhiều số | số đã sửa → AC-1 | AC-1 | AC-1 (số đầu) | AC-4.
- Trục kết quả tìm: có, chưa là bạn | đã là bạn | đã mời | họ mời trước | không thấy | từ chối | mất kết nối | chậm | hết lượt → AC-1 |
  AC-5 ×3 | AC-2 ×5. Năm quan hệ × bốn dấu: viết đủ ở thiết kế, đo ở AC-5.
- Trục kết quả mời: nhận | đã là bạn | từ chối | chưa đi | chưa rõ | trùng → AC-3 | AC-5 ×4 | AC-3, AC-4.
- Trục trạng thái kênh: đã nối | mất kết nối | hết phiên | đã ngắt | chưa nối | đổi số → AC-1 | AC-2, AC-5 | AC-6 ×3 | AC-4.
- Trục vai × lớp: 4 vai × (hai màn, cửa, dữ liệu), sàn khác, người chưa là chủ căn nào → AC-7.
- Trục chỗ dữ liệu có thể lộ: cơ sở dữ liệu | nhật ký | tệp | trình duyệt | trang khách → AC-8.
- Trục thời gian: ngay sau | đóng trang | ngày 29 | ngày 31 → AC-4. Trục đời liên hệ: sửa số | gộp | xoá → AC-4 ×2 | AC-8.
- Trục đi trong bảng: mở | lọc | sắp xếp | «Sau» khi dòng rời bộ lọc | đổi bộ lọc khi hồ sơ mở → AC-9, AC-12.
- Trục khổ × trạng thái × sáng tối → AC-10. Trục Zalo: giả | thật → AC-1–AC-6 | AC-11. [CE chưa kiểm chứng: mã trả lời của Zalo giả lấy từ mã
  nguồn thư viện; AC-11 đối chứng bốn kết quả chính]

## Đường đo

Ngưỡng SỐNG của ô cơ hội, mỗi vế một nguồn số:

- Số có Zalo thì hiện tên và ảnh, không có thì nói rõ: AC-1, AC-2; nhật ký thử của AC-11.
- Tên và ảnh không lưu: AC-8.
- «Kết bạn» kèm lời chào, mỗi lời mời một lần bấm: AC-3, AC-9; nhật ký thử của AC-11.
- «Đã mời», không mời lại được ngay: AC-4.
- Chưa nối thì không hiện gì thừa: AC-6. Không tra hàng loạt: AC-9.
- Hạn 27/12 của ô cơ hội: hàng chỉ dựng được sau khi ZL-2 gộp. ZL-2 đã được duyệt phạm vi 24/12 và chưa dựng, nên 27/12 gần như chắc không kịp. Đó là chậm, không phải CHẾT; ngày
  mới do chủ kho đặt.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — tìm và mời ở căn mình giữ (AC-1, AC-3) | chặn — không thấy phần «Chủ nhà» (AC-7) | được — tìm và mời ở mọi căn (AC-7) | chặn — không thấy phần «Chủ nhà» (AC-7) |
| contacts | được — cột «Zalo», tìm và mời chủ nhà của căn mình giữ (AC-1, AC-12) | chặn — vào màn như hôm nay, không có cột hay nút nào của Zalo (AC-7) | được — mọi chủ nhà (AC-7) | chặn — không vào màn Liên hệ (AC-7) |

Hộp thư: chỉ Đầu chủ, với chủ nhà của căn mình giữ, đúng như phạm vi ZL-2 đã duyệt (AC-3, AC-7).

## Out of scope

- Tự tìm khi vừa gõ xong số (Hỏi-1), tìm hay mời nhiều người một lần, hẹn giờ, tự nhắc.
- Khách mua: ZL-8. Người chưa là chủ căn nào: ZL-3. Nạp tệp: số vừa nạp thì tìm ở Liên hệ.
- Nhắn tin cho chủ nhà: ZL-2. «Mở Hộp thư» từ hồ sơ, nhắc người chưa trả lời: ZL-5. Nhận hay từ chối lời mời người khác gửi tới Zalo của sàn.
- Câu mẫu lời chào dùng chung của sàn (mã Z6); nhật ký từng lần tiếp cận một người.
- Chọn số thứ hai trở đi của một chủ nhà có nhiều số.
- Lấy tên trên Zalo điền vào tên chủ nhà: tên ấy chỉ để đối chiếu.
- Cho từng sàn tự đổi trần mỗi ngày: hai con số nằm một chỗ trong mã, đổi khi có số đo.
- Rút lại lời mời đã gửi; báo khi họ đồng ý.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Việc của chủ kho trước Cổng Bằng chứng: một lần thử khoảng 5 phút với hai số Zalo của mình (AC-11), gộp được với lần thử của ZL-2; có thể
  phải thử lại nếu luồng Zalo bị sửa sau đó.
- Tiêu chí viết theo lối khuyên. Hỏi-1 chọn khác thì đổi AC-1, AC-2, E1, E2; Hỏi-2 đổi con số ở AC-4, E4; Hỏi-3 đổi chữ có sẵn ở AC-3, E3;
  Hỏi-4 đổi con số ở AC-3, E3.
- Màn Hộp thư: khi ZL-2 vào bản chính thì thêm màn ấy vào `screens:` cùng phần chứng minh của nó, trước khi viết mã. Không tiêu chí nào đổi vì việc ấy. ZL-2 đổi chỗ «Tìm trên
  Zalo» trong Hộp thư so với bản đã duyệt thì trình lại chỗ «Kết bạn» ở đó.
- Hàng 3i đang sửa kiểu cột và ô lọc của lưới: hàng này đứng trên 3i ở phần ấy và không sửa kiểu cột chung.
- Phần sửa khung hồ sơ (AC-12) đụng một tệp dùng chung: hồ sơ đã ký nào đo tệp ấy phải ghim lại sau khi gộp.
- Không dựng trước khi ZL-2 gộp. Một migration mới, số do giám sát cấp.
