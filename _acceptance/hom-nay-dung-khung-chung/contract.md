---
schema_version: 1
feature: "Đầu chủ ghi cuộc gọi và nhắn chủ nhà từ Hôm nay trong đúng khung hồ sơ căn của cả ứng dụng, và mọi cuộc gọi vào lịch sử của căn"
slug: hom-nay-dung-khung-chung
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [today, inventory]
status: draft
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

Các lời ấy cho làm hàng này. Chúng không phải chữ ký bằng chứng, và nói trước khi có hợp đồng này; `status` vẫn là `draft`.

Luật sản phẩm chạm: SP-1 (hồ sơ ở Hôm nay đọc qua đúng cửa của Bảng hàng), SP-3 (ô nhắn không gửi gì khi chưa bấm). Không bảng mới,
không cửa máy chủ mới, không migration, không đổi mô hình nghiệp vụ.

Thứ tự: đứng trên ZL-5, vào nhánh chính ngay sau ZL-5; ZL-5 không lên bản thử hay bản thật trước hàng này. ZL-6, ZL-8a ghép theo sau.

## Criteria

Trong các tiêu chí: «máy tính» là cửa sổ rộng từ 768; «điện thoại» là dưới 768. D là Đầu chủ đang giữ căn C. C ở một trong hai khung
việc của Hôm nay.

- **AC-1 — Một khung hồ sơ.** Given D ở Hôm nay trên máy tính · When bấm «Ghi cuộc gọi» ở một dòng của «Gọi chỉnh giá» hay của «Hỏi
  lại hàng chờ» · Then hồ sơ của đúng C mở ngay trên Hôm nay, trong khung hồ sơ chung, ở chế độ gọi: không lớp mờ, không ngăn thứ
  hai; tiêu điểm ở nhóm kết quả nên phím kết quả (H G B K, hay số của trạng thái ấy) dùng được ngay; danh sách bên trái vẫn bấm và
  cuộn được, không dòng nào nằm khuất dưới khung; địa chỉ trang mang căn đang mở; «Trước», «Sau» đi theo thứ tự danh sách đang hiện.
  Bấm Lùi của trình duyệt thì hồ sơ đóng, bấm lại nút thì mở lại.
- **AC-2 — Mọi cuộc gọi là cuộc gọi của căn.** Given C «Đang bán», «Đang giao dịch» hay «Tạm ngừng», mở từ Hôm nay, trên máy tính và
  trên điện thoại · When chọn từng kết quả của trạng thái ấy, điền thứ kết quả ấy cần, rồi lưu · Then máy chủ nhận **đúng một** cuộc
  gọi, đúng kết quả, đúng giá đã gõ; C đổi đúng như khi ghi trong hồ sơ ở Bảng hàng (giá mới, ngày xác nhận, trạng thái); lịch sử của
  C có đúng cuộc gọi ấy. «Không nghe máy» cũng vậy: chọn rồi mới lưu, ghi một cuộc gọi, giá và trạng thái của C không đổi. Bấm lưu hai
  lần liền vẫn là một cuộc.
- **AC-3 — Lưu xong thì làm tiếp dòng kế.** Given D vừa lưu một cuộc gọi · When câu trả lời của máy chủ về · Then
  - có người nghe: khung đóng, C rời khung việc theo đúng luật danh sách đang có, hai số đầu màn và số đếm của khung đổi theo cùng luật
    ấy, tiêu điểm ở nút của dòng thế chỗ (C ở cuối thì dòng nay cuối; hết dòng thì phần đầu trang), và câu báo «Đã lưu cuộc gọi của
    <căn>.»;
  - «Không nghe máy»: C ở nguyên chỗ, hai số không đổi, tiêu điểm về nút của C, câu báo «Đã lưu cuộc gọi của <căn>. Căn vẫn ở danh sách
    để gọi lại.»;
  - lưu hỏng (mất mạng, người khác vừa sửa, hết phiên, không đủ quyền, căn chưa đủ thông tin, lỗi máy chủ): khung còn mở, lựa chọn và
    chữ còn nguyên, câu nói lý do là câu của hồ sơ căn;
  - câu trả lời về khi D đã sang căn khác: khung, chữ và tiêu điểm của D đứng yên, chỉ có câu báo nêu tên C.
