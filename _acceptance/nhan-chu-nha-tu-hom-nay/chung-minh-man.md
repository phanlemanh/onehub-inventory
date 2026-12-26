# Chứng minh màn — nhan-chu-nha-tu-hom-nay

Chủ kho duyệt phạm vi ngày 24/12/2026, chọn lối A (Hỏi-1). Ứng viên ReUI bên dưới là lời khuyên của máy, chưa đánh dấu chọn. Bản mẫu bấm được ở `ban-mau/hom-nay-nhan.html`: ba lối của nút, hai khổ, sáng tối, tám trạng thái, và màn Hộp thư
có việc kế. Ảnh chụp ngày 24/12 từ chính bản mẫu ấy.
**Đây là bản vẽ tĩnh, chưa phải màn chạy thật:** vẽ theo dáng và chữ của kho, dữ liệu mẫu. Khối đọc và viết tin là của ZL-2, chưa vào nhánh chính, nên chưa dựng được bằng khối thật.

## Màn today

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không nối Zalo | không có | không có gì để giữ | không có gì để bỏ | Nhắn chủ nhà từ danh sách việc là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| home | màn mẫu mới | Hôm nay là màn mẫu của họ Trang chủ; hàng này đổi luật «một nút mỗi dòng» của họ nếu chủ kho chọn lối A hay C |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | |
| màn | solution-agents-2 | evidence/reui/solution-agents-2.png | |
| Ngăn nhắn | ai-chat-2 | evidence/reui/ai-chat-2.png | |
| Ngăn nhắn | sheet-9 | evidence/reui/sheet-9.png | |

Khuyên giữ khung danh sách đang có (gốc `solution-users-8`), và ngăn theo `ai-chat-2`: tin ở trên, ô viết có chữ sẵn ở đáy.

### Hướng

| Hướng | Ảnh | Động cơ | Đánh đổi | Chọn |
| --- | --- | --- | --- | --- |
| A · Hai nút cạnh nhau | anh/a-danh-sach-1440-sang.png | Thấy ngay hai cách; gọi vẫn một chạm | Đổi luật một nút mỗi dòng | chọn |
| B · Một nút, hai thẻ trong ngăn | anh/b-soan-1440-sang.png | Giữ luật một nút | Gọi trên điện thoại thêm một chạm | |
| C · Nút hình cạnh nút chữ | anh/c-danh-sach-1440-sang.png | Dòng gọn hơn | Người mới phải đoán hình | |

Lối A ở hai khổ, sáng và tối: `anh/a-danh-sach-*`, `anh/a-soan-*`. Các trạng thái khác: `anh/a-tra-loi-1440-sang.png`, `anh/a-chua-ban-1440-sang.png`, `anh/a-het-luot-tim-360-sang.png`, `anh/a-het-phien-360-sang.png`.
Việc kế trong Hộp thư: `anh/hop-thu-loc-1440-sang.png`, `anh/hop-thu-dang-loc-1440-sang.png` (khuyên), `anh/hop-thu-hang-1440-sang.png` (lối khác).

### Ma trận trạng thái

