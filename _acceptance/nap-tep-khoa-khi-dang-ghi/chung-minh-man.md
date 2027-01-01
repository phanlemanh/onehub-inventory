# Chứng minh màn — nap-tep-khoa-khi-dang-ghi

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11, thanh bước và chân bước | trọn khung và năm bước | không bỏ gì thêm | hàng này chỉ khoá thanh bước lúc đang ghi hay đang hoàn tác, và thêm một câu nói vì sao cạnh nút |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`); hàng này không đổi khung |

### Ứng viên ReUI

Khung màn không chọn lại: khối solution-crm-6 (`design/intake.yaml`, dòng ImportWizard: hồ sơ `nhap-excel`, duyệt 2026-11-17).
Hàng này không thêm khối nào.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |

### Ma trận trạng thái

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`) và ở các hàng nạp tệp sau đó. Hàng này không thêm
khối. Dòng dưới nêu bài đo phần hàng này đổi: màn lúc đang ghi, ghi dở, đang hoàn tác và «Xong».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nap-tep-khoa-khi-dang-ghi.test.tsx (AC-1, AC-4: đang ghi thì khoá, nút và câu cạnh nút nói vì sao) |
| Trống | không áp | hàng này không đổi bước «Chọn tệp»; khoá chỉ có khi đã có tệp để ghi |
| Không có dòng nào khớp | không áp | hàng này không thêm ô lọc |
| Lỗi | đạt | tests/nap-tep-khoa-khi-dang-ghi.test.tsx (AC-5: lỗi máy chủ lúc mở lần nạp thì hết khoá, câu báo như hôm nay) |
| Một phần hỏng | đạt | tests/nap-tep-khoa-khi-dang-ghi.test.tsx (AC-2: ghi 200 trên 450 dòng rồi hỏng: vẫn khoá, còn «Thử lại») |
| Chữ dài | đạt | tests/e2e/nap-tep-khoa-khi-dang-ghi.spec.ts (câu dài nhất, lúc ghi dở, không làm trang rộng hơn cửa sổ ở 768 và 1440) |
| Không đủ quyền | đạt | tests/nap-tep-khoa-khi-dang-ghi.test.tsx (AC-2: mất quyền giữa lúc ghi thì là ghi dở) |
| Xung đột khi lưu | đạt | tests/nap-tep-khoa-khi-dang-ghi.test.tsx (AC-5: dữ liệu vừa đổi; sàn đang có lần nạp khác) |
| Phiên hết hạn | đạt | tests/nap-tep-khoa-khi-dang-ghi.test.tsx (AC-2: hết phiên giữa lúc ghi thì là ghi dở) |
| Mất mạng khi lưu | đạt | tests/nap-tep-khoa-khi-dang-ghi.test.tsx (AC-2, AC-5) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