- **AC-4 — Không mất chữ đang gõ.** Given trong khung có chữ đã gõ (giá, ghi chú, câu trả lời, ô sửa của hồ sơ, câu hỏi gửi chủ nhà) ·
  When bấm «Ghi cuộc gọi» hay «Nhắn» của dòng khác, «Trước», «Sau», «Đóng», hay Esc · Then hộp «Bỏ thay đổi?» hiện trước; «Ở lại» giữ
  nguyên từng chữ và đúng căn; «Bỏ thay đổi» thì mới mở cái vừa bấm. Bấm lại đúng nút của căn đang ghi thì không hỏi, chữ còn, tiêu
  điểm về khung. Mới chọn kết quả mà chưa gõ thì rời ngay, không hỏi. Trên điện thoại, một cuộc gọi lưu từ đáy của hồ sơ đang có chữ gõ dở
  thì cuộc gọi vẫn được lưu, rồi hộp ấy hỏi trước khi rời hồ sơ.
- **AC-5 — Đổi bề rộng qua 768 không mất gì.** Given đang gõ dở trong hồ sơ căn (ô sửa, ghi cuộc gọi, bản nháp căn mới), trong ô nhắn ở
  khung chung, hay trong ngăn đáy mở lúc ở điện thoại · When cửa sổ đổi từ 768 trở lên xuống dưới 768 rồi quay lại, và theo chiều ngược
  lại · Then chữ, lựa chọn và chế độ đang mở còn nguyên; không hộp hỏi nào hiện, không lần lưu hay lần gửi nào xảy ra. Thứ đang mở giữ
  nguyên dáng nó mở lúc đầu cho tới khi đóng.
- **AC-6 — Ô nhắn trong khung chung.** Given S đã nối Zalo · When D bấm «Nhắn» trên máy tính · Then ô nhắn đứng trong chính khung hồ sơ,
  thay chỗ hồ sơ: tên khung là mã căn và tên chủ nhà, mỗi lúc chỉ một trong hai; mở ô nhắn khi đang ghi cuộc gọi và ngược lại đều theo
  AC-4; đóng thì tiêu điểm về nút «Nhắn» của dòng ấy. Ruột ngăn, câu điền sẵn, luật gửi và các trạng thái giữ đúng như ZL-5 đã duyệt: mở,
  đóng hay chuyển dòng không gửi gì. Người dùng đã sang danh sách trong lúc ngăn còn đang tải thì ô viết không giành tiêu điểm. Trên điện
  thoại ô nhắn vẫn là ngăn đáy như ZL-5.
- **AC-7 — Điện thoại giữ dáng, và ngăn đáy luôn vừa màn.** Given Hôm nay ở điện thoại · When bấm «Gọi» · Then như trước: mở số, quay số,
  mở ngăn đáy của đúng C; tải lại trang thì ngăn và lựa chọn còn; số vừa mở thì thẻ mang dấu và dời xuống. Ở 360×640, 667×375, 844×390
  và 360×800 với chữ 200 %, mỗi khổ ở lúc chưa chọn, «Hạ giá» và «Đã cọc / bán»: ngăn không cao hơn màn, tên căn đọc được, phần giữa
  cuộn được tới hết, «Thôi» và «Lưu» nằm trọn trong màn và bấm được, không chữ nào ra ngoài nút hay ngoài màn. Cùng luật cho mọi ngăn
  đáy khác của ứng dụng.
- **AC-8 — Khung hẹp dưới 800 vẫn là một khung.** Given máy tính, vùng danh sách rộng 688, 700, 799, ở Bảng hàng và ở Hôm nay · When bấm
  «Ghi cuộc gọi» · Then chế độ gọi mở ngay trong khung hồ sơ và ghi được trọn một cuộc: khung rộng 320, đúng bằng khung ở vùng 800, nổi
  trên danh sách; phần danh sách không bị che còn từ 368 (vùng 688) tới 479 (vùng 799) và vẫn bấm được; không có ngăn thứ hai. Từ 800
  trở lên mọi con số bề rộng của hàng 14a giữ nguyên. Cửa sổ 768 mở trong khung; cửa sổ 767 mở ngăn đáy.
