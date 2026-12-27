# Thiết kế: lần bấm mở ra câu hỏi không bao giờ là lần trả lời nó

## Cách làm

1. **Hộp «Đổi sang Đã bán»** (`listing-cell-edit.tsx`). Thêm `focusCancel`, thuộc tính `FormDialog` đã có và hộp «Xoá liên hệ» đang dùng. Không sửa
   `form-dialog.tsx`. Hộp «Ngừng hẳn» là cùng thành phần nên cũng nhận tiêu điểm ở «Thôi»; hôm nay hộp ấy đã đòi chọn lý do nên không dính lỗi.
2. **Giữ phím Enter.** Không cần thêm mã. Đo ngày 26/12 trên `main` `1c612e7fe` ở 360, 414, 1024, 1440: Enter hai lần cách 80 và 200 ms, và giữ phím với 30 lần
   lặp, đều ghi «Đã bán» 4/4 khổ. Cùng cây ấy chỉ thêm `focusCancel`: 0/4 ở cả ba cách, trạng thái giữ nguyên. Số đo ở `evidence/do-giu-phim.txt`.
3. **Hai bảng giá.** Câu hỏi có một khối nút riêng: hai nút ở mép trái, nút xác nhận là phần tử mới, «Thôi» nhận tiêu điểm và đi đúng lối hôm nay. Nút «Lưu» rút khỏi màn khi đang
   hỏi. Ở 360, «Lưu» của bảng «Đổi giá» đứng từ x 297 đến 344; hai nút của bảng gọi khi dời sang trái đứng từ 16 đến khoảng 213.
4. **Không hẹn giờ.** Khoá nút vài trăm mili giây thì người chậm tay vẫn dính.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: gõ giá → «Lưu» → câu hỏi → bấm nút xác nhận → ghi, bảng đóng.
- Biên: bấm «Lưu» hai lần → câu hỏi còn mở, giá đã gõ còn nguyên. Enter hai lần ở «Đã bán» → hộp đóng, căn giữ trạng thái cũ.
- Lỗi & quay lại: «Thôi» ở câu hỏi → «Đổi giá» về ô giá với giá đã gõ; bảng gọi hỏi «Bỏ thay đổi?», như hôm nay.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đọc và sửa một căn | lưới hay hồ sơ căn / về đúng ô hay khối vừa mở |
| Today (today) | Gọi các căn tới hạn và ghi kết quả | thanh bên / ngăn kết quả rồi về danh sách |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-empty | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-error | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-no-results | inventory | không đổi trong hàng này | như hôm nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Câu hỏi vừa mở thì tiêu điểm ở «Thôi». Esc như hôm nay.
- Phím tự lặp khi giữ lâu không chọn và không nộp.
- Bàn phím đóng làm bảng tụt xuống: lần chạm hai rơi ra nền thì gặp câu «Bỏ thay đổi?», giá đã gõ không mất.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `FormDialog` với `focusCancel` | dùng | hộp «Xoá liên hệ» đã dùng đúng thuộc tính này |
| Khối câu hỏi của bảng «Đổi giá» | mở rộng | thêm vị trí mép trái, bảng gọi dùng chung |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: một-cột-cuộn
Căn cứ: giữ nguyên bố cục đang có; hàng chỉ dời hai nút và chỗ đứng của tiêu điểm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Đổi giá, đổi trạng thái và ghi cuộc gọi mà không lỡ tay ghi sai |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Ảnh trước và sau

`evidence/ban-truoc.png` và `evidence/goi-truoc.png` là ảnh chụp thật trên dữ liệu mẫu. `evidence/ban-sau.png` và `evidence/goi-sau.png` là bản vẽ ghép từ hai
ảnh ấy, chưa có mã; vòng tròn đỏ là chỗ ngón tay vừa bấm «Lưu».
