# Chứng minh màn — du-an-cho-khop

Hai màn: `inventory` (Bảng hàng, màn mẫu của họ Lưới: bản nháp và hồ sơ có ô Dự án) và `company-layer` (Tuỳ chỉnh của sàn,
theo mẫu Lưới: hộp «Gán dự án» dùng cùng ô ấy). Ảnh do `rang/chay.sh anh` chụp trên bản dựng thật.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, đầu chủ đi từ Dự án tới Phân khu, Toà, Tầng | dự án là cấp đầu của cách làm việc theo địa lý, và là một cột lọc được | chữ «khu» thay cho «dự án» | câu giao của hàng DT-5: Đầu chủ chọn dự án của căn từ những dự án đã có, chưa có thì tạo cho cả sàn dùng chung; chủ kho 12/11 nói việc đi theo Dự án trước |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng DT-5 thêm ô Dự án vào bản nháp và hồ sơ, không đổi khuôn lưới |

### Ứng viên ReUI

Ô Dự án dùng khối gợi ý của ô Mã căn: luật T5 chỉ cho một khối, chủ kho đã chọn khối ấy ở hàng `khuon-tao-moi-va-luat-truong`.
Hai ảnh là hai khối dựng cùng chỗ ở ô Mã căn, chép từ `_acceptance/them-can/evidence/reui/`; hình ô Dự án chủ kho duyệt là
`phac/o-du-an.jpg`. ReUI không có mẫu nào vừa chia nhóm vừa có dòng «tạo mới».

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |

### Ma trận trạng thái

Bảng hàng vẫn là màn mẫu của họ Lưới và vùng dữ liệu giữ bài của các hàng trước. Dòng dưới nêu bài đo phần hàng này đổi: ô Dự
án trong bản nháp và hồ sơ, dự án sàn tự tạo trên lưới, cây và bộ lọc.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai của Bảng hàng); tests/du-an-cho-khop-o.test.tsx (câu trả lời của chữ cũ không hiện sau chữ mới) |
| Trống | đạt | tests/du-an-cho-khop-o.test.tsx (tên chưa ai có: ô nói rõ và cho tạo); tests/e2e-db/du-an-cho-khop.spec.ts (AC-9: để trống Dự án vẫn lưu được, hiện «—») |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức khong-khop; bộ lọc Dự án là ô lọc sẵn có của lưới) |
| Lỗi | đạt | tests/du-an-cho-khop-o.test.tsx (tìm hỏng: nói hỏng, giữ chữ, có «Thử lại») |
| Một phần hỏng | đạt | tests/du-an-cho-khop-man.test.tsx (máy chủ không nhận dự án: lý do nằm dưới ô Dự án, các ô khác giữ nguyên) |
| Chữ dài | đạt | tests/e2e-db/du-an-cho-khop.spec.ts (AC-9: tên dự án dài ở bốn khổ) |
| Không đủ quyền | đạt | tests/e2e-db/du-an-cho-khop.spec.ts (AC-5: Đầu khách và Quản trị sàn không có ô); tests/db/du-an-cho-khop.db.test.ts (gọi thẳng cửa bị từ chối) |
| Xung đột khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (sau xung đột hiện bản mới); dự án đi chung một lần lưu hồ sơ |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng; hàng này không đổi lối đăng nhập |
| Mất mạng khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (offline: một dòng ngay trên nút chân, giữ chữ đã gõ); tests/du-an-cho-khop-man.test.tsx (lưu hỏng giữ dự án và giá đã gõ) |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Autocomplete | trong-kho | | | | ô Dự án của bản nháp và hồ sơ, ghép như ô Mã căn: ô gõ, danh sách nổi, tiêu đề nhóm, dòng tạo ở cuối |
| RecordField | trong-kho | | | | dòng nhãn và giá trị của phần căn, có dòng phụ «Sàn tự tạo» |
| RecordPanel | trong-kho | | | | ngăn hồ sơ và bản nháp, không đổi khuôn |
| DataRegion | trong-kho | | | | lưới, cột và ô lọc Dự án sẵn có |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi sàn một lớp cài đặt riêng, giá trị cả sàn đọc được | dự án sàn tự tạo là dòng riêng của sàn, cả sàn cùng thấy một tên | đẩy dự án của sàn lên danh mục chung | luật lớp riêng của sàn; danh mục chung chỉ đổi qua đường nạp danh mục |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); hộp «Gán dự án» thay ô chọn bằng ô Dự án, lưới giữ nguyên |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-layer-360.png | evidence/inventory-360.png | sàn «cm-360» của tests/e2e-db/du-an-cho-khop.spec.ts (ảnh cạnh màn mẫu): ba căn chờ khớp, một ở dự án sàn tự tạo, một ở dự án danh mục, một chưa có dự án |
| 414 | evidence/company-layer-414.png | evidence/inventory-414.png | sàn «cm-414» của tests/e2e-db/du-an-cho-khop.spec.ts (ảnh cạnh màn mẫu): ba căn chờ khớp, một ở dự án sàn tự tạo, một ở dự án danh mục, một chưa có dự án |
| 1024 | evidence/company-layer-1024.png | evidence/inventory-1024.png | sàn «cm-1024» của tests/e2e-db/du-an-cho-khop.spec.ts (ảnh cạnh màn mẫu): ba căn chờ khớp, một ở dự án sàn tự tạo, một ở dự án danh mục, một chưa có dự án |
| 1440 | evidence/company-layer-1440.png | evidence/inventory-1440.png | sàn «cm-1440» của tests/e2e-db/du-an-cho-khop.spec.ts (ảnh cạnh màn mẫu): ba căn chờ khớp, một ở dự án sàn tự tạo, một ở dự án danh mục, một chưa có dự án |

