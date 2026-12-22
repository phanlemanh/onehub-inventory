# Chứng minh màn — nap-tep-chon-tep-ro

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11, bước 1 «Chọn tệp» | trọn luồng năm bước và khối «Đọc từ tệp» của NT-A | không bỏ gì thêm | hàng này chỉ đổi thân bước 1: nút «Chọn tệp», dòng tên tệp sau khi chọn, bản xem nhanh thành bảng và lời giải thích ô lỗi |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`); hàng này không đổi khung, chỉ thân bước 1 |

### Ứng viên ReUI

Khung màn không chọn lại (khối solution-crm-6, chủ kho chọn 17/11). Hai ứng viên dưới là cho khung chọn tệp ở bước 1 — Hỏi-2 trên thẻ,
chủ kho chọn lối A (khung thả lớn có nút bên trong, gần c-file-upload-4) ngày 21/12; ảnh lối A và lối B trên màn thật nằm ở
`evidence/design-pass/so-hoi2.jpg`.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |
| c-file-upload-4 | c-file-upload-4 | evidence/reui/c-file-upload-4.png | x |
| c-file-upload-4 | c-file-upload-1 | evidence/reui/c-file-upload-1.png | |

### Ma trận trạng thái

Màn đã qua ma trận ở hàng 11 và NT-A. Dòng dưới nêu bài đo phần hàng này thêm.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nap-tep-chon-tep-ro-man.test.tsx |
| Trống | đạt | tests/nap-tep-chon-tep-ro-man.test.tsx |
| Không có dòng nào khớp | không áp | bước 1 không có ô lọc: bảng liệt mười dòng có chữ đầu của trang |
| Lỗi | đạt | tests/nap-tep-chon-tep-ro-man.test.tsx |
| Một phần hỏng | đạt | tests/nap-tep-chon-tep-ro.test.ts |
| Chữ dài | đạt | tests/e2e/nap-tep-chon-tep-ro.spec.ts |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | bước 1 không lưu gì; lưu ở bước Áp, đo ở hàng 11 |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | không áp | bước 1 đọc tệp ngay trên trình duyệt, không gửi gì |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Frame | trong-kho | | | | |
| Item | trong-kho | | | | |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| DataGrid | trong-kho | | | | |
| TruncatedText | trong-kho | | | | |
| c-file-upload-4 | reui | kho: chưa có khối chọn tệp (khung thả cũ của ImportWizard là label tự viết); ReUI: `tools/reui_catalog` «file upload» | c-file-upload-1 | khung chỉ có một dòng chữ và nút nhỏ, chủ kho chọn khung thả lớn có nút ở Hỏi-2 | ghép từ thành phần |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| solution-crm-6 | vùng thả tệp | lấy | giữ, thêm nút «Chọn tệp» nhìn thấy được (CF1) |
| solution-crm-6 | danh sách tệp đã tải lên | lấy | lấy lại thành một dòng tên tệp với «Đổi tệp» — hàng 11 đã bỏ vùng này vì một lần nạp một tệp; một dòng vẫn đúng ý ấy |
| solution-crm-6 | công tắc «dòng đầu là tiêu đề» | bỏ | vẫn thay bằng khối «Đọc từ tệp» của NT-A |
| solution-crm-6 | khối «Đọc từ tệp» | thêm | bản xem nhanh vẽ bằng DataGrid của kho, ghi chú ô lỗi và tiêu đề hỏng ngay dưới |
| c-file-upload-4 | khung thả có biểu tượng, tiêu đề, giới hạn và nút chọn | lấy | đúng việc của bước 1: thấy rõ chỗ thả và một nút «Chọn tệp» bấm được bằng chuột và phím (CF1) |
| c-file-upload-4 | đầu thư viện «Gallery (3/10)», tổng cỡ và «Clear all» | bỏ | một lần nạp một tệp, không có danh sách để đếm hay xoá hết |
| c-file-upload-4 | lưới ảnh thu nhỏ | bỏ | tệp là bảng tính, không có ảnh để xem; bản xem nhanh là bảng mười dòng của NT-A |
| c-file-upload-4 | dòng tên tệp với «Đổi tệp» | thêm | dựng từ Item của kho: tên, loại, cỡ tệp và nút đổi, thay khung thả khi tệp đã đọc (CF1) |
