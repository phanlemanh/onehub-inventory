# Chứng minh màn — khuon-tao-moi-va-luat-truong

Hàng VP10-4 có ba màn trong `screens:`: `inventory` (Bảng hàng, họ Lưới, màn mẫu của họ — hàng này đổi nút đầu màn và
thêm trạng thái bản nháp, trạng thái sửa của ngăn hồ sơ), `company-layer` (Tuỳ chỉnh của sàn, theo mẫu Lưới — thêm một mục
«Nạp tệp» ở cột thứ hai) và `nhap-tep` (màn mẫu của họ Luồng nhiều bước — không đổi màn, chỉ đổi chỗ sáng của điều hướng).
Mục «Ma trận trạng thái», «Khối», «Vùng» và ảnh cạnh màn mẫu điền ở bước dựng (S3), trước khi hợp đồng sang `implemented`.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | ngăn hồ sơ căn với nhãn trái cột cố định, một nút chính mỗi khung nhìn | ngăn hồ sơ là chỗ tạo và sửa một căn; cột nhãn của hồ sơ đọc | hộp sửa giữa màn theo từng phần | chủ kho chọn lối A ngày 04/12: một «Sửa» cho cả hồ sơ ngay trong ngăn, bản nháp cùng khuôn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này đổi nút đầu màn và thêm hai trạng thái của ngăn hồ sơ, không đổi khuôn lưới |

### Ứng viên ReUI

Ô có gợi ý của bản nháp: chủ kho chọn Autocomplete ở Cổng Phạm vi (Hỏi-1), hai bản dựng cùng chỗ ngày 29/11.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/tao-moi-a-goi-y-autocomplete-1440.png | x |
| màn | c-combobox-1 | evidence/tao-moi-a-goi-y-combobox-1440.png | |
| autocomplete | autocomplete | evidence/tao-moi-a-goi-y-autocomplete-1440.png | x |
| autocomplete | c-combobox-1 | evidence/tao-moi-a-goi-y-combobox-1440.png | |
| RecordField | sheet-9 | evidence/reui-sheet-9.png | |
| RecordField | settings-3 | evidence/reui-settings-3.png | |

### Ma trận trạng thái

Bảng hàng vẫn là màn mẫu của họ Lưới; hàng này đổi nút đầu màn và thêm hai trạng thái của ngăn hồ sơ (bản nháp, sửa cả hồ
sơ). Trạng thái của vùng dữ liệu giữ bài của các hàng trước; các dòng về lưu đo trạng thái sửa mới.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai) |
| Trống | đạt | tests/e2e-db/nhap-excel.spec.ts (Bảng hàng trống giữ đúng một liên kết «Nạp tệp» trong câu) |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức khong-khop) |
| Lỗi | đạt | tests/e2e/screens/screens.spec.ts (công thức loi) |
| Một phần hỏng | đạt | tests/e2e/screens/screens.spec.ts (công thức mot-phan-hong) |
| Chữ dài | đạt | tests/e2e/screens/screens.spec.ts (công thức chu-dai) |
| Không đủ quyền | đạt | tests/sua-ca-ho-so.test.tsx (E5: căn đã bán không «Sửa» mà có dòng lý do; Quản trị sàn không có cả hai) |
| Xung đột khi lưu | đạt | tests/db/sua-ca-ho-so.db.test.ts (thay đổi cả hồ sơ mang version cũ bị từ chối, ba cột giữ nguyên) |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (E6 offline: một dòng ngay trên nút đáy, mọi ô giữ chữ đã gõ) |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| autocomplete | reui | `node tools/reui_catalog/tra.mjs autocomplete combobox suggestion` và hai bản dựng cùng chỗ ngày 29/11 | autocomplete | — (chủ kho chọn ở Hỏi-1) | chọn khối |
| RecordField | ve-tay | «record field label value» trong danh mục ReUI tại máy | sheet-9 | sửa và lưu từng dòng, đưa nhãn lên trên ô ở điện thoại — trái luật T9 và một «Lưu» cho cả hồ sơ; chủ kho «Tự dựng» 04/12 | |
| RecordPanel | trong-kho | | | | |
| ListingRecordBody | trong-kho | | | | |
| PageHeader | trong-kho | | | | |
| DataRegion | trong-kho | | | | |
| Button | trong-kho | | | | |
| Input | trong-kho | | | | |
| Dialog | trong-kho | | | | |
| Field | trong-kho | | | | |
| Badge | trong-kho | | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| autocomplete | ô gõ | lấy | ô mã căn của bản nháp, cao bằng mọi ô khác (T3) |
| autocomplete | danh sách gợi ý là lớp nổi bám ô | lấy | gợi ý không đẩy các dòng dưới xuống, nằm ngoài thân ngăn (T5) |
| autocomplete | tiêu đề nhóm | lấy | «Có phải căn này?» trên các căn đã có trong Danh bạ |
| autocomplete | dòng không có gợi ý | lấy | gõ mã chưa có thì nói rõ là căn mới |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | Tuỳ chỉnh sàn có cột thứ hai liệt các phần | một mục mỗi phần ở cột thứ hai, hiện theo bảng quyền | nút «Nạp tệp» ở đầu Bảng hàng và trên dải biểu tượng | chủ kho 04/12: nạp tệp là việc lần đầu của sàn, đặt ngay trên «Mẫu nhập» |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | Tuỳ chỉnh của sàn theo màn mẫu Bảng hàng của họ Lưới; hàng này chỉ thêm một mục ở cột thứ hai |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-layer-360.png | evidence/inventory-360.png | sàn mẫu của tests/e2e-db/khuon-tao-moi.spec.ts, vai Đầu chủ |
| 414 | evidence/company-layer-414.png | evidence/inventory-414.png | sàn mẫu của tests/e2e-db/khuon-tao-moi.spec.ts, vai Đầu chủ |
| 1024 | evidence/company-layer-1024.png | evidence/inventory-1024.png | sàn mẫu của tests/e2e-db/khuon-tao-moi.spec.ts, vai Đầu chủ |
| 1440 | evidence/company-layer-1440.png | evidence/inventory-1440.png | sàn mẫu của tests/e2e-db/khuon-tao-moi.spec.ts, vai Đầu chủ |

