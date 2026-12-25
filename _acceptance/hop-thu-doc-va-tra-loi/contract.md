---
schema_version: 1
feature: Đầu chủ mở Hộp thư, đọc tin chủ nhà của căn mình giữ nhắn tới Zalo của sàn, và tự bấm gửi câu trả lời
slug: hop-thu-doc-va-tra-loi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [inbox]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-24
design_doc: _acceptance/hop-thu-doc-va-tra-loi/design.md
---

# Acceptance Contract: hop-thu-doc-va-tra-loi

## Context

Hàng ZL-2 của lộ trình (đợt `zalo-1`, mã HT1–HT4). Chủ kho 08/12: «Chủ nhà trước», «Lối A» (Hộp thư là một màn riêng), «Ở lại sàn»,
«Không, tên chỉ trong sổ». Đứng trên kết nối của ZL-1. Phần dịch vụ chung với ZL-4: `giao-thuc-dich-vu.md`. Luật sản phẩm chạm: SP-1
(Hỏi-4), SP-3 (Hỏi-6).

Chủ kho chọn dáng màn 24/12 trên bản mẫu bấm được, nguyên văn «Chốt như vậy»: danh sách, cuộc trò chuyện, và cột «Căn của chủ nhà này»; việc kế
trên từng dòng và lọc theo việc để hàng ZL-5. Ảnh lối đã chọn: `evidence/loi-chon.png`.

Source input: `docs/plan/lo-trinh.json`, hàng ZL-2.

«Zalo giả» là bản thay cho thư viện trong bài kiểm: phát đúng các sự kiện thư viện phát và đếm mọi lời gọi gửi. Trong các tiêu chí, D và E
là hai Đầu chủ của sàn S; A là chủ nhà của căn D giữ; mọi tên và số là dữ liệu mẫu.

## Criteria

- **AC-1 — Tin tới vào đúng cuộc.** (cross-layer) Given Zalo của S đã nối, A là liên hệ có số trong sàn · When A nhắn chữ; nhắn hai tin
  liền; Zalo giả phát lại một tin cũ; A gửi một ảnh, một tin rất dài, một tin sai khuôn; một nhóm có số của sàn có tin; dịch vụ bị tắt 5 phút rồi
  chạy lại · Then trong 30 giây, không tải lại trang, D thấy tin ở cuộc của đúng A, theo thứ tự tin vào sản phẩm, mỗi tin một lần, cuộc lên đầu với
  «Chờ trả lời»; ảnh hiện thành một câu báo; tin rất dài bị cắt có dấu; tin sai khuôn không làm mất tin khác hay kết nối của sàn nào; tin nhóm, tin của chính số
  sàn và tin có trước lần nối đầu tiên không có ở đâu. Sau lần tắt, tin Zalo trả lại vào đủ (trừ giới hạn đã biết 1 ở Notes), và Hộp thư nói khoảng có thể thiếu tin; đứt vài giây thì không nói.
- **AC-2 — Zalo giấu số thì tin được giữ, và tìm ra bằng một lần bấm.** (cross-layer) Given một người nhắn tới mà Zalo không cho biết số ·
  When D mở Hộp thư; gõ tên A hay mã căn của A ở ô tìm rồi bấm «Tìm trên Zalo»; tìm một số không có Zalo; tìm một chủ nhà có Zalo mà chưa nhắn bao giờ; việc tìm bị từ chối, không ai nhận, hay không rõ kết quả; gõ mã một căn E giữ; số ấy nằm ở hai liên hệ; người Zalo ấy đã gắn với B; số của A
  bị sửa sau khi đã gắn · Then trước khi tìm không ai trong sàn thấy tin ấy, nhưng Hộp thư của mọi Đầu chủ trong sàn có một dòng «Có tin từ người chưa nhận ra. Gõ tên chủ nhà rồi bấm «Tìm trên Zalo».», không kèm số đếm, tên, số hay nội dung; dòng tắt khi sàn không còn tin nào đang giữ, và tin giữ ở sàn khác không làm nó hiện; tìm đúng thì cuộc của A hiện ra kèm mọi tin đã giữ, tin sau tự vào; không có Zalo
  thì màn nói rõ; hai liên hệ một số thì không tự gắn; đã gắn với B thì cuộc không bị kéo sang A và màn nói rõ; số bị sửa thì cuộc đọc được mà khoá gửi tới khi tìm
  lại. Ô tìm chỉ khớp tên và mã căn của căn mình giữ: gõ mã căn E giữ ra 0 cuộc và 0 chủ nhà. Mỗi lần bấm tra đúng một số, mỗi kết cục của lần tìm có một câu; chủ nhà có Zalo mà chưa nhắn thì màn nói đã thấy, và hàng này chưa cho nhắn trước. Cả sàn có 100 lượt tìm một ngày khi chưa ai đặt số khác; hết lượt thì mọi chỗ của nút «Tìm trên Zalo», kể cả trong cuộc đang khoá gửi, là một dòng chữ nói lý do, không có nút mờ, và không có lần tra nào. Tin chưa nhận ra ai quá 30 ngày không ai đọc được nữa.
