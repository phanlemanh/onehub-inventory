# Chứng minh màn — man-ket-neu-dong-bi-bo

Hai màn đều là màn mẫu của họ mình. Hàng này thêm một khối chữ vào bước 5 của Nạp tệp và một trạng thái kết quả cho hộp dán của Bảng hàng;
không thêm màn, không đổi khung.

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | bước tóm tắt cuối luồng năm bước; mỗi dòng thành một việc hoặc bị bỏ kèm lý do | nêu dòng bị bỏ kèm lý do ngay sau khi ghi | «tin bổ sung cho căn người khác» | MVP chưa có việc ấy; hàng này chỉ nói ra, không đổi dòng nào được ghi |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`); hàng này không đổi khung |

### Ứng viên ReUI

Khung màn không chọn lại: khối solution-crm-6, chủ kho chọn 17/11. Hàng này không thêm khối ReUI nào.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |

### Ma trận trạng thái

Ma trận của cả màn là của hồ sơ `nhap-excel`. Bảng này nói về khối «dòng chưa thêm được» ở bước Xong.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/nhap-excel.spec.ts (thanh tiến độ khi ghi); danh sách về cùng câu trả lời của từng lô nên không có lượt tải riêng |
| Trống | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 5: không dòng nào bị bỏ thì không có khối mới) |
| Không có dòng nào khớp | không áp | danh sách không có ô lọc: nó nêu đủ mọi dòng |
| Lỗi | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 5: máy chủ chưa đọc được danh sách); tests/db/man-ket-neu-dong-bi-bo.db.test.ts (ca 6: từng câu đọc hỏng, lô vẫn đứng) |
| Một phần hỏng | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 5: một lô đọc được, một lô không: nêu dòng đã biết và nói còn thiếu) |
| Chữ dài | đạt | tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts (450 dòng ở 1024 và 1440: không rộng ra, phím End tới dòng cuối); tests/man-ket-neu-dong-bi-bo.test.tsx (ca 7: đủ 400 dòng) |
| Không đủ quyền | đạt | tests/db/man-ket-neu-dong-bi-bo.db.test.ts (ca 4: người sàn khác và Đầu chủ khác nhận 404; không lộ tin của ai, tên tệp hay mã tin) |
| Xung đột khi lưu | đạt | tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts (người khác mở tin, Quản trị sàn đặt dự án giữa hai lô) |
| Phiên hết hạn | không áp | của khung (App Shell), không của vùng |
| Mất mạng khi lưu | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 3: lô hai mất câu trả lời rồi «Thử lại», mỗi dòng đúng một lần) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Frame | trong-kho | | | | |
| Stepper | trong-kho | | | | |
| DataRegion | trong-kho | | | | |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/sua-tren-o-va-dan-excel.md | B5 dán một vùng từ Excel (Quỹ hàng chưa dựng) | hộp xem trước dán của hàng 12b | không bỏ gì thêm | hàng này chỉ thêm trạng thái kết quả khi có dòng bị bỏ |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này không đổi lưới, chỉ đổi hộp dán đứng trên lưới |

### Ứng viên ReUI

Không chọn lại khối của màn: ứng viên và lựa chọn là của hàng 4, như hàng 12b đã làm.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |

### Ma trận trạng thái

Ma trận của cả màn là của hồ sơ hàng 4, của hộp dán là của hồ sơ hàng 12b. Bảng này nói về hộp dán ở trạng thái «đã thêm, còn dòng chưa thêm được».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts (hộp giữ nguyên trong lúc ghi, đổi sang kết quả khi lô cuối trả lời) |
| Trống | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 6: không dòng nào bị bỏ thì hộp tự đóng, thông báo như cũ) |
| Không có dòng nào khớp | không áp | danh sách không có ô lọc: nó nêu đủ mọi dòng |
| Lỗi | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 6: chưa đọc được danh sách thì hộp ở lại và nói ra) |
| Một phần hỏng | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 5 và 6: hộp dùng chung danh sách với màn Nạp tệp) |
| Chữ dài | đạt | tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts (hộp ở 1024 và 1440 không cuộn ngang); tests/man-ket-neu-dong-bi-bo.test.tsx (ca 7: danh sách cuộn trong khung cao có hạn) |
| Không đủ quyền | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 6: người không được hoàn tác vẫn đóng được hộp, không thấy «Hoàn tác») |
| Xung đột khi lưu | đạt | tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts (người khác mở tin, Quản trị sàn đặt dự án giữa hai lô) |
| Phiên hết hạn | không áp | của khung (App Shell), không của vùng |
| Mất mạng khi lưu | đạt | tests/man-ket-neu-dong-bi-bo.test.tsx (ca 3: hộp dùng chung bước gửi từng lô với màn Nạp tệp) |
| Link hết hạn | không áp | trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FormDialog | trong-kho | | | | |
| DataRegion | trong-kho | | | | |
