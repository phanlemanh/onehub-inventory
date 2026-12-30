---
schema_version: 1
feature: Đầu chủ kèm thẻ căn vào tin nhắn và đưa ảnh chủ nhà gửi vào ảnh của căn
slug: the-can-va-anh-chu-gui
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [contacts]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-24
design_doc: _acceptance/the-can-va-anh-chu-gui/design.md
---

# Acceptance Contract: the-can-va-anh-chu-gui

## Context

Hàng ZL-7 của lộ trình (đợt `zalo-1`, mã HT8, Z4). Chủ kho 08/12: «Có, vào ảnh Nội bộ». Đứng trên Hộp thư của ZL-2 (chưa vào bản chính) và ảnh căn của
hàng 15. Luật sản phẩm chạm: SP-1, SP-3, SP-4.

Source input: `docs/plan/lo-trinh.json`, hàng ZL-7.

Trong các tiêu chí: D và E là hai Đầu chủ, T là Trưởng nhóm của sàn S; A là chủ nhà của hai căn D giữ (căn 1, căn 2) và một căn E giữ (căn 3); F là Đầu chủ không giữ căn nào của A. «Zalo giả» là bản thay cho Zalo trong
bài kiểm, kể cả nơi giữ ảnh. Mọi tên, số và ảnh là dữ liệu mẫu.

## Criteria

- **AC-1 — Thẻ chỉ mang phần gửi được.** (cross-layer) Given căn 1 có đủ mọi trường, mỗi trường nội bộ mang một chuỗi đánh dấu (mã căn, tầng chính xác, giá đáy, tên và số chủ
  nhà, ghi chú, pháp lý, tên người giữ) · When D kèm thẻ căn 1 rồi gửi; kèm thẻ một căn thiếu hướng và nội thất · Then chữ của thẻ ở Zalo giả trùng từng ký tự với chữ «Gửi cho khách» chép ra
  cho đúng căn ấy; không chuỗi đánh dấu nào có trong lời gọi gửi hay trong câu trả lời dịch vụ nhận; phần thiếu thì bỏ trống, không có gạch; mã nguồn chỉ có một luật che, Hộp thư gọi qua cửa của nó.
- **AC-2 — Thấy trước, bỏ được, một bấm một tin.** (cross-layer) Given cuộc của A đang mở · When D bấm «Kèm căn»; chọn căn 1; bỏ thẻ; chọn lại, viết thêm rồi «Gửi»; gửi thẻ mà không viết gì; bấm hai lần
  liền; sang ngăn «Ghi chú nội bộ»; chữ và thẻ cộng lại quá 2.000 ký tự · Then menu có đúng căn 1 và căn 2; thẻ trên ô viết hiện nguyên văn phần sẽ đi, mã căn ghi rõ là không gửi đi; bỏ thẻ thì tin
  đi không có thẻ; mỗi lần bấm ra đúng một lời gọi gửi, tới đúng A, lời viết trước, thẻ sau; ngăn ghi chú không có nút kèm, và lưu ghi chú không mang thẻ; quá dài thì nói rõ và không gửi. Cửa không nhận chữ thẻ do trình
  duyệt gửi lên, không nhận hai thẻ.
- **AC-3 — Không gửi thứ đã khác thứ vừa xem.** (cross-layer) Given D đã chọn thẻ căn 1 · When trước lúc bấm «Gửi»: giá chào đổi; căn thôi đang chào; căn thiếu điều kiện; căn chuyển sang E; A bị gỡ khỏi căn;
  và mỗi việc ấy xảy ra sau khi bấm mà dịch vụ chưa nhận; D bấm «Gửi lại» một tin có thẻ sau khi giá đổi, lúc ô viết đang có chữ và thẻ khác; D gọi thẳng cửa với mã căn 3 và mã căn của sàn khác · Then trước lúc bấm: 0 lời gọi gửi, màn đưa thẻ mới hay nói đúng lý do của việc ấy, chữ đang viết còn nguyên; sau lúc bấm: cả năm việc đều cho «Chưa đi» kèm đúng lý do, 0 lời gọi; «Gửi lại» khi căn đã khác: 0 lời gọi, màn mời kèm lại căn, ô viết và thẻ đang chọn còn nguyên; căn 3 và căn sàn khác bị từ chối. Căn chưa gửi được có trong menu với lý do,
  không bấm được. Tin đã đi giữ nguyên văn khi căn đổi về sau.
