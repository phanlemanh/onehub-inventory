# Chứng minh màn — danh-muc-du-an-vnre

Hai màn: `company-layer` (Cài đặt của sàn, thêm phần «Dự án chờ khớp») và `inventory` (Bảng hàng: ô Dự án ở bản nháp và hồ sơ thêm phường).
Ảnh do `rang/chay.sh anh` chụp trên bản dựng thật, bằng dữ liệu [MAU].

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi sàn một lớp cài đặt riêng, giá trị cả sàn đọc được | dự án sàn tự tạo là dòng riêng của sàn, cả sàn cùng thấy | đẩy dự án của sàn lên danh mục chung | chỗ nối là của sàn; danh mục chung chỉ đổi qua đường nạp danh mục |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); hàng này thêm một phần cùng khuôn với «Căn chờ khớp» |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-layer-360.png | evidence/inventory-360.png | hai dự án sàn tự tạo, ba căn chờ khớp, của tests/e2e-db/danh-muc-du-an-vnre.spec.ts (ảnh cạnh màn mẫu) |
| 414 | evidence/company-layer-414.png | evidence/inventory-414.png | hai dự án sàn tự tạo, ba căn chờ khớp, của tests/e2e-db/danh-muc-du-an-vnre.spec.ts (ảnh cạnh màn mẫu) |
| 1024 | evidence/company-layer-1024.png | evidence/inventory-1024.png | hai dự án sàn tự tạo, ba căn chờ khớp, của tests/e2e-db/danh-muc-du-an-vnre.spec.ts (ảnh cạnh màn mẫu) |
| 1440 | evidence/company-layer-1440.png | evidence/inventory-1440.png | hai dự án sàn tự tạo, ba căn chờ khớp, của tests/e2e-db/danh-muc-du-an-vnre.spec.ts (ảnh cạnh màn mẫu) |

### Mặt so

Hàng này thêm phần «Dự án chờ khớp»; các phần khác của màn giữ như các hàng trước đã so.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần của Tuỳ chỉnh, vùng lưới chiếm phần còn lại như Bảng hàng |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/link-project.tsx`: lưới ba cột (tên sàn đặt, số căn, dự án trong danh mục), không có góc nhìn lưu như Bảng hàng |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: cùng một dòng công cụ và ô lọc dưới tiêu đề của vùng dùng chung |
| Bảng | giống | ảnh 1440: cột số dòng, kẻ ô, chân đếm dòng như Bảng hàng |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/link-project.tsx`: dự án sàn tự tạo không có hồ sơ riêng; việc duy nhất của dòng là nút hiện thẳng, mở hộp |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: của vùng dùng chung; phần trống nói sàn chưa tự tạo dự án nào (tests/e2e-db/danh-muc-du-an-vnre.spec.ts, ảnh phan-trong) |
| Ghi và báo đã lưu | giống | ảnh 1440: nối hay gỡ xong thì hộp đóng, thông báo nói số căn và danh sách đọc lại; lỗi giữ lựa chọn (src/modules/company-config/ui/link-project.test.tsx) |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím; nối và gỡ chỉ bằng bàn phím (tests/e2e-db/danh-muc-du-an-vnre.spec.ts, AC-9) |
| Điện thoại | giống | ảnh 360: danh sách thẻ như Bảng hàng; thẻ không có hồ sơ nên không là đường dẫn, nút đứng cạnh thẻ (tests/danh-muc-du-an-vnre-the.test.tsx) |
| Tốc độ mở màn | giống | ảnh 1024: phần này vẫn một lần đọc `/api/v1/company-layer`; danh mục chỉ được tìm khi mở hộp và gõ |
| Chữ và nhãn | giống | ảnh 1440: tiêu đề và nút từ `ontology/labels.yaml`, cùng chữ «Dự án» như Bảng hàng |
| Quyền theo vai | giống | ảnh 1440 vai Đầu chủ có nút; Đầu khách đọc cùng danh sách mà không có nút (tests/e2e-db/danh-muc-du-an-vnre.spec.ts, AC-9) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | lưới và danh sách thẻ của phần Dự án chờ khớp |
| FormDialog | trong-kho | | | | hộp nối và hộp hỏi trước khi gỡ |
| Autocomplete | trong-kho | | | | ô Dự án trong hộp nối, chỉ đưa ra dự án của danh mục |
| RecordField | trong-kho | | | | dòng nhãn và ô trong hộp nối |
| Button | trong-kho | | | | nút nối hay gỡ hiện thẳng ở dòng |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, đầu chủ đi từ Dự án tới Phân khu, Toà, Tầng | dự án là cấp đầu của cách làm việc theo địa lý | chữ «khu» thay cho «dự án» | hàng này chỉ thêm phường ở dòng gợi ý của ô Dự án |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này không đổi khuôn lưới |

### Ứng viên ReUI

Ô Dự án giữ nguyên khối đã chọn ở hàng `du-an-cho-khop`; hai ảnh chép từ hồ sơ ấy.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |

### Ma trận trạng thái

Bảng hàng vẫn là màn mẫu và vùng dữ liệu giữ bài của các hàng trước. Hàng này chỉ đổi ô Dự án trong bản nháp và hồ sơ: dòng gợi ý có phường,
hai dự án cùng tên đọc khác nhau.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai của Bảng hàng); tests/du-an-cho-khop-o.test.tsx (câu trả lời của chữ cũ không hiện sau chữ mới) |
| Trống | đạt | tests/du-an-cho-khop-o.test.tsx (tên chưa ai có: ô nói rõ và cho tạo) |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức khong-khop) |
| Lỗi | đạt | tests/du-an-cho-khop-o.test.tsx (tìm hỏng: nói hỏng, giữ chữ, có «Thử lại») |
| Một phần hỏng | đạt | tests/du-an-cho-khop-man.test.tsx (máy chủ không nhận dự án: lý do nằm dưới ô Dự án, các ô khác giữ nguyên) |
| Chữ dài | đạt | tests/e2e-db/du-an-cho-khop.spec.ts (AC-9: tên dự án dài ở bốn khổ) |
| Không đủ quyền | đạt | tests/e2e-db/du-an-cho-khop.spec.ts (AC-5: Đầu khách và Quản trị sàn không có ô) |
| Xung đột khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (sau xung đột hiện bản mới); dự án đi chung một lần lưu hồ sơ |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng; hàng này không đổi lối đăng nhập |
| Mất mạng khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (offline: một dòng ngay trên nút chân, giữ chữ đã gõ) |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Autocomplete | trong-kho | | | | ô Dự án của bản nháp và hồ sơ, thêm phường ở cuối dòng gợi ý |
| DataRegion | trong-kho | | | | lưới sẵn có, không đổi |