- **AC-9 — Hồ sơ ở Hôm nay là hồ sơ của Bảng hàng, đúng quyền.** Given D, một Đầu chủ khác, ba vai kia, và người của sàn khác · When mở
  Hôm nay, kể cả với mã của một căn bất kỳ trên địa chỉ · Then hồ sơ của C ở Hôm nay có đúng các phần, các nút và quyền sửa như khi mở C
  ở Bảng hàng; trang chỉ mang hồ sơ của các căn trong hai khung việc và của căn trên địa chỉ, và chỉ khi Bảng hàng cho người ấy xem; mã
  của căn sàn khác hay căn không có thì không mở gì; số đầy đủ của chủ nhà không có trong thứ trang gửi về, chỉ ra sau khi bấm mở số,
  và lần mở được ghi như ở Bảng hàng. Không đọc được Bảng hàng thì danh sách vẫn dùng được, cuộc gọi ghi ở ngăn đáy và vẫn vào lịch sử.
- **AC-10 — Rào giữ khung chung.** Given kho sau hàng này · When chạy bộ kiểm · Then rào `tests/behavior-guard.test.ts` đếm **0** chỗ dựng
  ngăn từ mép phải ngoài khung hồ sơ (trước hàng này: 6), không thêm ngoại lệ nào; chỗ được phép duy nhất là cột phụ của Hộp thư mà chủ
  kho duyệt ngày 24/12. Đưa lại bất kỳ chỗ nào trong sáu chỗ, hay một ngăn mới ở màn khác, thì rào đỏ và nêu tên tệp; kể cả ngăn nằm trong
  một lớp phủ của cùng tệp, hay viết trong tệp kiểu.
- **AC-11 — Tài liệu nói đúng một luật.** Given kho sau hàng này · When đọc quyết định, khuôn họ màn, sổ màn và ghi chú phát hành · Then
  quyết định 0110 nói nó thi hành 0024, thay dòng G-0912-50, và một lần duyệt thay không mở được ngoại lệ cho một quyết định chủ kho đã
  chốt; không trang luật nào đang có hiệu lực còn dạy dựng ngăn phải; «Không nghe máy» nay ghi vào lịch sử, có trong ghi chú phát hành.
  Trang quyết định nào có câu bị hàng này thay thì ghi rõ câu ấy và số trang thay. Hồ sơ đã ký không bị sửa.
- **AC-12 — Bốn khổ, sáng tối, bàn phím.** Given Hôm nay với khung mở ở chế độ gọi, ở lúc đọc hồ sơ và ở ô nhắn · When mở ở 360, 414, 768,
  1024, 1440, sáng và tối · Then trang không cuộn ngang, không chữ nào bị cắt, không vi phạm axe (WCAG 2.2 AA); mở, chọn, gõ, lưu, sang
  dòng kế và đóng làm được trọn bằng bàn phím.
- **AC-13 — Hồ sơ theo lần đọc mới nhất của trang.** Given Hôm nay đang mở · When trang được đọc lại (sau một lần lưu, hay vì có tin mới) ·
  Then căn vừa vào danh sách mở được hồ sơ, với giá mới nhất; thứ vừa lưu ở ngăn đáy có ngay trong hồ sơ của căn, và lần sửa kế tiếp ghi
  đè đúng lên nó, không báo «có người vừa sửa»; hồ sơ đang mở không tự đóng và chữ đang gõ còn nguyên, kể cả khi căn vừa rời danh sách
  vì chính lần lưu trong hồ sơ ấy, hay khi lần đọc lại không mang hồ sơ nào. Chuyển sang sàn khác thì không còn gì của sàn trước.

## Việc làm được ở khung cũ của Hôm nay, và khung chung

Đối từng việc với ngăn phải cũ, để không mất việc nào mà không nói. «Đổi» là đổi có chủ ý, theo cách của hồ sơ căn.