- **AC-4 — Xem được ảnh chủ nhà gửi, chỉ người đọc được cuộc.** Người đọc được cuộc là Đầu chủ đang giữ ít nhất một căn của chủ nhà ấy (ZL-2), và, khi ZL-3 đã vào bản chính, người được giao cuộc, Trưởng nhóm, Quản trị sàn. Người đọc mà không giữ căn thì chỉ xem. (cross-layer) Given A gửi ba ảnh liền nhau, một ảnh kèm lời · When D mở cuộc; bấm một ảnh; E, T và Quản trị sàn mở cuộc, F mở cuộc sau khi được giao; F lúc chưa được giao, Đầu khách và Đầu chủ sàn khác gọi thẳng cửa ảnh; T, Quản trị sàn và F đã được giao gọi thẳng cửa kèm thẻ và cửa thêm ảnh với căn 1; địa chỉ ảnh trong tin là
  máy nội bộ, `http`, miền lạ, hay miền Zalo chuyển hướng đi nơi khác · Then trong 30 giây D thấy ba ảnh thành một nhóm và lời kèm bằng chữ; ảnh lớn mở được, chuyển qua lại được, ảnh 19 MB cũng vậy; E, T, Quản trị sàn và F đã được giao cũng xem được; ba người chưa đọc được cuộc nhận từ chối, 0 byte ảnh; ba người chỉ xem không thấy «Kèm căn» hay nút thêm ảnh, và gọi thẳng cửa thì bị từ chối, 0 tin đi, 0 ảnh thêm; bốn địa chỉ
  xấu: 0 lời gọi ra ngoài miền ảnh của Zalo, màn nói chưa tải được. Địa chỉ ảnh không có trong dữ liệu gửi về trình duyệt.
- **AC-5 — Đưa ảnh vào đúng căn, luôn vào Nội bộ, không trùng.** (cross-layer) Given nhóm ba ảnh của A · When D thêm cả nhóm vào căn 1; mở ảnh lớn thêm riêng một ảnh vào căn 2; bấm hai lần liền, hai thẻ trình duyệt cùng bấm; D gỡ một ảnh khỏi căn 1 rồi nhìn lại cuộc;
  D hoàn tác lần gỡ sau khi đã thêm lại; D gọi thẳng cửa với căn 3, với ngăn «Gửi được», với một tin chữ, với ảnh ở cuộc của chủ khác; căn chuyển sang E lúc đang thêm · Then căn 1 có đúng ba ảnh mới ở ngăn Nội bộ, căn 2 có một; chủ nhà có một
  căn thì nút ghi thẳng mã căn, nhiều căn thì hỏi căn nào, chỉ gồm căn 1 và căn 2; ảnh đã đưa có dấu nêu đúng căn, tải lại trang vẫn còn; E, không giữ căn ấy, chỉ thấy «Đã vào ảnh của một căn khác», mã căn 1 không có trong câu trả lời nào tới E; chuyển ảnh sang «Gửi được» thì dấu không nói sai; nhóm đã có ảnh vào căn thì không còn nút của cả nhóm; bấm trùng không ra ảnh thừa; ảnh đã gỡ thì dấu mất và thêm lại được; hoàn tác sau khi đã thêm lại bị từ chối kèm câu nói rõ; không
  lúc nào một tin có hai ảnh còn dùng ở một căn; năm lời gọi thẳng và lần chuyển căn bị từ chối, 0 ảnh thêm.
- **AC-6 — Ảnh không tự ra ngoài, và tính như ảnh tải tay.** (cross-layer) Given ảnh của A vừa vào căn 1 · When đọc «Gửi cho khách», chữ và ảnh chép cho khách của căn 1; D, T, E, Đầu khách, Quản trị sàn thử chuyển ảnh sang «Gửi được»; so căn 1 với một căn
  giống hệt mà ảnh được tải tay · Then trước khi chuyển: 0 byte ảnh ấy ở mọi lối ra khách; chỉ D và T chuyển được, ở hồ sơ căn; Hộp thư không có nút nào đưa sang «Gửi được»; hai căn cho cùng số ảnh, cùng kết quả Sẵn sàng bán, trước và sau khi thêm;
  ảnh đã vào không còn thông tin ẩn như nơi chụp.
