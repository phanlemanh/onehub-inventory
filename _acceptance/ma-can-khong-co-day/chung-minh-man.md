# Chứng minh màn — ma-can-khong-co-day

Hai màn: `inventory` (Bảng hàng, màn mẫu của họ Lưới) và `company-layer` (Tuỳ chỉnh của sàn, theo mẫu Lưới). Ảnh do
`rang/chay.sh anh` chụp trên bản dựng thật, dữ liệu mẫu mang nhãn [MAU].

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | danh mục chung khu → toà hay phân khu → trục hay dãy → căn; lưới nhóm dòng theo toà | cây nơi chốn theo danh mục và nhóm theo toà | giả định căn nào cũng có toà hay dãy | chủ kho duyệt Cổng Phạm vi 22/12: căn không dãy đứng ở phân khu, không có phân khu thì ở dự án |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng DT-9 thêm tên nhóm cho căn không có toà, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối mới nào: dòng nhóm là phần có sẵn của lưới trong kho (khối `DataRegion`), dựng từ `data-grid-grouping-2` ở hàng
`bang-hang-dung-tay-nhu-sheet`. Hàng này chỉ đổi tên nhóm của căn không có toà. Hai ảnh dưới chép từ
`_acceptance/bang-hang-dung-tay-nhu-sheet/evidence/reui/`; hình chủ kho duyệt là `figures/hoi-3-nhom-theo-toa.jpg`.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-grouping-2 | evidence/reui/data-grid-grouping-2.png | |
| màn | data-grid-grouping-1 | evidence/reui/data-grid-grouping-1.png | |

### Ma trận trạng thái

Bảng hàng vẫn là màn mẫu của họ Lưới; vùng dữ liệu giữ bài của các hàng trước. Dòng dưới nêu bài đo phần hàng này đổi: cây
nơi, tên nhóm, ô tìm và hồ sơ của căn không thuộc dãy nào.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai của Bảng hàng; hàng này không thêm lần đọc nào) |
| Trống | đạt | tests/ma-can-khong-co-day-luoi.test.tsx (căn chưa rõ dự án vẫn đứng ở nhóm «Chưa ghi»); src/modules/listings/ui/inventory-grid.tsx (vùng trống giữ câu cũ) |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức khong-khop); tests/ma-can-khong-co-day-noi.test.ts (mở phân khu không dãy ra đúng căn, không ra trống) |
| Lỗi | đạt | tests/e2e/screens/screens.spec.ts (công thức loi của Bảng hàng; hàng này không đổi đường đọc) |
| Một phần hỏng | đạt | tests/ma-can-khong-co-day-man.test.ts (căn thiếu dãy: hồ sơ bỏ dòng Dãy, «So giá» nói vì sao chưa có căn để so, phần khác giữ nguyên) |
| Chữ dài | đạt | tests/e2e-db/ma-can-khong-co-day.spec.ts (mã trọn dài ở tựa hồ sơ, tên phân khu ở dòng nhóm, bốn khổ, không cuộn ngang) |
| Không đủ quyền | đạt | tests/db/ma-can-khong-co-day.db.test.ts (vai API không ghi được danh mục); quyền xem Bảng hàng không đổi |
| Xung đột khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (sau xung đột hiện bản mới); căn không dãy lưu cùng một đường |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng; hàng này không đổi lối đăng nhập |
| Mất mạng khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (offline: một dòng ngay trên nút chân, giữ chữ đã gõ); hàng này không thêm chỗ lưu |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | dòng nhóm sẵn có; thêm tên nhóm cho dòng để trống cột đang nhóm, lưới khác không truyền thì như cũ |
| RecordPanel | trong-kho | | | | ngăn hồ sơ, không đổi khuôn; bỏ dòng Dãy khi căn không có dãy |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi sàn một lớp cài đặt riêng, giá trị cả sàn đọc được | căn chờ khớp là dòng riêng của sàn, gán dự án rồi mới khớp | đẩy căn của sàn lên danh mục chung | luật lớp riêng của sàn; danh mục chung chỉ đổi qua đường nạp danh mục |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); hàng DT-9 không đổi giao diện màn này, chỉ thêm mã khớp được sau khi gán dự án |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-layer-360.png | evidence/inventory-360.png | sàn «anh-360» của tests/e2e-db/ma-can-khong-co-day.spec.ts (ca «anh»): căn thấp tầng không dãy, một căn ở dãy LK01, căn chờ khớp đã và chưa có dự án |
| 414 | evidence/company-layer-414.png | evidence/inventory-414.png | sàn «anh-414» của tests/e2e-db/ma-can-khong-co-day.spec.ts (ca «anh»): căn thấp tầng không dãy, một căn ở dãy LK01, căn chờ khớp đã và chưa có dự án |
| 1024 | evidence/company-layer-1024.png | evidence/inventory-1024.png | sàn «anh-1024» của tests/e2e-db/ma-can-khong-co-day.spec.ts (ca «anh»): căn thấp tầng không dãy, một căn ở dãy LK01, căn chờ khớp đã và chưa có dự án |
| 1440 | evidence/company-layer-1440.png | evidence/inventory-1440.png | sàn «anh-1440» của tests/e2e-db/ma-can-khong-co-day.spec.ts (ca «anh»): căn thấp tầng không dãy, một căn ở dãy LK01, căn chờ khớp đã và chưa có dự án |

### Mặt so

Hàng này không đổi giao diện màn; chỉ thêm mã khớp được sau khi gán dự án. Các mặt giữ như hàng DT-5 đã so.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần của Tuỳ chỉnh, vùng lưới chiếm phần còn lại như Bảng hàng |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: phần Căn chờ khớp là lưới ba cột (mã sàn gõ, dự án, tình trạng), không có góc nhìn lưu như Bảng hàng |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: một dòng công cụ cùng khuôn, ô lọc dưới mỗi tiêu đề |
| Bảng | giống | ảnh 1440: cột số dòng, kẻ ô, chân đếm dòng; cột Dự án hiện cùng tên dự án như cột Dự án của Bảng hàng |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: căn chờ không có hồ sơ riêng ở đây; việc trên dòng mở hộp thoại của phần |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: tải và lỗi là của vùng dùng chung; bài của vùng ở src/modules/company-config/ui/layer-screen.test.tsx |
| Ghi và báo đã lưu | giống | ảnh 1440: căn vừa gán dự án đổi tình trạng ngay sau khi khớp |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: màn họ Lưới chưa khai thẻ giữ thân vùng là bảng ở mọi khổ, còn Bảng hàng đã khai thẻ |
| Tốc độ mở màn | giống | ảnh 1024: phần này vẫn một lần đọc `/api/v1/company-layer`, hàng này không thêm lần đọc |
| Chữ và nhãn | giống | ảnh 1440: tiêu đề cột và nút từ `ontology/labels.yaml`, không nhãn mới |
| Quyền theo vai | giống | ảnh 1440 vai Đầu chủ có ô chọn dòng; Đầu khách không có ô chọn, không có nút (tests/e2e-db/thap-tang.spec.ts) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | lưới của phần Căn chờ khớp, không đổi |
| FormDialog | trong-kho | | | | hộp «Gán dự án», không đổi |
