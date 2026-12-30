# Chứng minh màn — ket-ban-va-nhan-tin-khach

Hàng ZL-8a mở cột «Zalo» và phần Zalo của hồ sơ liên hệ cho Đầu khách, đúng khối ZL-4 dựng cho Đầu chủ. Màn Hộp thư thêm ngày 25/12, khi ZL-2 đã có trong nền của nhánh.
Ảnh ở `anh/`, nguồn ở `ban-mau/hop-thu.html`. Phần đòi từ lúc hợp đồng `implemented` điền ngày 26/12.

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | màn Liên hệ là một lưới, mỗi người một dòng, mở ngăn hồ sơ bên phải | lưới, ngăn hồ sơ, người phụ trách | không có gì | Hàng này chỉ thêm chữ vào cột và khối ZL-4 đã dựng |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | Liên hệ đã thuộc họ Lưới từ hàng 13a |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/contacts-360.png | evidence/inventory-360.png | sàn thử của `rang/anh-man.pw.ts` (kho căn mẫu, ba khách mua: đã là bạn, chưa kết bạn, chưa tìm), vai Đầu khách, nền sáng |
| 414 | evidence/contacts-414.png | evidence/inventory-414.png | sàn thử của `rang/anh-man.pw.ts` (kho căn mẫu, ba khách mua: đã là bạn, chưa kết bạn, chưa tìm), vai Đầu khách, nền sáng |
| 1024 | evidence/contacts-1024.png | evidence/inventory-1024.png | sàn thử của `rang/anh-man.pw.ts` (kho căn mẫu, ba khách mua: đã là bạn, chưa kết bạn, chưa tìm), vai Đầu khách, nền sáng |
| 1440 | evidence/contacts-1440.png | evidence/inventory-1440.png | sàn thử của `rang/anh-man.pw.ts` (kho căn mẫu, ba khách mua: đã là bạn, chưa kết bạn, chưa tìm), vai Đầu khách, nền sáng |

Ảnh Bảng hàng chụp lại ngày 30/12: màn mẫu nay có thêm lọc «Loại hình» (dãy thẻ từ 1024, nút ở điện thoại), vào `main` 26/12 bằng `605a6cd99`. Hàng này không đổi Bảng hàng ở chỗ ấy.

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai, đầu màn, thanh công cụ, lưới và chân bảng như Bảng hàng; hàng ZL-8a không đổi bố cục |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột đầu là Tên liên hệ, có cột «Zalo» của ZL-4, nay hiện cho Đầu khách; không có «Góc nhìn» vì liên hệ chưa có góc nhìn từ hàng 13a |
| Thanh công cụ, lọc, tìm, sắp xếp | khác — có lý do | `src/modules/listings/ui/type-scope.ts`: hàng lọc dưới đầu cột, mũi tên sắp xếp, «Hiển thị», toàn màn hình như Bảng hàng, cột «Zalo» lọc bằng «Chọn» như cột «Trạng thái»; Liên hệ không có «Loại hình», «Trạng thái», «Góc nhìn» và «Thêm góc nhìn» của riêng Bảng hàng |
| Bảng | giống | ảnh 1440: cột số, cột đầu đứng yên, chiều cao dòng và đường kẻ như Bảng hàng; ba khách ở ba trạng thái Zalo, chữ thường không màu |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: chữ cột đầu là nút mở hồ sơ trong ngăn cạnh bảng như Bảng hàng; khối «người Zalo» nằm trong hồ sơ ấy |
| Trạng thái tải, trống, lỗi | khác — có lý do | `src/modules/messaging/ui/person/buyer.test.tsx`: khung chung của lưới giữ nguyên, chỉ khối Zalo trong hồ sơ có câu riêng cho khách mua |
| Ghi và báo đã lưu | khác — có lý do | `tests/e2e-db/khach-tim.spec.ts`: «Tìm trên Zalo» và «Kết bạn» là việc gửi ra Zalo, nên kết quả hiện ngay trong khối, không phải một ô đã lưu |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md` |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: Liên hệ chưa khai thẻ nên giữ bảng ở mọi khổ, Bảng hàng đổi thành danh sách thẻ; cột «Zalo» cuộn ngang trong vùng, trang không cuộn |
| Tốc độ mở màn | giống | ảnh 1024: quan hệ Zalo đọc cùng một lần với danh sách ở máy chủ, không thêm lần gọi nào lúc mở |
| Chữ và nhãn | giống | ảnh 1440: đầu cột và tên vùng lấy từ `ontology/labels.yaml` như Bảng hàng |
| Quyền theo vai | khác — có lý do | `tests/db/khach-quyen.db.test.ts`: Đầu khách chỉ thấy quan hệ Zalo của khách mình phụ trách, Trưởng nhóm thấy cả sàn, Quản trị sàn không mở được Liên hệ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | cột «Zalo» của ZL-4 trên lưới chung, nay hiện cho Đầu khách với khách mình phụ trách |
| RowActions | trong-kho | | | | «Tìm trên Zalo» của ZL-4 trong «…» của dòng |
| Item | trong-kho | | | | khối «người Zalo» của ZL-4 trong hồ sơ liên hệ |
| Avatar | trong-kho | | | | ảnh trên Zalo, không có ảnh thì chữ đầu tên |
| InputGroup | trong-kho | | | | ô lời chào của ZL-4, câu chào viết riêng cho khách mua |
| Button | trong-kho | | | | «Tìm trên Zalo» cạnh «Hiện số», «Kết bạn» trong khối |

## Màn inbox

Hàng này mở màn của ZL-2 cho Đầu khách và thêm bốn chỗ nhỏ: dòng nhắc trên danh sách, dấu «Chưa rõ phía» với hai nút, câu nhắc sau khi gộp, các câu cho khách mua. Khung ba vùng không đổi; Đầu khách không có cột «Căn của chủ này».

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Trò chuyện với khách qua Zalo của sàn là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Hộp thư là màn mẫu của họ Hộp thư do hàng ZL-2 mở; hàng này thêm chỗ vào danh sách và cuộc trò chuyện, không đổi khung |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/hop-thu-doc-va-tra-loi/evidence/reui/`.

