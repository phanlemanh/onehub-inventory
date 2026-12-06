# Chứng minh màn — chuan-hoa-he-design-2

Hàng VP11-2 đổi cách mở hồ sơ từ Bảng hàng, sửa trong ô ở Tuỳ chỉnh và màu nhãn vai ở Thành viên. Không thêm màn, không
thêm khối mới: mọi phần dựng bằng khối đã có trong kho (bậc `trong-kho`). Ứng viên ReUI của mỗi màn là bộ ứng viên mà hồ sơ
đã ký của màn ấy đã chọn; ảnh chép từ hồ sơ ấy (`sua-tren-o`, `thanh-vien-chon-tu-reui`, `lop-rieng-cua-san`).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới data-grid-editing-6, hồ sơ căn cạnh bảng | lưới chọn ô như Sheet, hồ sơ cạnh bảng đi theo dòng đang chọn | không có gì bỏ thêm ở hàng này | chủ kho chọn «Chọn ô (lối A)» trên ảnh màn thật ngày 04/12: bấm ô là chọn ô, hồ sơ mở bằng mã căn hay nút ở ô số thứ tự |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này đổi cách chọn ô và mở hồ sơ của chính khuôn Lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Khối của màn không đổi: data-grid-editing-6 đã chọn ở hồ sơ `sua-tren-o`; hàng này chỉ đổi hành vi trong khối ấy.

### Ma trận trạng thái

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai); chưa có dòng thì không có mã căn để mở |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong) |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức tim-khong-ra) |
| Lỗi | đạt | tests/e2e/screens/screens.spec.ts (công thức loi) |
| Một phần hỏng | đạt | tests/e2e/screens/screens.spec.ts (công thức mot-phan-hong) |
| Chữ dài | đạt | tests/e2e/chuan-hoa-mo-can.spec.ts (mã căn là liên kết cắt gọn trong ô như chữ khác); tests/grid-open-truncate.test.tsx |
| Không đủ quyền | đạt | tests/e2e/chuan-hoa-goi-y-but-chi.spec.ts (ô vai không sửa được: không bút chì, không chữ gợi ý) |
| Xung đột khi lưu | không áp | Hàng này không đổi cách ghi của ô; đi theo dòng khi đang gõ dở hỏi «Bỏ thay đổi?» (tests/e2e/chuan-hoa-mo-can.spec.ts, AC-5) |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | không áp | Mở hồ sơ và đi theo dòng không gọi mạng để ghi; ngoại tuyến là việc sau MVP |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| RecordPanel | trong-kho | | | | |
| DataGrid | trong-kho | | | | |
| Button | trong-kho | | | | |
| Tooltip | trong-kho | | | | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi mục một khung, khối settings-3, ô có «Trả về mặc định» | mỗi phần là một vùng Lưới như hồ sơ `lop-rieng-cua-san` đã chọn | sửa qua hộp «…» → «Sửa» cho ô chữ | lát 1 «Chuẩn hoá hệ design» giao: Tuỳ chỉnh sửa trong ô như Bảng hàng; danh sách lựa chọn vẫn sửa qua hộp |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | Mỗi phần của Tuỳ chỉnh là một vùng Lưới, so cạnh Bảng hàng (hồ sơ `lop-rieng-cua-san`); sửa trong ô theo đúng luật của Bảng hàng |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-5 | evidence/reui/data-grid-columns-5.png | |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |

