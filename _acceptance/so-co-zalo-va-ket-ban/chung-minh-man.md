# Chứng minh màn — so-co-zalo-va-ket-ban

Hàng ZL-4 thêm một khối «người Zalo» ngay dưới số điện thoại, ở hồ sơ căn và hồ sơ liên hệ, và một cột «Zalo» cùng một mục «…» ở bảng
Liên hệ. Ở Hộp thư (màn của ZL-2), dòng của chủ nhà chưa nhắn tới và đáy cuộc trò chuyện của họ nói quan hệ và mời được. Không thêm
màn, phần, ngăn hay hộp thoại.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | số chủ nhà là tài sản của đầu chủ | số chỉ đầu chủ giữ căn và trưởng nhóm thấy; tìm trên Zalo và mời thì chỉ đầu chủ giữ căn, trưởng nhóm chờ ZL-3 | không có khối Zalo nào ở Quỹ hàng để giữ | quyền mời không rộng hơn quyền xem số, và khớp với người đọc được câu trả lời trong Hộp thư |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng ZL-4 chỉ thêm vào một phần của hồ sơ căn trong ngăn của màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4, ảnh chép từ `_acceptance/so-chu-nha/evidence/reui/`.

### Ma trận trạng thái

Đo trên thứ hàng ZL-4 thêm vào phần «Chủ nhà» của hồ sơ căn: khối «người Zalo» dưới số, ô lời chào và mục «…». Phần còn lại của màn,
so với `main` ở `121be6504`:

- Không đổi một dòng: lưới Bảng hàng (`src/modules/listings/ui/inventory-grid.tsx`) và hồ sơ căn
  (`src/modules/listings/ui/listing-record.tsx`).
- Có đổi: `src/modules/contacts/ui/owner-part.tsx` chừa chỗ cho khối dưới dòng số và dưới ô số; `src/components/candidate/row-actions.tsx`
  nhận một việc bị khoá kèm lý do; `src/components/candidate/data-region.tsx` giữ chỗ cho dòng đang mở khi «Trước», «Sau»;
  `src/components/candidate/record-panel.tsx` cho câu hỏi «Bỏ thay đổi?» giữ nút bỏ 600 ms, chỉ khi nơi hỏi bật (ở hàng này là ô lời
  chào), hình không đổi. Bài trạng thái cũ (`src/modules/contacts/ui/owner-part.test.tsx`, `tests/grid.test.tsx`,
  `tests/behavior.test.tsx`) không đổi một dòng và vẫn xanh.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/ket-ban.spec.ts («Đang tìm…» và «Đang gửi…» ở mọi chỗ, bốn khổ); src/modules/messaging/ui/person/people.test.tsx (lưu lúc đang tìm: dòng của chủ nhà vẫn «Đang tìm…» tới khi có câu trả lời) |
| Trống | đạt | src/modules/messaging/ui/person/people.test.tsx (chưa biết gì về chủ nhà: không chiếm chỗ dưới dòng); src/modules/messaging/ui/person/person.test.tsx (không có số: không có gì để tìm; số không có Zalo: một câu nói rõ) |
| Không có dòng nào khớp | không áp | Khối không có ô lọc hay ô tìm; lưới Bảng hàng không đổi (`src/modules/listings/ui/inventory-grid.tsx` giống `main`) |
| Lỗi | đạt | src/modules/messaging/ui/person/person.test.tsx (mỗi lý do một câu «Chưa tìm được:» hay «Chưa đi:», nút tìm lại đứng cạnh lý do, lời chào còn nguyên) |
| Một phần hỏng | đạt | src/modules/messaging/ui/person/person.test.tsx (không đọc được quan hệ: không nói gì về Zalo, không nút nào); src/modules/messaging/ui/person/use-people.test.tsx (đã gửi mà không đọc lại được quan hệ: vẫn nói đã mời) |
| Chữ dài | đạt | tests/e2e/ket-ban.spec.ts (tên dài trên Zalo ở bốn khổ: không gì vượt ngăn; bỏ cắt chữ thì bài đỏ) |
| Không đủ quyền | đạt | src/modules/messaging/ui/person/person.test.tsx (tám vai, sáu thứ; không phải chủ nhà của căn mình giữ: một dòng có ổ khoá, không nút); tests/db/ket-ban-ai-lam-gi.db.test.ts (cửa và cơ sở dữ liệu cũng từ chối) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/person/person.test.tsx (đồng nghiệp tìm ra người khác giữa lúc soạn: câu và chữ chờ tới khi rời ô; số đổi giữa chừng: không gửi, mời tìm lại) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/person/use-people.test.tsx (hết phiên: tên và ảnh mất khỏi màn; mất trả lời rồi hết phiên: nói chưa rõ lời mời đã đi chưa, đăng nhập lại gửi cùng một mã) |
| Mất mạng khi lưu | đạt | tests/e2e-db/ket-ban-mot-lan-bam.spec.ts (câu trả lời của lần bấm bị mất: bấm lại cùng chữ, một lời mời); src/modules/messaging/ui/person/use-people.test.tsx (gọi lại bằng cùng một mã) |
| Link hết hạn | không áp | Chỉ trang khách có link |