### Mặt so

Hàng này chỉ thêm một mục «Nạp tệp» vào cột thứ hai của Tuỳ chỉnh của sàn; các mặt khác giữ như hàng 7e đã so.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần của sàn như Bảng hàng liệt góc nhìn; «Nạp tệp» đứng ngay trên «Mẫu nhập» |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi phần một lưới riêng chọn ở cột thứ hai, không có góc nhìn đã lưu; mục «Nạp tệp» là liên kết sang `/nhap-tep`, không phải một phần |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: thanh công cụ của lưới phần đang mở ở cùng chỗ như Bảng hàng |
| Bảng | giống | ảnh 1440: cột số dòng ghim, kẻ dọc giữa cột như Bảng hàng |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi dòng chỉ hai, ba ô nên sửa bằng hộp mở từ «…», không mở ngăn chi tiết |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: cùng vùng dữ liệu với Bảng hàng (src/components/candidate/data-region.tsx) |
| Ghi và báo đã lưu | khác — có lý do | `wiki/decisions/0029-cau-hinh-san-dua-vao-danh-tinh-va-danh-muc.md`: ghi qua hộp và «…»; hàng này không đổi cách ghi |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md` |
| Điện thoại | giống | ảnh 360: cột thứ hai trong ngăn trượt của App Shell, mục «Nạp tệp» ngay trên «Mẫu nhập» |
| Tốc độ mở màn | giống | ảnh 1024: một lần đọc `/api/v1/company-layer`; mục mới là một liên kết, không đọc thêm dữ liệu |
| Chữ và nhãn | giống | ảnh 1440: «Nạp tệp» lấy từ `ontology/labels.yaml` như nút cũ ở đầu Bảng hàng |
| Quyền theo vai | giống | ảnh 1440 vai Đầu chủ có mục «Nạp tệp»; `tests/khuon-tao-moi-nav.test.ts`: Quản trị sàn và Đầu khách không có mục |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| PageHeader | trong-kho | | | | |
| DataRegion | trong-kho | | | | |

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn màn và địa chỉ `/nhap-tep` | mục riêng trên dải biểu tượng | lối vào chuyển về Tuỳ chỉnh của sàn; màn không đổi |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn mẫu của họ Luồng nhiều bước; hàng này không đổi màn, chỉ đổi mục điều hướng sáng khi mở nó |

### Ứng viên ReUI

Không chọn khối nào: màn không đổi; hai ứng viên là bản đã so ở hàng 11 (ảnh của hồ sơ nhap-excel).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui-solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui-onboarding-2.png | |

### Ma trận trạng thái

Màn không đổi ở hàng này: chỉ mục điều hướng sáng khi mở nó đổi (Tuỳ chỉnh của sàn trên dải, «Nạp tệp» ở cột thứ hai).
Các trạng thái giữ bài của hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`).

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Trống | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Không có dòng nào khớp | không áp | lưới xem trước không có ô lọc: nó hiện trọn tệp vừa nạp |
| Lỗi | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Một phần hỏng | đạt | tests/nhap-excel-man.test.tsx |
| Chữ dài | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Không đủ quyền | đạt | tests/khuon-tao-moi-nav.test.ts (entryRefused('/nhap-tep') theo importListings cho bốn vai) |
| Xung đột khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| ImportWizard | trong-kho | | | | |