### Ma trận trạng thái

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (loading, của ZL-2, không đổi); src/modules/messaging/ui/inbox/buyer-inbox.test.tsx (đang tìm một khách: dòng nói số nào bằng ba số cuối) |
| Trống | đạt | src/modules/messaging/ui/inbox/buyer-inbox.test.tsx (Đầu khách chưa có ai nhắn: nói mời khách ở đâu); tests/e2e/khach.spec.ts (câu ấy ở bốn khổ) |
| Không có dòng nào khớp | đạt | src/modules/messaging/ui/inbox/buyer-inbox.test.tsx (Đầu khách tìm không ra ai: câu mời gõ tên khác, không nhắc mã căn); src/modules/messaging/ui/inbox/inbox-screen.test.tsx (no-match, của ZL-2) |
| Lỗi | đạt | src/modules/messaging/ui/inbox/buyer-inbox.test.tsx (chưa xếp được phía: nói ra, dòng vẫn chưa rõ); src/modules/messaging/ui/inbox/inbox-screen.test.tsx (error, của ZL-2) |
| Một phần hỏng | đạt | src/modules/messaging/ui/inbox/buyer-invite.test.tsx (hết lượt của khách mua: nói ở dòng khách, chủ nhà cạnh đó vẫn mời được) |
| Chữ dài | đạt | tests/e2e/khach.spec.ts (mọi trạng thái của hàng này ở bốn khổ, sáng và tối: trang đứng yên, ô viết còn nguyên) |
| Không đủ quyền | đạt | src/modules/messaging/ui/inbox/lost-buyer.test.tsx (mất vai giữa chừng: không gì đã đọc hiện lại, có vai lại thì chữ còn đó); tests/db/khach-quyen.db.test.ts (cửa từ chối theo từng vai) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/inbox/lost-buyer.test.tsx (khách sang người khác lúc đang viết: tin mất khỏi màn, chữ còn để chép); src/modules/messaging/ui/inbox/buyer-inbox.test.tsx (dòng máy đã tự xếp: không đổi, nói lý do) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/inbox/lost-buyer.test.tsx (hết phiên lúc đang viết cho khách: tin mất khỏi màn và không hiện lại khi mất mạng, chữ đang viết còn để chép) |
| Mất mạng khi lưu | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (offline, của ZL-2: chữ còn nguyên, «Thử lại»); src/modules/messaging/ui/inbox/lost-buyer.test.tsx (mất mạng sau khi đã mất quyền: không gì hiện lại) |
| Link hết hạn | không áp | chỉ trang khách có link |

Mỗi trạng thái riêng của hàng này trong `design.md` có một cảnh trong `tests/e2e/khach-trang-thai.ts`, chạy ở bốn khổ bởi `tests/e2e/khach.spec.ts`; ca đầu của tệp ấy đỏ khi bảng có dòng mà không cảnh nào đo.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Message | trong-kho | | | | dòng tin của ZL-2; dấu «Chưa rõ phía» đứng dưới dòng |
| Button | trong-kho | | | | hai nút xếp phía, «Tìm trên Zalo», «Kết bạn» |
| Badge | trong-kho | | | | dấu «Chưa rõ phía» |
| DropdownMenu | trong-kho | | | | «…» của một dòng tin: xếp lại phía |
| InputGroup | trong-kho | | | | ô viết và ô lời chào, như ZL-2 và ZL-4 |
| Avatar | trong-kho | | | | chữ đầu tên; Hộp thư không hiện tên hay ảnh trên Zalo |