| # | Ở ngăn cũ của Hôm nay | Ở khung chung | Tiêu chí giữ |
| --- | --- | --- | --- |
| 1 | Mở xong bấm H G B K ngay | có | AC-1 |
| 2 | «Hỏi lại hàng chờ»: kết quả của Đang giao dịch, Tạm ngừng, phím số | có | AC-1, AC-2 |
| 3 | «Hạ giá»: gõ giá, đọc lại giá vừa hiểu, lệch hơn 20 % thì hỏi lại | có | AC-2 |
| 4 | Enter trong ô giá là lưu | **đổi**: Ctrl hay ⌘ + Enter, như trong hồ sơ. Ngăn đáy của điện thoại giữ Enter | AC-12 |
| 5 | «Đã cọc / bán»: ba lối 1–3, giá chốt, ngày chốt | có | AC-2 |
| 6 | Căn «Đang bán» chỉ có bốn kết quả | có, thêm các kết quả hồ sơ căn đã có (Chủ tạm ngừng, Chủ đổi ý, Đã nói chuyện) | AC-2 |
| 7 | «Không nghe máy»: một bấm là đóng, không ghi gì | **đổi**: chọn rồi lưu, ghi vào lịch sử. Phím K để chọn còn nguyên | AC-2, AC-3 |
| 8 | Thiếu gì thì «Lưu» nói thiếu gì, con trỏ về ô thiếu | có câu báo; ô thiếu có viền đỏ thay cho con trỏ nhảy tới, như trong hồ sơ | AC-2 |
| 9 | «Thôi» và Esc đóng ngăn | **đổi**: hai lối ấy đưa về xem hồ sơ; «Đóng» của khung mới đóng hồ sơ | AC-4 |
| 10 | Bấm ra ngoài là đóng | **bỏ**: danh sách vẫn dùng được nên bấm ra ngoài là bấm vào danh sách (0024, điều 2) | AC-1, AC-4 |
| 11 | Có chữ thì hỏi trước khi bỏ; chưa gõ thì rời ngay | có | AC-4 |
| 12 | Rời lúc đang lưu: lần lưu đi tiếp, kết quả báo sau, không kéo con trỏ | có | AC-3 |
| 13 | Lưu hỏng: giữ chữ, nói lý do; cuộc trước chưa rõ kết cục thì bảo xem lịch sử trước | có | AC-3 |
| 14 | Lưu xong: căn rời khung, hai số đổi, con trỏ ở dòng kế | có | AC-3 |
| 15 | Điện thoại: mở số, quay số, thẻ dời xuống, giữ cuộc gọi qua lần tải lại | giữ nguyên | AC-7 |
| 16 | «Nhắn»: chọn chủ nhà, câu điền sẵn, gửi, thử lại, tìm trên Zalo, kết bạn | giữ nguyên ruột, đổi khung ở máy tính | AC-6 |
| 17 | «Nhắn»: căn rời danh sách lúc ngăn mở thì chữ còn; đóng thì con trỏ về đúng chỗ | có | AC-4, AC-6 |

Thêm so với khung cũ, vì là chính hồ sơ của căn: tính giá về tay, mục còn thiếu, ghi chú cuộc gọi, giá sàn, lịch sử, so giá, sửa hồ sơ,
ảnh, chủ nhà, ghim khung, chép đường dẫn.

## Màn cùng khối

| Nơi dùng cùng khối | Đổi theo? | Lý do |
| --- | --- | --- |
| Hôm nay, máy tính: ghi cuộc gọi, nhắn | đổi | mục đích của hàng |
| Hôm nay, điện thoại: ngăn ghi cuộc gọi | giữ dáng, đổi chỗ lưu | AC-2, AC-7 |
| Bảng hàng, đáy hồ sơ, vùng dưới 800 | đổi: hết ngăn phải thứ hai | AC-8; thay câu «Vùng làm việc hẹp hơn 800 … thì nút mở ngăn kết quả của hàng 14 như cũ» ở AC-1 của `ghi-cuoc-goi` |
| Bảng hàng, đáy hồ sơ, điện thoại | giữ ngăn đáy | ngăn vừa màn theo AC-7 |
| Ngăn sửa nhanh giá, trạng thái trên điện thoại | giữ, chỉ thêm trần cao | dùng chung ngăn đáy, AC-7 |
| Lưới Bảng hàng, Liên hệ, Nạp tệp, Thành viên | không đổi | khung hồ sơ không đổi chữ hay nút nào |
| Cột phụ của Hộp thư | giữ | chủ kho duyệt riêng ngày 24/12 |
| «Sửa» và bảng kết quả của ZL-6 | hàng sau dùng khối này | ZL-6 ghép theo |