- **AC-7 — Ảnh không lấy được thì nói rõ.** (cross-layer) Given nhóm ba ảnh · When Zalo giả trả «không còn»; im quá 10 giây; đứt giữa chừng; trả ảnh 21 MB; trả tệp không phải ảnh, ảnh cụt; căn 1 còn đúng hai chỗ ở ngăn Nội bộ; một trong ba ảnh lỗi khi
  thêm cả nhóm; dịch vụ bản cũ gửi tin ảnh không có địa chỉ; tin ảnh có trước hàng này; ảnh 19 MB · Then mỗi ca ra đúng câu viết trước ở đúng ảnh; ảnh tốt vẫn vào, màn nói vào được mấy trên mấy; «Thử lại» chỉ thử ảnh chưa vào; không ca nào để lại nửa ảnh ở kho; ca «không còn» ghi giờ đúng một lần, ca đứt hay im thì không; tin cũ và dịch
  vụ cũ giữ câu của ZL-2; ảnh 19 MB vào được.
- **AC-8 — Dữ liệu cá nhân và xoá theo yêu cầu.** (cross-layer) Given chuỗi đánh dấu trong địa chỉ ảnh và lời kèm; ba ảnh của A đã vào căn 1: một còn Nội bộ, một đã sang «Gửi được», một đã gỡ mà chưa quá 30 ngày; một ảnh «Gửi được» của A trong một căn đã xoá; một ảnh Nội bộ D tải tay · When chạy trọn vòng kể cả nhánh
  lỗi; T xoá dữ liệu cá nhân của A; kho ảnh hỏng đúng lúc xoá; T gộp A vào liên hệ khác rồi mới xoá; một cuộc bị xoá qua lối xoá cuộc của ZL-3 · Then nhật ký hai bên có 0 lần thấy chuỗi; khi chưa ai bấm thì kho của sàn có 0 byte ảnh; ngay khi xoá xong, tin, địa chỉ và dấu của A mất hết; lối xoá cuộc của ZL-3 cho cùng một kết cục về ảnh, và cũng cho thấy ảnh ở lại trước khi bấm; ảnh còn Nội bộ, ảnh đã gỡ và ảnh trong căn đã xoá, dù ở ngăn nào (chủ kho: «Xoá luôn», 25/12),
  không ai đọc hay hoàn tác được, byte mất trong cùng lần bấm, hay ở lần dọn kế khi kho hỏng; ảnh «Gửi được» ở căn còn dùng và ảnh tải tay còn nguyên; trước khi bấm, hộp xoá cho thấy từng ảnh «Gửi được» sẽ ở lại từ người này kèm mã căn, mở được tới đúng ảnh; gỡ ảnh ấy rồi thì hộp không còn nêu nó; chưa đọc được danh sách ấy thì chưa có nút xoá; người không được xoá liên hệ ấy không đọc được danh sách. Ảnh «Gửi được» đã ở lại ấy mang một dấu có hay không, không nói là của ai; sau này căn chứa nó bị xoá thì ảnh ấy cũng mất hẳn ngay trong lần xoá căn, byte mất ở lần dọn ảnh kế, còn ảnh tải tay và ảnh của chủ nhà khác trong căn ấy còn nguyên; hai việc xảy ra cùng lúc cũng cho kết cục ấy (giám sát mở rộng từ «Xoá luôn», G-2512-792; chủ kho chưa nói riêng về ca này).
- **AC-9 — Bốn khổ, trạng thái, sáng tối, mô hình.** Given Hộp thư và hộp xoá ở màn Liên hệ trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái của bảng trạng thái hiện đúng câu viết trước, không cuộn ngang, không vi phạm axe; dáng giống ảnh
  lối đã chọn; kèm căn, bỏ thẻ, gửi, mở ảnh lớn, thêm ảnh, chọn căn làm được trọn bằng bàn phím, tiêu điểm trở về đúng chỗ; không nút mờ; thẻ, nhóm ảnh và dấu đọc được bằng trình đọc màn. Thực thể, thao tác, nhãn, mô-đun, sổ màn và trang quyết định khai đủ; `make ontology` xanh.
