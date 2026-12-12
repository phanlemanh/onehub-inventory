# Chứng minh màn — ghi-cuoc-goi

Hàng 14a thêm trạng thái thứ ba «Gọi» vào hồ sơ căn trên Bảng hàng; không thêm màn. Phần dưới là phần đòi từ khi hợp đồng
`approved`. Ma trận trạng thái và bảng Khối đầy đủ điền ở S3, trước lượt chấm.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | màn gọi điều chỉnh giá của hàng 29 (trang riêng, Alt+1/Alt+2 đổi điều kiện phí, tính giá chủ báo ⇄ về tay) và danh sách hỏi của hàng 28 | phím Alt+1/Alt+2, tính hai chiều, bốn kết quả H · G · B · K của hàng 14, hỏi lại khi lệch quá 20 % | trang riêng; ghi từng lựa chọn trên máy; ba tỉ lệ phí cố định | hàng 14a: không trang thứ hai, chưa có ngoại tuyến, phí đọc từ thuế phí của sàn (sổ d-20261211T134819Z-7, -11, -17) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng 14a thêm một trạng thái của khuôn hồ sơ căn (`design/patterns/ho-so-can.md`), không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |
| CallCalc | wizard-4 | evidence/reui/wizard-4.png | |
| CallCalc | shopping-cart-4 | evidence/reui/shopping-cart-4.png | |
| CallCalc | data-grid-base-8 | evidence/reui/data-grid-base-8.png | |
| CallMissing | dialog-4 | evidence/reui/dialog-4.png | |
| CallMissing | c-toggle-group-5 | evidence/reui/c-toggle-group-5.png | |
| CallMissing | c-radio-group-8 | evidence/reui/c-radio-group-8.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/hom-nay/evidence/reui/`).
Bản bấm được của trạng thái Gọi ghép từ thành phần của kho (`Button`, `Input`, `Textarea`, `Badge`, `Dialog`); ảnh ở
`evidence/design-pass/`.

Khối `CallCalc` và `CallMissing` không chọn ứng viên nào (bậc `ve-tay`, nhập kho ở `design/intake/tinh-gia-hai-chieu.yaml`
và `hoi-muc-con-thieu.yaml`). `wizard-4` có khung xem trước hoá đơn với từng khoản và tổng, nhưng chỉ một chiều và nằm trong
trình bốn bước; `shopping-cart-4` là giỏ hàng với tóm tắt đơn cố định, không có ô gõ ngược từ số về tay; `data-grid-base-8`
là lưới bảng giá nhiều dòng, quá nặng cho hai ô và vài khoản phí. `dialog-4` là hộp danh sách việc có ô sửa tại chỗ, nhưng
gói trong hộp và gập theo phần, trái luật một khung trong hồ sơ; `c-toggle-group-5` và `c-radio-group-8` chỉ là một nhóm
chọn, không có dòng theo mục, số đếm và phím 1–9. Hai khối ghép từ `Button`, `Input` và luật về tay, luật mức đủ đã có.

### Ma trận trạng thái

Đo trên trạng thái Gọi của hồ sơ căn: kết quả, ba tab, chân hồ sơ. Các trạng thái của lưới là của hàng 10, không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/ghi-cuoc-goi-man.test.tsx (bang-phi-cho-va-loi: «Đang tải bảng thuế phí…» khi thuế phí chưa trả) |
| Trống | đạt | tests/ghi-cuoc-goi-man.test.tsx (con-thieu-16-o: mặt nạ đủ năm mục ra «Đã đủ năm mục.», không số trên tab) |
| Không có dòng nào khớp | không áp | Trạng thái Gọi không có ô lọc hay ô tìm |
| Lỗi | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o: ô fault giữ mọi ô, không báo đã lưu) |
| Một phần hỏng | đạt | tests/ghi-cuoc-goi-man.test.tsx (bang-phi-cho-va-loi: thuế phí trả 500, khối tính giá tạm ẩn, kết quả vẫn chọn được) |
| Chữ dài | đạt | tests/ghi-cuoc-goi-man.test.tsx (ghi-chu-qua-500: 501 ký tự không gửi, 500 gửi); tests/e2e/ghi-cuoc-goi.spec.ts (khong-cuon-ngang) |
| Không đủ quyền | đạt | tests/ghi-cuoc-goi-man.test.tsx (nut-48-o: năm vai × người giữ × trạng thái căn, chỉ người giữ căn Đang bán thấy nút) |
| Xung đột khi lưu | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o: ô conflict giữ mọi ô và có «Tải lại») |
| Phiên hết hạn | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o: ô expired giữ mọi ô, không ghi gì vào trình duyệt) |
| Mất mạng khi lưu | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o: ô offline; luu-lai-mot-lan); tests/e2e/ghi-cuoc-goi.spec.ts (axe-goi: lỗi lưu khi mất mạng) |
| Link hết hạn | không áp | Chỉ có ở trang khách |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordPanel | trong-kho | | | | ngăn hồ sơ đổi độ rộng khi vào Gọi, chân hồ sơ `RecordFoot` và hộp hỏi «Bỏ thay đổi?» |
| ListingRecordFull | trong-kho | | | | trạng thái thứ ba của hồ sơ căn, thay phần đọc bằng trạng thái Gọi |
| HistoryTimeline | trong-kho | | | | tab «Lịch sử», cùng một lần đọc với dòng «Gọi lần trước» |
| BottomSheet | trong-kho | | | | vùng làm việc dưới 800: ngăn kết quả của hàng 14, không đổi |
| Tabs | trong-kho | | | | ba tab «Tính giá», «Còn thiếu», «Lịch sử», biến thể `line`, giữ nội dung khi đổi tab |
| Button | trong-kho | | | | bốn kết quả H · G · B · K, ba lối sau khi bán, «Lưu cuộc gọi» |
| Input | trong-kho | | | | giá mới, giá chủ báo, về tay, môi giới %, «Gõ khác…» |
| Textarea | trong-kho | | | | ghi chú cuộc gọi ở chân, thấy từ mọi tab |
| Badge | trong-kho | | | | số mục còn thiếu trên tab |
| CallCalc | ve-tay | `node tools/reui_catalog/tra.mjs price calculator`, `calculator fee`, `order summary` (ghim 2026-11-11) | wizard-4 | xem trước hoá đơn một chiều trong trình bốn bước; Gọi cần hai ô tính qua lại và làm tròn lên một triệu | |
| CallMissing | ve-tay | `node tools/reui_catalog/tra.mjs checklist missing`, `toggle group options`, `radio card select option` (ghim 2026-11-11) | dialog-4 | danh sách việc gói trong hộp và gập theo phần; Gọi cần mỗi mục một dòng trong tab, chọn bằng số 1–9 | |