- **AC-3 — Chỉ thấy cuộc của chủ nhà có căn mình giữ; tin của sàn này không tới sàn khác (SP-1).** (cross-layer) Given bốn vai của S, D giữ căn của A, và Đầu
  chủ của sàn khác · When mỗi người mở màn, gọi từng cửa, đọc và ghi từng bảng dưới vai API; căn của A chuyển sang E; A bị gỡ khỏi căn; căn bị xoá; D bị khoá và bàn giao
  cho E; mỗi việc ấy xảy ra lúc D đang viết, và ngay sau khi D bấm «Gửi» mà dịch vụ chưa nhận · Then chỉ D thấy và làm được trên cuộc của A; ba vai kia «Không đủ quyền»,
  cửa trả 403, đọc ra 0 dòng; sàn khác không thấy gì. Chuyển căn xong thì E thấy trọn lịch sử, kể cả ghi chú và tên D; D hết thấy; tin D bấm mà chưa đi thì không đi và
  nói rõ lý do. Chủ nhà bị gỡ khỏi mọi căn thì cuộc ở lại sàn, không ai thấy, gắn lại thì hiện lại đủ.
  Hàm đọc kết cục của một việc chỉ trả kết cục và giờ, dưới quyền của người đọc: người sàn khác và người không được xem số của liên hệ ấy đều không đọc được.
- **AC-4 — Mỗi tin là một lần bấm của một người (SP-3).** (cross-layer) Given cuộc của A đang mở · When D viết rồi bấm «Gửi»; bấm hai lần liền; trình
  duyệt gọi lại đúng lần gửi ấy; D bấm Enter, bấm Shift+Enter, và bấm Enter để chốt một chữ đang gõ dở dấu; D bấm Enter ở ngăn ghi chú, lúc chưa gửi được, và lúc tin trống hay quá dài; trên điện thoại D bấm phím xuống dòng; A nhắn tới, D không làm gì trong 10 phút · Then mỗi lần bấm ra đúng một lời gọi gửi ở Zalo giả, tới đúng A, đúng
  từng chữ, không kèm tên D; «Đã chuyển» trong 15 giây kèm tên D và giờ trên màn; Enter trên máy tính là một lần bấm gửi, còn Shift+Enter, Enter lúc đang ghép dấu và phím xuống dòng trên điện thoại không gửi gì; Enter làm đúng việc của nút đang hiện: ở ngăn ghi chú thì lưu ghi chú, chưa gửi được thì không làm gì; tin trống hay quá dài thì bấm «Gửi» vẫn được, màn nói thiếu gì và không gửi; ca nào chữ cũng còn nguyên; 10 phút ấy có 0 lời gọi gửi. Cơ sở
  dữ liệu từ chối tin đi không có người bấm hay mang tên người khác, và việc gửi tới hai người. Cửa không nhận danh sách người nhận, không nhận nhóm.
