# Chứng minh màn — sua-go-xoa-du-lieu

Hàng 18b không thêm màn: thêm mục «Xoá tên và số» vào «…» của lưới Liên hệ, mục «Xoá căn» vào «…» đầu hồ sơ căn, mục «Sửa»
vào «…» của chủ nhà, và ba hộp. Ảnh cạnh màn mẫu chụp bằng ca `anh-canh-man-mau` của `tests/e2e/sua-go-xoa-du-lieu.spec.ts`
(sau cờ `SUA_GO_XOA_ANH`); các trạng thái của ba hộp và dòng chủ nhà đã xoá có ảnh riêng ở ca «ảnh cổng» cùng tệp.

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | mục N9 của phạm vi MVP đợt 1: sửa liên hệ, gỡ căn tạo nhầm, xoá dữ liệu cá nhân theo yêu cầu | xoá dữ liệu cá nhân theo yêu cầu từ lưới Liên hệ, hỏi trước, không hoàn tác | sổ nhận yêu cầu, nhắc hạn, xuất dữ liệu cho người yêu cầu | Hỏi-3 và Hỏi-11 của Cổng Phạm vi để các việc ấy sang hàng sau; xoá đi qua «…» có sẵn của lưới (sổ d-20261213T203423Z-3) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ đã theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này chỉ thêm một mục vào «…» và một hộp, không đổi bố cục |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/contacts-360.png | evidence/inventory-360.png | sàn mẫu của trang mẫu (không cơ sở dữ liệu), vai Trưởng nhóm, nền sáng |
| 414 | evidence/contacts-414.png | evidence/inventory-414.png | sàn mẫu của trang mẫu (không cơ sở dữ liệu), vai Trưởng nhóm, nền sáng |
| 1024 | evidence/contacts-1024.png | evidence/inventory-1024.png | sàn mẫu của trang mẫu (không cơ sở dữ liệu), vai Trưởng nhóm, nền sáng |
| 1440 | evidence/contacts-1440.png | evidence/inventory-1440.png | sàn mẫu của trang mẫu (không cơ sở dữ liệu), vai Trưởng nhóm, nền sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | khác — có lý do | `_acceptance/lien-he-tren-luoi/chung-minh-man.md` (hàng 13a): trang mẫu không đăng nhập nên cột thứ hai (mục «Liên hệ») không hiện, đăng nhập thì có; phần còn lại như ảnh 1440: App Shell, đầu màn, khung vùng có tên, thanh công cụ, lưới và chân bảng như Bảng hàng; hàng 18b không đổi bố cục |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột đầu là Tên liên hệ, các cột của liên hệ từ hàng 13a; không hàng tab, không nhóm theo toà và không «Thêm góc nhìn» vì liên hệ không có trường nhóm và góc nhìn để sau MVP (như hàng 13a) |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: số dòng, Cột, Toàn màn hình; hàng lọc dưới đầu cột và mũi tên sắp xếp như Bảng hàng |
| Bảng | giống | ảnh 1440: cột số dòng ghim, cột đầu ghim, kẻ dọc giữa cột, mật độ dòng và «…» cuối dòng như Bảng hàng; «Xoá tên và số» là mục cuối, chữ đỏ của «…» ấy |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: chữ cột đầu là nút mở hồ sơ trong ngăn cạnh bảng như Bảng hàng |
| Trạng thái tải, trống, lỗi | giống | ảnh 1440: vùng dùng chung trạng thái của `design/states.md`; dòng liên hệ đã gỡ tìm bằng số đủ đọc chữ nhạt bằng token hệ thống (`tests/data-region-muted.test.tsx`) |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/contacts/ui/erase-dialog.tsx`: xoá tên và số hỏi trước trong hộp, tiêu điểm mở ở «Thôi», không hoàn tác (Hỏi-1, Hỏi-14); báo một dòng khi xong như mọi việc ghi của lưới |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md`; trong hộp Esc đóng không gửi, Enter lúc mở không xoá (`src/modules/contacts/ui/erase-dialog.test.tsx`) |
| Điện thoại | giống | ảnh 360: lưới cuộn ngang trong vùng, cột số dòng và cột đầu đứng yên, «…» trong khổ, trang không cuộn ngang như Bảng hàng; ca «bốn khổ» của `tests/e2e/sua-go-xoa-du-lieu.spec.ts` đo hộp xoá ở 360 và 414 |
| Tốc độ mở màn | giống | ảnh 1024: trang đọc danh sách ở máy chủ như hàng 13a; hàng 18b không thêm lần đọc lúc mở (`src/modules/contacts/ui/erase-item.test.tsx`: chỉ một lần gọi khi xoá) |
| Chữ và nhãn | giống | ảnh 1440: mọi đầu cột, tên vùng, mục «…» và nút của hộp lấy từ `ontology/labels.yaml`; nhãn «Xoá theo yêu cầu» 16 ký tự (Hỏi-13) |
| Quyền theo vai | khác — có lý do | `tests/e2e/sua-go-xoa-du-lieu.spec.ts` ca «xoá tên và số: a list agent and a buyer agent get no such item»; `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts` ca «ai xoá được tên và số»: chỉ Trưởng nhóm có mục (Hỏi-4) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | lưới Liên hệ của hàng 13a; thêm cờ dòng nhạt cho liên hệ đã gỡ tìm bằng số đủ |
| RowActions | trong-kho | | | | «Xoá tên và số» là mục cuối, chữ đỏ của «…» cuối dòng |
| FormDialog | trong-kho | | | | hộp xoá tên và số: nêu tên, ba số cuối, không hoàn tác, câu nhắc ghi chú cuộc gọi; lỗi ngày sau hôm nay đứng dưới ô bằng dòng lỗi của chính hộp |
| RecordField | trong-kho | | | | ô «Ngày yêu cầu» kèm nhãn |
| Input | trong-kho | | | | ô ngày của bộ ô form |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | việc của cả căn nằm ở đầu hồ sơ căn; chủ nhà là liên hệ gắn với căn | «Xoá căn» là mục cuối, chữ đỏ của «…» đầu hồ sơ (khe `record-more`); sửa tên, số chủ nhà ngay ở phần Chủ nhà | nút xoá đứng riêng trên đầu hồ sơ; trang sửa chủ nhà riêng | khuôn hồ sơ căn (`design/patterns/ho-so-can.md`) đặt việc của cả bản ghi vào «…»; sửa chủ nhà dùng lại lệnh sửa liên hệ của hàng 13a (Hỏi-6) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng 18b thêm mục và hộp vào khuôn hồ sơ căn, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/ghi-cuoc-goi/evidence/reui/`).
Hộp xoá và hộp sửa ghép từ thành phần của kho (`FormDialog`, `RowActions`, ô form của hàng 13a).

### Ma trận trạng thái

Đo trên ba việc hàng 18b thêm vào hồ sơ căn: câu hỏi «Xoá căn», hộp sửa chủ nhà và dòng chủ nhà đã xoá. Các trạng thái của
lưới, của hồ sơ và của phần Chủ nhà là của hàng 10 và 13, không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/contacts/ui/owner-part.test.tsx (chờ tải: phần Chủ nhà vẽ khung chờ, aria-busy) |
| Trống | không áp | Hàng 18b không thêm vùng dữ liệu; phần Chủ nhà trống là của hàng 13, không đổi |
| Không có dòng nào khớp | không áp | Ba việc không có ô lọc hay ô tìm |
| Lỗi | đạt | src/modules/contacts/ui/owner-part.test.tsx (a save the door refuses (fault) says why in one line and keeps every typed field); src/modules/listings/ui/record-parts/more.test.ts (a refused removal says why and is not done) |
| Một phần hỏng | không áp | Mỗi việc là một hộp hay một dòng ghi một lần, không có khối đọc riêng có thể hỏng một nửa |
| Chữ dài | đạt | tests/e2e/sua-go-xoa-du-lieu.spec.ts (bốn khổ: câu hỏi xoá căn, hộp sửa chủ nhà và chủ nhà đã xoá không cuộn ngang, không chữ bị cắt ở 360, 414, 1024, 1440, sáng và tối) |
| Không đủ quyền | đạt | src/modules/listings/ui/record-more-menu.test.tsx (a list agent sees the remove-unit item last on the unit they keep, not on another's); src/modules/contacts/ui/owner-part.test.tsx (who has the Edit item); tests/e2e-db/sua-go-xoa-du-lieu.spec.ts (ai xoá được căn) |
| Xung đột khi lưu | đạt | src/modules/contacts/ui/owner-part.test.tsx (a save from an old version says who saved meanwhile, keeps the box and what was typed); src/modules/listings/ui/record-parts/more.test.ts (changed: vừa có người sửa) |
| Phiên hết hạn | đạt | src/modules/contacts/ui/owner-part.test.tsx (a save the door refuses (expired) keeps every typed field); câu hỏi «Xoá căn» không có chữ gõ nào để giữ |
| Mất mạng khi lưu | đạt | src/modules/contacts/ui/owner-part.test.tsx (a save the door refuses (offline) keeps every typed field) |
| Link hết hạn | không áp | Chỉ có ở trang khách |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DropdownMenu | trong-kho | | | | «Xoá căn» là mục cuối, chữ đỏ của «…» đầu hồ sơ (khe `record-more`) |
| RowActions | trong-kho | | | | câu hỏi «Xoá căn» và «Sửa» trong «…» của dòng chủ nhà, đi qua hỏi-trước của kho (use-change) |
| FormDialog | trong-kho | | | | hộp sửa tên và số chủ nhà, dùng lại ô form của hàng 13a |
| RecordField | trong-kho | | | | ô tên và các ô số trong hộp sửa chủ nhà |
| Input | trong-kho | | | | ô gõ tên và số |
| Button | trong-kho | | | | «Thêm số», «Lưu», «Thôi»; hàng nút cao 44 px trên điện thoại |
