# Chứng minh màn — the-can-va-anh-chu-gui

Màn `inbox` và họ Hộp thư sinh ra ở ZL-2. Hợp đồng duyệt khi ZL-2 chưa vào bản chính nên chưa khai `inbox` trong `screens:`; thêm vào trước lượt chấm. Hàng này thêm hai việc vào màn ấy, không đổi dáng, và thêm phần ảnh vào hộp xoá dữ liệu cá nhân ở màn Liên hệ.

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Hộp thư Zalo là việc mới của kho này (đợt zalo-1) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Chính màn mẫu của họ, chủ kho nhận ở ZL-2 ngày 24/12; hàng này chỉ thêm phần trong cuộc trò chuyện |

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
| Chờ tải | đạt | src/modules/messaging/ui/inbox/photo-group.test.tsx (ảnh chỉ hỏi khi cuộn tới; đang thêm thì nói «Đang thêm 1/3…» và không bấm được gì khác); tests/e2e/the-can-anh.spec.ts (photo-loading: ô chờ đúng khổ); màn chờ của cả Hộp thư là của ZL-2, không đổi |
| Trống | đạt | src/modules/messaging/ui/inbox/unit-card.test.tsx (không giữ căn nào của chủ nhà này: không có gì để bấm); src/modules/messaging/ui/inbox/photo-group.test.tsx (người không giữ căn chỉ xem ảnh, không nút mờ) |
| Không có dòng nào khớp | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (tìm không ra ai, của ZL-2, không đổi); hàng này không thêm chỗ tìm hay lọc nào |
| Lỗi | đạt | src/modules/messaging/ui/inbox/photo-group.test.tsx (ảnh không tải được: câu lý do ở đúng ảnh và «Thử lại»); src/modules/messaging/ui/inbox/write-box.test.tsx (thẻ không đọc được: nói ra, thẻ trước đó ở lại) |
| Một phần hỏng | đạt | src/modules/messaging/ui/inbox/use-add-photos.test.tsx (một ảnh không vào được thì các ảnh kia vẫn vào, nói rõ ảnh nào và vì sao); src/modules/messaging/ui/inbox/photo-group.test.tsx («Đã vào 2/3 ảnh.», «Thử lại» chỉ thử ảnh còn thiếu) |
| Chữ dài | đạt | tests/e2e/the-can-anh.spec.ts (mọi trạng thái của hàng này ở bốn khổ: trang không rộng hơn cửa sổ, có phép phá); src/modules/messaging/ui/inbox/write-box.test.tsx (chữ và thẻ dài quá 2.000 ký tự: có câu nói, không gửi) |
| Không đủ quyền | đạt | tests/db/the-can-anh-cua.db.test.ts (cửa ảnh và cửa thẻ từ chối theo vai và theo căn đang giữ); src/modules/messaging/ui/inbox/photo-group.test.tsx (căn không còn của mình: một câu; ảnh ở căn người khác giữ: không mã căn, không lối mở) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/inbox/write-box.test.tsx (căn đổi giữa lúc soạn: thẻ mới hiện ra, chữ còn nguyên, không tự gửi); src/modules/messaging/ui/inbox/use-add-photos.test.tsx (đồng nghiệp vừa đưa ảnh vào: không gửi lần hai) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (chữ đang viết còn để chép, đăng nhập quay về đúng cuộc, của ZL-2); src/modules/messaging/ui/inbox/use-inbox.test.tsx (hết phiên lúc xem hay thêm ảnh: không gì đã đọc ở lại trên màn, chữ còn; thẻ đã chọn là điều đã đọc nên bỏ, chọn lại một lần bấm) |
| Mất mạng khi lưu | đạt | src/modules/messaging/ui/inbox/write-box.test.tsx (không biết tin đã đi chưa: chữ và thẻ còn, bấm lại là đúng tin ấy); src/modules/messaging/ui/inbox/card-lost.test.tsx (thẻ đã bỏ, đã hết phiên hay đã sang cuộc khác: vẫn nói chưa rõ, gửi lại đúng thẻ vẫn là tin ấy); src/modules/messaging/ui/inbox/photo-group-lost.test.tsx (mất câu trả lời lúc thêm ảnh: tám nơi bấm, không nơi nào nói điều chưa ai biết) |
| Link hết hạn | không áp | chỉ trang khách có link |

Mỗi trạng thái riêng của hàng này trong bảng của `design.md` có một cảnh trong `tests/e2e/the-can-anh-trang-thai.ts`, chạy ở bốn khổ bởi `tests/e2e/the-can-anh.spec.ts`; `tests/the-can-anh-bang-trang-thai.test.ts` giữ hai bên khớp nhau.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Message | trong-kho | | | | |
| Bubble | trong-kho | | | | |
| InputGroup | trong-kho | | | | |
| DropdownMenu | trong-kho | | | | |
| PictureDialog | ve-tay | image lightbox; image gallery; carousel; media preview; ảnh căn trong kho (`src/modules/listings/ui/photos/`) | c-popover-8 | Là khung nhỏ nổi cạnh con trỏ; ảnh giấy tờ cần nhìn rõ trước khi lấy, đi được bằng phím và có nút bên dưới. Ghép từ Dialog và CornerClose của kho; hình duyệt ở Cổng Phạm vi (`anh/anh-lon.jpg`) | |
| Button | trong-kho | | | | |
| Skeleton | trong-kho | | | | |

