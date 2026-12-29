---
schema_version: 1
feature: Đầu chủ bấm «Nhắn» ở một việc của Hôm nay, sửa câu hỏi điền sẵn rồi tự bấm gửi, và thấy câu trả lời của chủ nhà ngay ở việc ấy
slug: nhan-chu-nha-tu-hom-nay
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [today, inventory, contacts, inbox]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-24
design_doc: _acceptance/nhan-chu-nha-tu-hom-nay/design.md
---

# Acceptance Contract: nhan-chu-nha-tu-hom-nay

## Context

Hàng ZL-5 của lộ trình (đợt `zalo-1`, mã Z1), đứng trên ZL-2 (Hộp thư), ZL-4 (tìm trên Zalo, kết bạn) và hàng 14 (Hôm nay).
Mục này khởi đầu là **đề xuất của máy**: ngày 08/12 chủ kho chốt bản cắt tám hàng («Chốt cả tám hàng»), chưa chốt riêng nội dung ZL-5.
Ngày 24/12 chủ kho trả lời «có làm» cho riêng hàng này, cùng lúc duyệt phạm vi. Trước đó, ngày 24/12 lúc 10:09, ở phiên ZL-2, chủ kho trả lời «Chốt như vậy» cho lối «việc kế làm ở hàng nhắn từ Hôm nay»: việc kế trên từng dòng và lọc theo việc thuộc hàng này.
Dòng «Việc kế» ở cột căn và «Mở Hộp thư» chỉ nằm trong phần để lại của phạm vi ZL-2, ZL-4 đã duyệt, chưa được hỏi riêng. Dáng của các phần này chủ kho chốt ở Hỏi-4, ngày 24/12.

Hôm nay có hai khung việc: «Gọi chỉnh giá», và «Hỏi lại hàng chờ» (căn Đang giao dịch hay Tạm ngừng quá lâu). Chữ «cần gọi lại»
của lộ trình là khung thứ hai. Luật sản phẩm chạm: SP-1, SP-3, SP-4. Thiết kế: `_acceptance/nhan-chu-nha-tu-hom-nay/design.md`.

Trong các tiêu chí: S là một sàn đã nối Zalo; D là Đầu chủ của S; A là chủ nhà có số của căn C mà D đang giữ, C có ở Hôm nay của
D. «Zalo giả» là bản thay thư viện mà ZL-1, ZL-2 đã dựng; Zalo thật chỉ có ở AC-12.

## Điều đang giả định về ZL-2 và ZL-4

Phạm vi hai hàng đã duyệt ngày 24/12 nhưng mã chưa vào nhánh chính, nên tên và cột còn có thể đổi. Không giả định nào dưới đây
được dựng trước khi ZL-2 vào nhánh chính; lúc ấy máy đối chiếu lại từng dòng rồi mới viết mã.

| # | Giả định | Nguồn | Sai thì phải làm lại |
| --- | --- | --- | --- |
| G1 | Mã máy chủ của màn khác đặt được việc gửi, nhận mã tin và đọc được kết cục (`placeTask`, `readOutcome`), với cuộc đã có | MacBook xác nhận 24/12 | Thêm một cửa gửi ở `messaging`; viết lại E4, E7 |
| G2 | «Tìm trên Zalo» ra người thì đã có cuộc trống, và cơ sở dữ liệu khoá tin đầu (`never-wrote`) | MacBook xác nhận 24/12 | Hàng này tự tạo cuộc ở tin đầu tiên: thêm một hàm ở migration |
| G3 | ZL-4 mở cửa đọc quan hệ và lần mời gần nhất theo nhiều liên hệ một lần, chỉ ra chủ nhà của căn người đọc giữ | MacBook nhận làm 24/12 | Không có cửa ấy thì chỉ nhắn được người đã nhắn tới sàn, tức lối a của Hỏi-5 |
| G4 | Ô viết, khung đọc và khối «người Zalo» dùng lại được; mở chúng ra cửa `ui` là việc của hàng này | MacBook 24/12 | Không tách ra được thì trình lại, không vẽ ô thứ hai |
| G5 | Ai thấy cuộc nào suy từ căn đang giữ, chuyển căn thì cả lịch sử đi theo | Phạm vi ZL-2 đã duyệt | ZL-3 đổi luật này thì chạy lại E5, E8; chữ tiêu chí giữ nguyên |
| G6 | Tên bảng và cột của migration 072, 073 | Chưa vào nhánh chính, còn có thể đổi | Đổi tên trong mã của hàng này; tiêu chí giữ nguyên |

**Thứ tự.** Hai giám sát đề nghị ZL-3 trước hàng này, vì ZL-3 đổi luật ai thấy cuộc nào; chủ kho đổi được. Theo lối b của Hỏi-5, hàng này chờ cả ZL-2 và ZL-4. Lối a chỉ chờ ZL-2: chủ nhà chưa từng nhắn thì ngăn chỉ nói «Chủ nhà chưa nhắn tới Zalo của sàn lần nào.» và còn «Gọi»; khi ZL-4 vào phải dựng lại ruột ngăn
cho hàng thứ hai của bảng ở AC-2 và mở khoá tin đầu.

