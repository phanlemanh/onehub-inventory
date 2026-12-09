# Chứng minh màn — lien-he-tren-luoi

Lối «theo mẫu» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, màn khác màn này). Hàng 13a thêm màn Liên hệ:
một lưới chung cho mọi liên hệ của sàn, hồ sơ liên hệ trong ngăn cạnh bảng, thêm ở hồ sơ nháp, sửa trong ngăn bằng một
«Sửa», gỡ và gộp ở «…». Bảng ảnh cạnh màn mẫu, mặt so, khối và vùng điền ở lượt dựng (trước Cổng Bằng chứng).

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | nhà Liên hệ danh sách → chi tiết (lưới `solution-crm-3`, hồ sơ người `solution-crm-4`); số che ba số cuối, «Hiện số» mỗi lần một sự kiện, không lưu trên máy, không vào địa chỉ (ADR-0021 của Quỹ hàng) | danh sách → hồ sơ cạnh bảng; số che ba số cuối; «Hiện số» để một dấu; số đủ không vào địa chỉ hay bộ nhớ máy; nhiều loại và nhiều số trên một người | hai khối CRM riêng của Quỹ hàng; Đầu khách không đọc liên hệ; Cơ hội và Dòng thời gian trong hồ sơ người | kho này đã có họ Lưới và hồ sơ trong ngăn (luoi.md), dùng lại thay khối CRM; ô quyền là Hỏi-6 của hàng 9e (cả ba vai xem cả sàn); Cơ hội, lead và dòng thời gian không có trong MVP |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | chủ nhà là liên hệ gắn với căn | cột «Chủ nhà căn» liệt căn; liên hệ còn là chủ nhà thì không xoá được (Hỏi-4 lối C) | sửa chủ nhà từ màn Liên hệ | ghi và gỡ chủ nhà ở hồ sơ căn là của hàng 13; màn này chỉ đọc |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | danh sách nhiều bản ghi đọc như Sheet, mở hồ sơ cạnh bảng: đúng «Dùng khi» của `design/patterns/luoi.md`; Bảng hàng là màn mẫu để so cạnh |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/contacts-360.png | evidence/inventory-360.png | mẫu Ocean Park hàng 1 (60 căn) và 50 liên hệ mẫu dựng trên chúng, vai Đầu chủ |
| 414 | evidence/contacts-414.png | evidence/inventory-414.png | mẫu Ocean Park hàng 1 (60 căn) và 50 liên hệ mẫu dựng trên chúng, vai Đầu chủ |
| 1024 | evidence/contacts-1024.png | evidence/inventory-1024.png | mẫu Ocean Park hàng 1 (60 căn) và 50 liên hệ mẫu dựng trên chúng, vai Đầu chủ |
| 1440 | evidence/contacts-1440.png | evidence/inventory-1440.png | mẫu Ocean Park hàng 1 (60 căn) và 50 liên hệ mẫu dựng trên chúng, vai Đầu chủ |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | khác — có lý do | `tests/e2e-db/lien-he.spec.ts`: trang mẫu không đăng nhập nên mục «Liên hệ» (gắn quyền xem liên hệ) và cột thứ hai không hiện; đăng nhập thì có, ca «danh sách» kiểm mục ấy và bốn dòng theo loại; phần còn lại như ảnh 1440: App Shell, đầu màn, khung vùng có tên, thanh công cụ, lưới, chân bảng ở cùng chỗ như Bảng hàng |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột đầu là Tên liên hệ, bảy cột của liên hệ; không nhóm theo toà và không «Thêm góc nhìn» vì liên hệ không có trường nhóm và góc nhìn để sau MVP |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: số dòng, Cột, Toàn màn hình; hàng lọc dưới mỗi đầu cột, mũi tên sắp xếp ở mọi đầu cột như Bảng hàng |
| Bảng | giống | ảnh 1440: cột số dòng ghim, cột đầu ghim, kẻ dọc giữa cột, mật độ dòng và «…» cuối dòng như Bảng hàng |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: chữ cột đầu là nút mở; hồ sơ trong ngăn cạnh bảng với ghim, trước, sau, đóng như Bảng hàng (evidence/contacts-ho-so-1440.png) |
| Trạng thái tải, trống, lỗi | giống | ảnh 1440: vùng dùng chung trạng thái của `design/states.md`; ca «bốn khổ» của `tests/e2e/lien-he.spec.ts` mở trống, một phần và không đủ quyền |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: sửa tên trên ô có «Hoàn tác»; loại và số sửa trong hồ sơ bằng một «Sửa»; xoá và gộp hỏi trước và không hoàn tác |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md`; F2 mở ô tên, Enter ghi, Esc huỷ (ca «sửa» của `tests/e2e/lien-he.spec.ts`) |
| Điện thoại | giống | ảnh 360: lưới cuộn ngang trong vùng, cột số dòng và cột đầu đứng yên, «…» trong khổ, trang không cuộn ngang như Bảng hàng |
| Tốc độ mở màn | giống | ảnh 1024: trang đọc danh sách ở máy chủ, không gọi `/api/v1/contacts` lúc mở (ca «danh sách» của `tests/e2e-db/lien-he.spec.ts`); 50 dòng ít hơn 60 dòng của màn mẫu |
| Chữ và nhãn | giống | ảnh 1440: mọi đầu cột, tên vùng và nút lấy từ `ontology/labels.yaml` |
| Quyền theo vai | khác — có lý do | `tests/e2e-db/lien-he.spec.ts`: ca «ai làm được gì» cho năm vai thật; Quản trị sàn gặp «Không đủ quyền»; nút sửa chỉ hiện cho người được xem số (Hỏi-2) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| RecordField | trong-kho | | | | |
| RowActions | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
| PageHeader | trong-kho | | | | |
| Command | trong-kho | | | | |
| Select | trong-kho | | | | |
| Checkbox | trong-kho | | | | |
| Input | trong-kho | | | | |
| Textarea | trong-kho | | | | |
| Button | trong-kho | | | | |