- **AC-5 — Không đi thì nói rõ, và không bao giờ tự gửi lại.** (cross-layer) Given D vừa bấm «Gửi» · When Zalo từ chối; Zalo trả lỗi máy chủ hay câu không đọc được;
  Zalo im; không dịch vụ nào nhận việc trong 60 giây; dịch vụ chết trước khi nhận, sau khi nhận mà chưa gọi, sau khi gọi mà chưa báo; lời cho làm bị mất, một lần và
  nhiều lần liền, rồi tới muộn; năm tin bấm cùng lúc, và năm tin mà tin đầu bị Zalo treo · Then mỗi tin ra đúng một trong ba: «Đã chuyển», «Chưa đi» kèm đúng lý do, «Chưa rõ tin
  đã đi chưa»; không tin nào ghi «Chưa đi» khi Zalo giả đã nhận lời gọi mà không từ chối rõ ràng; sau khi màn nói «Chưa rõ» hay «Chưa đi» thì không lời gọi nào của tin ấy
  đi ra nữa; Zalo giả không bao giờ nhận quá một lời gọi cho một lần bấm, kể cả khi dịch vụ chạy lại nhiều lần hay hai bản cùng chạy; tin xếp sau không bị ghi «Chưa rõ» oan; chỉ
  «Gửi lại» do người bấm mới ra lời gọi mới, là một tin mới mang tên người bấm lần này.
- **AC-6 — Xong và tự mở lại.** (cross-layer) Given cuộc đang mở · When D bấm «Xong»; A nhắn lại; D bấm «Xong» rồi «Mở lại»; một tin A gửi trước lúc «Xong» nay mới vào · Then
  «Xong» đưa cuộc sang «Đã xong» với 0 việc cho dịch vụ và 0 lời gọi gửi; tin mới vào, kể cả tin gửi từ trước, thì trong 30 giây cuộc về «Đang mở» với «Chờ trả lời»; «Mở lại» đưa về
  mà không gửi gì. A nhắn đúng lúc D bấm «Xong» thì cuộc không bị nằm ở «Đã xong».
- **AC-7 — Ghi chú nội bộ không có đường ra ngoài.** (cross-layer) Given D lưu một ghi chú mang chuỗi đánh dấu · When D gửi tin, đánh dấu Xong, dịch vụ
  chạy trọn vòng; ai đó tạo thẳng một việc gửi trỏ tới ghi chú ấy ở cơ sở dữ liệu · Then ghi chú hiện khác hẳn tin, kèm tên và giờ, E nhận căn đọc
  được; chuỗi ấy không có trong câu trả lời nào cho dịch vụ, lời gọi nào ở Zalo giả, hay trang khách; việc tạo thẳng bị từ chối; chuyển qua lại giữa
  «Trả lời» và «Ghi chú nội bộ» không đưa chữ của bên này vào nút của bên kia.
- **AC-8 — Chưa nối, mất kết nối, hết phiên, đổi số.** (cross-layer) Given D ở Hộp thư, không phải Quản trị sàn · When sàn chưa nối hay đã ngắt Zalo; mất kết nối; hết phiên;
  sàn vừa nối sang một số khác, chưa ai nhắn · Then chưa nối: màn nói rõ và nêu tên Quản trị sàn nối được, lịch sử cũ vẫn đọc được; mất kết nối và hết phiên: chỗ của nút «Gửi», «Gửi lại»
  và «Tìm trên Zalo» là dòng chữ nói lý do, không có nút mờ, chữ đang viết còn nguyên và gửi được khi nối lại, ghi chú vẫn lưu được; số khác: cuộc cũ đọc được, không gửi được ngay từ lúc nối xong, và không tin
  nào của số mới vào nhầm cuộc cũ. D không đọc được ảnh mã, tên tài khoản Zalo hay email của Quản trị sàn.
