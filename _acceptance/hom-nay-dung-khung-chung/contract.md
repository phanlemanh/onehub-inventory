---
schema_version: 1
feature: "Đầu chủ ghi cuộc gọi và nhắn chủ nhà từ Hôm nay trong đúng khung hồ sơ căn của cả ứng dụng, và mọi cuộc gọi vào lịch sử của căn"
slug: hom-nay-dung-khung-chung
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [today, inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-27
design_doc: _acceptance/hom-nay-dung-khung-chung/design.md
---

# Acceptance Contract: hom-nay-dung-khung-chung

## Context

Quyết định 0024 (chủ kho, 12/11/2026) chọn **một** khung hồ sơ cho cả ứng dụng: khung nổi bên phải, không lớp mờ, danh sách bên
trái vẫn dùng được, không chồng hai ngăn. Trang ấy nêu tên màn Hôm nay và ghi «không màn nào dựng ngăn riêng».

Ngày 09/12, hàng 14 dựng Hôm nay với một ngăn riêng bên phải, có lớp mờ, qua một lần giám sát duyệt thay (sổ `hom-nay`, dòng
G-0912-50). Lần duyệt ấy không nhắc tới 0024. Hàng 14a, DT-2, DT-3 và ZL-5 dựng tiếp trên ngăn đó. Kết quả: cùng việc «ghi cuộc
gọi» có hai dáng, hai bộ kết quả và hai chỗ lưu; ghi ở Hôm nay thì lịch sử của căn không có cuộc gọi nào.

Hàng này đưa mã về đúng 0024, không đặt hướng mới. Lời chủ kho, nguyên văn, ngày 27/12/2026:

- 23:34, ở phiên soạn hàng này: «Soát và sửa gốc dọn dẹp tránh tái phát bỏ các quyết định đã lỗi thời. Nếu không sửa thì các hạng
  mục khác đằng sau sẽ trễ hạn. nên rà và sửa.»
- 23:35 và 23:37, ở phiên giám sát, do giám sát chuyển lại: «Đưa Hôm nay về khung chung», rồi «các quyết định không có gì thay đổi,
  chỉ là điều chỉnh lại sai lệch về đúng nên nhiệm vụ của bạn là sắp xếp và điều chỉnh đúng về khung chung. Không cần duyệt lại.»

Hợp đồng qua Cổng Phạm vi theo chính các lời ấy, mang ngày 27/12: chủ kho nói «Không cần duyệt lại» nên không có thẻ mới. Lời nói lúc
23:37:37, trước khi hợp đồng này viết xong; giám sát cho đổi trạng thái sau khi Soát, một phiên không dự phần soạn, đọc và gật nội dung
(28/12, 06:02). Người ghi `approved` là phiên soạn. Đây không phải chữ ký bằng chứng: Cổng Bằng chứng vẫn chờ chủ kho.

Theo giám sát, lời ấy phủ bốn việc: «Ghi cuộc gọi» ở Hôm nay mở hồ sơ căn ở chế độ gọi, bỏ ngăn riêng; ô nhắn về khung chung; cuộc gọi vào
lịch sử của căn, cả «Không nghe máy»; rào chặn ngăn riêng. Mười chỗ dưới đây **không** nằm trong lời ngày 27/12. Phiên soạn và giám sát quyết
lúc làm. Bốn chỗ cuối đã có lời riêng của chủ kho, hỏi trước vòng chấm vì trả lời khác thì phải đổi mã; nguyên văn ở từng chỗ. Sáu chỗ
còn lại thì thẻ Cổng Bằng chứng nêu từng chỗ để chủ kho xét:

- đang gõ mà rời trang (thanh bên, ô tìm, menu tài khoản, nút Lùi) thì hỏi trước, ở cả Hôm nay và Bảng hàng (AC-4);
- ngăn đáy của điện thoại thêm ba kết quả: Chủ tạm ngừng, Chủ đổi ý, Đã nói chuyện (AC-7);
- Bảng hàng ở vùng dưới 800 ghi cuộc gọi trong khung, hết ngăn phải thứ hai (AC-8);
- từ Hôm nay nay xem được chủ nhà và ảnh của căn, đúng quyền của chính người ấy ở Bảng hàng (AC-9). Đây là quyền xem;
- trang Hôm nay mang theo hồ sơ của các căn trong danh sách nên nặng thêm (con số ở mục Notes);
- ở khung rộng 320, hai nút «Bao phí» và «Không bao phí» của phần tính giá xuống dòng khi chữ không vừa, nên cao thêm khoảng 15 điểm ảnh.
  Đổi ở cả Bảng hàng; từ khung 400 trở lên và ở điện thoại không nút nào đổi chiều cao (AC-12);
- nút lưu ở máy tính đo từ 28 điểm ảnh, không còn đòi 44 ở cửa sổ 1024; nút của câu hỏi giá ở 1024 và 1440 cũng vậy (`bai-cu-phai-doi.md`).
  Câu hỏi gửi chủ kho, kèm ảnh cỡ 1440: «Thôi» và «Lưu cuộc gọi» cao 32, nút xác nhận giá cao 28, trước cao 44. **Chủ kho đồng ý lúc 12:12:25 ngày 28/12**,
  nguyên văn: «Khung chung, cỡ nút trên máy tính: giữ như nay»;
- câu hỏi giá lệch xa, ở máy tính: nút xác nhận đứng ở mép trái, ngay dưới câu hỏi, còn «Thôi» là nút có sẵn ở chân khung, bên phải, ngay
  trước nút lưu. Câu đã ký ở `cham-hai-lan-khong-doi-gia`, AC-4, là «hai nút của nó đứng ở mép trái». Vế sau của câu ấy vẫn giữ và có bài
  đo: không nút nào nằm trên bề ngang nút lưu vừa bấm. «Thôi» giữ chỗ có sẵn ở chân khung (`ghi-cuoc-goi`, AC-1), để màn không có hai nút
  «Thôi». Lúc đang hỏi, chân khung có thêm nút xác nhận, như chế độ gọi ở Bảng hàng từ trước. Giám sát hỏi riêng, kèm ảnh trước
  và nay; **chủ kho đồng ý lúc 12:12:25 ngày 28/12**, nguyên văn: «Khung chung, chỗ đứng của «Thôi»: giữ như nay»;
- ở máy tính, cuộc gọi đang lưu, hay máy chủ vừa từ chối vì vai không được sửa, mà rời đi thì khung đóng ngay, không hỏi. Các câu đã ký
  trái nhau: ngăn cũ (`ngan-goi-hoi-truoc-khi-bo`, AC-3), rồi phần chủ nhà trong hồ sơ, ngăn gửi, và «Đổi giá» trên điện thoại
  (`canh-mot-khoi-mot-kieu`, AC-4) thì đóng ngay; chế độ gọi ở Bảng hàng thì «vẫn hỏi» (`don-mot-khoi-mot-kieu`, AC-6) và «khi đã nhập thì hỏi»
  (`ghi-cuoc-goi`, AC-1). Nên giám sát hỏi riêng, và **chủ kho chọn lúc 12:12:25 ngày 28/12**, nguyên văn:
  «Khung chung, rời đi lúc đang lưu cuộc gọi hay sau khi máy chủ báo vai này không được sửa: đóng ngay, không hỏi, cả ở Bảng hàng».
  Dòng trả lời do giám sát điền sẵn, chủ kho gửi lại nguyên. Câu hỏi có nói cái giá («nếu lần lưu ấy hỏng thì ghi chú vừa gõ mất hẳn»), và kể
  hai hồ sơ nói đóng ngay, một hồ sơ nói vẫn hỏi. Hồ sơ thứ hai nói hỏi (`ghi-cuoc-goi`, AC-1) người đọc độc lập tìm ra sau lời ấy;
  cái giá, `ngan-goi-hoi-truoc-khi-bo` đã nhận ở mục ngoài phạm vi: rời lúc đang lưu mà lần lưu hỏng thì máy báo lỗi, đúng căn, còn chữ thì mất;
- câu hỏi giá lệch xa, hai vế của AC-3 ở `cham-hai-lan-khong-doi-gia`, cỡ 1024 và 1440. Chủ kho đã ký câu khác cho ngăn cũ của Hôm
  nay, nên giám sát hỏi riêng, và **chủ kho đồng ý lúc 09:48 ngày 28/12** (nguyên văn ở mục «Câu đã ký ở …» dưới đây). Ở chế độ gọi: tiêu điểm ở lại chỗ vừa bấm, không
  nhảy sang «Thôi»; từ ô giá thì lưu bằng Ctrl + Enter, Enter một mình không làm gì. Điều hồ sơ ấy bảo vệ vẫn đứng: phím vừa mở câu hỏi
  không bao giờ tự trả lời nó, dù gõ lại lúc nào (E2A, E7).

Luật sản phẩm chạm: SP-1 (hồ sơ ở Hôm nay đọc qua đúng cửa của Bảng hàng), SP-3 (ô nhắn không gửi gì khi chưa bấm). Không bảng mới,
không cửa máy chủ mới, không migration, không đổi mô hình nghiệp vụ.

Thứ tự: đứng trên ZL-5, vào nhánh chính ngay sau ZL-5; ZL-5 không lên bản thử hay bản thật trước hàng này. ZL-6, ZL-8a ghép theo sau.

## Criteria

Trong các tiêu chí: «máy tính» là cửa sổ rộng từ 768; «điện thoại» là dưới 768. D là Đầu chủ đang giữ căn C. C ở một trong hai khung
việc của Hôm nay. «Đang gõ dở» là có chữ đã gõ hay câu đã trả lời; mới chọn kết quả thì chưa tính.

- **AC-1 — Một khung hồ sơ.** Given D ở Hôm nay trên máy tính · When bấm «Ghi cuộc gọi» ở một dòng của «Gọi chỉnh giá» hay của «Hỏi
  lại hàng chờ» · Then
  - hồ sơ của đúng C, ở đúng lần chào của dòng ấy, mở ngay trên Hôm nay, trong khung hồ sơ chung, ở chế độ gọi: không lớp mờ, không ngăn
    thứ hai; tiêu điểm ở nhóm kết quả nên phím kết quả (H G B K, hay số của trạng thái ấy) dùng được ngay;
  - danh sách bên trái vẫn bấm và cuộn được, không dòng nào nằm khuất: mép phải của nút cuối mỗi dòng ở bên trái mép khung; «Trước»,
    «Sau» đi theo thứ tự danh sách đang hiện;
  - địa chỉ trang mang căn đang mở, cả sau khi trang tự đọc lại. Hồ sơ đang mở chiếm đúng một bước của trình duyệt: Lùi thì hồ sơ đóng và
    vẫn ở Hôm nay; đóng rồi thì Tới mở lại hồ sơ ấy, và Lùi một lần là rời trang, dù đã ghi bao nhiêu cuộc;
  - đóng khung bằng cách nào thì danh sách cũng ở nguyên chỗ đang cuộn khi nút nhận tiêu điểm còn thấy trọn; nút ấy khuất hay bị thanh đầu
    trang che thì trang chỉ cuộn vừa đủ để thấy nó, không đưa nó ra giữa màn.
- **AC-2 — Mọi cuộc gọi là cuộc gọi của căn.** (cross-layer) Given C «Đang bán», «Đang giao dịch» hay «Tạm ngừng», mở từ Hôm nay, trên máy
  tính và trên điện thoại · When chọn từng kết quả của trạng thái ấy, điền thứ kết quả ấy cần, rồi lưu · Then máy chủ nhận **đúng một** cuộc
  gọi, đúng kết quả, đúng giá đã gõ; C đổi đúng như khi ghi trong hồ sơ ở Bảng hàng (giá mới, ngày xác nhận, trạng thái); lịch sử của
  C có đúng cuộc gọi ấy. «Không nghe máy» cũng vậy: chọn rồi mới lưu, ghi một cuộc gọi, giá và trạng thái của C không đổi, kể cả khi trước
  đó đã gõ giá. Bấm lưu hai lần liền vẫn là một cuộc.
- **AC-3 — Lưu xong thì làm tiếp dòng kế.** Given D vừa lưu một cuộc gọi · When câu trả lời của máy chủ về · Then
  - C rời danh sách theo đúng luật danh sách đang có: khung đóng, hai số đầu màn và số đếm của khung đổi theo cùng luật ấy, tiêu điểm ở nút
    của dòng thế chỗ (C ở cuối thì dòng nay cuối; hết dòng thì phần đầu trang), và câu báo «Đã lưu cuộc gọi của <căn>.»;
  - có người nghe mà C vẫn ở danh sách (thí dụ «Đã nói chuyện», kết quả không xác nhận giá): khung đóng, tiêu điểm ở nút của C, vẫn câu báo
    ấy, không câu nào nói là chưa ai nghe. Cuộc gọi có người nghe mở một lượt hỏi mới, nên dấu của lượt nhắn trước ở C (thí dụ «Chủ nhà đã
    trả lời») hết, và C đứng ở chỗ luật xếp có sẵn cho một căn không mang dấu;
  - «Không nghe máy»: C giữ nguyên chỗ và nguyên dấu nhắn, hai số không đổi, tiêu điểm về nút của C, câu báo «Đã lưu cuộc gọi của <căn>.
    Căn vẫn ở danh sách để gọi lại.»;
  - lưu hỏng (mất mạng, người khác vừa sửa, hết phiên, không đủ quyền, căn chưa đủ thông tin, lỗi máy chủ): khung còn mở, lựa chọn và
    chữ còn nguyên, câu nói lý do là câu của hồ sơ căn;
  - câu trả lời về khi D đã sang căn khác: khung, chữ và tiêu điểm của D đứng yên, chỉ có câu báo nêu tên C.
- **AC-4 — Không mất chữ đang gõ.** Given ở Hôm nay hay ở Bảng hàng, trong khung đang gõ dở (giá, ghi chú, câu trả lời, ô sửa của hồ sơ, chủ
  nhà đang thêm, câu hỏi gửi chủ nhà) · When rời thứ đang gõ bằng một trong các lối: nút của dòng khác, «Thôi», «Đóng», Esc, và với hồ sơ
  thì «Trước», «Sau»; mục khác ở thanh bên, ô tìm ở đầu trang (bấm, Ctrl hay ⌘ + K, phím /), menu tài khoản, nút Lùi của trình duyệt · Then hộp
  «Bỏ thay đổi?» hiện trước; «Ở lại» giữ nguyên từng chữ, đúng căn, đúng trang, và phím dùng tiếp được ngay: tiêu điểm về chỗ cũ, chỗ ấy
  không còn thì về khung hay ngăn đang mở, không rơi ra trang phía sau; «Bỏ thay đổi» thì mới đi. Đang hỏi mà bấm Lùi lần nữa thì đi. Không
  hỏi khi: chưa gõ gì hay mới chọn kết quả; cuộc gọi đang lưu, hay máy chủ vừa từ chối vì vai không được sửa (kết quả vẫn được báo, nêu đúng
  căn); bấm lại đúng nút của căn đang ghi (chữ còn, tiêu điểm về khung); mở liên kết ở thẻ khác (trang
  này còn nguyên). Trên điện thoại, một cuộc gọi lưu từ đáy của hồ sơ đang có chữ gõ dở thì cuộc gọi vẫn được lưu, rồi hộp ấy hỏi trước khi
  rời hồ sơ.
- **AC-5 — Đổi bề rộng qua 768 không mất gì.** Given đang gõ dở trong hồ sơ căn (ô sửa, ghi cuộc gọi, bản nháp căn mới), trong ô nhắn ở
  khung chung, hay trong ngăn đáy mở lúc ở điện thoại · When cửa sổ đổi từ 768 trở lên xuống dưới 768 rồi quay lại, và theo chiều ngược
  lại · Then chữ, lựa chọn và chế độ đang mở còn nguyên; không hộp hỏi nào hiện, không lần lưu hay lần gửi nào xảy ra. Ngăn đáy và ô nhắn
  giữ nguyên dáng nó mở lúc đầu cho tới khi đóng. Hồ sơ căn đổi giữa cột bên phải và toàn màn theo bề rộng; chữ, lựa chọn và chế độ đang mở
  trong hồ sơ thì giữ nguyên.
- **AC-6 — Ô nhắn trong khung chung.** Given S đã nối Zalo · When D bấm «Nhắn» trên máy tính · Then ô nhắn đứng trong chính khung hồ sơ,
  thay chỗ hồ sơ: tên khung là mã căn và tên chủ nhà, đầu khung chỉ có «Đóng», mỗi lúc chỉ một trong hai; mở ô nhắn khi đang ghi cuộc gọi
  và ngược lại đều theo AC-4; đóng thì tiêu điểm về nút «Nhắn» của dòng ấy. Ruột ngăn, câu điền sẵn, luật gửi và các trạng thái giữ đúng
  như ZL-5 đã duyệt: mở, đóng hay chuyển dòng không gửi gì; tin bị từ chối sau khi đã đóng thì vẫn được báo đúng một lần. Người dùng đã sang
  danh sách trong lúc ngăn còn đang tải thì ô viết không giành tiêu điểm. Trên điện thoại ô nhắn vẫn là ngăn đáy như ZL-5.
- **AC-7 — Điện thoại giữ dáng, và ngăn đáy luôn vừa màn.** Given Hôm nay ở điện thoại · When bấm «Gọi» · Then như trước: mở số, quay số,
  mở ngăn đáy của đúng C; số vừa mở thì thẻ mang dấu và dời xuống. **Thêm so với trước**: ngăn đáy có đủ kết quả của trạng thái C như hồ sơ
  căn, nên căn «Đang bán» có thêm Chủ tạm ngừng, Chủ đổi ý, Đã nói chuyện bên cạnh bốn lựa chọn cũ. Tải lại trang thì cuộc gọi đang dở mở
  lại với kết quả đã chọn: ở điện thoại trong ngăn đáy, ở cửa sổ từ 768 trong hồ sơ của C, không có ngăn nào. Ở 360×640, 667×375, 844×390
  và 360×800 với chữ 200 %, mỗi khổ ở lúc chưa chọn, «Hạ giá» và «Đã cọc / bán»: ngăn không cao hơn màn, tên căn đọc được, phần giữa cuộn
  được tới hết, «Thôi» và «Lưu» nằm trọn trong màn và bấm được, không chữ nào ra ngoài nút hay ngoài màn. Cùng luật cho mọi ngăn đáy khác
  của ứng dụng. Khổ 844×390 đo bằng cách mở ngăn ở màn hẹp rồi xoay ngang; mở mới ở khổ ấy thì ra khung, theo AC-1.
- **AC-8 — Khung hẹp dưới 800 vẫn là một khung.** Given máy tính, vùng danh sách rộng 656, 688, 700, 799, ở Bảng hàng và ở Hôm nay · When bấm
  «Ghi cuộc gọi» · Then chế độ gọi mở ngay trong khung hồ sơ và ghi được trọn một cuộc: khung rộng 320, đúng bằng khung ở vùng 800, nổi
  trên danh sách; phần danh sách không bị che còn ít nhất từ 336 (vùng 656) tới 479 (vùng 799) và vẫn bấm được; không có ngăn thứ hai. Đang lưu thì
  mọi ô và nút khoá, lưu hỏng thì mở lại đúng chữ, giá so với giá đang giữ, như ngăn cũ của vùng hẹp. Bảng hàng mở thêm cột thứ hai, ở cửa sổ
  768 và ở cửa sổ 1024 (vùng đo được ở lượt trình duyệt đầu: 431 và 655): vẫn một khung, danh sách vẫn thấy và bấm được. Từ 800 trở lên mọi
  con số bề rộng của hàng 14a giữ nguyên. Cửa sổ 768 mở trong khung; cửa sổ 767 mở ngăn đáy.
- **AC-9 — Hồ sơ ở Hôm nay là hồ sơ của Bảng hàng, đúng quyền.** (cross-layer) Given D, một Đầu chủ khác, ba vai kia, và người của sàn khác ·
  When mở Hôm nay, kể cả với mã của một căn bất kỳ trên địa chỉ · Then
  - D và Đầu chủ khác của cùng sàn, cả khi kiêm thêm Đầu khách, Trưởng nhóm hay Quản trị sàn: hồ sơ của C ở Hôm nay có đúng các phần, các
    nút, quyền sửa, chủ nhà (số bị che hay không) và ảnh như khi chính người ấy mở C ở Bảng hàng, so ở thứ máy chủ gửi về chứ không chỉ ở
    màn; trang chỉ mang hồ sơ của các căn trong hai khung việc của người ấy và của căn trên địa chỉ, và chỉ khi Bảng hàng cho người ấy xem.
    Khối «So giá» đứng cạnh phần giá lúc ghi cuộc gọi thì theo bề rộng của khung, luật có sẵn của hàng 14b: ở cửa sổ 1440 khung ở Hôm nay
    rộng hơn nên có khối ấy, ở Bảng hàng thì xem trong thẻ «So giá»;
  - Đầu khách, Trưởng nhóm, Quản trị sàn (không kiêm Đầu chủ): Hôm nay không gửi về hồ sơ nào và mã căn nào; cả trang không có giá, giấy
    tờ, tên hay số chủ nhà của C, kể cả khi địa chỉ có mã của C; không khung nào mở. Ô tìm trên cùng của mọi trang vẫn biết mã và số căn
    của sàn, có từ trước hàng này. Ở Hôm nay ba vai này xem được ít hơn ở Bảng hàng, như trước hàng này;
  - mã của căn sàn khác hay căn không có: không mở gì, không hỏi máy chủ gì về mã ấy, với mọi vai;
  - số đầy đủ của chủ nhà không có trong thứ trang gửi về, chỉ ra sau khi bấm mở số, và lần mở được ghi như ở Bảng hàng;
  - không đọc được Bảng hàng, hay thiếu hồ sơ của riêng C, thì danh sách vẫn dùng được và «Ghi cuộc gọi» vẫn mở đúng khung ấy ở chế độ gọi,
    với giá, trạng thái và các kết quả; chỗ phần chi tiết là «Chưa đọc được hồ sơ của căn này. Bạn vẫn ghi và lưu cuộc gọi được.» và nút
    «Thử lại»; cuộc gọi vẫn vào lịch sử, đúng phiên bản; thử lại đọc được thì chi tiết hiện ra, chữ đang gõ còn nguyên. Máy tính không mở
    ngăn đáy, kể cả lúc này.
- **AC-10 — Rào giữ khung chung.** Given kho sau hàng này · When chạy bộ kiểm · Then rào `tests/behavior-guard.test.ts` đếm **0** chỗ dựng
  ngăn từ mép phải ngoài khung hồ sơ (trước hàng này: 6), không thêm ngoại lệ nào; chỗ được phép duy nhất là cột phụ của Hộp thư mà chủ
  kho duyệt ngày 24/12. Đưa lại bất kỳ chỗ nào trong sáu chỗ, hay một ngăn mới ở màn khác, thì rào đỏ và nêu tên tệp; kể cả ngăn nằm trong
  một lớp phủ của cùng tệp, hay viết trong tệp kiểu.
- **AC-11 — Tài liệu nói đúng một luật.** Given kho sau hàng này · When đọc quyết định, khuôn họ màn, sổ màn và ghi chú phát hành · Then
  quyết định 0110 nói nó thi hành 0024, thay dòng G-0912-50, và một lần duyệt thay không mở được ngoại lệ cho một quyết định chủ kho đã
  chốt; không trang luật nào đang có hiệu lực còn dạy dựng ngăn phải; «Không nghe máy» nay ghi vào lịch sử, có trong ghi chú phát hành.
  Trang quyết định nào có câu bị hàng này thay thì ghi rõ câu ấy và số trang thay. Hồ sơ đã ký không bị sửa.
- **AC-12 — Năm khổ, sáng tối, bàn phím.** Given Hôm nay với khung mở ở chế độ gọi, ở lúc đọc hồ sơ và ở ô nhắn · When mở ở 360, 414, 768,
  1024, 1440, sáng và tối · Then trang không cuộn ngang; không chữ nào bị cắt hay ra ngoài nút, kể cả ở khung rộng 320 (chữ 200 %: AC-7);
  vòng tiêu điểm của ô và nút trong khung thấy trọn bốn cạnh; không vi phạm axe (WCAG 2.2 AA); mở, chọn, gõ, lưu, sang dòng kế và đóng làm
  được trọn bằng bàn phím.
- **AC-13 — Hồ sơ theo lần đọc mới nhất của trang.** (cross-layer) Given Hôm nay đang mở, có thể đang gõ dở trong khung · When trang được đọc
  lại (sau một lần lưu, hay vì có tin mới) · Then
  - căn vừa vào danh sách mở được hồ sơ, với giá mới nhất; thứ vừa lưu ở ngăn đáy có ngay trong hồ sơ của căn, và lần sửa kế tiếp ghi đè
    đúng lên nó, không báo «có người vừa sửa»;
  - hồ sơ đang mở không tự đóng; các phần của hồ sơ, chữ đang gõ và kết quả đang chọn còn nguyên, kể cả khi căn đang mở vừa rời danh sách,
    hay khi lần đọc lại hỏng;
  - lần đọc có hỏi mà căn không còn đọc được (đã gỡ, hay người dùng mất quyền): khung nói lý do, không vẽ số liệu nào của căn nữa, và để
    lại chữ đang gõ trong một ô chỉ đọc cho người dùng chép;
  - đổi người hay đổi sàn: khung đóng, không còn gì của người trước.

## Việc làm được ở khung cũ của Hôm nay, và khung chung

Đối từng việc với ngăn phải cũ, để không mất việc nào mà không nói. «Đổi» là đổi có chủ ý, theo cách của hồ sơ căn.

| # | Ở ngăn cũ của Hôm nay | Ở khung chung | Tiêu chí giữ |
| --- | --- | --- | --- |
| 1 | Mở xong bấm H G B K ngay, con trỏ ở đâu cũng nhận | có, vì mở ra là con trỏ ở nhóm kết quả. **Đổi**: con trỏ ra ngoài chế độ gọi (sang danh sách) thì phím không còn chọn | AC-1 |
| 2 | «Hỏi lại hàng chờ»: kết quả của Đang giao dịch, Tạm ngừng, phím số | có. **Đổi**: phím số chỉ chọn khi con trỏ ở nhóm kết quả, vì ở phần khác số là để gõ | AC-1, AC-2 |
| 3 | «Hạ giá»: gõ giá vào ô trống, đọc lại giá vừa hiểu, lệch hơn 20 % thì hỏi lại | có. **Đổi**: ô giá điền sẵn giá đang chào | AC-2 |
| 4 | Enter trong ô giá là lưu | **đổi**: Ctrl hay ⌘ + Enter, như trong hồ sơ. Ngăn đáy của điện thoại giữ Enter | AC-12 |
| 5 | «Đã cọc / bán»: ba lối 1–3, giá chốt, ngày chốt | có; phím 1–3 theo luật của dòng 2 | AC-2 |
| 6 | Căn «Đang bán» chỉ có bốn kết quả | có, thêm các kết quả hồ sơ căn đã có (Chủ tạm ngừng, Chủ đổi ý, Đã nói chuyện). Ngăn đáy của điện thoại cũng thêm đúng ba kết quả ấy | AC-2, AC-7 |
| 7 | «Không nghe máy»: một bấm là đóng, không ghi gì, mất mạng cũng bấm được | **đổi**: chọn rồi lưu, ghi vào lịch sử, nên cần mạng. Phím K để chọn còn nguyên. Giá gõ trước đó không được ghi | AC-2, AC-3 |
| 8 | Thiếu gì thì «Lưu» nói thiếu gì, con trỏ nhảy về ô thiếu | **đổi**: có câu báo và ô thiếu có viền đỏ, con trỏ không nhảy, như trong hồ sơ. Ngăn đáy của điện thoại vẫn nhảy | AC-2 |
| 9 | «Thôi» và Esc đóng ngăn | **đổi**: hai lối ấy đưa về xem hồ sơ; «Đóng» của khung mới đóng hồ sơ | AC-4 |
| 10 | Bấm ra ngoài là đóng | **bỏ**: danh sách vẫn dùng được nên bấm ra ngoài là bấm vào danh sách (0024, điều 2) | AC-1, AC-4 |
| 11 | Có chữ thì hỏi trước khi bỏ; chưa gõ thì rời ngay | có, và nay hỏi cả khi rời trang | AC-4 |
| 12 | Rời lúc đang lưu: không hỏi, lần lưu đi tiếp, kết quả báo sau, không kéo con trỏ | có | AC-3, AC-4 |
| 13 | Lưu hỏng: giữ chữ, nói lý do; cuộc trước chưa rõ kết cục thì bảo xem lịch sử trước | có | AC-3 |
| 14 | Lưu xong: căn rời khung, hai số đổi, con trỏ ở dòng kế | có | AC-3 |
| 15 | Điện thoại: mở số, quay số, thẻ dời xuống, giữ cuộc gọi qua lần tải lại | giữ nguyên các bước ấy; ngăn đáy **thêm** ba kết quả của dòng 6; tải lại ở cửa sổ rộng thì mở trong khung | AC-7 |
| 16 | «Nhắn»: chọn chủ nhà, câu điền sẵn, gửi, thử lại, tìm trên Zalo, kết bạn | giữ nguyên ruột, đổi khung ở máy tính | AC-6 |
| 17 | «Nhắn»: căn rời danh sách lúc ngăn mở thì chữ còn; đóng thì con trỏ về đúng chỗ | có | AC-4, AC-6 |
| 18 | Lưu xong báo riêng từng việc: «Đã ghi giá mới cho…», «Đã ghi: chủ nhà giữ giá…» | **đổi**: một câu «Đã lưu cuộc gọi của <căn>.», như trong hồ sơ | AC-3 |

Thêm so với khung cũ, vì là chính hồ sơ của căn: tính giá về tay, mục còn thiếu, ghi chú cuộc gọi, giá sàn, lịch sử, so giá, sửa hồ sơ,
ảnh, chủ nhà, ghim khung, chép đường dẫn.

## Màn cùng khối

| Nơi dùng cùng khối | Đổi theo? | Lý do |
| --- | --- | --- |
| Hôm nay, máy tính: ghi cuộc gọi, nhắn | đổi | mục đích của hàng |
| Hôm nay, điện thoại: ngăn ghi cuộc gọi | giữ dáng; đổi chỗ lưu; căn «Đang bán» thêm ba kết quả | AC-2, AC-7 |
| Bảng hàng, đáy hồ sơ, vùng dưới 800 | đổi: hết ngăn phải thứ hai | AC-8 |
| Bảng hàng, rời trang khi đang gõ trong hồ sơ | đổi: nay hỏi trước. **Chữa kèm** một lỗi có sẵn: trước hàng này bấm thanh bên hay Lùi là mất chữ | AC-4; cùng một khung cho hai màn nên chữa một chỗ |
| Bảng hàng, chế độ gọi: rời đi lúc đang lưu, hay sau khi máy chủ từ chối vì vai | đổi: nay đóng ngay, trước hỏi | chủ kho chọn cho cả Bảng hàng; cùng một khung cho hai màn |
| Bảng hàng, đáy hồ sơ, điện thoại | giữ ngăn đáy | ngăn vừa màn theo AC-7 |
| Ngăn sửa nhanh giá, trạng thái trên điện thoại | giữ, chỉ thêm trần cao | dùng chung ngăn đáy, AC-7 |
| Lưới Bảng hàng, Liên hệ, Nạp tệp, Thành viên | không đổi | khung hồ sơ không đổi chữ hay nút nào |
| Cột phụ của Hộp thư | giữ | chủ kho duyệt riêng ngày 24/12 |
| «Sửa» và bảng kết quả của ZL-6 | hàng sau dùng khối này | ZL-6 ghép theo |

Câu của hồ sơ đã ký mà hàng này thay. Hồ sơ ấy không sửa; từ hàng này, luật đang hiệu lực là câu ở cột phải.

| Hồ sơ, tiêu chí | Câu bị thay | Nay theo |
| --- | --- | --- |
| `hom-nay`, AC-3 | «Ghi cuộc gọi» mở **ngăn** «Kết quả cuộc gọi», cả trên máy tính | máy tính: khung hồ sơ ở chế độ gọi (AC-1); điện thoại giữ ngăn đáy (AC-7) |
| `hom-nay`, AC-3 | «với bốn lựa chọn Hạ giá · Giữ giá · Đã cọc / bán · Không nghe máy» | đủ kết quả của trạng thái căn, ở cả hai khổ (AC-2, AC-7, dòng 6 của bảng trên) |
| `hom-nay`, AC-3 | «Không nghe máy» không ghi gì vào căn; Esc đóng ngăn | AC-2, AC-3; Esc về hồ sơ (dòng 9 của bảng trên) |
| `hom-nay`, AC-8 và `ghi-cuoc-goi`, AC-1 | nút ở đáy hồ sơ «mở cùng ngăn kết quả của AC-3 – AC-6»; «Vùng làm việc hẹp hơn 800 … thì nút mở ngăn kết quả của hàng 14 như cũ» | từ 768 đều ở chế độ gọi trong khung (AC-8); điện thoại giữ ngăn đáy |
| `hom-nay`, AC-10 | khe bắt buộc «ngăn kết quả» của khuôn «trang-chu» | khe vẫn bắt buộc: từ 768 là hồ sơ trong khung chung, điện thoại là ngăn đáy (`design/patterns/trang-chu.md`) |
| `ghi-cuoc-goi-moi-trang-thai`, AC-1 | ở 360, 414 **và 1024** ghi trong bảng kết quả, chỉ 1440 ở chế độ gọi | từ 768 đều ở chế độ gọi (AC-1, AC-8); 360, 414 giữ ngăn đáy |
| `ngan-goi-hoi-truoc-khi-bo`, AC-1, AC-2, AC-7 | tả các lối đóng của ngăn ở Hôm nay trên máy tính; chọn «Bỏ thay đổi» thì «cả hộp và ngăn đóng» | hỏi như cũ, nay ở khung chung (AC-4). Bỏ từ «Thôi» hay Esc thì về xem hồ sơ, bỏ từ «Đóng» thì khung đóng (dòng 9); ngăn đáy của điện thoại giữ đủ |
| `ngan-goi-hoi-truoc-khi-bo`, AC-3 | chưa gõ gì, «hoặc máy chủ vừa từ chối vì vai không được sửa, hoặc lần lưu đang chạy» thì đóng ngay, không hỏi | **giữ**, nay ở khung chung (AC-4) |
| `don-mot-khoi-mot-kieu`, AC-6 | ở khung của hồ sơ, «đã gõ ghi chú, giá, … Then vẫn hỏi» | vẫn hỏi, trừ hai lúc: cuộc gọi đang lưu, và máy chủ vừa từ chối vì vai. Câu cũ không nhắc hai lúc ấy và trái với AC-3 ở dòng trên; phần chủ nhà trong cùng khung đã đóng ngay (`canh-mot-khoi-mot-kieu`, AC-4). **Chủ kho chọn lúc 12:12:25 ngày 28/12**, nguyên văn: «Khung chung, rời đi lúc đang lưu cuộc gọi hay sau khi máy chủ báo vai này không được sửa: đóng ngay, không hỏi, cả ở Bảng hàng» |
| `ghi-cuoc-goi`, AC-1 | ở chế độ gọi, «Thôi» hay Esc «khi đã nhập thì hỏi «Bỏ thay đổi?»» | vẫn hỏi, trừ hai lúc ở dòng trên, theo cùng lời ấy |
| `ngan-goi-hoi-truoc-khi-bo`, AC-4 | chọn «Không nghe máy» khi đã gõ giá thì hỏi ngay, vì nút ấy đóng ngăn | chọn không còn là rời đi nên không hỏi; giá đã gõ không được ghi (AC-2, dòng 7) |
| `ngan-goi-hoi-truoc-khi-bo`, AC-6 | thiếu gì thì con trỏ về đúng ô thiếu | trong khung: câu báo và viền đỏ (dòng 8); ngăn đáy của điện thoại giữ |
| `ngan-goi-hoi-truoc-khi-bo`, phần ngoài phạm vi | «Tải lại trang hay bấm Lùi … không hỏi» | trong khung chung thì Lùi có hỏi (AC-4); tải lại trang vẫn không hỏi |
| `cham-hai-lan-khong-doi-gia` (PR 462), AC-3, **chỉ 1024 và 1440** | câu hỏi giá vừa mở thì tiêu điểm ở «Thôi»; Enter trong ô giá là phím lưu | chế độ gọi trong khung (AC-1): tiêu điểm ở lại chỗ vừa bấm; phím lưu từ ô giá là Ctrl + Enter. **Chủ kho đồng ý 28/12**, mục dưới |
| `cham-hai-lan-khong-doi-gia` (PR 462), AC-4, **chỉ 1024 và 1440** | câu hỏi giá đang mở thì «hai nút của nó đứng ở mép trái» | nút xác nhận ở mép trái, ngay dưới câu hỏi; «Thôi» ở chân khung, ngay trước nút lưu. Vế «không phần nào nằm trên bề ngang của nút «Lưu» vừa bấm» giữ nguyên. «Thôi» giữ chỗ có sẵn ở chân khung, để không có hai nút «Thôi». **Chủ kho đồng ý lúc 12:12:25 ngày 28/12** |
| `nhan-chu-nha-tu-hom-nay` (ZL-5), `design.md` mục Hành vi | «Ngăn mở bên phải từ 768 trở lên, từ đáy trên điện thoại, như ngăn kết quả cuộc gọi» | từ 768 ô nhắn đứng trong khung hồ sơ (AC-6); điện thoại giữ ngăn đáy |

### Câu đã ký ở `cham-hai-lan-khong-doi-gia`, chủ kho đồng ý đổi ngày 28/12

Hàng này thay hai vế của AC-3 ở hồ sơ ấy, chỉ cho cỡ 1024 và 1440: câu hỏi giá vừa mở thì tiêu điểm không còn ở «Thôi», và phím lưu từ ô
giá không còn là Enter. Ở 360 và 414 hai vế ấy giữ nguyên. Lời hứa của hồ sơ ấy vẫn đứng ở mọi cỡ và do bài của hàng này giữ: phím vừa mở
câu hỏi không bao giờ tự trả lời nó.

Phép E1 và E4 của hồ sơ ấy sẽ đỏ nếu chạy lại sau hàng này: E1 có năm cách phá nhắm ngăn cũ ở 1440, E4 so các bài đã ký mà hàng này đổi.
Giám sát ghim lại hồ sơ ấy (E1, E3, E4, E7) trong một PR chung đầu tháng 1/2027; hàng này không chạm vào nó.

Giám sát trình: «ghi cuộc gọi từ Hôm nay sẽ giống Bảng hàng: lưu ô giá bằng Ctrl + Enter thay cho Enter, và con trỏ không nhảy sang «Thôi».
Điện thoại giữ nguyên.» và «chúng còn đo theo cách cũ trên máy tính, nên phải chỉnh sau khi khung chung vào nhánh chính.» Lời chủ kho,
nguyên văn, gửi ở phiên giám sát lúc 09:48:09 ngày 28/12/2026 (giám sát điền sẵn khối trả lời, chủ kho gửi lại nguyên khối):

- «Khung chung trên máy tính (Ctrl + Enter, con trỏ ở chỗ vừa bấm): đồng ý»
- «Bốn phép đo của «Bấm hai lần» xác nhận lại đầu tháng 1, hai phép trong đó đỏ tới lúc ấy: nhận»

Dòng đầu duyệt đổi đúng hai vế ấy của AC-3, cho 1024 và 1440. Cỡ nút của câu hỏi và chỗ đứng của «Thôi» (AC-4) không nằm trong lời này nên
vẫn ở danh sách của mục Context.
Đây không phải chữ ký bằng chứng của hàng này.

## Coverage

- Chỗ bấm: «Ghi cuộc gọi» | «Nhắn» | «Gọi» | đáy hồ sơ ở Bảng hàng → AC-1, AC-6, AC-7, AC-8. [CE: mọi nơi gọi khối ghi cuộc gọi và ô nhắn trong `src`]
- Khung việc × trạng thái căn × kết quả: Đang bán (9), Đang giao dịch (6), Tạm ngừng (5) × máy tính, điện thoại → AC-2. [CE: `OUTCOMES_BY_STATUS`]
- Kết cục lần lưu: đã lưu | mất mạng | xung đột | từ chối | hết phiên | chưa đủ | lỗi | về muộn → AC-3.
- Vị trí dòng sau khi lưu: giữa | cuối | duy nhất | sang khung kia | ở lại vì không ai nghe | ở lại dù có người nghe; mỗi lần ở lại × (căn
  không mang dấu | mang dấu «đã trả lời») → AC-3.
- Chỗ cuộn lúc đóng khung: nút còn thấy trọn | bị thanh đầu trang che | khuất hẳn → AC-1.
- Lối rời × đã gõ gì: (nút dòng khác | «Thôi» | «Đóng» | Esc | «Trước», «Sau» | thanh bên | ô tìm | Ctrl K | / | menu tài khoản | Lùi | Lùi lần hai | thẻ khác) ×
  (chưa gì | chỉ chọn | đã gõ | đã gõ và đang lưu | đã gõ và bị từ chối vì vai) × (Hôm nay | Bảng hàng) → AC-4.
- Bước của trình duyệt: Lùi khi đang mở | Lùi sau khi đóng | Tới sau khi đóng | vào Hôm nay từ màn khác rồi Lùi → AC-1.
- Qua 768: (ô sửa, ghi cuộc gọi, bản nháp, ô nhắn, hai ngăn đáy) × hai chiều → AC-5. Tải lại trang giữa cuộc gọi: 390 | 1024 → AC-7.
- Bề rộng vùng: 431 | 655 | 656 | 688 | 700 | 799 | 800 | 944 | 1360; cửa sổ 767 | 768 → AC-8.
- Dữ liệu trang có: đủ hồ sơ | thiếu một căn | không đọc được | căn trên địa chỉ đã rời danh sách | căn sàn khác | căn có lần chào khác nhập sau → AC-1, AC-9.
- Ngăn từ phải: sáu chỗ cũ | thêm chỗ mới | cửa `side` mở lại | trong lớp phủ | trong tệp kiểu → AC-10.
- Lần đọc lại của trang: căn mới vào | căn đang mở vừa rời | lần đọc hỏng | căn đã gỡ hay mất quyền | người khác | sàn khác | sau lần lưu ở ngăn đáy → AC-13.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| today | được — ghi cuộc gọi, nhắn và đọc hồ sơ căn mình giữ (AC-1–AC-9, AC-13) | chặn — không có danh sách việc, không hồ sơ nào mở (AC-9) | chặn — không có danh sách việc, không hồ sơ nào mở (AC-9) | chặn — không có danh sách việc, không hồ sơ nào mở (AC-9) |
| inventory | được — ghi cuộc gọi trong khung ở mọi bề rộng từ 768 (AC-8), rời trang thì hỏi (AC-4) | được — như cũ, không có nút «Ghi cuộc gọi» (AC-8) | được — như cũ, không có nút «Ghi cuộc gọi» (AC-8) | được — như cũ, không có nút «Ghi cuộc gọi» (AC-8) |

Hàng này không đổi quyền của vai nào.

## Out of scope

- Mở hồ sơ ở chế độ gọi với kết quả và giá điền sẵn, từ Hộp thư hay từ gợi ý: ZL-6 thêm trên khối của hàng này. Không tiêu chí nào ở đây cấm
  việc ấy.
- Đổi dáng của điện thoại sang toàn màn. Điều 5 của 0024 nói về **xem chi tiết**; ngăn đáy để **ghi** đã được duyệt ở hàng 14, 14a và ZL-5,
  nên giữ như đang chạy.
- Đổi câu chữ, luật gửi hay trạng thái nào của ô nhắn.
- Bảng hàng: chữ đang gõ mất khi căn đang mở rời danh sách, và khi đổi bộ lọc trạng thái. Lỗi có sẵn trên nhánh chính, gốc ở lưới; giám sát đã
  xếp hàng riêng.
- Nút nhiều dòng cho cả ứng dụng (nút của bộ có sẵn cao cố định): việc riêng của hệ thiết kế.
- Đường vào hồ sơ từ các màn khác chưa có (Đã gửi, Thành viên).

## Notes

- Bài đã ký phải đổi vì tả ngăn cũ: từng câu cũ, câu mới và vì sao ở `bai-cu-phai-doi.md`. Mỗi ca giữ các vế khác; vế mới chặt bằng hoặc
  hơn vế cũ, trừ đúng một ca đảo hẳn một vế theo lời chủ kho (mục «Một ca đảo hẳn một vế» của bảng ấy). Giám sát đồng ý danh sách ngày 28/12.
- Dòng của sổ `hom-nay` không sửa. Sổ của hàng này ghi một dòng nói dòng `d-20261209T052414Z-50` (tin đợt G-0912-50) hết hiệu lực ở phần cho
  ngăn mở từ cạnh phải. Ba dòng khác của cùng tin đợt không đổi.
- **Giới hạn đã biết**, đưa lên thẻ Cổng Bằng chứng:
  - Rời khung lúc cuộc gọi đang lưu mà lần lưu hỏng: máy báo đúng căn và vì sao, còn chữ vừa gõ thì mất, như ngăn đáy của điện thoại.
  - Khung chung xét «đang lưu» ngay lúc bấm. Ngăn đáy ghi cuộc gọi và «Đổi giá» trên điện thoại, phần chủ nhà và các hộp nhập thì còn theo lần vẽ cuối: bấm rời đúng khoảnh khắc lần lưu vừa hỏng
    mà màn chưa vẽ lại thì đóng luôn, không hỏi. Có sẵn trên nhánh chính, đọc mã mà thấy, chưa tái hiện; hàng này không đổi.
  - Hôm nay chưa có nút «Mở lại» khi đóng hộp «Gắn sang căn khác» hay «Đổi người giữ căn» lúc đang lưu mà lần lưu hỏng: máy báo chưa lưu, người
    dùng phải mở lại hộp và chọn lại. Bảng hàng thì có. Giám sát nhận ngày 28/12, chữa sau 31/12.
  - Đổi người giữ căn mà mất mạng rồi đóng hộp: lời báo bảo «kiểm tra mạng rồi bấm lại» dù hộp không còn; phải mở lại hộp từ hồ sơ căn.
    Câu ấy có sẵn ở Bảng hàng trên nhánh chính; hàng này đưa hộp sang thêm Hôm nay. Giám sát nhận ngày 28/12, chữa sau 31/12.
  - Hồ sơ đã ký `canh-mot-khoi-mot-kieu`: cách phá «Today moves the cursor for a sheet left meanwhile» không còn khớp mã, vì hàng này đổi câu
    trong `today-screen.tsx`. Chạy trọn bảng phá của hồ sơ ấy thì nó dừng ngay, mã 2, và đã dừng từ PR 460, vì ba mẫu khác cũng lệch; chạy từng
    cách theo tên thì vẫn được. Tệp bài cũ vẫn chạy; luật «trả lời tới muộn không dời con trỏ» nay do hai cách phá của nhóm `bai-cu` ở hàng này
    chứng minh, trên đúng tệp bài ấy. Viết lại mẫu cũ sau 31/12.
  - Cách phá «a person who stays loses the focus with the field that is gone» có hai ca canh, khung hồ sơ và ngăn đáy điện thoại, và đạt khi có ít
    nhất một ca đỏ. Đã đo tám lượt ngày 28/12: sáu lượt đỏ cả hai ca, hai lượt chỉ đỏ một ca. Trong sáu lượt có ghi tên ca, ca ở khung đỏ cả sáu,
    ca ở ngăn đáy đỏ năm. Vậy bài kiểm chưa chắc luôn bắt được lỗi mất tiêu điểm ở ngăn đáy. Giám sát quyết để nguyên tới khi khung vào `main`.
  - Đóng thẻ trình duyệt hay tải lại trang thì chữ đang gõ mất, không hỏi. Cuộc gọi dở trên điện thoại thì tải lại chỉ giữ kết quả đã chọn,
    không giữ giá đã gõ.
  - Trên điện thoại, nút Lùi khi ngăn đáy đang mở thì không hỏi, như trước.
  - Trang Hôm nay nặng thêm vì mang hồ sơ của các căn trong danh sách: 8 căn từ 181 790 lên 223 478 byte (nén: 26 268 lên 33 479); 28 căn từ
    252 766 lên 349 824 (nén: 29 328 lên 40 403). Giám sát nhận mức này ngày 28/12.
  - Đóng hồ sơ thì danh sách rộng ra, có dòng bớt một hàng chữ, nên các dòng xê dịch vài chục điểm ảnh dù trang không cuộn.
  - Khung rộng 320, lúc **sửa** hồ sơ: ô chọn «Loại hình» và «Hướng» chỉ đủ chỗ cho «Theo danh mục…», phần sau bị cắt bằng dấu ba chấm. Như ở
    Bảng hàng trước hàng này; nay gặp thêm ở Hôm nay khi cửa sổ hẹp.
  - Căn có một lần chào cũ còn mở và một lần chào nhập sau đã đóng: menu «…» ở đầu hồ sơ vẫn làm trên lần chào nhập sau, như ở Bảng hàng.
  - Ô nhắn mở trong khung: phím Tab dừng thêm một lần ở thân khung, như ở mọi hồ sơ, rồi mới tới danh sách tin. Ngăn đáy trên điện thoại không
    có chỗ dừng ấy.
  - Ô nhắn ở màn thấp (điện thoại xoay ngang): bấm Tab tới «Gửi» thì cạnh dưới của vòng tiêu điểm bị che hết ở 1 trên 10 lúc tại 844×390 và
    5 trên 10 lúc tại 667×375 (mất 3 trên 3 điểm). Ba cạnh kia thấy đủ, nút vẫn thấy trọn và bấm được. Câu «thấy trọn bốn cạnh» của AC-12 mới
    đúng ở năm khổ đã đo, chưa đúng ở màn thấp. Ảnh ở `evidence/man-thap/`: hai ảnh bị che, một ảnh đủ. Giám sát nhận ngày 28/12, chữa sau 31/12.
  - Ở 844×390, khi có hai chủ nhà hoặc chữ dài, «Gửi» của ô nhắn nằm dưới mép và phải cuộn mới thấy.
  - Bảng hàng ở cửa sổ 768, khi hồ sơ mở bên cạnh: nút «Trạng thái» mất hẳn chữ, chỉ còn mũi tên, và bị nhóm nút bên cạnh đè 7 điểm ảnh; «Toàn màn
    hình» nằm gần hết dưới khung. Có sẵn trên nhánh chính `bcce9bece`, số đo như nhau (`evidence/so-main-bang-hang.md`). Khung chung bỏ lớp mờ, nên
    chỗ cắt ấy nay nhìn thấy được cả lúc ghi cuộc gọi. Chưa có quyết định nào nhận chỗ này. Giám sát quyết ngày 29/12: hàng nhỏ riêng sau 31/12.
  - Đang gõ dở mà chọn sàn khác, bấm «Bỏ thay đổi», rồi việc đổi sàn hỏng (như mất mạng): vẫn ở sàn cũ, chữ đã bỏ, không có câu báo. Đổi sàn hỏng
    mà im lặng là lỗi có sẵn trên nhánh chính; chữ mất trước khi biết đổi được là do hàng này. Đọc mã mà thấy, chưa chạy. Giám sát quyết ngày
    29/12: hàng nhỏ riêng sau 31/12.
  - Các cách phá trong trình duyệt (`rang/pha-trinh-duyet.md`), và cách phá câu báo hỏng (`evidence/bao-hong-dung-cau.md`), chạy bằng tay một lần.
    Với bảng thứ nhất máy chỉ đếm đủ số dòng; cách thứ hai chưa vào bảng phá nào. Các lần đo sau không tự phá lại. Giám sát nhận ngày 29/12.
  - Ở điện thoại 360, tên căn dài ở đầu khung bị rút bằng dấu ba chấm: «S1.02-1406» còn «S1.02-1…». Có sẵn trên nhánh chính: so bằng mã, chưa chụp.
    Chủ kho đã nhận chỗ này ở hồ sơ `bo-truong-theo-loai-hinh` (`d-20261218T235706Z-36`). Hàng riêng cho tiêu đề xuống dòng chưa mở; giám sát xếp sau 31/12.
  - Cửa sổ 768, người chỉ thuộc một sàn có tên rộng quá chừng 320 điểm ảnh: tên đẩy thẻ trang lấn 7 trong 8 điểm lề phải (đo với tên 44
    ký tự), khung hồ sơ lệch theo. Tên dài hơn nữa thì trang có thể rộng quá màn: chưa đo. Có sẵn trên nhánh chính: đọc từ mã, khớp số đo trên ảnh
    của vòng hai. Giám sát xếp sau 31/12.
  - Đang được đưa về trang cũ mà bấm Lùi thêm lần nữa thì đi luôn, không hỏi lại, chữ đang gõ mất. Đọc từ mã (`src/components/candidate/leave-page.ts`),
    chưa có bài kiểm. Giám sát nhận ngày 29/12.
  - `paths` của E4 chưa khai bốn tệp: `src/modules/sharing/ui/copy-panel.tsx`, `src/components/candidate/row-pick.tsx`,
    `src/modules/listings/ui/record-parts/draft-unit.tsx`, `src/modules/listings/ui/listing-record-draft.tsx`. `paths` của E4B chưa khai hai tệp đầu.
    Hàng nào sửa các tệp ấy thì chạy lại E4, E4B. (Ngoài-1.)
  - Ngoài-3 đã chữa trước vòng ba (sổ dòng 68). Kiểm lại ngày 29/12: 78 lượt tệp mà cách phá đụng tới, không thiếu tệp nào.
- Ngoài-1 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Hôm nay người dùng không gặp gì khác. Nhưng nếu sau này ai sửa ngăn «Gửi cho khách» hay phần nháp căn làm mất câu hỏi trước khi rời trang, bộ kiểm có thể không tự đo lại, và người dùng mất chữ đang gõ mà không ai biết trước. — `_acceptance/hom-nay-dung-khung-chung/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Khi đang đổi người giữ căn mà người khác vừa chuyển căn về chưa ai giữ, câu báo bị cụt, dạng «S1-0703 vừa được đổi cho .», nên người dùng không hiểu chuyện gì vừa xảy ra. — `src/modules/listings/ui/record-parts/keeper-change.tsx`
- Ngoài-3 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp gì ngay lúc này. Rủi ro là sau một lần sửa sau, vài phần về ghi cuộc gọi và giá được coi là đã kiểm trong khi thật ra chưa kiểm lại. — `_acceptance/hom-nay-dung-khung-chung/evals.yaml`
- Ngoài-4 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Đang gõ dở mà đổi sàn, chọn «Bỏ thay đổi» rồi việc đổi sàn bị hỏng (mất mạng, lỗi máy chủ, hết phiên), thì chữ đã mất, sàn vẫn như cũ và không có câu nào cho biết vì sao. — `src/app/(app)/company-switch.tsx`
- Ngoài-5 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Hiện người dùng chưa gặp gì từ điểm này. Nếu sau này lần lưu hỏng bị báo nhầm là đã lưu khi người dùng đã đóng hộp, bộ kiểm có thể không phát hiện ra. — `tests/hom-nay-dung-khung-chung/left-while-saving.test.tsx`
- Ngoài-6 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng không thấy gì trực tiếp. Một phần kiểm trên trình duyệt chỉ được thử làm hỏng bằng tay một lần, nên về sau nó có thể không còn bắt được lỗi mà không ai biết. — `_acceptance/hom-nay-dung-khung-chung/rang/chay.mjs`
- Ngoài-7 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng không thấy gì khác. Rủi ro chỉ ở người sửa sản phẩm sau này: hai phần khác việc mang cùng một tên nên dễ lấy nhầm. — `src/modules/listings/ui/use-record-edit.tsx`
- Ngoài-8 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Khi căn đang mở đã rời danh sách từ trước rồi mới ghi cuộc gọi, lưu xong con trỏ có thể nhảy sang khung việc kia hoặc lên đầu trang, dù khung cũ còn dòng cần gọi. — `src/modules/workspace/ui/today-state.ts`
- Ngoài-9 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Chưa thấy lỗi nào với người dùng. Nhưng nếu sau này chọn «Bỏ thay đổi» chỉ đóng khung mà không đi tới nơi đã bấm, bộ kiểm tự động có thể không phát hiện. — `tests/e2e/roi-trang-hoi-truoc.spec.ts`
- Ngoài-10 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Chưa thấy lỗi nào với người dùng. Bài kiểm trên trình duyệt có thể báo đạt mà chưa thật sự xem các phần hồ sơ của căn còn hay đã mất khi trang đọc lại. — `tests/e2e-db/hom-nay-doc-lai.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-29:
  - Ngoài-1: phép đo việc rời trang chưa tự chạy lại khi ai đó sửa ngăn «Gửi cho khách» hay phần nháp căn; người sửa phải nhớ chạy lại E4, E4B.
  - Ngoài-2: đổi người giữ căn mà người khác vừa để căn ấy không ai giữ thì câu báo bị cụt, thiếu tên.
  - Ngoài-3: năm phép đo từng thiếu tên tệp sản phẩm; đã khai thêm trước vòng ba, ghi lại vì dáng lỗi này đã lặp.
  - Ngoài-4: đang gõ dở mà đổi sàn, bấm «Bỏ thay đổi» rồi đổi sàn hỏng: vẫn ở sàn cũ, chữ đã mất, không có câu báo.
  - Ngoài-5: lần lưu hỏng bị báo nhầm là đã lưu, sau khi hộp đã đóng, thì bài kiểm này có thể không thấy.
  - Ngoài-6: vài cách phá trong trình duyệt mới thử bằng tay một lần; máy chỉ đếm đủ dòng.
  - Ngoài-7: hai hàm khác việc cùng mang tên `useRecordEdit`; người dùng không thấy gì khác.
  - Ngoài-8: căn đã rời danh sách rồi mới ghi cuộc gọi: lưu xong con trỏ có thể sang khung việc khác hoặc lên đầu trang.
  - Ngoài-9: sau «Bỏ thay đổi», bài kiểm ở ô tìm, phím tắt và nút Lùi chưa đo nơi tới.
  - Ngoài-10: bài kiểm lúc trang đọc lại có thể báo đạt khi chưa xem phần nào của hồ sơ căn.