Các trạng thái của danh sách là của hồ sơ `hom-nay`, không đổi. Bảng này nói về phần hàng ZL-5 thêm: nút «Nhắn», dòng dấu và ngăn nhắn. Đủ các dòng riêng của màn (bảng trong `design.md`) mỗi dòng một ca ở `tests/e2e/nhan-chu-nha-trang-thai.ts`, bốn khổ, sáng và tối.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhan-chu-nha-ngan.test.tsx (while it is being read: khung chờ ở chỗ của tin, hiện từ 1 giây, chưa có ô viết hay nút gửi) |
| Trống | đạt | tests/nhan-chu-nha-ngan.test.tsx (no owner to write to: «Căn này chưa có chủ nhà nào để nhắn»); tests/nhan-chu-nha-hom-nay.test.tsx (none, on any row, without a channel: sàn chưa nối Zalo thì dòng như trước) |
| Không có dòng nào khớp | không áp | Hôm nay không có ô tìm hay bộ lọc; ngăn chỉ có một căn |
| Lỗi | đạt | tests/nhan-chu-nha-ngan.test.tsx (a failed reading offers to read again) |
| Một phần hỏng | đạt | tests/nhan-chu-nha-ngan.test.tsx (while it is open: cửa hỏng thì tin đã đọc và chữ đang gõ còn nguyên; the page cannot be read for a while: ngăn trở lại với chữ đã gõ); tests/nhan-chu-nha-hom-nay.test.tsx (a page that could not read them asks at once: danh sách vẫn dùng được khi chưa đọc được dấu) |
| Chữ dài | đạt | tests/e2e/nhan-chu-nha.spec.ts (long names, long messages and an address without a space: bốn khổ, không gì ra ngoài màn, nút «Gửi» còn trọn, dòng bị cắt đọc được đủ ở chú thích) |
| Không đủ quyền | đạt | tests/nhan-chu-nha-ngan.test.tsx (no right, another keeper: nói rõ, không còn ô viết; another session: ngăn và dấu của người trước không hiện cho người sau) |
| Xung đột khi lưu | đạt | tests/nhan-chu-nha-ngan.test.tsx (the unit went to somebody else; its owner left while the unit stayed: tin không lưu, nói đúng một lần, chữ đã gõ chép lại được) |
| Phiên hết hạn | đạt | tests/nhan-chu-nha-ngan.test.tsx (while it is open: signed out, chữ đang gõ còn và màn dặn chép lại; an answer that was lost, then the session ends: dặn xem cuộc trò chuyện trước khi gửi) |
| Mất mạng khi lưu | đạt | tests/nhan-chu-nha-ngan.test.tsx (an answer that was lost: chữ còn, dấu «Chưa rõ tin đã đi chưa», bấm lại vẫn là một tin) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FramedList | trong-kho | | | | khung danh sách có sẵn của Hôm nay; thêm nút «Nhắn» và dòng dấu |
| BottomSheet | trong-kho | | | | ngăn nhắn: đáy màn ở điện thoại, bên phải từ 768 |
| TouchTarget | trong-kho | | | | vùng chạm 44 px của «Gọi», «Nhắn», không làm dòng cao thêm |
| PaneState | trong-kho | | | | câu và khung chờ trong ngăn, khối của ZL-2 |
| MessageScroller | trong-kho | | | | các tin gần nhất, khối của ZL-2 |
| InputGroup | trong-kho | | | | ô viết của Hộp thư, dùng lại nguyên |
| Tabs | trong-kho | | | | chọn chủ nhà khi căn có hai người |
| Button | trong-kho | | | | «Nhắn», «Gửi», «Đóng» |

## Màn inventory

Chỉ thêm nút phụ «Mở Hộp thư» ở phần Chủ nhà của hồ sơ căn. Không khối mới, không đổi dáng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | thói quen «gọi mà quên hỏi thì phải kết bạn Zalo hỏi lại chủ nhà» | từ hồ sơ căn đi thẳng tới cuộc trò chuyện với chủ nhà | mở ứng dụng Zalo rồi tìm lại người ấy | hỏi lại chủ nhà ngay từ căn đang xem |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng ZL-5 chỉ thêm nút phụ «Mở Hộp thư» vào phần Chủ nhà của hồ sơ căn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4, ảnh chép từ `_acceptance/so-chu-nha/evidence/reui/`.

### Ma trận trạng thái