- **AC-9 — Dữ liệu cá nhân và phần dịch vụ chạm tới.** (cross-layer) Given chuỗi đánh dấu trong tin, số và tên trên Zalo · When chạy trọn vòng, kể cả nhánh
  lỗi; Trưởng nhóm gộp A vào một liên hệ khác; Trưởng nhóm xoá dữ liệu cá nhân của A, rồi dịch vụ nối lại và Zalo giả trả tin cũ của A; dịch vụ chết ngay sau khi D đặt một việc tra ·
  Then nhật ký và tệp của dịch vụ và sản phẩm có 0 lần thấy chuỗi; tên trên Zalo không lúc nào có trong cơ sở dữ liệu do Hộp thư; số trong việc tra quá 15 phút thì không lối nào đọc
  được, và mất hẳn ở lần gọi kế tiếp; gộp thì D mở được đủ cuộc ở liên hệ được giữ; xoá thì tin, ghi chú, việc đang chờ, mã người dùng của A mất hết trong cùng lần xoá và không quay lại (giới hạn đã biết 2 ở Notes: người chưa gắn với liên hệ nào). Vai của
  dịch vụ chạm đúng danh sách duyệt ở Hỏi-4, đọc liên hệ, căn, thành viên đều bị từ chối; dịch vụ ghi mã sàn khác thì không dòng nào của sàn khác đổi. Trong mã, chỉ bảng việc của dịch vụ
  được gọi lệnh gửi.
- **AC-10 — Bốn khổ, trạng thái, sáng tối, mô hình.** Given màn trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái của
  bảng trạng thái hiện đúng câu viết trước, không cuộn ngang, không vi phạm axe; dáng giống ảnh lối đã chọn; thẻ «Chờ trả lời» có đúng các cuộc đang mở mà lời cuối đã tới nơi là của chủ nhà (bỏ qua ghi chú, tin «Chưa đi» và tin «Chưa rõ»); đọc, viết, gửi, Xong làm được trọn bằng bàn
  phím; không số điện thoại nào của chủ nhà hiện trên màn hay có trong dữ liệu gửi về màn; mục «Hộp thư» chỉ hiện với Đầu chủ, ngay dưới «Hôm nay» trên dải và sau «Bảng hàng» ở thanh đáy điện thoại; ba vai kia giữ dải và thanh đáy như cũ, «Đã gửi» vẫn ẩn tới ZL-8. Thực thể, thao tác, nhãn, mô-đun, sổ màn, họ màn và trang quyết
  định khai đủ; `make ontology` xanh.
- **AC-11 — Zalo thật.** (cross-layer) Given số Zalo thử của sàn và một số thứ hai đóng vai chủ nhà, dịch vụ và sản phẩm chạy tại máy từ bản đang chấm · When
  số thứ hai nhắn tới; chủ kho đọc, bấm «Gửi»; bấm «Xong»; số thứ hai nhắn lại; dịch vụ dừng, số thứ hai nhắn, dịch vụ chạy lại · Then tin tới hiện ở đúng
  cuộc (tự nhận ra, hoặc sau «Tìm trên Zalo», nhật ký ghi rõ lối nào); điện thoại nhận đúng một tin, người cầm máy xác nhận không thấy tên người bấm; cuộc tự mở lại; tin lúc dừng có
  vào hay không được ghi lại. Nhật ký thử chỉ có tên bước, giờ, nguồn, commit.
- **AC-12 — Căn của chủ nhà nằm cạnh cuộc trò chuyện.** (cross-layer) Given A là chủ của hai căn D giữ và một căn E giữ · When D mở cuộc của A ở 1440, 1024 và
  360; giá chào của một căn đổi ở Bảng hàng rồi D mở lại cuộc; A bị gỡ khỏi một căn; D bấm vào một căn · Then D thấy đúng hai căn mình giữ, mỗi căn có mã, trạng
  thái, giá chào và lần xác nhận gần nhất, khớp hồ sơ căn; căn E giữ không có trong câu trả lời nào của Hộp thư; căn chưa có giá hay chưa xác nhận lần nào thì nói rõ; từ 1280 trở lên các căn nằm ở cột phải, đóng mở được; hẹp hơn thì
  mã và giá nằm thành một dải trên cuộc, bấm vào mở đủ thông tin; bấm mở căn thì tới đúng hồ sơ ấy, quay lại thì chữ đang viết còn nguyên ở đúng ngăn, mà không ghi xuống máy: tải lại, đăng xuất hay đổi sàn thì mất.