**Hàng này mở một khoá ZL-2 đã đặt.** ZL-2 không cho sàn nhắn trước, và chủ kho đã duyệt như vậy. Hàng này cho gửi tin đầu tiên khi, và chỉ khi, **lần tìm gần nhất báo chủ nhà là bạn** với số Zalo hiện nay của sàn, số của chủ nhà chưa đổi từ lần tìm ấy, và người bấm đang giữ căn của chủ nhà ấy. Hộp thư theo cùng
luật. Mọi trường hợp khác vẫn bị cơ sở dữ liệu từ chối.

**Lượt tìm.** Cả sàn có 100 lượt tìm và 20 lời mời một ngày. Mở ngăn và gửi tin không tốn lượt. Mỗi lần bấm «Tìm trên Zalo» tốn một lượt. Đã biết là bạn thì không có nút tìm, trừ khi đang khoá sau khi gộp. Chưa là bạn hay đã mời thì **tìm lại được**, vì Zalo không báo khi chủ nhà đồng ý: họ nhận lời rồi, Đầu chủ tìm lại một lần thì ô viết mở ra. Tìm lại không phải mời lại.

## Criteria

- **AC-1 — «Nhắn» đứng cạnh nút đang có.** (cross-layer) Given D có việc ở cả hai khung · When Zalo của S lần lượt: đã nối, mất kết nối, hết
  phiên, chưa nối, đã ngắt; một căn không có chủ nhà nào có số · Then ba trạng thái đầu: mỗi dòng có chủ nhà có số có đúng một
  «Nhắn», nút đang có («Gọi» trên điện thoại, «Ghi cuộc gọi» trên máy tính) giữ chỗ, chữ và việc như trước; hai trạng thái sau:
  Hôm nay không có dấu vết nào của Zalo ngoài dấu của việc đã nhắn; căn không có số thì không có «Nhắn». Bài kiểm của hàng 14 và
  của khung «Hỏi lại hàng chờ» xanh, chỉ sửa chỗ nói «đúng một nút mỗi dòng».
- **AC-2 — Mở đúng người, đúng tình trạng.** (cross-layer) Given D bấm «Nhắn» ở C · When A ở từng ô của bảng dưới; C có hai chủ nhà có số · Then ngăn có đúng ruột
  của ô ấy; ô viết kèm các tin gần nhất nếu có; tin đầu tiên gửi cho người bạn chưa nhắn bao giờ thì mở cuộc với A; hai chủ nhà thì chọn một, đổi người thì đổi tin và chữ điền
  sẵn không lẫn. Mở ngăn không tự tra số, không tự mời, không gửi gì. Tin đầu tiên đặt thẳng ở cơ sở dữ liệu cho người chưa là bạn, đã mời, chưa tìm, không rõ quan hệ, hay bởi người không giữ căn thì bị từ chối; là bạn với số Zalo cũ của sàn, số của A đổi sau lần tìm, hay A chỉ là bạn với Zalo của sàn khác thì cũng vậy. A nhận lời mời rồi D tìm lại thì ô viết
  mở ra và gửi được. A đã huỷ kết bạn từ lần tìm trước và Zalo từ chối thì tin «Chưa đi», chữ còn nguyên, ngăn có «Tìm trên Zalo».

  | | Là bạn | Chưa là bạn | Đã mời | Chưa tìm hay không rõ | Không có Zalo |
  | --- | --- | --- | --- | --- | --- |
  | Chủ nhà đã từng nhắn tới sàn | ô viết | ô viết, như Hộp thư | ô viết, như Hộp thư | ô viết, như Hộp thư | không xảy ra |
  | Chưa từng nhắn tới (kể cả có cuộc trống) | ô viết | «Chưa kết bạn với Zalo của sàn.», «Kết bạn», «Tìm trên Zalo» | «Đã mời kết bạn 24/12 · [Tên]», «Tìm trên Zalo»; 30 ngày không có nút mời | «Tìm trên Zalo», một lần bấm tra một số | câu không có Zalo |

  Cuộc gắn bằng số tự khai mà chưa kiểm (ZL-3) không tính là đã nhắn: ngăn ở ô «Chưa tìm». Liên hệ vừa gộp mà còn bị khoá gửi (AC-7 của ZL-3) thì ngăn nói đúng lý do ấy, kèm nút tìm nếu còn số để tìm, kể cả khi dấu «đã là bạn» theo sang: không có ô viết, tin đầu tiên đặt thẳng ở cơ sở dữ liệu thì bị từ chối. Cuộc đang mở nhờ một số vào sổ sau tin đầu tiên (AC-7 của ZL-3) thì trên ô viết của ngăn có cùng câu nhắc như Hộp thư, tới khi sàn gửi tin đầu tiên sau lần tìm ấy. «Đã từng nhắn» chỉ tính với số hiện nay của chủ nhà và số Zalo hiện nay của sàn. Số của liên hệ vừa đổi, hay sàn vừa đổi số Zalo, thì ngăn về ô «Chưa tìm»: tin cũ vẫn đọc được, chưa gửi được.

  Ba chuyện của sàn đè lên bảng, câu và luật nút lấy đúng của ZL-4 (AC-2 tới AC-5 ở đó): hết 100 lượt tìm trong ngày thì chỗ «Tìm trên Zalo» là «Hôm nay sàn đã hết lượt tìm trên Zalo.»; hết 20 lời mời thì chỗ «Kết bạn» là «Hôm nay sàn đã hết lượt mời kết bạn.»;
  hết phiên thì chỗ mọi nút của Zalo là câu nhờ Quản trị sàn quét lại mã. Lời mời không rõ kết cục thì «Chưa rõ lời mời đã đi chưa.» và «Tìm trên Zalo»; người Zalo đang gắn liên hệ khác thì câu nhờ Trưởng nhóm gộp. Ở mọi ca vẫn còn nút gọi của dòng việc.