Đo trên nút «Mở Hộp thư» ở phần Chủ nhà của hồ sơ căn. Các trạng thái của lưới và của hồ sơ là của hàng 4 và hàng 10, không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/nhan-chu-nha.spec.ts (a record that is not open has no way to the inbox: đang tải thì không có nút) |
| Trống | đạt | src/modules/messaging/ui/person/open-inbox.test.tsx (one without any has no button: chủ nhà chưa có cuộc trò chuyện thì không có nút) |
| Không có dòng nào khớp | đạt | tests/e2e/nhan-chu-nha.spec.ts (a record that is not open: lọc không ra dòng nào thì không có nút; hồ sơ mà địa chỉ nêu tên vẫn có) |
| Lỗi | đạt | tests/e2e/nhan-chu-nha.spec.ts (a record that is not open: đọc lỗi thì không có nút) |
| Một phần hỏng | đạt | src/modules/messaging/ui/person/open-inbox.test.tsx (nothing to say of how they stand: chưa đọc được quan hệ Zalo thì nút vẫn có) |
| Chữ dài | không áp | chữ của nút cố định; tên chủ nhà là của phần Chủ nhà, không đổi |
| Không đủ quyền | đạt | src/modules/messaging/ui/person/open-inbox.test.tsx (another session: không nêu cuộc trò chuyện của người trước); tests/e2e-db/nhan-chu-nha-dung-nguoi.ts (E8: người không đọc được cuộc trò chuyện thì cửa từ chối) |
| Xung đột khi lưu | không áp | nút chỉ mở trang, không ghi gì |
| Phiên hết hạn | không áp | nút chỉ mở trang; hết phiên thì khung App Shell đưa tới đăng nhập |
| Mất mạng khi lưu | không áp | nút chỉ mở trang, không ghi gì; mất mạng lúc mở hồ sơ thì không có nút |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | nút phụ «Mở Hộp thư», là một đường dẫn |
| TouchTarget | trong-kho | | | | vùng chạm 44 px ở điện thoại |

## Màn contacts

Chỉ thêm nút phụ «Mở Hộp thư» ở hồ sơ liên hệ. Không khối mới, không đổi dáng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | thói quen «gọi mà quên hỏi thì phải kết bạn Zalo hỏi lại chủ nhà» | từ hồ sơ chủ nhà đi thẳng tới cuộc trò chuyện với họ | mở ứng dụng Zalo rồi tìm lại người ấy | hỏi lại chủ nhà ngay từ hồ sơ đang xem |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng ZL-5 chỉ thêm nút phụ «Mở Hộp thư» |

### Ảnh cạnh màn mẫu

Hai hồ sơ cùng mở, cùng một nút «Mở Hộp thư», chụp khi đã đăng nhập ở một sàn dựng nên có đủ khung và cột thứ hai (`rang/chay.sh anh-mau`).

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/mau/contacts-360.png | evidence/mau/inventory-360.png | sàn dựng (bốn căn, bốn chủ nhà), vai Đầu chủ, chủ nhà đã nhắn cho sàn |
| 414 | evidence/mau/contacts-414.png | evidence/mau/inventory-414.png | sàn dựng (bốn căn, bốn chủ nhà), vai Đầu chủ, chủ nhà đã nhắn cho sàn |
| 1024 | evidence/mau/contacts-1024.png | evidence/mau/inventory-1024.png | sàn dựng (bốn căn, bốn chủ nhà), vai Đầu chủ, chủ nhà đã nhắn cho sàn |
| 1440 | evidence/mau/contacts-1440.png | evidence/mau/inventory-1440.png | sàn dựng (bốn căn, bốn chủ nhà), vai Đầu chủ, chủ nhà đã nhắn cho sàn |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai, đầu màn, khung vùng, thanh công cụ, lưới và chân bảng ở cùng chỗ như Bảng hàng; hàng này không đổi bố cục |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột đầu là Tên liên hệ, cột thứ hai lọc theo loại liên hệ, không có góc nhìn đã lưu (hồ sơ `lien-he-tren-luoi`); hàng này không chạm cột nào |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: «Hiển thị» và nút toàn màn hình ở bên phải, ô lọc dưới mỗi tiêu đề và mũi tên sắp xếp như Bảng hàng |
| Bảng | giống | ảnh 1440: cột số dòng, cột đầu ghim, kẻ dọc giữa cột, dòng đang mở có nền và viền đầu dòng như Bảng hàng |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: hồ sơ trong ngăn cạnh bảng, cùng nút ghim, trước, sau, đóng; «Mở Hộp thư» là nút phụ có viền như «Tìm trên Zalo», ngay dưới câu nói quan hệ trên Zalo ở cả hai hồ sơ |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: nút chỉ có khi đã có cuộc trò chuyện mở được; chưa có thì hồ sơ như trước, không khung chờ riêng (`tests/e2e/nhan-chu-nha.spec.ts`, ca hồ sơ) |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cách ghi của Liên hệ có từ hàng 13a; nút mới chỉ mở Hộp thư, không ghi gì |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md`; «Mở Hộp thư» là một liên kết, tới bằng Tab và mở bằng Enter |
| Điện thoại | giống | ảnh 360: hồ sơ phủ kín màn, vùng chạm của nút cao 44 px và nằm trong khổ, trang không cuộn ngang, như hồ sơ căn |
| Tốc độ mở màn | giống | ảnh 1024: cuộc trò chuyện được đọc cùng lần đọc các chủ nhà của trang, không thêm lần gọi cho từng liên hệ |
| Chữ và nhãn | giống | ảnh 1440: «Mở Hộp thư» do một thành phần viết cho cả hai hồ sơ (`src/modules/messaging/ui/open-inbox.tsx`), tên màn lấy từ `ontology/labels.yaml` |
| Quyền theo vai | giống | ảnh 1440: nút chỉ hiện với người mở được cuộc trò chuyện ấy, cùng một luật ở hai hồ sơ (`src/modules/messaging/ui/person/people.tsx`, `tests/e2e-db/nhan-chu-nha-viec-ke.ts`) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | nút phụ «Mở Hộp thư», cùng nút của hồ sơ căn |
| TouchTarget | trong-kho | | | | vùng chạm 44 px ở điện thoại |

## Màn inbox

Hàng này thêm việc kế trên ô viết, «Lọc» theo việc và cột căn vào màn của ZL-2; không đổi khung ba vùng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Việc kế trong hộp thư là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Hộp thư là màn mẫu của họ Hộp thư do hàng ZL-2 mở; hàng ZL-5 thêm phần vào vùng danh sách và ô viết, không đổi khung |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/hop-thu-doc-va-tra-loi/evidence/reui/`.