Mỗi trạng thái `zalo-*` của màn trong `design.md` có một cảnh trong `tests/e2e/ket-ban.spec.ts`.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Item | trong-kho | | | | khối «người Zalo» ngay sau khi tìm: ảnh, tên trên Zalo, quan hệ, một nút |
| Avatar | trong-kho | | | | ảnh trên Zalo, không có ảnh thì chữ đầu tên |
| InputGroup | trong-kho | | | | ô lời chào, cùng dáng ô viết của Hộp thư: số đếm bên trái, «Thôi» và «Gửi lời mời» bên phải |
| RecordField | trong-kho | | | | ô số của chủ nhà đang ghi |
| RowActions | trong-kho | | | | «Tìm trên Zalo» trong «…» của dòng chủ nhà |
| Button | trong-kho | | | | «Tìm trên Zalo», «Kết bạn» |

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | thói quen «gọi mà quên hỏi thì phải kết bạn Zalo hỏi lại chủ nhà»; số che, «Hiện số» mỗi lần là một dấu | tìm trên Zalo không mở số ra màn nên không tính là một lần xem số; mời từ đúng chỗ có số | ra ứng dụng Zalo gõ lại số | đầu chủ mời ngay ở chỗ có số, và đồng nghiệp cùng giữ căn biết ai đã mời |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ đã theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng ZL-4 thêm một cột chọn, một mục vào «…» và một khối trong hồ sơ, không đổi bố cục |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/canh-mau/contacts-360.png | evidence/canh-mau/inventory-360.png | một sàn thử của rang/canh-mau.pw.ts: cùng Đầu chủ, bảy chủ nhà và bảy căn của họ |
| 414 | evidence/canh-mau/contacts-414.png | evidence/canh-mau/inventory-414.png | một sàn thử của rang/canh-mau.pw.ts: cùng Đầu chủ, bảy chủ nhà và bảy căn của họ |
| 1024 | evidence/canh-mau/contacts-1024.png | evidence/canh-mau/inventory-1024.png | một sàn thử của rang/canh-mau.pw.ts: cùng Đầu chủ, bảy chủ nhà và bảy căn của họ |
| 1440 | evidence/canh-mau/contacts-1440.png | evidence/canh-mau/inventory-1440.png | một sàn thử của rang/canh-mau.pw.ts: cùng Đầu chủ, bảy chủ nhà và bảy căn của họ |

Hồ sơ mở cạnh bảng ở khổ 1440: evidence/canh-mau/contacts-1440-ho-so.png và evidence/canh-mau/inventory-1440-ho-so.png.

### Mặt so