- **AC-10 — Zalo thật.** (cross-layer) Given số Zalo thử của sàn và một số thứ hai đóng vai chủ nhà · When số thứ hai gửi một ảnh, rồi một dòng chữ thành một tin riêng, rồi ba ảnh cùng lúc, trong đó một ảnh trên 5 MB; chủ kho xem, thêm vào căn, gửi một tin có thẻ, trong một lần thử; năm ảnh chủ kho đã gửi sáng 25/12 được mở lại sau ít nhất 24 giờ bằng phần đọc ảnh của sản phẩm, ngoài màn Hộp thư; ngay sau khi gộp, mở lớn và thêm vào căn một ảnh trên 5 MB trên bản thử · Then ảnh hiện ở đúng cuộc, dòng chữ hiện ngay dưới ảnh trong cùng cuộc, và ảnh vào đúng căn; điện thoại nhận đúng một tin, chữ đúng như thẻ đã xem, người cầm máy xác nhận; nhật ký ghi miền chứa ảnh, ba ảnh tới thành mấy tin; bản ghi năm ảnh nói ảnh sau 24 giờ còn hay không, và địa chỉ ảnh có mở được khi không đăng nhập Zalo hay không. Thẻ bằng chứng ghi thẳng rằng phần ngày hôm sau đo ngoài màn, trên bản mã cũ hơn bản chấm (lời chủ kho 26/12). Lần thử chỉ làm lại khi phần nhận ảnh, thêm ảnh hay gửi thẻ đổi. Ảnh mất trước 24 giờ thì tiêu chí này chưa đạt, và chủ kho quyết lại việc sàn không tự chép ảnh. Nhật ký chỉ có tên bước, giờ, nguồn, miền, commit. Tới lúc thử trên bản thử, thẻ bằng chứng ghi «ảnh trên 5 MB trên bản thử: chưa đo» (chủ kho chọn thử sau khi gộp, 25/12, Cổng Kế hoạch).

## Coverage

Quét bằng morphological-scan (entity-feature cho thẻ và ảnh, test-matrix cho việc thêm ảnh, risk-premortem cho dữ liệu cá nhân).

- Trục trường của căn: gửi được | nội bộ | thiếu → AC-1 ×3.
- Trục đời của thẻ: chọn | bỏ | đổi trước lúc bấm | đổi sau lúc bấm | gửi lại | đã đi rồi căn đổi → AC-2 ×2 | AC-3 ×4.
- Trục căn trong menu: gửi được | chưa gửi được | người khác giữ | chủ khác | sàn khác → AC-2 | AC-3 ×4.
- Trục nội dung tin đi: chữ | thẻ | chữ và thẻ | quá dài | ở ngăn ghi chú → AC-2 ×5.
- Trục nguồn ảnh: một ảnh | nhiều ảnh | kèm lời | gửi dạng tệp | tin cũ, dịch vụ cũ → AC-4 ×3 | AC-7 ×2.
- Trục địa chỉ ảnh: đúng miền | nội bộ | http | miền lạ | chuyển hướng → AC-4 ×5.
- Trục kết cục lấy ảnh: được | không còn | im | đứt | quá cỡ | không phải ảnh | cụt | ngăn đầy | một phần → AC-5 | AC-7 ×8.
- Trục số căn của chủ nhà: một | nhiều → AC-5 ×2. Trục dấu của nhóm: chưa ảnh nào | vài ảnh | cả nhóm | hai căn | đã sang «Gửi được» | đã gỡ → AC-5 ×6.
- Trục trùng: bấm đúp | hai người, hai thẻ | gỡ rồi thêm lại | hoàn tác sau khi thêm lại | căn khác → AC-5 ×5.
- Trục vai × lớp: 4 vai, người được giao cuộc, sàn khác × (xem ảnh, thêm, kèm thẻ, chuyển ngăn) → AC-4, AC-5, AC-6.
- Trục lối ra khách → AC-6. Trục xoá: Nội bộ | Gửi được | đã gỡ | trong căn đã xoá | trong căn bị xoá sau đó | tải tay | kho hỏng | đã gộp → AC-8 ×8.
- Trục khổ × trạng thái × sáng tối, hai màn → AC-9.
- Trục Zalo: giả | thật → AC-1–AC-8 | AC-10. [CE chưa kiểm chứng: tuổi thọ địa chỉ ảnh, miền ảnh và cách Zalo tách nhiều ảnh lấy từ mã nguồn thư viện hay chưa biết; AC-10 đối chứng]

