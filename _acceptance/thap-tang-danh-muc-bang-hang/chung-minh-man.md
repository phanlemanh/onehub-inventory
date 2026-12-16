# Chứng minh màn — thap-tang-danh-muc-bang-hang

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, lọc như Sheet; danh mục chung mọi sàn khoá lại | lọc bằng ô dưới tiêu đề cột; danh mục chung không ai trong sàn sửa được | lọc phân khu chỉ qua cây nơi chốn | câu giao của hàng đòi lọc Bảng hàng theo phân khu và dãy; khuôn lưới lọc bằng ô dưới đầu cột (Hỏi-4 của hồ sơ) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng NT-G thêm một cột có ô lọc, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối nào: cột Phân khu dựng bằng cột có kiểu khai sẵn của lưới trong kho (khối `DataRegion`), như hai cột của
hàng thue-phi (ảnh chép từ `_acceptance/thue-phi/evidence/reui/`).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-5 | evidence/reui/data-grid-columns-5.png | |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |

### Ma trận trạng thái

Hàng NT-G chỉ thêm cột Phân khu có ô lọc; mọi trạng thái của vùng là của màn mẫu (hàng 2, `_acceptance/bang-hang-ban-doc/`),
đo lại bằng cùng công thức, cộng các ca của cột mới.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai, khung chờ cùng bố cục, nay có thêm cột Phân khu) |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong, bước tiếp «Tải lại») |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức tim-khong-ra, lối thoát «Xoá lọc»); tests/bang-hang-phan-khu.test.tsx (lọc phân khu rồi dãy ra số dòng, xoá ô phân khu trả đủ dòng) |
| Lỗi | đạt | tests/e2e/screens/screens.spec.ts (công thức loi, «Thử lại») |
| Một phần hỏng | đạt | tests/e2e/screens/screens.spec.ts (công thức mot-phan-hong) |
| Chữ dài | đạt | tests/e2e/screens/screens.spec.ts (công thức chu-dai); tests/e2e-db/thap-tang.spec.ts (bốn khổ, tên phân khu «[MAU] Phân khu A» đọc đủ, ảnh _acceptance/thap-tang-danh-muc-bang-hang/evidence/bang-hang-loc-1440-sang.png) |
| Không đủ quyền | đạt | tests/e2e/screens/screens.spec.ts (công thức khong-du-quyen) |
| Xung đột khi lưu | không áp | Cột Phân khu chỉ đọc: là dữ kiện của căn danh mục, dán không ghi nó (src/modules/listings/ui/listing-paste.ts, UNIT_FACTS) |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng; cột mới không đổi lối đăng nhập |
| Mất mạng khi lưu | không áp | Cột Phân khu không lưu gì; bộ lọc nằm trên địa chỉ, không ghi máy chủ |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | cột Phân khu khai trong danh sách cột của lưới, ô lọc dưới tiêu đề và chip lọc trên điện thoại của chính vùng |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | lớp riêng của sàn trên danh mục chung; căn sàn tự thêm chờ khớp | căn chờ khớp là dòng của sàn, khớp chỉ ghi khoá căn danh mục | đẩy căn của sàn lên danh mục | luật hàng 7e; hàng NT-G thêm dự án vào căn chờ để máy khớp căn thấp tầng trong đúng dự án |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); phần Căn chờ khớp thêm một cột và chọn nhiều dòng như lưới |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-layer-360.png | evidence/inventory-360.png | sàn «cm-360» của tests/e2e-db/thap-tang.spec.ts (proof frames): hai căn chờ LK01-03, LK01-04 đã gán «[MAU] Khu thấp tầng», năm căn danh mục của dự án ấy |
| 414 | evidence/company-layer-414.png | evidence/inventory-414.png | sàn «cm-414» của tests/e2e-db/thap-tang.spec.ts (proof frames): cùng bộ dữ liệu |
| 1024 | evidence/company-layer-1024.png | evidence/inventory-1024.png | sàn «cm-1024» của tests/e2e-db/thap-tang.spec.ts (proof frames): cùng bộ dữ liệu |
| 1440 | evidence/company-layer-1440.png | evidence/inventory-1440.png | sàn «cm-1440» của tests/e2e-db/thap-tang.spec.ts (proof frames): cùng bộ dữ liệu |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần của Tuỳ chỉnh, vùng lưới chiếm phần còn lại như Bảng hàng |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: phần Căn chờ khớp là lưới ba cột (mã sàn gõ, dự án, tình trạng), không có góc nhìn lưu như Bảng hàng |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: ô lọc dưới mỗi tiêu đề và nút «Cột» như Bảng hàng; chọn dòng mở dải đếm và nút việc như dải «Gửi cho khách» của Bảng hàng (evidence/cho-khop-gan-1440-sang.png) |
| Bảng | giống | ảnh 1440: cùng lưới DataRegion, cột số dòng, kẻ ô, chân đếm dòng |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: căn chờ không có hồ sơ riêng; việc trên dòng mở hộp thoại của phần (FormDialog) |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: tải và lỗi là của vùng dùng chung; src/modules/company-config/ui/layer-screen.test.tsx (đọc hỏng ra trạng thái lỗi) |
| Ghi và báo đã lưu | giống | ảnh 1440: «Gán dự án» ghi qua `/api/v1/company-layer/pending-units/assign`, báo bằng thông báo nổi như mọi lần ghi của màn; hỏng thì giữ dòng đã chọn (src/modules/company-config/ui/layer-screen.test.tsx) |
| Phím tắt | giống | ảnh 1440: lưới giữ phím của DataRegion; ô chọn dòng đi bằng Tab và Space |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`:38: màn họ Lưới chưa khai thẻ giữ thân vùng là bảng ở mọi khổ; ảnh 360 cho thấy lưới cuộn ngang trong vùng, trang không cuộn ngang, còn Bảng hàng đã khai thẻ nên thành danh sách thẻ; hộp chọn dự án vừa khổ (_acceptance/thap-tang-danh-muc-bang-hang/evidence/cho-khop-gan-360-toi.png) |
| Tốc độ mở màn | giống | ảnh 1024: phần đọc cùng một lần `/api/v1/company-layer`, danh sách dự án đi kèm lần đọc ấy |
| Chữ và nhãn | giống | ảnh 1440: tiêu đề cột và nút từ `ontology/labels.yaml` (Subdivision, AssignPendingUnitProject); câu ở `src/modules/company-config/ui/copy.ts` |
| Quyền theo vai | giống | ảnh 1440: ô chọn và nút chỉ cho vai có `assignPendingUnitProject`; tests/e2e-db/thap-tang.spec.ts (môi giới bên mua không có ô chọn, không có nút) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | lưới của phần Căn chờ khớp, thêm cột Dự án |
| RowPickProvider | trong-kho | | | | dấu chọn dòng của lưới, như Bảng hàng → Gửi cho khách |
| FormDialog | trong-kho | | | | hộp thoại «Gán dự án» của phần, như các hộp thoại khác của màn |
| Select | trong-kho | | | | danh sách dự án của danh mục chung |
| Button | trong-kho | | | | «Gán dự án», «Bỏ chọn» trên dải |