- **AC-3 — Câu điền sẵn đúng căn, đúng việc, sửa được.** Given ngăn có ô viết · When việc là giá giữ lâu, chưa từng xác nhận giá,
  Đang giao dịch, Tạm ngừng; căn bán, căn cho thuê; căn chưa có giá · Then ô viết có đúng câu của bảng đã chọn ở Hỏi-2, với mã
  căn, giá chào của chính C; sửa được từng chữ. Chữ điền sẵn chỉ dựng từ tên sàn, mã căn, giá chào và loại giao dịch: giá chốt,
  giá sàn chủ nhà cho, ghi chú cuộc gọi, số ngày giữ giá, tên D và tên chủ nhà không bao giờ có. Xoá hết chữ thì bấm «Gửi» không
  gửi gì và màn nói thiếu gì. Đóng ngăn khi chữ đã sửa thì hỏi trước khi bỏ; chưa sửa thì đóng luôn.
- **AC-4 — Một lần bấm «Gửi», một tin, một chủ nhà (SP-3).** (cross-layer) Given ngăn đang mở với chữ đã sửa · When D bấm «Gửi»; bấm hai lần liền;
  trình duyệt gọi lại đúng lần gửi ấy; bấm Enter trong ô viết; chỉ mở rồi đóng ngăn; để Hôm nay mở 10 phút; gọi thẳng cửa với hai
  người nhận, hai căn, hay một căn mà A không đứng tên · Then hai ca đầu và lần gọi lại: Zalo giả nhận đúng một lời gọi, tới đúng
  A, đúng từng chữ, không kèm tên D; Enter chỉ xuống dòng; ba ca sau có 0 lời gọi, ca gọi thẳng bị từ chối. Tin nhớ nó hỏi về căn
  C. Cả màn không có ô chọn nhiều dòng hay nút hỏi nhiều chủ nhà.
- **AC-5 — Đã nhắn thì việc vẫn ở lại.** (cross-layer) Given D vừa nhắn A về C · When tin đã chuyển; tải lại trang; hôm sau; D hỏi lại A lần nữa; D ghi kết quả cuộc gọi; D ghi
  «Không nghe máy»; C quay lại danh sách ở lượt sau; C chuyển sang Đầu chủ E · Then C ở nguyên khung, mang dấu của Hỏi-3 kèm giờ của lần hỏi gần nhất đã chuyển, xếp dưới các việc chưa
  nhắn; «Hàng tươi» và «Hàng chờ đã hỏi» không đổi vì nhắn; ghi kết quả thì C rời khung như hôm nay; «Không nghe máy» thì dấu còn; lượt sau không còn dấu cũ; E thấy cùng dấu, D hết thấy.
- **AC-6 — Câu trả lời hiện ở chính việc ấy và trong Hộp thư.** (cross-layer) Given C mang dấu đã nhắn · When A trả lời; trả lời hai tin; gửi ảnh; C có hai chủ nhà, D hỏi A rồi hỏi
  người kia, và A trả lời; A đã trả lời rồi lần hỏi sau của D không đi được; A có hai căn D cùng đã hỏi; A nhắn một tin trước lúc D hỏi · Then trong 60 giây, không tải lại trang, C lên đầu
  khung với «Chủ nhà đã trả lời» và tin mới nhất trên một dòng; mở ngăn thấy đủ các tin, và Hộp thư có đúng những tin ấy; ảnh thành câu báo của Hộp thư; bất kỳ chủ nhà nào được hỏi trong lượt mà trả
  lời thì dòng là đã trả lời kèm tên người ấy, và lần hỏi sau bị lỗi không che mất, miễn là người ấy còn là chủ của căn: không còn là chủ
  thì Hôm nay không ghi tên nữa, tin vẫn nằm trong Hộp thư; hai căn cùng hỏi thì cả hai hiện câu trả lời và ngăn nói Zalo không cho biết tin ấy về căn nào; tin có trước lúc hỏi
  không tính là trả lời. Câu trả lời không tự ghi giá, trạng thái hay lần xác nhận nào.