## Coverage

Quét bằng morphological-scan (entity-feature cho cuộc trò chuyện, test-matrix cho việc gửi, risk-premortem cho dữ liệu cá nhân).

- Trục loại dòng: tin đến | tin đi | ghi chú → AC-1 | AC-4, AC-5 | AC-7.
- Trục nội dung tin đến: chữ | ảnh, tệp, thoại | nhóm | tin lặp | tin lúc đứt → AC-1 ×5.
- Trục nhận ra người: Zalo cho số | giấu số | không có Zalo | một số ở hai liên hệ | đã gắn người khác | số bị sửa | liên hệ bị gộp | bị xoá → AC-1 | AC-2 ×5 | AC-9 ×2.
- Trục chỗ đứt của một lần gửi: trước khi nhận | nhận rồi | gọi rồi | Zalo im | Zalo lỗi | lời cho làm mất | xếp hàng | hai bản | mất quyền giữa chừng | bấm đúp → AC-5 ×8 | AC-3 | AC-4.
- Trục vòng đời cuộc: mở | xong | tự mở | mở tay | hai việc cùng lúc → AC-6.
- Trục người giữ: giữ | không giữ | chuyển căn | gỡ chủ nhà | xoá căn | bị khoá | hai người cùng giữ | sàn khác → AC-3.
- Trục vai × lớp: 4 vai × (màn, cửa, dữ liệu), dịch vụ → AC-3, AC-9.
- Trục trạng thái kết nối: chưa nối | đã nối | mất | hết phiên | đã ngắt | số khác → AC-8 ×5 | AC-1.
- Trục chỗ dữ liệu có thể lộ: cơ sở dữ liệu | lời gọi | nhật ký | tệp | trang khách | sàn khác → AC-9 ×4 | AC-7 | AC-3.
- Trục khổ × trạng thái × sáng tối → AC-10.
- Trục căn hiện cạnh cuộc: mình giữ | người khác giữ | vừa đổi giá | vừa bị gỡ | cột, dải → AC-12.
- Trục phím gửi: nút | Enter | Shift+Enter | đang ghép dấu | phím điện thoại | ngăn ghi chú | chưa gửi được | tin trống, quá dài → AC-4.
- Trục dòng báo tin đang giữ: chưa có | có | tìm ra một, còn một | tìm ra hết | quá 30 ngày | của sàn khác → AC-2.
- Trục kết cục của lần tìm: thấy, có tin | thấy, chưa nhắn | không có Zalo | đã gắn người khác | bị từ chối | không ai nhận | không rõ | hết lượt → AC-2.
- Trục Zalo: giả | thật → AC-1–AC-9 | AC-11. [CE chưa kiểm chứng: hành vi của Zalo giả lấy từ mã nguồn thư viện; AC-11 đối chứng các điều chính]

## Đường đo

Ngưỡng SỐNG của ô cơ hội, mỗi vế một nguồn số:

- Tin tới đúng cuộc của đúng liên hệ: AC-1, AC-2; nhật ký thử của AC-11 ghi thêm Zalo có cho biết số hay không.
- Chỉ thấy cuộc của căn mình giữ; người nghỉ việc thì cuộc ở lại sàn: AC-3.
- Mỗi tin một lần bấm, mang tên người bấm, chủ nhà không thấy tên: AC-4, nhật ký thử của AC-11.
- Tin lỗi nói rõ, không tự gửi lại: AC-5. Xong và tự mở lại: AC-6. Ghi chú: AC-7. Chưa nối: AC-8. Khổ 360 và tối: AC-10.
- Trên bản thử, trong một tuần sau khi gộp: bốn số đọc từ chính các bảng của hàng này — số tin tới, tỉ lệ tự nhận ra chủ nhà, số tin «Chưa đi» và «Chưa rõ»,
  thời gian từ tin tới đến câu trả lời. Không cần mã đo riêng. Chưa có số ấy thì chưa kết luận SỐNG.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inbox | được — đọc, gửi, ghi chú, Xong ở cuộc của căn mình giữ, xem căn cạnh cuộc (AC-1–AC-8, AC-12) | chặn — «Không đủ quyền» (AC-3) | chặn — «Không đủ quyền», mở ở ZL-3 (AC-3) | chặn — «Không đủ quyền», mở ở ZL-3 (AC-3) |

