# Thiết kế: giữ phím ở phần Chủ nhà chỉ tính một lần

Đọc mã ở NQ-F `e51ce06d3`, ngày 2/1/2027. Chưa viết bản sửa.

## Gốc

`owner-keys.ts` đã có phép «một lần tới khi thả» (`onceUntilLetGo`): bắt phím ở cửa sổ và bỏ các nhịp lặp cho tới lúc thả ra. Phép ấy chỉ
chạy cho Esc, và cho Enter ở ô chữ. Enter trên một nút thì `ownerKey` trả về sớm, để trình duyệt tự bấm nút. Nút làm xong, tiêu điểm sang
nút kế, và mỗi nhịp lặp là một lần bấm nút ấy.

## Hai lối

| | Lối A: cả phần Chủ nhà | Lối B: chỉ «Thôi» và «Lưu» |
| --- | --- | --- |
| Cách | mọi lần Enter xuống trên một nút hay một mục menu của phần ấy đều qua phép «một lần tới khi thả»; «Bỏ thay đổi» gọi cùng phép lúc ô đóng | như A, riêng cho hai nút ở đầu phần |
| Tệp | `owner-keys.ts`, `owner-part.tsx` | như A |
| Còn lại | không | giữ Enter trên «…» hay «Bỏ thay đổi» vẫn làm số hiện ra |

Chọn A. Không sửa khối menu dùng chung, không sửa khung hồ sơ.

## Ranh giới của cách làm

- Nhịp đầu đi như thường: nút vẫn tự chạy, nên trình đọc màn hình và phím cách không đổi.
- Chỉ bỏ nhịp lặp của đúng phím đang giữ. Thả ra, hay bấm phím khác, là hết.
- Menu và câu hỏi trước khi gỡ vẽ ở nơi khác trên trang, nhưng phím vẫn đi qua cây React của phần Chủ nhà. Câu hỏi «Bỏ thay đổi?» thì không:
  trong ngăn hồ sơ, khung hồ sơ vẽ nó. Nên phép phải gọi lúc «Bỏ thay đổi» được bấm bằng Enter.
- Chỉ có một chỗ nhớ phím đang giữ. Gọi phép cho Enter không được thay phép đang giữ Esc: nếu thay, Esc giữ lâu sẽ đóng cả hồ sơ.
- Enter trong ô chữ của mô-đun khác (lời chào Zalo, cả ô nằm dưới dòng chủ nhà) không qua phép này.
- Rời cửa sổ lúc đang giữ phím thì không nghe thấy lúc thả; lần bấm mới kế tiếp tự mở khoá.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

Không đổi bước nào. Giữ phím lâu thì được đúng kết quả của một lần bấm.

### 2. Kiểm kê màn

| Màn | Đổi |
| --- | --- |
| Bảng hàng (`inventory`), hồ sơ căn, phần Chủ nhà | phím giữ trên nút |
| Hôm nay (`today`), hồ sơ căn, phần Chủ nhà | như trên |
| Liên hệ (`contacts`) | không đổi; thêm ca kiểm |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | như hôm nay, hàng này không đổi | như hôm nay |
| ST-inventory-empty | inventory | như hôm nay, hàng này không đổi | như hôm nay |
| ST-inventory-error | inventory | như hôm nay, hàng này không đổi | như hôm nay |
| ST-inventory-no-results | inventory | như hôm nay, hàng này không đổi | như hôm nay |
| ST-contacts-loading | contacts | như hôm nay, hàng này không đổi | như hôm nay |
| ST-contacts-empty | contacts | như hôm nay, hàng này không đổi | như hôm nay |
| ST-contacts-error | contacts | như hôm nay, hàng này không đổi | như hôm nay |
| ST-contacts-no-results | contacts | như hôm nay, hàng này không đổi | như hôm nay |
| ST-inventory-ho-so-dang-sua | inventory | như hôm nay; giữ phím thì ô đóng rồi thôi | bấm tiếp nút đang có tiêu điểm |
| ST-inventory-sua-chu-nha | inventory | như trên; menu và số không tự mở | như trên |
| ST-today-ho-so-doc | today | phần Chủ nhà như ở Bảng hàng | như ở Bảng hàng |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

Không chữ mới, không hình mới.

### 5. Xuất xứ component

Không khối mới.

### 6. Khuôn IA đã chọn + căn cứ

Giữ khuôn hồ sơ căn (`design/patterns/ho-so-can.md`).

### 7. Thẻ việc

| Trường | Giá trị |
| --- | --- |
| Ai dùng | Đầu chủ giữ căn |
| Việc chính | Ghi và sửa chủ nhà bằng bàn phím |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | máy tính, hay máy bảng có bàn phím |
<!-- UX-SPEC-TEMPLATE>>> -->

## Phép đo dễ xanh giả

- Gửi phím giả trong môi trường giả lập thì không có nút nào được bấm: trình duyệt mới đổi phím thành lần bấm. Bài phải tự bấm nút đang có
  tiêu điểm khi không ai chặn phím, và ca trên trình duyệt thật giữ cho giả định ấy đúng.
- «Không hiện số» phải đếm lần hỏi số gửi đi, không nhìn màn: số có thể đã hiện rồi che lại.
- Chặn hẳn Enter trên nút cũng làm mọi ca «không mở gì» xanh. Ca phải đòi việc của nút chạy đúng một lần, và lần bấm sau khi thả vẫn chạy.
