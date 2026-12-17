# Chứng minh màn — xoa-du-lieu-khong-sot

Hàng 18e không thêm màn và không đổi bố cục: dùng lại dòng mờ đầu lưới Liên hệ và dòng nhắc của hàng 18b, chỉ đổi lúc
chúng hiện (sau «Thôi», sau câu trả lời bị mất, sau khi tải lại trang), theo Hỏi-2 của Cổng Phạm vi. Ảnh cạnh màn mẫu
chụp bằng ca `anh-canh-man-mau` của `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts` (sau cờ `XDKS_ANH=1`, trên Postgres của
dãy): Trưởng nhóm xoá L với câu trả lời bị cắt, tải lại trang, rồi chụp màn Liên hệ (bốn dòng mờ đầu lưới và dòng nhắc)
và Bảng hàng của cùng sàn ở mỗi khổ. Các khung sáng, tối và sau người cuối nằm ở ca «ảnh cổng» cùng tệp (E9).

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | mục N9 của phạm vi MVP đợt 1: xoá dữ liệu cá nhân theo yêu cầu | nhắc đủ liên hệ đã gỡ còn mang số của người được xoá, cả sau khi tải lại trang | sổ nhận yêu cầu, đếm hạn ngày, nút «Không phải người này» | Hỏi-1, Hỏi-2 của Cổng Phạm vi 18e và Hỏi-3 của 18b để các việc ấy ngoài hàng này (sổ quyết định của hồ sơ) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ đã theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này chỉ đổi lúc dòng mờ và dòng nhắc của 18b hiện, không đổi bố cục |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/contacts-360.png | evidence/inventory-360.png | sàn thử của ca anh-canh-man-mau (kho căn mẫu, L, M, R1–R4 đến hạn sau câu trả lời bị cắt), vai Trưởng nhóm, nền sáng |
| 414 | evidence/contacts-414.png | evidence/inventory-414.png | sàn thử của ca anh-canh-man-mau (kho căn mẫu, L, M, R1–R4 đến hạn sau câu trả lời bị cắt), vai Trưởng nhóm, nền sáng |
| 1024 | evidence/contacts-1024.png | evidence/inventory-1024.png | sàn thử của ca anh-canh-man-mau (kho căn mẫu, L, M, R1–R4 đến hạn sau câu trả lời bị cắt), vai Trưởng nhóm, nền sáng |
| 1440 | evidence/contacts-1440.png | evidence/inventory-1440.png | sàn thử của ca anh-canh-man-mau (kho căn mẫu, L, M, R1–R4 đến hạn sau câu trả lời bị cắt), vai Trưởng nhóm, nền sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai, đầu màn, khung vùng có tên, thanh công cụ, lưới và chân bảng như Bảng hàng; hàng 18e không đổi bố cục |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột đầu là Tên liên hệ, các cột của liên hệ từ hàng 13a; không hàng tab, không nhóm theo toà và không «Thêm góc nhìn» vì liên hệ không có trường nhóm và góc nhìn để sau MVP (như hàng 13a, `_acceptance/lien-he-tren-luoi/chung-minh-man.md`) |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: số dòng, Cột, Toàn màn hình; hàng lọc dưới đầu cột và mũi tên sắp xếp như Bảng hàng; bốn dòng mờ đứng trên mọi dòng dù ô lọc đang giữ chữ gì |
| Bảng | khác — có lý do | `src/components/candidate/data-region.tsx` (dòng nhạt xếp lên đầu thân bảng) và `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts` ca «câu trả lời bị mất · Thôi»: bốn liên hệ đã gỡ đến hạn xoá là bốn dòng chữ nhạt ở đầu lưới, Bảng hàng không có dòng như thế; phần còn lại (cột số dòng ghim, cột đầu ghim, kẻ dọc, mật độ dòng, «…» cuối dòng) như ảnh 1440 của Bảng hàng |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: chữ cột đầu là nút mở hồ sơ trong ngăn cạnh bảng như Bảng hàng; dòng mờ mở hồ sơ nói liên hệ đã gỡ |
| Trạng thái tải, trống, lỗi | khác — có lý do | `src/modules/contacts/ui/contacts-copy.ts` (`erase.unfinished`, `erase.rereadFailed`) và `src/modules/contacts/ui/erase-item.test.tsx`: thêm một dòng nhắc nêu số người còn lại và ngày yêu cầu, nói một lần khi trang mở có người đến hạn; đọc lại hỏng thì một dòng bảo tải lại trang; chữ nhạt bằng token hệ thống (`tests/data-region-muted.test.tsx`) |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx` và `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts` ca «xoá hết người được nhắc»: «Đã xoá tên và số theo yêu cầu.» chỉ hiện khi máy chủ không còn ai đến hạn; câu trả lời xoá bị mất thì màn đọc lại từ máy chủ, không báo xong (Hỏi-2 của Cổng Phạm vi 18e) |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md`; Esc đóng hộp xoá như «Thôi» và màn đọc lại người đến hạn (`src/modules/contacts/ui/erase-item.test.tsx`) |
| Điện thoại | giống | ảnh 360: lưới cuộn ngang trong vùng, cột số dòng và cột đầu đứng yên, bốn dòng mờ ở đầu, dòng nhắc trong khổ, trang không cuộn ngang như Bảng hàng; ca «hai khổ · axe» đo dòng nhắc ở 360 |
| Tốc độ mở màn | giống | ảnh 1024: trang đọc danh sách và người đến hạn trong cùng một lần đọc ở máy chủ, như Bảng hàng; không thêm lần gọi lúc mở (`src/app/(app)/contacts/page.tsx`) |
| Chữ và nhãn | giống | ảnh 1440: mọi đầu cột, tên vùng, mục «…» và nút của hộp lấy từ `ontology/labels.yaml`; dòng nhắc ghép từ nhãn Liên hệ, không nhãn mới |
| Quyền theo vai | khác — có lý do | `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts` ca «ai thấy dòng đến hạn» và `src/modules/contacts/contacts-http.test.ts`: chỉ Trưởng nhóm (ô xoá cả sàn) thấy dòng mờ và dòng nhắc; Đầu chủ, Đầu khách không nhận dòng nào, Quản trị sàn «Không đủ quyền» như cũ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | lưới Liên hệ của hàng 13a; dòng mờ của hàng 18b nay vẽ cả người máy chủ nói đến hạn xoá, xếp đầu thân bảng |
| RowActions | trong-kho | | | | «…» của dòng mờ giữ một mục «Xoá tên và số» như 18b |
| FormDialog | trong-kho | | | | hộp xoá của 18b; mở trên dòng đến hạn thì ngày yêu cầu lấy ngày của dấu |