### Mặt so

Hàng này chỉ đổi ô chọn trong hộp «Gán dự án»; lưới và các mặt khác giữ như hàng NT-G đã so.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần của Tuỳ chỉnh, vùng lưới chiếm phần còn lại như Bảng hàng |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: phần Căn chờ khớp là lưới ba cột (mã sàn gõ, dự án, tình trạng), không có góc nhìn lưu như Bảng hàng |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: ô lọc dưới mỗi tiêu đề và nút «Cột» như Bảng hàng |
| Bảng | giống | ảnh 1440: cột số dòng, kẻ ô, chân đếm dòng; cột Dự án hiện cùng tên dự án như cột Dự án của Bảng hàng |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: căn chờ không có hồ sơ riêng ở đây; việc trên dòng mở hộp thoại của phần |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: tải và lỗi là của vùng dùng chung; bài của vùng ở src/modules/company-config/ui/layer-screen.test.tsx |
| Ghi và báo đã lưu | giống | ảnh 1440: cột Dự án đổi ngay sau khi gán; lỗi nằm dưới ô và chữ đã gõ còn nguyên (tests/du-an-cho-khop-gan.test.tsx) |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím; ô trong hộp đi bằng bàn phím như ô Dự án của bản nháp (tests/du-an-cho-khop-o.test.tsx) |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: màn họ Lưới chưa khai thẻ giữ thân vùng là bảng ở mọi khổ, còn Bảng hàng đã khai thẻ; hộp gán vừa khổ (_acceptance/du-an-cho-khop/evidence/gan-nhieu-can-360-sang.png) |
| Tốc độ mở màn | giống | ảnh 1024: phần này vẫn một lần đọc `/api/v1/company-layer`; tên dự án chỉ tìm khi mở hộp và gõ |
| Chữ và nhãn | giống | ảnh 1440: tiêu đề cột và nút từ `ontology/labels.yaml`, cùng chữ «Dự án» như Bảng hàng |
| Quyền theo vai | giống | ảnh 1440 vai Đầu chủ có ô chọn dòng; Đầu khách không có ô chọn, không có nút (tests/e2e-db/thap-tang.spec.ts) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Autocomplete | trong-kho | | | | ô Dự án của hộp «Gán dự án», thay ô chọn cũ |
| DataRegion | trong-kho | | | | lưới của phần Căn chờ khớp |
| RowPickProvider | trong-kho | | | | dấu chọn dòng của lưới |
| FormDialog | trong-kho | | | | hộp «Gán dự án» |
| RecordField | trong-kho | | | | dòng nhãn bên trái và ô trong hộp, như hình đã duyệt |
| Button | trong-kho | | | | «Gán dự án», «Bỏ chọn» trên dải |