- **AC-7 — Không đi thì nói rõ ở chính việc ấy.** (cross-layer) Given D vừa bấm «Gửi» · When Zalo từ chối; Zalo của sàn đang mất kết nối; hết phiên; kết cục không rõ; máy của D mất mạng trước khi lần gửi
  tới máy chủ; mất mạng sau khi đã tới; D mất căn C trước khi tin đi; D bấm «Gửi lại» ở Hộp thư · Then ba ca đầu dòng ghi «Chưa đi», ca kế «Chưa rõ tin đã đi chưa», không ghi đã nhắn và không xếp xuống dưới; mở ngăn thấy
  lý do và chữ còn nguyên; mất kết nối và hết phiên thì chỗ nút «Gửi» là câu nói lý do. Chưa tới máy chủ: chữ còn nguyên, 0 tin. Đã tới: ghi «Chưa rõ tin đã đi chưa», có mạng lại thì theo kết cục thật, bấm lại vẫn là lần gửi ấy.
  Mất căn: việc rời Hôm nay của D kèm một câu báo tin chưa đi vì không còn giữ căn, E thấy C như chưa nhắn. Chỉ người đang giữ C lúc bấm mới gửi lại được tin ấy ở Hộp thư; tin mới vẫn nhớ căn C và dấu ở Hôm nay của người ấy theo tin mới. Ai khác đọc được cuộc, kể cả D khi C đã sang E mà D còn giữ căn khác của A, thì chỗ nút là «Tin này hỏi về căn của [Tên] E. Để [Tên] E gửi lại.», nêu tên người đang giữ; C chưa ai giữ thì là «Căn này chưa có ai giữ. Nhận căn rồi gửi lại.». Nhờ vậy chủ nhà không bị hỏi hai lần. Không ca nào tự gửi lại.
- **AC-8 — Đúng người, đúng sàn (SP-1).** (cross-layer) Given bốn vai của S, Đầu chủ E không giữ C, và Đầu chủ của sàn khác · When từng người mở Hôm nay,
  gọi từng cửa mới, đọc và ghi chỗ nhớ «hỏi về căn nào» dưới vai API · Then chỉ D gửi được từ Hôm nay và thấy dấu, câu trả lời của C ở Hôm nay; E và ba
  vai kia bị cửa gửi và cửa đọc của Hôm nay từ chối; tin và chỗ nhớ căn nằm trong cuộc trò chuyện thì đọc được đúng bằng ai đọc được cuộc ấy theo luật chung (sau ZL-3: thêm Trưởng nhóm, Quản trị sàn, người được giao), không ai ghi được ngoài D; người sàn khác không thấy và không đổi được gì, kể cả khi gửi mã căn, mã cuộc của S. Hàng
  này không thêm quyền cho vai nào.
- **AC-9 — Phần nội bộ và dữ liệu cá nhân (SP-4).** (cross-layer) Given chuỗi đánh dấu ở câu hỏi, câu trả lời, giá chốt, giá sàn của C · When chạy trọn vòng, kể cả
  nhánh lỗi; tạo link khách cho C; Trưởng nhóm xoá dữ liệu cá nhân của A · Then dữ liệu trang khách, chữ chép và nhật ký có 0 lần
  thấy chuỗi; Hôm nay không nhận số đầy đủ của A trước khi D bấm mở số; xoá xong thì câu hỏi, câu trả lời và dấu của A không còn
  đọc được ở Hôm nay.
- **AC-10 — Hộp thư biết việc kế, và mở được từ hồ sơ.** (cross-layer) Given D có ba cuộc: chủ của C, chủ của căn ở «Hỏi lại hàng chờ», chủ không có
  việc · When D mở Hộp thư; bấm «Lọc» rồi chọn từng việc; mở cuộc của A; ghi kết quả cuộc gọi của C rồi quay lại; bấm «Mở Hộp thư» ở hồ sơ
  căn C và hồ sơ liên hệ A · Then hai dòng đầu ghi đúng tên việc và mã căn, dòng thứ ba không ghi gì; lọc ra đúng cuộc có việc ấy,
  nút ghi tên việc đang lọc, không kèm số nào; cột căn có dòng «Việc kế» khớp Hôm nay; ghi xong thì việc kế mất; hai nút mở đúng cuộc của A. Nút «Mở Hộp thư» ở hồ sơ có với
  người giữ căn của A và, khi ZL-3 đã vào, với Trưởng nhóm; Quản trị sàn và người được giao vào từ mục «Hộp thư», không có nút ở hồ sơ. Việc kế trên dòng, nút «Lọc» và dòng «Việc kế» chỉ người giữ căn thấy, cho căn mình giữ; Trưởng nhóm, Quản trị sàn và người được giao mở cùng cuộc thì không thấy phần nào trong ba phần ấy. Người không đọc được, sàn chưa nối Zalo và chủ nhà chưa có cuộc nào thì không có.