### Ma trận trạng thái

Các trạng thái của danh sách và cuộc trò chuyện là của hồ sơ `hop-thu-doc-va-tra-loi`, không đổi. Bảng này nói về việc kế, «Lọc» và lời ở chỗ «Gửi lại».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/messaging/ui/inbox/next-task.test.tsx (the filter comes once it is known that they keep a unit: chưa biết thì chưa có «Lọc», danh sách vẫn đọc được) |
| Trống | đạt | src/modules/messaging/ui/inbox/next-task.test.tsx (an owner without one says nothing; a keeper with nothing left to do today keeps the filter) |
| Không có dòng nào khớp | đạt | src/modules/messaging/ui/inbox/next-task.test.tsx (nobody with that task: «Không có cuộc nào có việc này» và nút «Bỏ lọc») |
| Lỗi | đạt | src/modules/messaging/ui/inbox/next-task.test.tsx (the tasks cannot be read: không nói là không có, mà cho đọc lại) |
| Một phần hỏng | đạt | src/modules/messaging/ui/inbox/next-task.test.tsx (the tasks cannot be read: chỉ bộ lọc hỏng, danh sách và cuộc đang mở còn nguyên) |
| Chữ dài | đạt | tests/e2e/hop-thu.spec.ts (every state says its words, stands still and keeps the box whole: tên và tin dài ở bốn khổ) |
| Không đủ quyền | đạt | src/modules/messaging/ui/inbox/next-task.test.tsx (a list agent who keeps no unit has no task and no filter; another session: việc kế của người trước mất trước khi đọc của người sau) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/inbox/next-task.test.tsx (a question from Today that did not go: căn sang người khác thì «Để người ấy gửi lại» thay cho nút) |
| Phiên hết hạn | không áp | việc kế và bộ lọc chỉ đọc; hết phiên là của cả màn, đã có ở hồ sơ `hop-thu-doc-va-tra-loi` |
| Mất mạng khi lưu | không áp | việc kế và bộ lọc không ghi gì; mất mạng khi gửi là của ô viết, đã có ở hồ sơ `hop-thu-doc-va-tra-loi` |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | tên việc đang lọc |
| DropdownMenu | trong-kho | | | | chọn việc để lọc |
| Button | trong-kho | | | | «Lọc», «Bỏ lọc» |
| PaneState | trong-kho | | | | câu khi không có cuộc nào, khối của ZL-2 |
