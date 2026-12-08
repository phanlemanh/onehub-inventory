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

### Khối

Hàng cài đặt ghép từ thành phần đã có; không lấy khối ReUI nào nên không có mục Vùng.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| PageHeader | trong-kho | | | | |
| PlaceCrumb | trong-kho | | | | |
| Item | trong-kho | | | | |
| ButtonGroup | trong-kho | | | | |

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

### Ma trận trạng thái

Màn giữ các trạng thái hàng 9b đã đo (`_acceptance/thanh-vien-chon-tu-reui/chung-minh-man.md`); hàng này đổi địa chỉ, cột
thứ hai và đầu trang, và đo lại «Không đủ quyền» ở địa chỉ mới.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-loading) |
| Trống | không áp | Người vào được màn là thành viên của sàn, nên danh sách luôn có ít nhất chính người ấy |
| Không có dòng nào khớp | không áp | Màn không có ô tìm hay lọc (họ Danh sách khung, design/patterns/danh-sach-khung.md) |
| Lỗi | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-error, «Thử lại») |
| Một phần hỏng | không áp | Một lần đọc trả cả danh sách hoặc lỗi; không có phần nào tải riêng |
| Chữ dài | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai và cot-thang-hang, tên dài cắt gọn) |
| Không đủ quyền | đạt | tests/e2e-db/mot-cho-cai-dat.spec.ts (AC-3: Đầu khách mở /settings/members nhận «Không đủ quyền», cột thứ hai vẫn còn) |
| Xung đột khi lưu | không áp | Đổi vai ghi cả tập vai một lần; luật sàn còn ít nhất một Quản trị sàn do máy chủ chặn (tests/e2e-db/thanh-vien.spec.ts) |
| Phiên hết hạn | đạt | tests/e2e-db/members.spec.ts (khong-du-quyen: không phiên thì về trang đăng nhập với lối quay lại /settings/members) |
| Mất mạng khi lưu | không áp | Ngoại tuyến là việc sau MVP; gửi hỏng vì mạng đi cùng đường lỗi gửi (tests/e2e-db/thanh-vien.spec.ts) |
| Link hết hạn | không áp | Trạng thái của trang khách; Thành viên là màn nội bộ |

### Khối

Hàng này chỉ đổi khung quanh màn: đầu trang «Cài đặt › Thành viên» và cột thứ hai của Cài đặt (khuôn App Shell, không phải khối của màn).

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| PageHeader | trong-kho | | | | |
| PlaceCrumb | trong-kho | | | | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | Tuỳ chỉnh sàn có cột thứ hai liệt các phần | một mục mỗi phần, hiện theo bảng quyền, nay trong nhóm «Sàn» của Cài đặt | mục riêng trên dải biểu tượng và tiêu đề màn «Tuỳ chỉnh của sàn» | chủ kho 07/12: đầu trang «Cài đặt › ‹phần›», mỗi phần một địa chỉ /settings/‹phần› |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | Tuỳ chỉnh của sàn theo màn mẫu Bảng hàng của họ Lưới; hàng này chỉ đổi địa chỉ, lối vào và đầu trang |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-layer-360.png | evidence/inventory-360.png | sàn trống của tests/e2e-db/mot-cho-cai-dat.spec.ts (AC-2), vai Quản trị sàn |
| 414 | evidence/company-layer-414.png | evidence/inventory-414.png | sàn trống của tests/e2e-db/mot-cho-cai-dat.spec.ts (AC-2), vai Quản trị sàn |
| 1024 | evidence/company-layer-1024.png | evidence/inventory-1024.png | sàn trống của tests/e2e-db/mot-cho-cai-dat.spec.ts (AC-2), vai Quản trị sàn |
| 1440 | evidence/company-layer-1440.png | evidence/inventory-1440.png | sàn trống của tests/e2e-db/mot-cho-cai-dat.spec.ts (AC-2), vai Quản trị sàn |

### Mặt so

Hàng này đổi lối vào (cột thứ hai của Cài đặt), địa chỉ mỗi phần và đầu trang; các mặt khác giữ như hàng 7e và VP10-4 đã so.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt chỗ có đầu nhóm như Bảng hàng («Cá nhân», «Sàn» bên này; «Bảng hàng», «Theo trạng thái» bên kia); đầu trang «Cài đặt › Nhãn riêng» cùng dáng «Bảng hàng › Tất cả hàng» |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi phần một lưới riêng chọn ở cột thứ hai, không có góc nhìn đã lưu |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: lưới của phần đang mở ở cùng chỗ với lưới Bảng hàng, dưới đầu trang |
| Bảng | giống | ảnh 1440: khung lưới có đầu «Nhãn riêng» và dòng đếm «0 dòng» như khung «Hàng» của Bảng hàng |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi dòng chỉ hai, ba ô nên sửa bằng hộp mở từ «…», không mở ngăn chi tiết |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: cùng câu trống «Chưa có dữ liệu ở đây» của vùng dữ liệu (src/components/candidate/data-region.tsx) |
| Ghi và báo đã lưu | khác — có lý do | `wiki/decisions/0029-cau-hinh-san-dua-vao-danh-tinh-va-danh-muc.md`: ghi qua hộp và «…»; hàng này không đổi cách ghi |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md` |
| Điện thoại | giống | ảnh 360: đầu trang «Cài đặt › Nhãn riêng» và nút thêm cùng hàng, thanh đáy Hôm nay, Bảng hàng, Đã gửi, Tài khoản như Bảng hàng |
| Tốc độ mở màn | giống | ảnh 1024: một lần đọc `/api/v1/company-layer` như trước; địa chỉ mới viết lại vào cùng trang (next.config.ts) |
| Chữ và nhãn | khác — có lý do | `design/ia.md` T-3: đầu trang đọc «Cài đặt › ‹phần›» thay tiêu đề «Tuỳ chỉnh của sàn», chủ kho duyệt 07/12 |
| Quyền theo vai | giống | ảnh 1440 vai Quản trị sàn thấy sáu phần; tests/mot-cho-cai-dat.test.ts ma trận 4 vai × 9 chỗ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| PageHeader | trong-kho | | | | |
| PlaceCrumb | trong-kho | | | | |
| DataRegion | trong-kho | | | | |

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

### Ma trận trạng thái

Màn không đổi ở hàng này: chỉ mục điều hướng sáng khi mở nó đổi (Cài đặt trên dải, «Nạp tệp» ở nhóm «Sàn»). Các trạng
thái giữ bài của hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`).

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Trống | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Không có dòng nào khớp | không áp | lưới xem trước không có ô lọc: nó hiện trọn tệp vừa nạp |
| Lỗi | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Một phần hỏng | đạt | tests/nhap-excel-man.test.tsx |
| Chữ dài | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| PageHeader | trong-kho | | | | |