## Đường đo

Ngưỡng SỐNG của ô cơ hội, mỗi vế một nguồn số:

- Thẻ chỉ mang phần gửi được, dựng từ luật che: AC-1.
- Nút đưa ảnh vào căn, chọn được căn khi nhiều căn: AC-5. Vào Nội bộ, chỉ sang «Gửi được» khi người phụ trách chuyển: AC-6.
- Ảnh đã đưa mang dấu, không đưa trùng: AC-5. Ảnh hỏng, quá cỡ thì nói rõ: AC-7.
- Điều kiện Sẵn sàng bán tính như ảnh tải tay: AC-6 (ảnh không nằm trong điều kiện, theo luật đã duyệt cho ảnh của căn).
- Trên bản thử, trong một tuần sau khi gộp: số tin có thẻ, số ảnh chủ nhà gửi, số ảnh được đưa vào căn, số lần Zalo không còn giữ ảnh; đọc từ chính các bảng của hàng này. Số cuối là dấu giờ ở dòng tin,
  ghi một lần khi Zalo trả là không còn ảnh (AC-7). Số này đọc ở Cổng Giá trị; mốc 27/12 của ô cơ hội xét theo các tiêu chí, không chờ đủ tuần.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| contacts | chặn — như lệnh xoá hôm nay (AC-8) | chặn — như lệnh xoá hôm nay (AC-8) | được — trong hộp «Xoá tên và số» thấy ảnh nào mất, ảnh nào ở lại, rồi xoá (AC-8) | chặn — như lệnh xoá hôm nay (AC-8) |

Hộp thư, màn chưa có trong sổ màn hôm nay (xem Notes): Đầu chủ kèm thẻ căn, xem và thêm ảnh ở cuộc của căn mình giữ (AC-1–AC-5). Viết theo trạng thái sau ZL-3: Trưởng nhóm, Quản trị sàn và người được giao cuộc xem được ảnh ở mọi cuộc họ đọc được, không kèm thẻ, không thêm ảnh (AC-4). Đầu khách bị chặn, «Không đủ quyền» (AC-4). Trưởng nhóm vẫn chuyển ngăn ảnh ở hồ sơ căn; Quản trị sàn thì không (AC-6).

## Out of scope

- Gửi ảnh từ sản phẩm ra Zalo, kể cả ảnh bìa trên thẻ: ZL-8, trừ khi chủ kho chọn lối khác ở Hỏi-1.
- Gửi thẻ hay căn cho khách mua, nhiều căn trong một tin: ZL-8. Nhắn từ Hôm nay: ZL-5. Đọc tin để gợi ý ghi: ZL-6.
- Ảnh chủ nhà gửi dạng tệp, video, tệp ghi âm; ảnh trong tin có trước hàng này: vẫn mở điện thoại.
- Đưa ảnh thẳng vào ngăn «Gửi được»; tự đưa ảnh vào căn khi không ai bấm; đoán căn từ lời nhắn hay từ hình.
- Nhận ra ảnh trùng theo hình, tự nhận ra ảnh giấy tờ.
- Đổi điều kiện Sẵn sàng bán để tính cả ảnh.
- Tìm lại ảnh tải tay của một người khi xoá dữ liệu cá nhân: ảnh tải tay không ghi ai chụp.
- Dọn byte của các ảnh khác trong một căn đã xoá: hôm nay chúng ở lại kho không hạn, không ai xem được. Chuyện có sẵn từ trước hàng này; ghi vào Known limits.
- Hạn chắc chắn cho byte của ảnh đã xoá hẳn: ảnh hết xem được ngay, còn byte nằm trong kho tới khi Trưởng nhóm ghi ảnh hay xoá dữ liệu một liên hệ, hoặc có người chạy lệnh dọn. Ghi vào Known limits; khuyên một lượt dọn theo lịch ở hàng vận hành sau.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Tiêu chí viết theo lối khuyên. Lối A của Hỏi-2 lỡ lấy cả ảnh giấy tờ thì ảnh ở Nội bộ, người giữ căn (cả người nhận căn sau này) và Trưởng nhóm xem được, gỡ xong ít nhất 30 ngày mới xoá hẳn. Chọn khác thì máy sửa trước khi dựng: Hỏi-1 lối khác đổi AC-1, AC-2, AC-3 và mở thêm quyền cho dịch vụ; Hỏi-2 lối khác đổi AC-5; Hỏi-3 lối khác đổi AC-8.
- Ảnh đã vào căn sống và bị xoá thế nào: bảng «Ảnh sống bao lâu, ai xoá được» ở `design.md`; AC-8 đo. Bản mẫu chép mã ZL-2 ở `fa2b81ded`.
- Màn Hộp thư: khi ZL-2 vào bản chính thì thêm `inbox` vào `screens:`, thêm dòng của nó vào bảng Vai × Màn theo đúng lời ở trên, trước khi viết mã. Không tiêu chí nào đổi vì việc ấy.
- Dựng mã khi ZL-2, ZL-4 và ZL-3 đã vào bản chính, theo thứ tự giám sát định 24/12. Quyền đọc cuộc viết theo lộ trình đã duyệt của ZL-3; câu chữ đối chiếu lại với hồ sơ mới nhất của ZL-3 và ZL-5 khi có, trước khi viết mã. Số di trú tạm 080; số trang quyết định giám sát cấp.
- Giao thức với dịch vụ chỉ thêm trường tuỳ chọn; sản phẩm lên trước, dịch vụ sau. ZL-8 dùng lại việc mở rộng thẻ, không dùng việc lấy ảnh.
- Việc của chủ kho trước Cổng Bằng chứng: một lần thử thật khoảng 10 phút (AC-10); phần mở lại vào hôm sau đã lấy từ năm ảnh sáng 25/12. Gom chung với lần thử của ZL-2 nếu còn kịp.
- Hạn chế đã biết: luật ghi thẻ hỏi «căn của mình» qua một hàm, và hàm ấy không tính căn đã xoá. Không có bài riêng cho lần ghi thẻ vào một căn đã xoá; luật được đọc soát ngày 26/12.
- Hạn chế đã biết, từ khoá chống bấm đúp của ZL-4: bấm nút gửi trong khoảng 0,6 giây sau khi nút hay nội dung phải đọc vừa hiện ra thì lần bấm ấy không tính và màn không báo gì; bấm lại là đi. Khoá này để một cú bấm đúp không thành một tin người bấm chưa kịp đọc.
- Hạn chế đã biết, ảnh mất một cỡ: Zalo giữ mỗi ảnh ở hai cỡ, nhỏ và lớn. Một cỡ trả là không còn thì cả ảnh ghi là không còn, và không hỏi lại nữa. Nếu Zalo bỏ bản nhỏ trước bản lớn thì ảnh còn lấy được vẫn hiện «Zalo không còn giữ ảnh này»; chưa biết Zalo có làm vậy không.
- Hạn chế đã biết, lời kèm nằm ngay trong tin ảnh: chưa đo với Zalo thật, chỉ đo với Zalo giả (AC-4). Chủ kho thử ngày 28/12: Zalo trên Android và iOS gửi ảnh và chữ thành hai tin, nên lần thử thật đo hai tin ấy. Các bản Zalo khác, như trên máy tính, chưa thử.
- Hạn chế đã biết: sản phẩm chỉ đọc lời của ảnh ở một trường. Nếu Zalo để chữ ở trường khác thì Hộp thư chỉ hiện ảnh, không báo là còn chữ.
- Hạn chế đã biết, màn thấp: việc cuộn tới nút «Gửi» khi có thẻ căn đo bằng cửa sổ thấp trên trình duyệt máy tính, chưa trên điện thoại thật. Đưa vào danh sách thử tay của chủ kho: mở bàn phím, đính kèm một thẻ căn, cuộn tới «Gửi» rồi bấm. Ở màn rất thấp, như điện thoại xoay ngang, vùng tin nhắn co lại gần hết nên phải đóng bàn phím hay xoay dọc mới đọc được tin.
- Hạn chế đã biết, hộp «Xoá tên và số»: danh sách ảnh đổi sau khi đã hiện, vì có ảnh mới hay ảnh vừa được chuyển trong lúc hộp đang mở, thì hộp có thể cao thêm và nút xoá dịch chỗ, chỉ có 0,6 giây che. Trúng nút lúc ấy là xoá hẳn.
- Hạn chế đã biết, hộp «Xoá tên và số» dùng bằng bàn phím: rời trang rồi quay lại khi con trỏ đang ở nút xoá thì nút biến mất trong lúc đọc lại ảnh, và con trỏ mất chỗ đứng.
- Hạn chế đã biết, hộp «Xoá tên và số» ở màn thấp: ở màn cao 554 điểm, hộp cao xấp xỉ bằng màn, mép hộp sát hoặc bị cắt vài điểm, mọi nút vẫn thấy và bấm được. Điện thoại xoay ngang trong lúc đang đọc ảnh thì chưa đo.
- Hạn chế đã biết, chủ kho nhận ngày 27/12 («giữ»), cuộc đang bị khoá gửi: khi chưa chắc người đang nhắn là chủ nhà mà cuộc đã gắn với chủ nhà, tin và thẻ căn không đi được, nhưng Đầu chủ giữ căn vẫn bấm được «Thêm vào căn». Ảnh vào ngăn Nội bộ như mọi ảnh khác và gỡ được.
- Chưa đo, làm sau khi gộp (AC-10): mở lớn và thêm vào căn một ảnh trên 5 MB trên bản thử. Bản thử chưa nối Zalo; việc này chờ khoá dịch vụ Zalo được bật ở đó, sau ZL-9 và sau hàng chữa «Mở khoá gửi», nên muộn hơn lời đã duyệt trong AC-10 («ngay sau khi gộp»). Tới lúc ấy thẻ ghi «ảnh trên 5 MB trên bản thử: chưa đo».
- Hạn chế đã biết, chủ kho nhận ngày 29/12 («nhận là hạn chế, dời câu báo sau 31/12»), câu báo sau khi thêm ảnh: câu báo tự tắt sau khoảng 4,5 giây và trong lúc ấy che nút «Gửi»; ở khổ 360 che cả dòng nhắc và nút «Kèm căn» (chủ kho gõ «Nhận giới hạn» lúc 16:46 ngày 29/12). Bấm vào đó thì tin chưa gửi; đợi câu báo tắt rồi bấm lại.
- Phép xem ảnh E9U, chủ kho chọn ngày 29/12: chữ khuất ở mép một vùng cuộn được, khi cuộn là đọc được, thì không tính là bị cắt. Chữ bị cắt ở chỗ không cuộn được vẫn là lỗi.
- Hạn chế đã biết, chủ kho nhận ngày 29/12 («Nhận cả tám», 16:50), tám chỗ khác ảnh lối đã chọn, hai chỗ đầu sửa sau 31/12: ô báo ảnh lỗi trong nhóm ảnh thấp hay cao hơn ảnh bên cạnh; ở ảnh mở lớn, nút thêm là nút viền, tiêu đề viết khác, ảnh hiện trọn không xén, nút trước và sau có mũi tên; dòng có dấu ✓ dưới nhóm ảnh sát mép trái; mã căn ở dòng «2/3 ảnh đã vào căn» gạch chân; nút «Gửi» xanh đậm khi đã kèm thẻ. Câu hỏi của E9U nêu tám chỗ này thành danh sách đóng: khác dáng ngoài tám chỗ vẫn là lỗi.
- Hạn chế đã biết: 6 phép phá của ba hồ sơ trước không còn cắt trúng mã sau hàng này: 1 của ZL-2 (E4), 2 của ZL-4 (E3), 3 của ZL-5. Ba hồ sơ ấy đã ký nên giữ nguyên; bằng chứng thay cho phép của ZL-2 và hai phép của ZL-4 nằm ở E2 của hàng này. Bài kiểm của hai hồ sơ ấy chạy thẳng thì vẫn chạy, nhưng chạy bằng lệnh của hồ sơ thì đỏ: lệnh của ZL-5 hỏi cả bảng phép phá trước khi đo, nên E1 tới E11 dừng ngay; lệnh của ZL-4 đỏ ở phép đo nào có phép phá lệch, và hồ sơ ấy đã lệch 13 phép từ trước hàng này. Chiều đỏ của phép thứ ba bên ZL-5 (tin hỏi về căn đã gỡ) nay có ở E2 của hàng này. Phép phá trỏ lại sau mốc.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-30:
  - SP-1: hai tệp thử `db/tests/pha-thu/anh-tu-tin-khong-ep.sql` và `the-can-khong-ep.sql` cố ý tắt ép luật cách ly để chứng minh bài kiểm bắt được; sản phẩm không bị chạm.
  - AC-7: ảnh thu nhỏ rồi vẫn trên 4 MB thì không vào căn, mà màn báo «Chưa rõ ảnh đã vào chưa» và mời thử lại. Sửa ở ZL-8.
  - AC-5: đang thêm cả nhóm ảnh mà bấm «tin cũ hơn» thì việc thêm có thể dừng, màn không báo; các ảnh còn lại chưa vào căn. Sửa ở ZL-8.
  - AC-9: sổ thiết kế của màn Hộp thư chưa ghi hai nút «Kèm căn», «Thêm ảnh vào căn» và các trạng thái đi kèm; người dùng không thấy khác gì. Sửa ở ZL-8.
  - Ngoài-1: giới hạn 20 MB của ảnh viết ở nhiều chỗ trong mã, nên sau này dễ đổi sót.
  - Ngoài-2: trang sổ về ảnh chưa ghi hai điều mới khi xoá dữ liệu.
  - Ngoài-3: bài kiểm «đổi từng cột của căn» chưa thử thật hai cột (lý do thôi chào, phí tính gộp); thẻ căn không dùng hai cột ấy.
  - Ngoài-4: bảng của bài ấy ghi là có ca hỏi về căn đã gỡ mà không có; máy chủ vẫn chặn căn đã gỡ.
  - Ngoài-5: một bài đếm nút chuyển ngăn theo sai loại nút.
  - Nút «Gửi lại», chủ kho chọn «giữ có hạn»: danh sách tin đổi chiều cao thì nút tạm không nhận cú chạm, khoảng 0,65 giây, nhiều nhất khoảng 2,4 giây, và màn không báo gì. Danh sách dời không dừng quá mức ấy thì nút mở lại và cú bấm có thể gửi lại một tin khác trong cùng cuộc: ở cảnh cố ý dựng, 20 trên 20 lượt. Ở bốn cảnh nguy hiểm dựng theo việc có thật thì 0 trên 78. Chưa đo trên iPhone.
  - Nút vẫn ghi «Thêm 3 ảnh» khi một trong ba ảnh không đọc được hay chưa tải được.
  - Bài kiểm của ba hàng khác được sửa để chạy với Hộp thư mới, không bỏ câu kiểm nào: `tests/hop-hoi/khac-cho.test.tsx`, `tests/db/giao-man.db.test.ts`, `tests/e2e/ket-ban.spec.ts`.
  - Một ca trình duyệt ở Bảng hàng đỏ một lần trước vòng chấm, lúc máy cạn bộ nhớ; chưa rõ nguyên nhân, lặp 10 lần không đỏ.
  - Trong lúc chấm, máy Studio có việc khác xen vào; mọi phép bị trùng giờ đều đạt.
  - Sáu tệp bài về ảnh chủ nhà chưa từng chạy trên GitHub trước ngày 30/12, vì tự bỏ qua khi thiếu bộ Zalo đóng thế có ảnh. Kết quả «đạt» của vòng chấm là lượt đo ở máy Studio. Nay cả sáu tệp chạy trên GitHub: 15 trên 15 bài đạt ở `4fb641599`.
  - Ô `CodeQL` của PR 470 đỏ, không bắt buộc để gộp: hai cảnh báo về cách thoát ký tự ở hai bài kiểm, chỉ đọc đường dẫn cố định trong kho. Sửa sau 31/12.
- Bước `repin-lane` trước chữ ký ngày 2026-12-30 không chạy, vì khoá máy chấm thuộc dãy khác. Thay bằng phép chỉ đọc `pr-san-sang.mjs --chi-xet` (mã 0, «0 tệp vật đổi so verified_commit f811a7a»).