- **AC-11 — Bốn khổ, trạng thái, sáng tối, mô hình.** Given Hôm nay, phần việc kế của Hộp thư và nút «Mở Hộp thư» ở hai hồ sơ, trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi
  trạng thái của bảng trạng thái hiện đúng câu viết trước, không cuộn ngang, không vi phạm axe; dáng theo lối chọn ở Hỏi-1; mở,
  sửa, gửi, đóng làm được trọn bằng bàn phím và tiêu điểm về đúng nút. Mỗi nút chạm được ở điện thoại. Nhãn, mô-đun, quan hệ, sổ
  màn, khuôn Trang chủ và trang quyết định khai đủ; `make ontology` xanh.
- **AC-12 — Zalo thật.** (cross-layer) Given số Zalo thử của sàn và một số đóng vai chủ nhà đã là bạn mà **hai số chưa từng nhắn nhau**, sản phẩm chạy tại máy từ bản đang chấm · When chủ kho bấm «Nhắn» ở một việc, sửa
  chữ, bấm «Gửi»; số kia trả lời · Then người cầm máy xác nhận trước đó chưa có tin nào, rồi nhận đúng một tin đúng chữ; dấu và câu trả lời hiện ở chính việc ấy trong 60 giây và trong Hộp thư. Nhật ký thử chỉ có tên bước, giờ,
  nguồn, commit. **Sửa ngày 27/12:** người dùng chấm lần thử 22:07 là đạt, dù lúc kết bạn hai số đã có lời chào hay nhãn dán. Chủ kho:
  «Tôi chấp nhận kết quả không test lại nữa», rồi «Nên ghi vào là người dùng chấm đạt». Vì vậy, cho riêng lần ấy, bỏ điều kiện «chưa từng nhắn
  nhau» và lời xác nhận «trước đó chưa có tin nào». Các vế khác giữ nguyên. **Sửa ngày 28/12:** sau lần thử, mã Hộp thư đổi ở ca căn đã xoá
  khỏi kho. Chủ kho: «Giữ kết quả thử Zalo thật tối 27/12 cho bản đã sửa, đồng ý sửa phép E12 để nhận lời này». Lời ấy chỉ nhận sáu tệp, đúng
  từng byte, ghi ở `evidence/thu-that-chap-nhan.jsonl`; tệp nào đổi thêm thì E12 đỏ lại. Chưa ai thử bản đã sửa với Zalo thật.

## Coverage

Quét bằng morphological-scan (preset entity-feature cho tin hỏi, test-matrix cho tình trạng chủ nhà và quyền).

- Trục khung việc × lý do: giá giữ lâu | chưa từng xác nhận | Đang giao dịch | Tạm ngừng → AC-1, AC-3 ×4.
- Trục trạng thái Zalo của sàn: đã nối | mất kết nối | hết phiên | chưa nối | đã ngắt → AC-1 ×5, AC-7 ×2.
- Trục tình trạng chủ nhà: (đã nhắn tới | chưa) × (bạn | chưa là bạn | đã mời | chưa tìm | không có Zalo) → AC-2, bảng chín ô.
- Trục chuyện của sàn đè lên: còn lượt | hết lượt tìm | hết lượt mời | hết phiên | lời mời không rõ | gắn liên hệ khác | số vừa đổi | sàn đổi số Zalo → AC-2 ×8.
- Trục tin đầu tiên × lớp: (bạn | chưa là bạn | đã mời | chưa tìm | không rõ | không giữ căn | bạn với số Zalo cũ của sàn | số vừa đổi | bạn với Zalo sàn khác) × (cửa, cơ sở dữ liệu) → AC-2.
- Trục quan hệ đổi sau lần tìm: nhận lời mời | huỷ kết bạn → AC-2 ×2.
- Trục số chủ nhà và số lần hỏi: không có số | một | hai chủ nhà | hỏi lại | gửi lại ở Hộp thư → AC-1 | AC-2 | AC-6 | AC-5 | AC-7.
- Trục vòng đời của một lần hỏi: soạn | đang đi | đã chuyển | chưa đi | chưa rõ | được trả lời | đóng bằng kết quả gọi | lượt sau →
  AC-3 | AC-4 | AC-5 | AC-7 ×2 | AC-6 | AC-5 ×2.
- Trục cách gửi sai: bấm đôi | gọi lại | Enter | để yên | nhiều người | sai căn → AC-4 ×6.
- Trục vai × lớp: 4 vai, Đầu chủ khác, sàn khác × (màn, cửa, dữ liệu) → AC-8.
- Trục chỗ dữ liệu có thể lộ: trang khách | chữ chép | nhật ký | câu điền sẵn | màn của người khác → AC-9 ×3 | AC-3 | AC-8.
- Trục đường nối với Hộp thư: việc kế trên dòng | lọc | cột căn | từ hồ sơ căn | từ hồ sơ liên hệ → AC-10 ×5.
- Trục khổ × sáng tối × trạng thái → AC-11.
- Trục Zalo: giả | thật → AC-2–AC-7 | AC-12. [CE chưa kiểm chứng: Zalo giả nhận tin đầu tiên gửi cho một người bạn chưa nhắn bao
  giờ là đoán từ thư viện; chưa đối chứng ở Zalo thật: lần thử ngày 27/12 có lời chào hay nhãn dán từ trước]