## Out of scope

- Nhắn trước khi chủ nhà từng nhắn tới Zalo của sàn: ZL-5.
- Giao cuộc, «Chưa giao», «Tất cả», số lạ, báo người khác đang mở: ZL-3. Mời kết bạn: ZL-4. Nhắn từ Hôm nay, việc kế trên từng dòng và trên từng căn, lọc theo việc: ZL-5. Kèm thẻ căn, xem và lấy ảnh chủ gửi: ZL-7.
  Gửi cho khách: ZL-8.
- Đưa tin gửi từ điện thoại giữ số của sàn vào Hộp thư (Hỏi-1), và tin có trước khi nối Zalo. Màn nói rõ điều thứ nhất ở mọi cuộc đang «Chờ trả lời».
- Gửi ảnh, tệp, thoại; thu hồi, sửa, thả cảm xúc; dấu «đã xem».
- Báo có tin mới ở màn khác hay trên điện thoại; dấu đã đọc của từng người; ô tìm trong tin.
- Báo tin của người đã nhận ra mà chưa ai thấy, như chủ nhà không còn căn nào: ZL-3. Tin của người chưa nhận ra thì có dòng báo ở AC-2.
- Câu mẫu, hẹn giờ, trả lời tự động, gửi nhiều người (SP-3).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Việc của chủ kho trước Cổng Bằng chứng: cho lời về câu SP-3 ở Hỏi-6, một câu chung cho ZL-2 và ZL-4; có lời trên đúng câu chữ thì máy mới soạn, chủ kho gộp (nên cùng lúc duyệt); một lần thử thật khoảng 10 phút (AC-11), cần một số Zalo thứ hai.
- Tiêu chí viết theo lối khuyên. Chọn khác thì máy sửa trước khi dựng: Hỏi-2 lối khác đổi AC-2.
- Số 100 lượt tìm một ngày theo lời khuyên ở câu hỏi về số lượt của ZL-4; chủ kho chọn số khác ở cổng ấy thì hàng này theo.
- Hộp thư có địa chỉ mở thẳng một cuộc theo mã liên hệ, đo cùng AC-12; người không đọc được thì thấy như không có cuộc nào. Giao thức 3.2 tách «hết phiên» khỏi «không nối» (AC-8).
  Cửa hỏi «có đọc được cuộc nào không» và chỗ mời trong Hộp thư không thuộc hàng này.
- Giới hạn đã biết, chủ kho nhận tối 24/12 («Chốt cả ba»):
  1. Tin đầu tiên của người chưa từng nhắn, gửi lúc Zalo của sàn mất kết nối, bị bỏ mà không ai được báo, nếu sàn xoá dữ liệu cá nhân của ai đó trước khi nối lại.
     Giữ luật này vì bỏ nó thì dữ liệu đã xoá có thể quay lại.
  2. Tin của người giấu số và chưa gắn với liên hệ nào không xoá theo yêu cầu được. Tin tự hết sau 30 ngày; trong lúc đó không ai ở sàn đọc được.
- Giới hạn đã biết, chủ kho nhận 25/12 lúc 19:23 («nhận giới hạn, đo lại đi»), lệch AC-2 do lượt chấm 3 tìm ra, mức vừa: chủ nhà có từ hai số đã thấy trên
  Zalo mà chưa nhắn, trong lúc sàn đang giữ tin của người chưa nhận ra; tìm số còn lại không ra thì màn vẫn nói «Đã thấy trên Zalo» thay cho lý do, kể cả khi
  số ấy đang gắn với liên hệ khác. Lượt chấm 4 ra PASS vì người soát chỉ xem phần đổi so với lượt 3; lỗi vẫn còn trong mã của hàng này.
