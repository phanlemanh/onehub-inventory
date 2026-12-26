# Chứng minh màn — gia-chua-ro-don-vi

Hàng này không thêm màn và không thêm khối. Ba màn dưới là màn mẫu của họ mình nên khai trọn ma trận.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | một căn một hồ sơ mở cạnh Bảng hàng, sửa ngay trong hồ sơ | trọn hồ sơ và một nút «Lưu» cho cả hồ sơ | không bỏ gì thêm | hàng này chỉ thêm một dòng dưới ô giá và một câu hỏi ngay trên nút «Lưu» |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Hồ sơ căn mở trong Bảng hàng, không thêm màn; Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`) |

### Ứng viên ReUI

Không chọn lại khối màn: hồ sơ vẫn là khối đã chọn ở hàng hồ sơ đủ thông tin (ảnh chép từ
`_acceptance/bo-truong-theo-loai-hinh/evidence/reui/`).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-11 | evidence/reui/app-shell-11.png |  |
| màn | sheet-9 | evidence/reui/sheet-9.png | x |
| màn | solution-crm-9 | evidence/reui/solution-crm-9.png |  |

### Ma trận trạng thái

Mọi trạng thái của hồ sơ đã đo ở các hàng hồ sơ căn trước. Dòng dưới nêu bài đo phần hàng này đổi: dòng đọc lại giá, lời chặn ô
lẫn dấu và câu hỏi khi giá lệch quá 20%.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai của Bảng hàng; hàng này không thêm lần tải nào) |
| Trống | đạt | tests/gia-chua-ro-don-vi-man.test.tsx (ô giá để trống: hiện lại lời gợi cách gõ; căn chưa có giá thì lưu thẳng, không hỏi) |
| Không có dòng nào khớp | không áp | Hồ sơ căn không có ô lọc |
| Lỗi | đạt | tests/gia-chua-ro-don-vi-man.test.tsx (giá lẫn dấu bị chặn ngay dưới ô, không yêu cầu nào được gửi) |
| Một phần hỏng | đạt | tests/sua-ca-ho-so.test.tsx (phần bị từ chối nêu lý do, các phần khác giữ chữ đã gõ) |
| Chữ dài | đạt | tests/e2e/gia-chua-ro-don-vi.spec.ts (trang không bị đẩy rộng ở 1440 và 390 khi có dòng đọc lại và câu hỏi) |
| Không đủ quyền | đạt | tests/sua-thong-tin-can.test.tsx (không có `updateListing` thì hồ sơ chỉ đọc) |
| Xung đột khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (sau câu hỏi, xung đột chỉ còn «Thôi», hiện bản mới) |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | đạt | tests/sua-ca-ho-so.test.tsx (sau câu hỏi, mất mạng thì giữ mọi chữ đã gõ) |
| Link hết hạn | không áp | Hồ sơ căn là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordField | trong-kho |  | | | dòng giá của hồ sơ |
| Input | trong-kho |  | | | ô giá |
| Button | trong-kho |  | | | «Đổi giá» và «Thôi» của câu hỏi |

## Màn today

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/hom-nay.md | hàng đợi việc trong ngày, ghi kết quả ngay từ dòng việc | ngăn «Ghi cuộc gọi» và bốn lối của nó | không bỏ gì thêm | hàng này chỉ chặn giá lẫn dấu ở ô giá và ô thực nhận của phiếu cuộc gọi |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| home | màn mẫu mới | Hôm nay là màn mẫu của họ Trang chủ (`design/patterns/trang-chu.md` ghi `Màn: today`); hàng này không đổi khung |

### Ứng viên ReUI

Không chọn lại khối màn: khung danh sách chủ kho đã chọn ở hàng Hôm nay (ảnh chép từ `_acceptance/hom-nay/evidence/reui/`).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x |
| màn | solution-agents-2 | evidence/reui/solution-agents-2.png |  |

### Ma trận trạng thái

Màn đã qua ma trận ở hàng Hôm nay (`_acceptance/hom-nay/chung-minh-man.md`). Hàng này không thêm khối: phiếu cuộc gọi và chế độ
gọi thêm một lời chặn. Dòng Lỗi nêu bài đo của hàng này, các dòng khác nêu bài đã có.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/hom-nay-man.test.tsx |
| Trống | đạt | tests/hom-nay-man.test.tsx (trong-khong-con-viec) |
| Không có dòng nào khớp | không áp | Hôm nay không có ô tìm hay bộ lọc |
| Lỗi | đạt | tests/gia-chua-ro-don-vi-man.test.tsx (giá báo hay thực nhận lẫn dấu: nêu dưới ô, không gửi cuộc gọi) |
| Một phần hỏng | không áp | Một vùng, một lần đọc: đọc hỏng là cả danh sách hỏng, đã ở hàng Hôm nay |
| Chữ dài | đạt | tests/hom-nay-man.test.tsx (chu-dai-doc-du) |
| Không đủ quyền | đạt | tests/hom-nay-man.test.tsx (khong-dau-chu-khong-lo-can) |
| Xung đột khi lưu | đạt | tests/hom-nay-ngan.test.tsx (luu-bi-tu-choi-giu-ngan) |
| Phiên hết hạn | không áp | Của khung (App Shell) |
| Mất mạng khi lưu | đạt | tests/hom-nay-ngan.test.tsx (luu-bi-tu-choi-giu-ngan) |
| Link hết hạn | không áp | Chỉ có ở trang khách |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Sheet | trong-kho |  | | | ngăn kết quả cuộc gọi, không đổi |
| Input | trong-kho |  | | | ô giá báo và ô thực nhận |
| Button | trong-kho |  | | | nút lưu cuộc gọi, tắt khi giá chưa đọc được |

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11, bước 4 «Xem trước» | trọn bảng xem trước và các câu hỏi cho từng ô | không bỏ gì thêm | hàng này gộp các câu hỏi đơn vị của một cột giá thành một câu, câu cho từng giá vẫn mở được ở dưới |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`); hàng này không đổi khung |

### Ứng viên ReUI

Khung màn không chọn lại: khối solution-crm-6, chủ kho chọn 17/11.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png |  |

### Ma trận trạng thái

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`) và ở các hàng nạp tệp sau đó. Dòng dưới nêu bài đo phần
hàng này đổi: câu hỏi chung của một cột giá.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/gia-chua-ro-don-vi-man.test.tsx (cột chỉ có một chữ đang hỏi: không có câu chung) |
| Không có dòng nào khớp | không áp | hàng này không thêm ô lọc |
| Lỗi | đạt | tests/gia-chua-ro-don-vi.test.ts (câu trả lời không đọc được: ô vẫn hỏi, nút chung trả lời được nó) |
| Một phần hỏng | đạt | tests/gia-chua-ro-don-vi-man.test.tsx (ô lẫn dấu và giá xa đứng ngoài câu chung, hỏi riêng) |
| Chữ dài | đạt | tests/e2e/gia-chua-ro-don-vi.spec.ts (trang không bị đẩy rộng ở 1440 và 768; ở 390 màn hiện câu dành cho điện thoại) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | giá chỉ ghi khi Áp dụng, qua cửa nhập đã có |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho |  | | |  |
| Button | trong-kho |  | | | hai nút của câu chung |
| Input | trong-kho |  | | | ô trả lời từng giá |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | |  |