## Đường đo

Ngưỡng SỐNG của ô cơ hội (máy đề xuất từ câu «đạt khi» của hàng), mỗi vế một nguồn số:

- «Nhắn» cạnh «Gọi», chưa nối thì không có: AC-1. Câu điền sẵn sửa được: AC-3. Mỗi tin một lần bấm, không hỏi nhiều người: AC-4.
- Câu trả lời ở chính việc ấy và trong Hộp thư: AC-6, đối chứng AC-12. Dấu đã nhắn, việc không tự biến mất: AC-5.
- Chưa là bạn thì sang lối kết bạn: AC-2. Khác câu của lộ trình ở một chỗ: chủ nhà đã tự nhắn tới sàn thì nhắn được dù chưa là bạn, vì Hộp thư đã duyệt cho trả lời
  người ấy.
- Dùng thật có đỡ việc không: hai tuần sau khi lên bản chính, đếm từ chính các tin có gắn căn: số câu hỏi, và số câu được trả lời
  trong 24 giờ. Máy đọc hai con số ấy ghi vào ô cơ hội; chưa có thì chưa kết luận SỐNG. Hai con số ấy để theo dõi, chưa có mức đạt nào được đặt.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| today | được — nhắn, đọc trả lời ở việc của căn mình giữ (AC-1–AC-7) | chặn — không có danh sách việc, cửa gửi từ chối (AC-8) | chặn — không có danh sách việc, cửa gửi từ chối (AC-8) | chặn — không có danh sách việc, cửa gửi từ chối (AC-8) |
| inventory | được — hồ sơ căn mình giữ có «Mở Hộp thư» (AC-10) | được — như cũ, không có nút ấy (AC-10) | được — có «Mở Hộp thư» khi ZL-3 đã vào (AC-10) | được — như cũ, không có nút ấy (AC-10) |
| contacts | được — hồ sơ chủ nhà của căn mình giữ có «Mở Hộp thư» (AC-10) | được — như cũ, không có nút ấy (AC-10) | được — có «Mở Hộp thư» khi ZL-3 đã vào (AC-10) | chặn — «Không đủ quyền» như hiện nay (AC-10) |
| inbox | được — việc kế, lọc, cột căn (AC-10) | chặn — «Không đủ quyền» (AC-10) | được — vào theo quyền của ZL-3, không có việc kế, «Lọc» và dòng «Việc kế» (AC-10) | được — vào theo quyền của ZL-3, không có việc kế, «Lọc» và dòng «Việc kế» (AC-10) |

Màn Hộp thư do ZL-2 khai trong sổ màn, nên hồ sơ này đứng trên nhánh của ZL-2 tới khi ZL-2 vào nhánh chính. Người được giao cuộc cũng vào theo quyền của ZL-3,
không có việc kế. Đây là lối chặt nhất khớp lời đã duyệt: việc kế là danh sách Hôm nay của người giữ căn, mà AC-8 không cho vai khác đọc Hôm nay.

## Out of scope

- Đọc câu trả lời thành giá hay kết quả cuộc gọi, kể cả gợi ý: ZL-6.
- Hỏi nhiều chủ nhà một lần, nhắc lại tự động, hẹn giờ gửi (SP-3).
- Câu mẫu riêng của từng sàn, chèn ảnh hay thẻ căn vào tin: hàng sau.
- «Nhắn» ở Bảng hàng; nhắn khách.
- Trưởng nhóm, Quản trị sàn nhắn thay Đầu chủ: ZL-3 mở Hộp thư cho hai vai ấy, Hôm nay vẫn là danh sách của người giữ căn.
- Tin viết mới ở Hộp thư không mang dấu ở Hôm nay: máy không biết tin ấy về căn nào. «Gửi lại» một tin đi từ Hôm nay thì có (AC-7).
- Báo có câu trả lời khi người dùng không mở sản phẩm.
- Tự biết khi chủ nhà nhận lời mời hay huỷ kết bạn: Zalo không báo, người phải bấm «Tìm trên Zalo». Trưởng nhóm và người được giao gửi tin đầu tiên: chưa cho ở bản này.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Tiêu chí viết theo lối khuyên. Chủ kho chọn khác thì máy sửa trước khi dựng: Hỏi-1 lối B, C đổi AC-1, AC-11; Hỏi-2 đổi bảng câu của
  AC-3; Hỏi-3 đổi chữ ở AC-5; Hỏi-4 đổi dáng ở AC-10; Hỏi-5 lối a bỏ hàng thứ hai của bảng ở AC-2 và đổi AC-12; Hỏi-6 đổi ca hai căn ở AC-6.
- Một migration mới (thêm chỗ nhớ «về căn nào» vào tin, và cho đặt tin đầu tiên với người đã là bạn) và một trang quyết định
  (`workspace` đứng trên `messaging`). Số xin giám sát lúc viết mã.
