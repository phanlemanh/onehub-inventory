# Chứng minh màn — khuon-tao-moi-va-luat-truong

Hàng VP10-4 có ba màn trong `screens:`: `inventory` (Bảng hàng, họ Lưới, màn mẫu của họ — hàng này đổi nút đầu màn và
thêm trạng thái bản nháp, trạng thái sửa của ngăn hồ sơ), `company-layer` (Tuỳ chỉnh của sàn, theo mẫu Lưới — thêm một mục
«Nạp tệp» ở cột thứ hai) và `nhap-tep` (màn mẫu của họ Luồng nhiều bước — không đổi màn, chỉ đổi chỗ sáng của điều hướng).
Mục «Ma trận trạng thái», «Khối», «Vùng» và ảnh cạnh màn mẫu điền khi hợp đồng sang `implemented`.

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
| màn | autocomplete | figures/tao-moi-a-goi-y-autocomplete-1440.png | x |
| màn | c-combobox-1 | figures/tao-moi-a-goi-y-combobox-1440.png | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | Tuỳ chỉnh sàn có cột thứ hai liệt các phần | một mục mỗi phần ở cột thứ hai, hiện theo bảng quyền | nút «Nạp tệp» ở đầu Bảng hàng và trên dải biểu tượng | chủ kho 04/12: nạp tệp là việc lần đầu của sàn, đặt ngay trên «Mẫu nhập» |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | Tuỳ chỉnh của sàn theo màn mẫu Bảng hàng của họ Lưới; hàng này chỉ thêm một mục ở cột thứ hai |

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
