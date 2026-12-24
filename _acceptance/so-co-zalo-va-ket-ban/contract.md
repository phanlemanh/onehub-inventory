---
schema_version: 1
feature: Đầu chủ ghi số chủ nhà thì thấy số ấy có Zalo không, và tự bấm gửi lời mời kết bạn từ Zalo của sàn
slug: so-co-zalo-va-ket-ban
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [inventory]
status: draft
approved_by:
approved_at:
design_doc: _acceptance/so-co-zalo-va-ket-ban/design.md
---

# Acceptance Contract: so-co-zalo-va-ket-ban

## Context

Hàng ZL-4 của lộ trình (đợt `zalo-1`, mã Z3). Lộ trình ghi: «Đề xuất của máy, chủ kho chưa chốt riêng mục này»; bốn điều máy đề
xuất là Hỏi-1 đến Hỏi-4 trên thẻ. Hàng đứng trên ZL-2: dịch vụ xem một số và khung gửi có người bấm là của ZL-2, giao thức chung bản 3.
Luật chạm: SP-1 (bảng mới), SP-3 (mỗi lời mời một lần bấm), SP-4. Thiết kế: `_acceptance/so-co-zalo-va-ket-ban/design.md`.

«Zalo giả» là bản thay cho thư viện trong bài kiểm. Zalo thật chỉ có ở AC-11. Mọi số trong bài là `0900 000 0xx`.

## Criteria

- **AC-1 — Xem một số trên Zalo.** (cross-layer) Given sàn đã nối Zalo, Đầu chủ A đang giữ căn · When A gõ đủ số vào ô thêm chủ nhà rồi
  bấm «Xem trên Zalo»; và khi A chọn «Xem trên Zalo» trong «…» của một chủ nhà đã ghi · Then trong 10 giây, kể cả khi dịch vụ đang rảnh, hiện tên, ảnh trên Zalo và quan hệ
  với Zalo của sàn ngay tại chỗ; dịch vụ nhận đúng một việc với đúng số ấy; gõ đủ số mà không bấm thì không có việc nào. Lưu chủ nhà xong
  thì kết quả chuyển xuống dòng của người ấy, không hỏi Zalo lần hai. Xem số đã ghi không làm số hiện ra và để lại một dấu «đã xem số».
- **AC-2 — Không thấy, lỗi, chậm.** (cross-layer) Given như AC-1 · When Zalo không có người ấy; Zalo từ chối; Zalo mất kết nối hay dịch vụ im
  quá 90 giây; dịch vụ vừa tắt nên 15 giây không có trả lời; A sửa số trong lúc chờ; A xem quá 30 số trong một phút; sàn đã xem đủ 100 số trong ngày, tính cả lần tra từ Hộp thư · Then lần lượt: «Không tìm thấy Zalo qua số này.» kèm hai khả
  năng; câu từ chối; câu mất kết nối, hiện ngay trong 5 giây; «Zalo chưa trả lời.» với «Thử lại»; kết quả của số cũ không bao giờ hiện dưới số
  mới; câu xin chờ; câu hết lượt; ở hai ca cuối không có việc nào được đặt. Ở mọi ca, ô tên và số còn nguyên chữ và vẫn lưu được.
- **AC-3 — Mời kết bạn, một lần bấm một lời mời.** (cross-layer) Given chủ nhà đã lưu, Zalo báo chưa là bạn, kể cả số
  được xem trước khi lưu và lời chào soạn lâu hơn 2 phút · When A bấm «Kết bạn», sửa
  lời chào, bấm «Gửi lời mời»; bấm đúp; trình duyệt gọi lại cùng lời gọi; dịch vụ chết ngay sau khi gửi · Then Zalo giả nhận đúng một lời
  mời, tới đúng người, chữ đúng từng ký tự A thấy trên màn; mở ô lời chào hay bấm «Thôi» thì không gửi gì; lời chào trống hay quá 150 ký tự
  thì không gửi được. Sàn đã mời đủ 20 người trong ngày thì bấm «Kết bạn» ra ngay câu hết lượt, không mở ô lời chào, nút tắt; người khác
  dùng mất lượt thứ 20 trong lúc A đang soạn thì «Gửi lời mời» ra câu ấy rồi tắt, chữ còn nguyên; cửa từ chối lời mời thứ 21. Trước khi lưu chủ nhà thì không có «Kết bạn». Xem
  xong quá 15 phút mới lưu thì dòng chủ nhà có lại «Xem trên Zalo», không có «Kết bạn», và máy không tự hỏi Zalo lần hai.