- **Bài của ZL-2 phải giữ xanh nguyên văn** (đọc tại `89ab9feb1`): hàng này chỉ thêm ca «là bạn» bên cạnh ca «chưa từng nhắn», không nới ca ấy.
  - `tests/db/hop-thu-api.db.test.ts`: bài «an owner already found costs no lookup, and nothing can be sent before they write» và hai bài đổi số ngay sau nó. Dữ liệu mẫu `FOUND` không được mặc định là đã là bạn.
  - `src/modules/messaging/conversation.test.ts`, bài `sendBlock`: «là bạn» là một đầu vào thêm, vắng thì coi như chưa là bạn.
  - `src/modules/messaging/ui/inbox/`: các ca `never-wrote` ở `copy.test.ts`, `conversation-list.test.tsx`, `inbox-screen.test.tsx`.
- Đường nền hạ tầng chưa chạy: phiên soạn phạm vi không có khe máy. Chạy trước khi viết mã, trên nhánh đã có ZL-2 và ZL-4.
- Việc của chủ kho trước Cổng Bằng chứng: một lần thử thật khoảng 5 phút (AC-12), với số Zalo thử của sàn và **một số
  chưa từng nhắn với số ấy**; số chủ nhà đã dùng ở lần thử của ZL-2 không dùng lại được. Đã làm 27/12, với điều kiện đổi như ở AC-12.
- **Giới hạn đã biết**, đưa lên thẻ Cổng Bằng chứng:
  - Căn cho thuê: bảng căn chưa ghi được căn nào là cho thuê, nên câu điền sẵn (AC-3) luôn hỏi theo căn bán. Đầu chủ tự sửa trước khi
    gửi. Chủ kho nhận ngày 26/12: «Nhận, ghi giới hạn». Các câu cho thuê đo ở lớp luật (E3).
  - Bài trên trình duyệt đếm lời gọi sau khi mọi việc của sàn đã kết thúc trong cơ sở dữ liệu. Nếu chính dịch vụ Zalo gọi hai lần cho
    một việc và lần hai đi sau lúc ấy, các bài của hàng này không thấy.
  - Bấm «Gửi» mà câu trả lời bị mất, rồi tải lại trang: mã của lần bấm mất theo trang, nên bấm lại là một tin mới. Màn dặn xem cuộc trò
    chuyện trước khi gửi. Hàng ZL-7 sửa.
  - Lượt thử Zalo thật không thành cũ khi migration từ 080 trở đi, hay ba tệp dùng chung (`playwright.db.config.ts`, `hop-thu-san.ts`,
    `zalo-san.ts`) đổi: hàng nào đổi đường gửi thì hàng ấy có lượt thử thật riêng.
  - Chủ nhà đổi hẳn số và sàn đã tìm ra họ ở số mới: câu họ trả lời ở số cũ thôi hiện ở Hôm nay, dòng ghi «chờ trả lời». Máy không phân
    biệt được số cũ với số ghi nhầm, nên nghiêng về phía không nhận nhầm lời người lạ. Tin vẫn còn trong Hộp thư.
  - Sửa số của một chủ nhà tới lần thứ hai, khi người từng bị hỏi nhầm còn đứng cùng: chủ nhà thật có thể bị coi là chưa chắc cho tới khi
    tìm lại. Màn khoá gửi và có nút tìm.
  - Hai người cùng chắc là của một chủ nhà ở một số Zalo của sàn: ngăn hỏi mở người là bạn, hồ sơ mở người nhắn sau cùng.
