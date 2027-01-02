# Chứng minh màn — nap-tep-gia-kbp-giu-nghia-phi

Một màn: `nhap-tep`. Hàng này chỉ đổi trạng thái ban đầu của một ô đã có ở bước Ghép cột; không đổi khuôn, không thêm khối, không thêm chữ.

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn năm bước và ô đặt tên | không bỏ gì | hàng này chỉ đổi ô ấy có đánh dấu sẵn hay không ở hai tên cột |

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

Màn đã qua ma trận ở hàng 11, NT-B và Cột lạ. Hàng này chỉ đổi lúc đầu ô «Gọi cột này là … trên bảng» có đánh dấu hay không, nên hai dòng dưới là bài của chính nó (Trống, Chữ dài); các dòng khác nêu bài cũ vẫn canh trạng thái ấy.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nap-tep-gia-kbp-giu-nghia-phi-man.test.tsx (sàn đã có cột giá tên ấy thì không có ô) |
| Không có dòng nào khớp | không áp | bước Ghép cột không có ô lọc |
| Lỗi | đạt | tests/nap-tep-cot-la-man.test.tsx (cột trông như của người có lý do và hai nút) |
| Một phần hỏng | đạt | tests/nap-tep-cot-la-man.test.tsx (còn cột chờ thì Áp không mở lần nạp, câu báo gọi tên cột) |
| Chữ dài | đạt | tests/e2e-db/nap-tep-gia-kbp-giu-nghia-phi.spec.ts (câu cạnh ô không bị cắt ở 1024 và 1440) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (bảng vai: Nạp tệp chỉ có ở Đầu chủ và Trưởng nhóm) |
| Xung đột khi lưu | đạt | tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts (sàn thêm trường cùng tên khi tệp đang mở) |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Checkbox | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