- **AC-4 — Đã mời thì đồng nghiệp thấy, và không mời lại được ngay.** (cross-layer) Given A vừa mời xong · When A tải lại; Trưởng nhóm mở căn
  ấy; Đầu chủ khác mở một căn khác của cùng chủ nhà; hai người cùng bấm «Gửi lời mời» một lúc; gọi thẳng cửa mời; tới ngày 29 và ngày 31 · Then
  mọi người thấy «Đã mời kết bạn 24/12 · [Tên]» mà không ai phải hỏi Zalo; Zalo giả nhận đúng một lời mời; cửa từ chối tới hết ngày 30; ngày 31
  thì mời lại được, trừ khi Zalo báo lời mời cũ còn chờ. A đóng trang trước khi có kết quả thì dấu người khác thấy vẫn đúng, ở
  cả ba kết cục: nhận, từ chối, chưa rõ. Sửa số chủ nhà, hay sàn đổi số
  Zalo, thì dấu cũ thôi khoá, và lời mời mới không đi tới người của số cũ.
- **AC-5 — Các kết cục khác nói đúng sự thật.** (cross-layer) Given hai bảng ở mục «Lời mời: các trạng thái» của thiết kế · When Zalo giả đưa ra từng ô: năm
  quan hệ × bốn dấu, bảy lý do không làm được × (xem, mời), và người Zalo đã gắn với liên hệ khác; và một lời gọi mời đi rồi mà không có trả lời · Then mỗi ô hiện đúng câu, đúng nút,
  đúng dấu đồng nghiệp thấy; bị từ chối thì lời chào còn nguyên và bấm lại được; không có trả lời thì «Chưa rõ lời mời đã đi chưa.», không tự
  gửi lại, và bất kỳ ai có quyền xem lại mà Zalo báo chưa mời thì mời được.
- **AC-6 — Chưa nối Zalo thì không hiện gì thừa.** (cross-layer) Given sàn chưa nối, hết phiên, hoặc đã ngắt · When A mở hồ sơ, thêm chủ
  nhà, mở «…» · Then không có nút, mục, câu hay khoảng trống nào của Zalo, phần «Chủ nhà» giống từng điểm ảnh với bản trước hàng này; gọi thẳng hai
  cửa thì bị từ chối và không có việc nào. Dấu «Đã mời» cũ cũng không hiện. Nối lại cùng số Zalo thì mọi thứ trở lại.
- **AC-7 — Đúng người, đúng sàn (SP-1).** (cross-layer) Given bốn vai của sàn S và một Đầu chủ của sàn khác · When từng người xem, mời, đọc dấu,
  đọc kết quả của người khác, qua màn, qua cửa và dưới vai API · Then Đầu chủ làm được ở căn mình giữ, Trưởng nhóm ở mọi căn; Đầu khách, Quản trị sàn và Đầu chủ
  của căn khác không thấy gì của Zalo và cửa trả 403; người sàn khác đọc ra 0 dòng. Hai sàn
  cùng ghi một số và cùng nối Zalo: sàn S xem và mời xong thì ở sàn kia không có kết quả, không có dấu «Đã mời», và vẫn mời được. Ai được xem số thì biết sàn có nối Zalo hay không, và không
  biết thêm tên Zalo của sàn hay người nối.
- **AC-8 — Dữ liệu cá nhân không nằm lại.** (cross-layer) Given một lần xem và một lần mời mang chuỗi đánh dấu ở số, tên, địa chỉ ảnh và lời
  chào · When 2 phút sau tìm chuỗi trong bản đổ cơ sở dữ liệu, nhật ký hai phía, tệp dịch vụ, bộ nhớ của trang và trang khách; rồi, với một
  người đã được mời và đã nhắn tới sàn, xoá liên hệ
  theo yêu cầu · Then tên, ảnh, lời chào không ở đâu; sau 15 phút thì số chỉ ở liên hệ, và xem mà không
  lưu thì mã người dùng cũng không còn; dịch vụ bỏ giới tính, ngày sinh, ảnh bìa trước khi trả
  lời; sau khi xoá liên hệ thì, trong cùng một lần xoá, mã Zalo và các dòng lời mời của người ấy không còn ở bảng nào, kể cả bảng của Hộp thư. Bộ nhớ đệm
  ảnh của trình duyệt nằm ngoài lời hứa này.
- **AC-9 — Người luôn bấm gửi: không hàng loạt, không tự gửi (SP-3).** (cross-layer) Given `src/**` và `services/zalo/**` · When quét mã và gọi hai cửa · Then hàm mời của thư viện chỉ được gọi ở
  tệp nối thư viện, và chỉ bảng việc gọi tới tệp ấy; không vòng lặp nào đặt việc xem hay mời; hàm tra nhiều số của thư viện không có ở đâu; cửa từ chối danh sách số, danh sách chủ nhà, giờ hẹn và lời gọi không có
  người bấm; không màn nào có nút xem hay mời cho nhiều dòng. Thêm một lối tắt nào trong số ấy thì bài đỏ.
- **AC-10 — Bốn khổ, trạng thái, mô hình.** Given màn trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái
  `zalo-*` của bảng trạng thái hiện đúng câu viết trước, không cuộn ngang, không vi phạm axe, dùng được trọn bằng bàn phím; tên Zalo dài
  không đẩy vỡ dòng. `FriendRequest`, hai thao tác, sổ màn, nhãn và trang wiki khai đủ; `make ontology` xanh.
- **AC-11 — Zalo thật.** (cross-layer) Given Zalo thử của sàn đã nối và một số Zalo thứ hai của chủ kho, chưa là bạn · When chủ kho gõ số ấy,
  xem, lưu, mời; bấm đồng ý trên điện thoại; xem lại; rồi xem một số chủ kho biết là không có Zalo · Then lần lượt: đúng tên và ảnh; điện
  thoại nhận đúng một lời mời với đúng lời chào; «Đã là bạn»; «Không tìm thấy». Lần thử còn hiệu lực khi
  các tệp của luồng Zalo chưa đổi từ bản đã thử. Phải thử lại thì chủ kho huỷ kết bạn trên điện thoại, máy dựng sàn thử mới. Nhật ký thử chỉ có tên bước, giờ, kết quả và commit, không có số hay tên.

## Coverage

Quét bằng morphological-scan (preset entity-feature cho lời mời, test-matrix cho kết quả và quyền).

- Trục nguồn số: đang gõ | đã ghi | nhiều số | số đã sửa → AC-1 | AC-1 | AC-1 (số đầu) | AC-4.
- Trục kết quả xem: có, chưa là bạn | đã là bạn | đã mời | họ mời trước | không thấy | từ chối | mất kết nối | chậm | quá giới hạn → AC-1 |
  AC-5 ×3 | AC-2 ×5. Năm quan hệ × bốn dấu: viết đủ ở thiết kế, đo ở AC-5.
- Trục kết quả mời: nhận | đã là bạn | từ chối | chưa đi | chưa rõ | trùng → AC-3 | AC-5 ×4 | AC-3, AC-4.
- Trục trạng thái kênh: đã nối | mất kết nối | hết phiên | đã ngắt | chưa nối | đổi số → AC-1 | AC-2, AC-5 | AC-6 ×3 | AC-4.
- Trục vai × lớp: 4 vai × (màn, cửa, dữ liệu), sàn khác → AC-7.
- Trục chỗ dữ liệu có thể lộ: cơ sở dữ liệu | nhật ký | tệp | trình duyệt | trang khách → AC-8.
- Trục thời gian: ngay sau | đóng trang | ngày 29 | ngày 31 → AC-4.
- Trục khổ × trạng thái × sáng tối → AC-10. Trục Zalo: giả | thật → AC-1–AC-6 | AC-11. [CE chưa kiểm chứng: mã trả lời của Zalo giả lấy từ mã
  nguồn thư viện; AC-11 đối chứng bốn kết quả chính]

## Đường đo

Ngưỡng SỐNG của ô cơ hội, mỗi vế một nguồn số:

- Số có Zalo thì hiện tên và ảnh, không có thì nói rõ: AC-1, AC-2; nhật ký thử của AC-11.
- Tên và ảnh không lưu: AC-8.
- «Kết bạn» kèm lời chào, mỗi lời mời một lần bấm: AC-3, AC-9; nhật ký thử của AC-11.
- «Đã mời», không mời lại được ngay: AC-4.
- Chưa nối thì không hiện gì thừa: AC-6. Không tra hàng loạt: AC-9.
- Hạn 27/12 của ô cơ hội: hàng chỉ dựng được sau khi ZL-2 gộp, mà ZL-2 cũng đang ở Cổng Phạm vi. Nếu tới 27/12 ZL-2 chưa gộp thì đó là
  chậm, không phải CHẾT; ngày mới do chủ kho đặt.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — xem và mời ở căn mình giữ (AC-1, AC-3) | chặn — không thấy phần «Chủ nhà» (AC-7) | được — xem và mời ở mọi căn (AC-7) | chặn — không thấy phần «Chủ nhà» (AC-7) |

## Out of scope

- Tự xem số khi vừa gõ xong (Hỏi-1), xem hay mời nhiều người một lần.
- Nhắn tin cho chủ nhà: ZL-2. Nhận hay từ chối lời mời người khác gửi tới Zalo của sàn.
- Xem và mời ở màn Liên hệ, ở Nạp tệp, và cho khách mua.
- Chọn số thứ hai trở đi của một chủ nhà có nhiều số.
- Lấy tên trên Zalo điền vào tên chủ nhà: tên ấy chỉ để đối chiếu.
- Cho từng sàn tự đổi trần mỗi ngày: hai con số nằm một chỗ trong mã, đổi khi có số đo.
- Rút lại lời mời đã gửi; báo khi họ đồng ý.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Việc của chủ kho trước Cổng Bằng chứng: một lần thử khoảng 5 phút với hai số Zalo của mình (AC-11), gộp được với lần thử của ZL-2; có thể
  phải thử lại nếu luồng Zalo bị sửa sau đó.
- Tiêu chí viết theo lối khuyên. Hỏi-1 chọn khác thì đổi AC-1, AC-2, E1, E2; Hỏi-2 đổi con số ở AC-4, E4; Hỏi-3 đổi chữ có sẵn ở AC-3, E3;
  Hỏi-4 đổi con số ở AC-2, AC-3, E2, E3.
- Không dựng trước khi ZL-2 gộp. Một migration mới, số do giám sát cấp.
