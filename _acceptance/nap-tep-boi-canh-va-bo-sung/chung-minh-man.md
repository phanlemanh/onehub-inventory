# Chứng minh màn — nap-tep-boi-canh-va-bo-sung

Hai màn: `nhap-tep`, nơi có hai khối mới, và `inventory`, nơi hồ sơ căn nói thêm nguồn. Không màn nào đổi khuôn.

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn năm bước, bảng ghép cột bốn cột, dòng vàng «Cần người» | không bỏ gì | hai khối mới nằm trong bước Chọn tệp và bước Ghép cột, cùng dạng dòng với bảng ghép |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`) |

### Ứng viên ReUI

Không chọn lại khối màn: khung vẫn là khối chủ kho chọn ở hàng 11. Hai ảnh là hai bản đã so ở hàng ấy.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |

### Ma trận trạng thái

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`) và các hàng nạp tệp sau. Dòng dưới nêu bài đo phần
hàng này thêm: khối «Tệp này nói về đâu?» ở bước Chọn tệp và khối «Tệp không có, máy bổ sung theo chuẩn» ở bước Ghép cột.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx (hàng này không đổi lúc đang đọc tệp; khối bối cảnh chỉ hiện khi đã đọc xong) |
| Trống | đạt | tests/nap-tep-boi-canh-khoi.test.tsx (ô chưa đoán được để trống và chọn được từ danh sách; không có gì để bổ sung thì không vẽ khối) |
| Không có dòng nào khớp | không áp | hai khối không có ô lọc |
| Lỗi | đạt | tests/nap-tep-boi-canh-man.test.tsx (dự án không còn từ lúc xem trước: màn nói bằng lời, không ghi gì) |
| Một phần hỏng | đạt | tests/nap-tep-boi-canh.test.ts (ô lỗi công thức không thành tên, không thành câu hỏi; các dòng khác đọc như cũ) |
| Chữ dài | đạt | tests/e2e-db/nap-tep-boi-canh.spec.ts (ở 1024 và 1440, sáng và tối: không chữ hay nút nào của hai khối bị cắt, trang không cuộn ngang) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings); tests/db/nap-tep-boi-canh.db.test.ts (Đầu khách và Quản trị sàn không đọc hay ghi được vùng làm việc) |
| Xung đột khi lưu | đạt | tests/db/nap-tep-boi-canh.db.test.ts (lượt ghi mang bối cảnh khác lúc mở thì không ghi gì; hai người nạp cùng lúc thì một căn khớp, căn kia chờ) |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

Hai khối mới là hai vùng trong thân bước của ImportWizard, ghép từ thành phần của kho; ngoại lệ khuôn đã khai ở
`design/patterns/luong-nhieu-buoc.md`.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | dấu của mỗi dòng |
| Button | trong-kho | | | | «Đúng», «Dự án khác», «Lấy», «Để trống» |
| Select | trong-kho | | | | phân khu, loại hình, đơn vị giá |
| Autocomplete | trong-kho | | | | ô Dự án dùng chung của hàng DT-5 |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, đi từ Dự án tới Phân khu, Toà, Tầng | dự án và phân khu là cột của lưới, lọc được | không bỏ gì | căn nạp từ tệp nay có dự án và phân khu nên vào đúng chỗ trên cây; hồ sơ nói thêm nguồn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này không đổi khuôn, chỉ thêm chữ nguồn trong hồ sơ |

### Ứng viên ReUI

Không thêm khối nào ở màn này. Hai ảnh là hai bản đã so cho ô Dự án, khối duy nhất của màn mà hàng này dùng lại ở Nạp tệp.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |

### Ma trận trạng thái

Bảng hàng vẫn là màn mẫu của họ Lưới và giữ bài của các hàng trước. Hàng này chỉ thêm chữ nguồn ở ba dòng của hồ sơ căn, và
số tầng người dùng lấy từ tệp.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/screens.spec.ts (trạng thái loading của Bảng hàng) |
| Trống | đạt | tests/nap-tep-boi-canh-ho-so.test.tsx (giá trị có từ trước, không ai ghi nguồn: hồ sơ không nói gì thêm) |
| Không có dòng nào khớp | đạt | tests/e2e-db/screens.spec.ts (trạng thái no-results) |
| Lỗi | đạt | tests/e2e-db/screens.spec.ts (trạng thái error của Bảng hàng; hàng này không thêm lần đọc nào) |
| Một phần hỏng | đạt | tests/nap-tep-boi-canh-ho-so.test.tsx (số tầng của tệp khác danh mục: hiện số của tệp kèm dấu khác) |
| Chữ dài | đạt | tests/e2e-db/nap-tep-boi-canh.spec.ts (hồ sơ có chữ nguồn ở 1024 và 1440, sáng và tối: trang không cuộn ngang) |
| Không đủ quyền | đạt | tests/db/nap-tep-boi-canh.db.test.ts (sàn khác không đọc được) |
| Xung đột khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (sau xung đột hiện bản mới; hàng này không đổi lối lưu) |
| Phiên hết hạn | không áp | bài của khung App Shell |
| Mất mạng khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (giữ chữ đã gõ) |
| Link hết hạn | không áp | trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordField | trong-kho | | | | dòng phụ «Máy bổ sung» hay «Từ tệp» dưới giá trị |
| RecordPanel | trong-kho | | | | ngăn hồ sơ, không đổi khuôn |
| DataRegion | trong-kho | | | | lưới và hai cột Dự án, Phân khu sẵn có |