- Migration 072, số giám sát giữ. `nav.ts` sửa sau khi DT-11 vào nhánh chính.
- Thứ tự đưa lên bản chạy: sản phẩm trước, dịch vụ sau (giao thức, mục 6). Dịch vụ bản cũ chạy với sản phẩm bản mới thì Hộp thư đọc được, gửi ra «Chưa đi».
- Known limits — chọn ở Cổng Bằng chứng 2026-12-25:
  - Dữ liệu cá nhân: Đầu chủ giữ căn của một người đọc được mọi tin người ấy nhắn cho sàn, kể cả tin về việc mua nhà và tin có trước khi máy nhận ra họ. Hàng nhật ký gắn cuộc làm trước khi phát hành; nó không chặn việc đọc.
  - Tìm số thứ hai không ra mà màn vẫn nói «Đã thấy trên Zalo» (lệch AC-2, nêu ở trên); lượt 4 ra PASS vì người soát chỉ xem phần đổi.
  - Tin đã rời sản phẩm (tối đa 20 giây) thì không rút lại được: bấm trước khi số của chủ nhà đổi thì tin vẫn tới người của cuộc đang mở.
  - Hộp thư đọc số của chủ nhà để tìm trên Zalo, chỉ trong phiên của người vừa bấm; dịch vụ Zalo không có quyền ấy.
  - Chưa đo với Zalo thật: tìm một số không có Zalo hay chặn tìm bằng số; sàn đổi sang số Zalo khác; Zalo từ chối một tin; mất kết nối lâu hơn khoảng 20 giây.
  - Xoá dữ liệu cá nhân của một người thì trả lại lượt tìm đã dùng cho người ấy trong ngày.
  - Số điện thoại của một việc tìm có thể nằm quá 15 phút khi dịch vụ chết rồi Zalo bị ngắt.
  - Hết phiên, rồi căn bị chuyển cho người khác, rồi đăng nhập lại: chữ đang viết dở không còn chỗ để chép.
  - Gộp nhầm hai liên hệ, hay số mới của chủ nhà lại là của người lạ từng nhắn, thì tin có thể tới sai người; ZL-3 xử phần gộp. Liên hệ đã gỡ, hay số chuyển sang người khác, thì cuộc cũ ở lại liên hệ cũ.
  - Căn vừa rời tay hay vừa bị khoá khỏi sàn: người chỉ mở danh sách còn thấy tên và tin cuối tối đa 15 giây; máy chủ chặn đọc và gửi ngay. Thẻ đang ẩn không nhận được báo thì lúc mở lại còn hiện chữ cũ trong một lượt hỏi.
  - Chủ nhà nhiều số: tải lại trang thì tìm lại từ số đầu, có thể tốn một lượt; đã có cuộc mà tìm thấy bằng số thứ hai thì màn không nói gì; số bị gỡ đúng lúc Zalo đang tìm thì màn nói «Zalo không trả lời.».
  - Tin đã thành «Chưa đi» mà bấm «Gửi» lại đúng chữ ấy thì ô trống nhưng không có lần gửi mới; bấm «Gửi lại» thì được. Địa chỉ cũ của một cuộc, sau khi hai liên hệ được gộp, không mở ra gì. Hết phiên Zalo thì tên Quản trị sàn hiện chậm tối đa 15 giây.
  - Đổi sàn khi trang cài đặt Zalo còn mở ở thẻ khác: hàng riêng của Mac Studio, trước phát hành.
  - Phép đo: chưa có trang khách nên «ghi chú không ra trang khách» đo ở cửa tạo đường dẫn gửi khách; phép soi khuôn (E13) không đỏ khi trang bỏ hẳn khuôn Hộp thư, E10 giữ chỗ ấy.
  - Ngoài-1: Bấm «Gửi» hoặc «Lưu ghi chú» rồi sang ngay cuộc khác, nếu lần ấy hỏng thì không có lời báo nào; quay lại chỉ thấy chữ còn trong ô như bản nháp, dễ tưởng chủ nhà đã nhận. Đổi ngăn trong lúc chờ thì lời báo lỗi của tin có thể hiện dưới ô ghi chú rồi mất.
  - Ngoài-2: Ngay sau khi sàn nối lại Zalo bằng số khác, ở cuộc cũ màn có thể trong khoảng 15 giây vừa nói cuộc thuộc số trước, vừa nói Zalo đang mất kết nối, và chưa hiện nút «Tìm trên Zalo». Sau đó màn tự đúng lại.
  - Ngoài-3: Người dùng không gặp gì khác: tin và ghi chú vẫn mang đúng tên người viết. Chỉ tài liệu mô tả nghiệp vụ còn thiếu luật này, nên người làm sau có thể không biết nó đang được giữ.
  - Ngoài-5: Người dùng chưa gặp gì. Phép kiểm dữ liệu mẫu của màn Hộp thư không tự phát hiện được khi dữ liệu mẫu lệch với câu trả lời thật, nên một lỗi hiển thị sau này có thể lọt.
  - Ngoài-6: Người dùng không gặp gì. Ở một số nơi chạy, ba ca tự phá thử có thể báo đạt dù bài kiểm cần đỏ vẫn xanh, nên bằng chứng cho ba điểm ấy yếu hơn vẻ ngoài.
  - Ngoài-7: Người dùng không gặp gì. Một kiểm tra sau khi tải lại trang khi đổi sàn chưa được chứng minh là sẽ báo đỏ khi có lỗi.
  - Ngoài-8: Hiện người dùng không gặp gì. Nếu sau này một thao tác trên Hộp thư quên gửi kèm thẻ đang mở cho ai, bài kiểm phía màn sẽ không phát hiện.
  - Ngoài-9: Người dùng hiện chưa thấy gì khác. Nếu sau này luật xác định ai còn là chủ nhà đổi, danh sách căn cạnh cuộc trò chuyện có thể lệch với phần còn lại của sản phẩm.
  - Ngoài-10: Nếu Zalo trả một mã người dùng dài bất thường, kết quả các việc và trạng thái kết nối đi cùng đợt báo ấy bị kẹt, lặp lại mà không tự thoát. Đã sửa trước lượt 3; còn trong danh sách mang sang.
  - Ngoài-11: Người dùng không bị ảnh hưởng. Người làm sau đọc sổ kiến trúc có thể tưởng việc hiện số đã che trong Hộp thư đã được duyệt.
  - Ngoài-12: Người dùng hiện không gặp gì vì tin nhóm vẫn được lọc. Nếu bộ lọc thật bị gỡ, bài kiểm trọn luồng sẽ không báo.
  - Ngoài-13: Khi Zalo thật trả mã lỗi cho một lần gửi, người dùng sẽ thấy «Chưa rõ tin đã đi chưa» chứ không thấy «Zalo từ chối tin này» như bài kiểm mô tả.
  - Ngoài-14: Người dùng hiện không thấy sai. Nếu sau này hai câu giải thích «Chưa đi» bị tráo, không bài kiểm nào báo và người dùng sẽ đọc sai lý do.
  - Ngoài-15: Người dùng hiện không thấy sai. Nếu về sau tin không đi được lại làm cuộc rời khỏi «Chờ trả lời», chủ nhà có thể bị bỏ quên mà bài kiểm không báo.
  - Ngoài-16: Người dùng hiện không thấy sai. Việc phím Enter không gửi gì mới được kiểm khi mất kết nối, chưa kiểm ở bốn tình huống khoá gửi khác.
  - Ngoài-17: Người dùng không bị ảnh hưởng trực tiếp. Lần thử với Zalo thật có thể vẫn được coi là còn giá trị dù một phần mã đã đổi sau đó.
  - Ngoài-18: Chưa thấy tên trên Zalo bị lưu lại. Nhưng nếu sản phẩm lỡ giữ tên ấy, bài kiểm trọn luồng sẽ không phát hiện.
  - Ngoài-19: Người dùng hiện không bị ảnh hưởng. Một trong các bài kiểm việc xoá dữ liệu cá nhân không thực sự chứng minh gì cho Hộp thư.