## Coverage

- Chỗ bấm: «Ghi cuộc gọi» | «Nhắn» | «Gọi» | đáy hồ sơ ở Bảng hàng → AC-1, AC-6, AC-7, AC-8. [CE: mọi nơi gọi khối ghi cuộc gọi và ô nhắn trong `src`]
- Khung việc × trạng thái căn × kết quả: Đang bán (9), Đang giao dịch (6), Tạm ngừng (5) × máy tính, điện thoại → AC-2. [CE: `OUTCOMES_BY_STATUS`]
- Kết cục lần lưu: đã lưu | mất mạng | xung đột | từ chối | hết phiên | chưa đủ | lỗi | về muộn → AC-3.
- Vị trí dòng sau khi lưu: giữa | cuối | duy nhất | sang khung kia | ở lại → AC-3.
- Lối rời × đã gõ gì: 6 lối × (chưa gì, chỉ chọn, đã gõ) → AC-4.
- Qua 768: (ô sửa, ghi cuộc gọi, bản nháp, ô nhắn, hai ngăn đáy) × hai chiều → AC-5.
- Bề rộng vùng: 688 | 700 | 799 | 800 | 944 | 1360; cửa sổ 767 | 768 → AC-8.
- Dữ liệu trang có: đủ hồ sơ | thiếu một căn | không đọc được | căn trên địa chỉ đã rời danh sách | căn sàn khác → AC-9.
- Ngăn từ phải: sáu chỗ cũ | thêm chỗ mới | cửa `side` mở lại | trong lớp phủ | trong tệp kiểu → AC-10.
- Lần đọc lại của trang: căn mới vào | căn đang mở vừa rời | không mang hồ sơ nào | sàn khác | sau lần lưu ở ngăn đáy → AC-13.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| today | được — ghi cuộc gọi, nhắn và đọc hồ sơ căn mình giữ (AC-1–AC-9, AC-13) | chặn — không có danh sách việc, không hồ sơ nào mở (AC-9) | chặn — không có danh sách việc, không hồ sơ nào mở (AC-9) | chặn — không có danh sách việc, không hồ sơ nào mở (AC-9) |
| inventory | được — ghi cuộc gọi trong khung ở mọi bề rộng từ 768 (AC-8) | được — như cũ, không có nút «Ghi cuộc gọi» (AC-8) | được — như cũ, không có nút «Ghi cuộc gọi» (AC-8) | được — như cũ, không có nút «Ghi cuộc gọi» (AC-8) |

Hàng này không đổi quyền của vai nào.

## Out of scope

- Mở hồ sơ ở chế độ gọi với kết quả điền sẵn, từ Hộp thư hay từ gợi ý: ZL-6 thêm trên khối của hàng này.
- Đổi dáng của điện thoại sang toàn màn. Điều 5 của 0024 nói về **xem chi tiết**; ngăn đáy để **ghi** đã được duyệt ở hàng 14, 14a và ZL-5,
  nên giữ như đang chạy.
- Đổi câu chữ, luật gửi hay trạng thái nào của ô nhắn.
- Nút nhiều dòng cho cả ứng dụng (nút của bộ có sẵn cao cố định): việc riêng của hệ thiết kế.
- Đường vào hồ sơ từ các màn khác chưa có (Đã gửi, Thành viên).

## Notes

- Bài đã ký phải đổi vì tả ngăn cũ: từng câu cũ, câu mới và vì sao ở `bai-cu-phai-doi.md`. Mỗi ca giữ các vế khác; vế mới chặt bằng hoặc
  hơn vế cũ. Giám sát đồng ý danh sách ngày 28/12.
- Dòng của sổ `hom-nay` không sửa. Sổ của hàng này ghi một dòng nói dòng G-0912-50 hết hiệu lực.
- **Giới hạn đã biết**, đưa lên thẻ Cổng Bằng chứng: chưa có giới hạn nào được đo; mục này điền sau lượt trình duyệt đầu.
