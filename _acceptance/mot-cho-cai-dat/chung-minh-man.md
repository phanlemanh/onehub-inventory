# Chứng minh màn — mot-cho-cai-dat

Hàng IA-1 có bốn màn trong `screens:`: `appearance` (Giao diện, màn mới, chưa thuộc họ nào), `members` (Thành viên, màn
mẫu của họ Danh sách khung — hàng này đổi địa chỉ, lối vào và đầu trang), `company-layer` (Tuỳ chỉnh của sàn, theo mẫu
Lưới — đổi địa chỉ từng phần và đầu trang) và `nhap-tep` (màn mẫu của họ Luồng nhiều bước — không đổi màn, chỉ đổi mục sáng
của điều hướng). Mục «Ma trận trạng thái», «Khối», «Vùng» và ảnh cạnh màn mẫu điền ở bước dựng (S3), trước khi hợp đồng
sang `implemented`.

Tệp này lập sau khi chủ kho duyệt Cổng Phạm vi (2026-12-07): lưới đòi nó từ `approved` mà thẻ cổng không trình nó. Hướng
và ứng viên dưới đây là những gì thẻ đã trình bằng chữ (Hỏi-2: một hàng cài đặt dựng từ Item và ButtonGroup sẵn có, theo
dáng hàng cài đặt của Verve); ảnh của hướng thứ hai và các ứng viên được thêm ở đây, không trình lại.

## Màn appearance

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/app-shell.md | sáng và tối của App Shell, chọn trong menu tài khoản | ba lựa chọn Sáng, Tối, Theo thiết bị, lưu trên máy, menu tài khoản vẫn đổi nhanh | không có gì của Quỹ hàng bị bỏ | chủ kho 07/12: giữ lựa chọn ở cả menu và trang Giao diện của Cài đặt (design/ia.md C-8) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| rỗng | họ mới | Trang một hàng cài đặt không phải Lưới, Danh sách khung, Luồng nhiều bước, Đăng nhập hay Hồ sơ; một họ «trang cài đặt» chỉ nên mở khi IA-2 thêm Hồ sơ và Các sàn của tôi vào nhóm Cá nhân |

### Ứng viên ReUI

settings-3 có đúng dáng một hàng cài đặt với nhóm nút chọn một bên phải (dòng định dạng ngày); màn dựng hàng ấy từ Item và
ButtonGroup đã có trong kho. settings-9 chọn bằng ô Select; settings-4 là danh sách nhóm theo khung, hợp trang nhiều mục.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | settings-3 | evidence/reui/settings-3.png | x |
| màn | settings-9 | evidence/reui/settings-9.png | |
| màn | settings-4 | evidence/reui/settings-4.png | |

### Hướng

| Hướng | Ảnh | Động cơ | Đánh đổi | Chọn |
| --- | --- | --- | --- | --- |
| Một hàng «Chế độ màu», ba nút liền Sáng, Tối, Theo thiết bị | evidence/appearance-huong-1.png | Ba lựa chọn thấy cùng lúc, một lần bấm, giống hàng trong menu tài khoản | Thêm lựa chọn thứ tư thì hàng dài, phải đổi sang ô chọn | x |
| Một hàng «Chế độ màu» với ô chọn thả xuống | evidence/appearance-huong-2.png | Gọn, cùng dáng với các hàng cài đặt sẽ có nhiều lựa chọn | Phải mở ô mới thấy lựa chọn; khác cách menu tài khoản đang chọn | |

## Màn members

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8 (đích của màn Người dùng) | trọn màn Thành viên của hàng 9b | mục Thành viên riêng trên dải biểu tượng | lối A trang Kiến trúc thông tin (chủ kho 04/12): Thành viên là một chỗ của nhóm «Sàn» trong Cài đặt |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| list-frame | màn mẫu mới | màn mẫu của họ Danh sách khung (design/patterns/danh-sach-khung.md); hàng này không đổi khuôn, chỉ đổi địa chỉ, cột thứ hai và đầu trang |

### Ứng viên ReUI

Không chọn khối mới: màn giữ khuôn đã chọn ở hàng 9b; hai ứng viên là bản đã so ở hồ sơ thanh-vien-chon-tu-reui.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x |
| màn | solution-users-1 | evidence/reui/solution-users-1.png | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | Tuỳ chỉnh sàn có cột thứ hai liệt các phần | một mục mỗi phần, hiện theo bảng quyền, nay trong nhóm «Sàn» của Cài đặt | mục riêng trên dải biểu tượng và tiêu đề màn «Tuỳ chỉnh của sàn» | chủ kho 07/12: đầu trang «Cài đặt › ‹phần›», mỗi phần một địa chỉ /settings/‹phần› |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | Tuỳ chỉnh của sàn theo màn mẫu Bảng hàng của họ Lưới; hàng này chỉ đổi địa chỉ, lối vào và đầu trang |

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn màn, đầu trang và địa chỉ `/nhap-tep` | không bỏ gì thêm | lối vào nằm ngay trên Mẫu nhập trong nhóm «Sàn»; mở màn thì mục Cài đặt sáng |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn mẫu của họ Luồng nhiều bước; hàng này không đổi màn, chỉ đổi mục điều hướng sáng khi mở nó |

### Ứng viên ReUI

Không chọn khối nào: màn không đổi; hai ứng viên là bản đã so ở hàng 11 (ảnh của hồ sơ khuon-tao-moi-va-luat-truong).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |
