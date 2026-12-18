# Chứng minh màn — dong-hop-xoa-ca-lop

Hàng 18f không thêm màn và không đổi bố cục: dùng lại hộp xoá tên và số của hàng 18b, dòng mờ và dòng nhắc của hàng 18e,
chỉ đổi lời màn nói sau khi hộp đóng (D3 của thiết kế) và rút gọn ba câu trong hộp theo lời chủ kho ngày 18/12. Ảnh cạnh
màn mẫu chụp bằng ca `anh-canh-man-mau` của `tests/e2e-db/dong-hop-xoa.spec.ts` (sau cờ `DHX_ANH=1`, trên Postgres của
dãy): Trưởng nhóm xoá L, câu trả lời và cả phép hỏi «đã xoá chưa» bị cắt, bấm «Thôi», rồi chụp màn Liên hệ (lời báo
«Chưa rõ…» trên lưới) và Bảng hàng của cùng sàn ở mỗi khổ. Các khung sáng, tối của năm trạng thái nằm ở ca «ảnh cổng»
cùng tệp (E11).

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | mục N9 của phạm vi MVP đợt 1: xoá dữ liệu cá nhân theo yêu cầu | màn nói đúng kết cục của lần xoá dù hộp đóng bằng cách nào, rồi đọc lại người đến hạn | sổ nhận yêu cầu, đếm hạn ngày | Cổng Phạm vi 18f giữ phạm vi ở lời màn nói khi đóng hộp; các việc kia ngoài hàng như 18e đã để (sổ quyết định của hồ sơ) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ đã theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này chỉ đổi lời báo sau khi đóng hộp xoá và ba câu trong hộp, không đổi bố cục |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/contacts-360.png | evidence/inventory-360.png | sàn thử của ca anh-canh-man-mau (kho căn mẫu, L, L2; L đã xoá trên máy chủ, câu trả lời và phép hỏi bị cắt, «Thôi»), vai Trưởng nhóm, nền sáng |
| 414 | evidence/contacts-414.png | evidence/inventory-414.png | sàn thử của ca anh-canh-man-mau (kho căn mẫu, L, L2; L đã xoá trên máy chủ, câu trả lời và phép hỏi bị cắt, «Thôi»), vai Trưởng nhóm, nền sáng |
| 1024 | evidence/contacts-1024.png | evidence/inventory-1024.png | sàn thử của ca anh-canh-man-mau (kho căn mẫu, L, L2; L đã xoá trên máy chủ, câu trả lời và phép hỏi bị cắt, «Thôi»), vai Trưởng nhóm, nền sáng |
| 1440 | evidence/contacts-1440.png | evidence/inventory-1440.png | sàn thử của ca anh-canh-man-mau (kho căn mẫu, L, L2; L đã xoá trên máy chủ, câu trả lời và phép hỏi bị cắt, «Thôi»), vai Trưởng nhóm, nền sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai, đầu màn, khung vùng có tên, thanh công cụ, lưới và chân bảng như Bảng hàng; hàng 18f không đổi bố cục |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột đầu là Tên liên hệ, các cột của liên hệ từ hàng 13a; không hàng tab, không nhóm theo toà và không «Thêm góc nhìn» vì liên hệ không có trường nhóm và góc nhìn để sau MVP (như hàng 13a, `_acceptance/lien-he-tren-luoi/chung-minh-man.md`) |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: số dòng, Cột, Toàn màn hình; hàng lọc dưới đầu cột và mũi tên sắp xếp như Bảng hàng; hàng này không chạm thanh công cụ |
| Bảng | khác — có lý do | `src/components/candidate/data-region.tsx`: dòng mờ của liên hệ đã gỡ đến hạn xoá (hàng 18b, 18e) đứng đầu thân bảng, Bảng hàng không có dòng như thế; hàng 18f chỉ đổi lúc màn đọc lại chúng (`src/modules/contacts/ui/dong-hop-xoa.test.tsx`, cột «đọc lại»); phần còn lại như ảnh 1440 của Bảng hàng |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: chữ cột đầu là nút mở hồ sơ trong ngăn cạnh bảng như Bảng hàng; hàng này không chạm ngăn |
| Trạng thái tải, trống, lỗi | khác — có lý do | `src/modules/contacts/ui/contacts-copy.ts` (`erase.unknown`, `erase.notErased`) và `src/modules/contacts/ui/erase-steps.ts` (`closeOutcome`): sau khi đóng hộp, màn nói một lời đúng kết cục — «Đã xoá…», «Chưa xoá…», «Chưa rõ…» — thay cho lời «Chưa xoá: liên hệ này vừa rời danh sách…» của main; bảng đóng hộp (157 ô) đo từng ô |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/contacts/ui/erase-dialog.tsx` và `tests/e2e-db/dong-hop-xoa.spec.ts` ca «ô gốc»: câu trả lời xoá bị mất thì hộp hỏi máy chủ, chỉ đọc, đã xoá chưa (`GET /api/v1/contacts/[id]/erase`); đã xoá thì báo «Đã xoá tên và số theo yêu cầu.» một lần, dù hộp đóng lúc đang hỏi |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md`; Esc, «Đóng» và bấm ra ngoài đóng hộp như «Thôi» — bảng đóng hộp đo bốn đường đóng cho mọi thời điểm và kết cục |
| Điện thoại | giống | ảnh 360: lưới cuộn ngang trong vùng, cột số dòng và cột đầu đứng yên, lời báo trong khổ, trang không cuộn ngang như Bảng hàng; ca «ảnh cổng · hai khổ · axe» đo lời báo và lời trong hộp ở 360 |
| Tốc độ mở màn | giống | ảnh 1024: hàng này không thêm lần gọi lúc mở màn; phép hỏi «đã xoá chưa» chỉ đi khi câu trả lời của lần xoá bị mất |
| Chữ và nhãn | giống | ảnh 1440: mọi đầu cột, tên vùng, mục «…» và nút của hộp lấy từ `ontology/labels.yaml`; ba câu rút gọn của hộp ghép từ nhãn Liên hệ, không nhãn mới (`tests/language.test.ts`) |
| Quyền theo vai | giống | ảnh 1440: màn của Trưởng nhóm không thêm nút, mục hay cột nào so với 18b; `tests/db/dong-hop-xoa.db.test.ts` và `src/modules/contacts/contacts-http.test.ts`: phép hỏi «đã xoá chưa» dùng đúng ô quyền của lệnh xoá — chỉ Trưởng nhóm; Đầu chủ nhận 403 như lệnh xoá, không ô quyền mới |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | lưới Liên hệ của hàng 13a; dòng mờ của hàng 18b, 18e, đọc lại sau khi đóng hộp theo D3 |
| RowActions | trong-kho | | | | «…» của dòng giữ một mục «Xoá tên và số» như 18b |
| FormDialog | trong-kho | | | | hộp xoá của 18b; sau câu trả lời bị mất, nút gửi thành «Thử lại» như mọi hộp của kho |