Không chọn khối nào, như hồ sơ `lop-rieng-cua-san`: vùng dựng bằng khối `DataRegion` trong kho.

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/mau/tuy-chinh-360.png | evidence/mau/inventory-360.png | sàn thử «[Sàn thử chuẩn hoá lát 2]» của tests/e2e-db/chuan-hoa-san.ts, vai Quản trị sàn: ba trường riêng, 60 lần chào mẫu |
| 414 | evidence/mau/tuy-chinh-414.png | evidence/mau/inventory-414.png | sàn thử «[Sàn thử chuẩn hoá lát 2]» của tests/e2e-db/chuan-hoa-san.ts, vai Quản trị sàn: ba trường riêng, 60 lần chào mẫu |
| 1024 | evidence/mau/tuy-chinh-1024.png | evidence/mau/inventory-1024.png | sàn thử «[Sàn thử chuẩn hoá lát 2]» của tests/e2e-db/chuan-hoa-san.ts, vai Quản trị sàn: ba trường riêng, 60 lần chào mẫu |
| 1440 | evidence/mau/tuy-chinh-1440.png | evidence/mau/inventory-1440.png | sàn thử «[Sàn thử chuẩn hoá lát 2]» của tests/e2e-db/chuan-hoa-san.ts, vai Quản trị sàn: ba trường riêng, 60 lần chào mẫu |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần, đầu màn có nút ở bên phải, khung vùng có tên, thanh công cụ, lưới, chân bảng ở cùng chỗ như Bảng hàng |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi phần một lưới riêng chọn ở cột thứ hai, không có góc nhìn đã lưu vì mỗi phần chỉ vài chục dòng (hồ sơ `lop-rieng-cua-san`) |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: số dòng, Cột, Toàn màn hình; ô lọc dưới tiêu đề và mũi tên sắp xếp ở mọi đầu cột như Bảng hàng |
| Bảng | giống | ảnh 1440: cột số dòng, kẻ dọc giữa cột, cột «…» cuối dòng |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi dòng chỉ hai, ba ô nên không mở ngăn chi tiết; ô chữ sửa ngay trong ô |
| Trạng thái tải, trống, lỗi | giống | ảnh 1440: cùng khung vùng của Bảng hàng; câu trống và lỗi riêng từng phần ở `src/modules/company-config/ui/copy.ts`, không đổi ở hàng này |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/company-config/ui/layer-cell-edit.tsx`: ô chữ nay sửa trong ô, Enter ghi, Esc huỷ, như Bảng hàng (ảnh _acceptance/chuan-hoa-he-design-2/evidence/sau/tuy-chinh-sua-o-1440.png); danh sách lựa chọn vẫn sửa qua hộp vì cần kiểm trùng cả bộ |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md`; Enter mở ô sửa như Bảng hàng |
| Điện thoại | giống | ảnh 360: các phần trong ngăn trượt của App Shell, lưới cuộn ngang trong vùng, trang không cuộn ngang; Bảng hàng ở 360 là thẻ vì đã khai thẻ, màn này chưa khai nên giữ bảng (`design/patterns/luoi.md`) |
| Tốc độ mở màn | giống | ảnh 1024: một lần đọc cho cả các phần, vài dòng mỗi phần |
| Chữ và nhãn | giống | ảnh 1440: tên màn, tên phần, nút đầu vùng lấy từ `ontology/labels.yaml`; chữ gợi ý bút chì là `GRID_COPY.editHint` chung với Bảng hàng |
| Quyền theo vai | giống | ảnh 1440: nút «Thêm trường riêng» và «…» của Quản trị sàn; `tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts`: vai khác không có ô sửa, không bút chì |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| Button | trong-kho | | | | |

## Màn members

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8 (đích của màn Người dùng) | khung Members, dòng người, nhãn vai trên dòng | màu riêng của từng vai | chủ kho duyệt lát 1 «Chuẩn hoá hệ design»: nhãn vai trung tính, màu chỉ dành cho trạng thái căn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| list-frame | màn mẫu mới | Thành viên là màn mẫu của họ Danh sách khung (design/patterns/danh-sach-khung.md); hàng này chỉ đổi kiểu nhãn vai |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x |
| màn | solution-users-1 | evidence/reui/solution-users-1.png | |

Khối của màn không đổi: solution-users-8 đã chọn ở hồ sơ `thanh-vien-chon-tu-reui`.

### Ma trận trạng thái

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-loading) |
| Trống | không áp | Người vào được màn là thành viên của sàn, nên danh sách luôn có ít nhất chính người ấy |
| Không có dòng nào khớp | không áp | Màn không có ô tìm hay lọc (họ Danh sách khung, design/patterns/danh-sach-khung.md) |
| Lỗi | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-error, «Thử lại») |
| Một phần hỏng | không áp | Một lần đọc trả cả danh sách hoặc lỗi; không có phần nào tải riêng |
| Chữ dài | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai và cot-thang-hang) |
| Không đủ quyền | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-forbidden) |
| Xung đột khi lưu | không áp | Hàng này chỉ đổi kiểu nhãn vai, không đổi cách ghi |
| Phiên hết hạn | đạt | tests/e2e-db/members.spec.ts (khong-du-quyen) |
| Mất mạng khi lưu | không áp | Hàng này chỉ đổi kiểu nhãn vai, không đổi cách ghi |
| Link hết hạn | không áp | Trạng thái của trang khách; Thành viên là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