Lưới ảnh trong tin và thẻ trên ô viết ghép từ các khối trên. Khi dựng mà tách thành khối riêng trong `src/components` thì phải tra ReUI và thêm dòng; hộp xem ảnh lớn đã tách như thế (`design/intake/xem-anh-lon.yaml`). Ô chờ ảnh là `PictureWaiting`, thêm vào `src/components/candidate/pane-state.tsx`.

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | mục N9 của phạm vi MVP đợt 1: xoá dữ liệu cá nhân theo yêu cầu | hộp xoá sẵn có, bấm một lần, không hoàn tác | sổ nhận yêu cầu, đếm hạn ngày | Chỉ thêm phần nói ảnh nào mất, ảnh nào ở lại; việc còn lại như các hàng 18b, 18e, 18f đã chốt |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ đã theo mẫu Lưới từ hàng 13a; hàng này chỉ thêm một phần trong hộp xoá, không đổi bố cục |

### Ảnh cạnh màn mẫu

Chụp bằng `rang/chay.sh anh-mau`. Hộp xoá che lưới nên có ảnh riêng: `evidence/contacts-box-360.png`, `evidence/contacts-box-1440.png`.

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/contacts-360.png | evidence/inventory-360.png | sàn thử của `rang/anh-mau.pw.ts` (hai chủ nhà, ba căn), vai Trưởng nhóm, nền sáng |
| 414 | evidence/contacts-414.png | evidence/inventory-414.png | sàn thử của `rang/anh-mau.pw.ts` (hai chủ nhà, ba căn), vai Trưởng nhóm, nền sáng |
| 1024 | evidence/contacts-1024.png | evidence/inventory-1024.png | sàn thử của `rang/anh-mau.pw.ts` (hai chủ nhà, ba căn), vai Trưởng nhóm, nền sáng |
| 1440 | evidence/contacts-1440.png | evidence/inventory-1440.png | sàn thử của `rang/anh-mau.pw.ts` (hai chủ nhà, ba căn), vai Trưởng nhóm, nền sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai, đầu màn, khung vùng có tên, thanh công cụ, lưới và chân bảng như Bảng hàng; hàng này chỉ thêm một phần trong hộp xoá |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột đầu là Tên liên hệ, các cột của liên hệ từ hàng 13a; không nhóm theo toà và không «Thêm góc nhìn» vì liên hệ không có trường nhóm (như hàng 13a, `_acceptance/lien-he-tren-luoi/chung-minh-man.md`) |
| Thanh công cụ, lọc, tìm, sắp xếp | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: «Hiển thị» và toàn màn hình đứng cùng chỗ như Bảng hàng, ô lọc và mũi tên sắp xếp ở đầu cột; Liên hệ không có «Trạng thái», «Góc nhìn» và «Thêm góc nhìn». Hàng này không chạm thanh công cụ |
| Bảng | khác — có lý do | `src/components/candidate/data-region.tsx`: cùng cột số dòng, kẻ ô, đường kẻ trên lưới và chân đếm dòng; Liên hệ có cột «…» ở cuối dòng và không có dòng thêm nhanh ở cuối bảng. Hàng này không thêm cột hay dòng nào |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: tên liên hệ ở cột đầu là chữ mở hồ sơ, cùng chỗ và cùng kiểu như mã căn của Bảng hàng; hàng này không chạm ngăn hồ sơ |
| Trạng thái tải, trống, lỗi | khác — có lý do | `src/modules/contacts/ui/erase-photos.test.tsx`: hộp xoá có thêm ba lúc của phần ảnh: đang đọc thì chưa có nút xoá mà chỉ có chỗ của nó, để «Thôi» không đổi chỗ khi danh sách về; không đọc được hay hết phiên thì một câu và «Thử lại», không có ảnh thì hộp y như trước; vùng lưới không đổi |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/contacts/ui/erase-dialog.tsx` và `src/modules/contacts/ui/erase-photos.test.tsx`: bấm xoá thì đọc lại danh sách ảnh trước; khác lần vừa xem thì chưa xoá gì, nói ra và để người bấm lần nữa, vì ảnh Nội bộ mất hẳn; kết cục vẫn báo như hàng 18f |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md`; trong hộp, Enter không xoá khi danh sách ảnh chưa đọc xong; Esc và «Thôi» đóng hộp như trước |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: chỉ Bảng hàng đã khai thẻ trên điện thoại; Liên hệ giữ thân vùng là bảng, cuộn ngang trong vùng. Hộp xoá với phần ảnh vừa khổ 360 (`_acceptance/the-can-va-anh-chu-gui/evidence/contacts-box-360.png`) |
| Tốc độ mở màn | giống | ảnh 1024: hàng này không thêm lần gọi lúc mở màn; ảnh người này gửi chỉ được hỏi khi mở hộp xoá |
| Chữ và nhãn | giống | ảnh 1440: đầu cột, tên vùng, mục «…» và nút của hộp lấy từ `ontology/labels.yaml`; câu của phần ảnh nằm ở `src/modules/contacts/ui/contacts-copy.ts`, tên hai ngăn ảnh là nhãn có sẵn |
| Quyền theo vai | giống | ảnh 1440: không thêm nút, mục hay cột cho vai nào; chỉ Trưởng nhóm mở được hộp xoá như 18b, và cửa đọc ảnh người này gửi hỏi đúng quyền ấy (`src/modules/messaging/photos-http.test.ts`) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FormDialog | trong-kho | | | | hộp xoá sẵn có, thêm phần ảnh phía trên ngày nhận yêu cầu |
| Button | trong-kho | | | | |