- **Giới hạn thêm sau Cổng 1, chủ kho xem trên thẻ** (thêm ngày 27/12; không đổi tiêu chí nào, không đổi phần đã duyệt):
  - Người đang giữ căn mở Hôm nay thì dịch vụ Zalo hỏi máy chủ của mình 60 lần mỗi phút thay vì 12, trong 60 giây; còn câu hỏi đang theo
    dõi thì kéo dài suốt lúc màn mở. Có cả ở sàn chưa nối Zalo. Không thêm lời gọi nào sang Zalo. Chưa đo tải.
  - Chủ nhà có hai số ra hai người Zalo mà chỉ một người là bạn: ngăn hỏi gửi được, còn Hộp thư có thể nói chưa nhắn được, tới khi tin đầu
    đi.
  - Đang lưu chủ nhà mà bấm «Mở Hộp thư» thì không có câu hỏi nào. Lần lưu ấy hỏng sau khi đã rời trang thì có lời báo, nhưng chữ vừa gõ
    mất.
  - Đồng nghiệp vừa sửa số của chủ nhà: câu của lần tìm cũ có thể còn hiện tới lần bấm sau. Chỉ đọc mã, chưa đo.
  - Sàn vừa đổi tài khoản Zalo: câu tìm của tài khoản trước còn ở cuộc đang đóng. Chỉ đọc mã, chưa đo.
  - Hỏi lại lần hai trong cùng lượt mà tin không đi: dòng ở Hôm nay vẫn ghi giờ của lần đầu đã chuyển. Mở ngăn mới thấy lần hai chưa đi.
  - Hai người cùng chắc là của một chủ nhà: ngăn hỏi giữ người đã chọn lúc mở tới khi đóng, trừ khi người bấm tìm lại
    trên Zalo mà cuộc ấy vẫn khoá: khi đó ngăn sang người kia, chữ cũ còn trong ô. Tin luôn đi đúng cuộc đang hiện. Người kia nhắn
    tới giữa chừng thì ngăn không báo. Cuộc đang hiện bị khoá giữa chừng thì ô gửi đóng, chữ còn đó để chép, và ngăn không nói là còn
    người kia. Đóng rồi mở lại thì ngăn sang người còn nhắn được; riêng khi
    số của chủ nhà vừa đổi thì cả hai cuộc cùng khoá tới khi tìm lại.
  - Nói rõ thêm về câu trả lời bị mất khi gửi: chỉ khi hết phiên đăng nhập màn mới dặn xem cuộc trò chuyện. Còn đăng nhập thì màn ghi «bấm
    lại vẫn chỉ tính một lần», câu ấy hết đúng khi trang đã tải lại, kể cả khi điện thoại tự nạp lại.
  - Mất câu trả lời, đóng ngăn, mở lại ở người kia của cùng chủ nhà: nếu lần đọc sau thấy tin đã lưu thì chữ rời ô và dấu ở dòng căn đổi,
    nhưng ngăn không nói tin nằm ở cuộc khác. Bấm lại trước lần đọc ấy thì màn nói rõ.
  - Lần hỏi trước tới một người không đi, mở lại ngăn thấy người kia: ô có chữ cũ và nút «Gửi lại», bấm thì tin tới người đang hiện. Lời báo
    «chưa đi» đọc theo chủ nhà, không theo từng người.
  - Mất mạng đúng lúc đọc lại sau khi tìm trên Zalo: ngăn có thể sang người kia dù cuộc đang giữ vừa mở lại. Tin vẫn tới người đang hiện.
  - Màn rộng 768 điểm (máy tính bảng dựng đứng): căn mang nhãn «Chưa từng xác nhận giá» mà chủ nhà trả lời dài thì hai nút của căn ấy ở
    Hôm nay xuống dòng dưới. Vẫn bấm được, không mất chữ. AC-11 đo ở 360, 414, 1024, 1440.
  - Điện thoại xoay ngang, màn thấp khoảng 375 điểm: ngăn «Nhắn» luôn hiện đang nhắn cho ai, nhưng có thể phải cuộn trong ngăn mới thấy nút
    «Gửi» hay tên chủ nhà thứ hai. Máy còn đặt chữ to gấp đôi thì tiêu đề ngăn bị khuất, ô viết và «Gửi» vẫn tới được.
  - Hôm nay trên điện thoại: gửi xong, dòng của căn ấy tự chuyển xuống dưới khi máy biết tin đã tới. Chạm «Gọi» đúng lúc ấy có thể trúng
    căn kế bên và mở nhầm cuộc gọi cho chủ căn khác; không có tin nào bị gửi. Chỉ đọc mã, chưa đo.
  - Trang cài đặt Zalo của sàn: nút xác nhận «Ngắt» chưa giữ lại 0,6 giây như các nút gửi, nên chạm hai lần liền có thể ngắt kết nối ngay.
    Nối lại bằng cách quét mã. Chỉ đọc mã, chưa đo.
  - Hồ sơ căn trên điện thoại rộng 360 điểm: mã căn ở đầu hồ sơ bị rút, như «SA5 12.…», vì nhường chỗ cho năm nút. Có từ trước hàng này,
    không sửa ở đây.
  - Tin đầu tiên gửi cho một người bạn chưa nhắn bao giờ: chưa thử trên Zalo thật, chỉ đo bằng Zalo giả. Lần thử 27/12 có lời chào hay nhãn dán từ
    lúc kết bạn, nên chỉ chứng minh phần gửi, nhận đúng một tin và câu trả lời hiện về. Bước `never-wrote-before` trong nhật ký là lời bấm trên màn,
    sau đó chủ kho nói «Có gửi». E12 đọc nhật ký ấy nên không thấy điều này. Zalo từ chối thì dòng ghi «Chưa đi» (đo bằng Zalo giả).
  - `expected` của E12 viết «tại đúng commit đang chấm»; bộ đọc nhận nhật ký của commit trước, miễn là không tệp nào trong danh sách của
    `rang/doc-thu-that.mjs` đổi từ đó tới bản đang chấm.
  - Trang riêng của khách chưa có trong kho: AC-9 đo link khách, danh sách link và chữ chép. Hàng làm trang ấy phải đo.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-28:
  - Ngoài-1: nếu sau này một màn bị lỗi với người không được xem, thay vì từ chối đúng cách, bài kiểm trên trình duyệt có thể không báo. Hai
    cửa của Hôm nay đã có bài kiểm khác giữ.
  - Ngoài-3: căn đã xoá khỏi kho thì mã căn vẫn đọc được trong chữ của câu hỏi đã gửi, với người vốn được đọc cuộc trò chuyện ấy.