Hàng ZL-4 chỉ thêm cột «Zalo», mục «Tìm trên Zalo» trong «…» và khối dưới số trong hồ sơ. Cả mười hai mặt dưới đây so lại
trên ảnh chụp ở hàng này, không chép kết quả của hàng trước.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: cột trái, đường dẫn đầu màn, nút việc chính bên phải và khung lưới đứng đúng chỗ như Bảng hàng |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột chính là tên người, cột trái lọc theo loại liên hệ, không có góc nhìn lưu; cột «Zalo» đứng ngay sau «Số liên hệ». Lệch với bản mẫu đã duyệt: ở 1440 px khi cột trái mở, «Nguồn liên hệ» bị cắt và «Ngày tạo» phải kéo ngang mới thấy; trước hàng này cả bảng vừa khung (`_acceptance/luoi-mot-kieu-dong-cong-cu/evidence/sau/contacts-1440.png`) |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: ô lọc «Zalo» là nút «Chọn» như «Trạng thái» của Bảng hàng, có mũi tên sắp xếp; «Hiển thị» và nút toàn màn hình cùng chỗ |
| Bảng | giống | ảnh 1440: cột số dòng, chiều cao dòng, đường kẻ, chân đếm «7 dòng»; cột «Zalo» là chữ thường, không màu. Dòng cuối của Liên hệ không có đường kẻ dưới, đã vậy từ trước hàng này |
| Mở chi tiết cạnh bảng | giống | ảnh 1440 lúc mở hồ sơ: ngăn cùng bề rộng, dòng đang mở có vạch và nền, công cụ thu về biểu tượng; dấu «Đã mời kết bạn» nằm dưới số |
| Trạng thái tải, trống, lỗi | khác — có lý do | `src/modules/messaging/ui/person/people.test.tsx`: ảnh không có ba trạng thái này; chúng do vùng lưới chung vẽ và bài của nó (`tests/grid.test.tsx`) giống `main`; riêng cột «Zalo» để ô trống khi không đọc được quan hệ, bảng vẫn dùng được |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/messaging/ui/person/person.test.tsx`: mời không phải lưu ô nên không có «Hoàn tác»; kết quả là dấu có ngày và tên người mời ngay dưới số |
| Phím tắt | giống | ảnh 1440 lúc mở hồ sơ: ô đang chọn có viền như Bảng hàng; tìm, đọc, sửa lời chào và gửi chỉ bằng bàn phím có bài riêng ở tests/e2e/ket-ban.spec.ts |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: chỉ Bảng hàng đã khai thẻ, Liên hệ giữ bảng; cột «Zalo» nằm sau khi vuốt ngang, còn «…» và hồ sơ có đủ việc |
| Tốc độ mở màn | khác — có lý do | `tests/e2e-db/ket-ban-lan-luot.spec.ts`: thêm một lần đọc quan hệ cho cả danh sách, từ máy chủ của mình; mở, sắp, lọc sáu mươi người không hỏi Zalo lần nào |
| Chữ và nhãn | giống | ảnh 1440: tiêu đề cột, ô lọc và sáu chữ của cột cùng cỡ và kiểu với Bảng hàng; chữ lấy từ `ontology/labels.yaml` và bảng chữ chung với Hộp thư |
| Quyền theo vai | khác — có lý do | `tests/support/ket-ban-ai-lam-gi.ts`: cột và nút chỉ có ở Đầu chủ khi sàn đã nối Zalo; người không phải chủ nhà của căn mình giữ thì ô là «—» |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | cột «Zalo» là cột chọn có nhãn riêng từng giá trị, lọc như cột «Loại liên hệ»; «Trước», «Sau» đi tiếp khi người vừa mời rời bộ lọc |
| RowActions | trong-kho | | | | «Tìm trên Zalo» đứng sau «Sửa», trước việc xoá; mỗi việc mang dấu «của mình» riêng |
| Item | trong-kho | | | | cùng khối «người Zalo» của Bảng hàng |
| Avatar | trong-kho | | | | như trên |
| InputGroup | trong-kho | | | | cùng ô lời chào |
| Button | trong-kho | | | | «Tìm trên Zalo» cạnh «Hiện số», «Kết bạn» trong khối |

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Hộp thư Zalo là việc mới của kho này (đợt zalo-1) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Hộp thư là màn mẫu của họ Hộp thư, mở ở ZL-2; hàng ZL-4 chỉ thêm vào dòng của chủ nhà chưa nhắn tới và vào ô viết của cuộc ấy, không đổi ba vùng |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của ZL-2, ảnh chép từ `_acceptance/hop-thu-doc-va-tra-loi/evidence/reui/`.

### Ma trận trạng thái

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (loading, ca của ZL-2 giữ nguyên, tệp chỉ thêm ca); src/modules/messaging/ui/inbox/invite.test.tsx (đang mời: ô chữ và nút gửi khoá lại, một lời mời) |
| Trống | đạt | src/modules/messaging/ui/inbox/invite.test.tsx (chủ nhà chưa có cuộc: giữa khung nói tin sẽ hiện ở đây, đáy là quan hệ và «Kết bạn») |
| Không có dòng nào khớp | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (no-match, ca của ZL-2 giữ nguyên, tệp chỉ thêm ca) |
| Lỗi | đạt | src/modules/messaging/ui/inbox/invite.test.tsx (lời mời chưa đi: câu lý do, chữ còn nguyên) |
| Một phần hỏng | đạt | tests/db/ket-ban-hop-thu.db.test.ts (chỉ người chưa có tin mang quan hệ; cuộc đã có tin giữ nguyên như ZL-2) |
| Chữ dài | đạt | tests/e2e/ket-ban.spec.ts (dòng danh sách và đáy cuộc ở bốn khổ, sáng và tối: trang không vượt cửa sổ) |
| Không đủ quyền | đạt | tests/db/ket-ban-hop-thu.db.test.ts (chỉ người giữ căn của chủ nhà); src/modules/messaging/ui/inbox/invite.test.tsx (căn đổi người giữa lúc soạn: lời chào còn để chép) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/inbox/invite.test.tsx (chủ nhà nhắn tới, hay đồng nghiệp tìm được người khác, giữa lúc soạn) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/inbox/invite.test.tsx (hết phiên: tên mất khỏi màn, lời chào đã sửa còn để chép) |
| Mất mạng khi lưu | đạt | src/modules/messaging/ui/inbox/invite.test.tsx (mất kết nối: nút gửi mất, chữ còn nguyên, có lại thì gửi được) |
| Link hết hạn | không áp | chỉ trang khách có link |

Mỗi trạng thái `zalo-*` của màn trong `design.md` có một ca trong `invite.test.tsx` và một cảnh trong `tests/e2e/ket-ban.spec.ts`.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| InputGroup | trong-kho | | | | ô viết của cuộc thành ô lời chào: cùng chỗ, cùng dáng, thêm số đếm và «Thôi» |
| Button | trong-kho | | | | «Tìm trên Zalo», «Kết bạn» ở dòng và ở đáy cuộc |
| Avatar | trong-kho | | | | chữ đầu tên; Hộp thư không hiện tên hay ảnh trên Zalo |
