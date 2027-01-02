# Thiết kế: một chỗ lưu cho Chủ nhà và Liên hệ

Đọc mã ở `main` `f06082e15`, ngày 31/12/2026. Chỉ sửa hai tệp giao diện của mô-đun liên hệ; không cửa API, không dữ liệu, không khung hồ sơ.

## Cách làm

| Việc | Chỗ sửa | Cách |
| --- | --- | --- |
| Nút sửa chủ nhà lên đầu phần (AC-1) | `owner-part.tsx`, `useOwnerPart` → `head` | `head` vẽ cùng một cặp nút cho cả hai việc; `OwnerEditForm` chỉ còn «Thêm số». Khung hồ sơ đã có sẵn cách xếp hai nút xuống hàng riêng dưới 768 |
| Mỗi lúc một việc (AC-2) | `head`, `beginEdit` | đang sửa thì không vẽ «Ghi chủ nhà»; bấm «Ghi chủ nhà» làm lần «Sửa» còn chờ số hết hiệu lực |
| Phím phần Chủ nhà (AC-3) | tệp mới `owner-keys.ts` | một hàm đọc phím, gắn ở hai ô và ở cặp nút. Phím đã nhận thì không nổi lên hồ sơ, nên phần sửa căn không nghe thấy |
| Tiêu điểm khi sửa xong (AC-3) | `closeEdit` ở «Thôi» và sau khi lưu | về «…» của dòng `data-owner` ấy; không giành tiêu điểm của người đang gõ chỗ khác |
| Đáy một nút (AC-4) | `contacts-grid.tsx`, `SaveFoot` | không có `onCancel` thì vẽ một nút `lg` rộng hết, như `DraftSaveFoot` |
| Phím ở Liên hệ (AC-5) | `ContactDraftBody`, `ContactRecordBody` | Ctrl/Cmd+Enter ở thân; phím từ hộp hỏi hay danh sách đang mở nằm ngoài thân nên không tính |
| Số bấm gọi (AC-6) | `ContactRecordBody` | cùng lớp chữ với số chủ nhà |

**Luật đọc phím của phần Chủ nhà**, theo thứ tự:

1. Phím đến từ ngoài khối (danh sách đang mở, hộp hỏi), hay đã có người nhận: bỏ qua.
2. Đang ghép dấu: không lưu, không thôi, và không để hồ sơ đóng.
3. Phím nằm trong ô lời chào Zalo: để ô ấy tự lo.
4. Esc: như «Thôi». Đang lưu, hay phím giữ lâu: không làm gì, hồ sơ ở lại.
5. Ctrl/Cmd+Enter ở bất kỳ đâu trong khối, và Enter ở ô chữ: như «Lưu». Đang lưu, hết quyền, hay phím giữ lâu: không làm gì.
6. Enter ở nút hay ở «Vai»: như thường.

Lưu bằng Enter xong thì tiêu điểm chuyển sang một nút. Nút ấy không nhận Enter còn đang giữ, để không tự mở lại ô vừa đóng.

## Bảng việc và phím

| | Chưa gõ | Đã gõ | Đang lưu | Lần lưu trước lỗi | Người khác vừa sửa | Hết quyền |
| --- | --- | --- | --- | --- | --- | --- |
| Enter, Ctrl/Cmd+Enter | ghi mới: báo thiếu dưới ô | lưu một lần | không làm gì | lưu lại | gửi lại từ bản cũ, máy chủ vẫn từ chối; chọn «Giữ bản của tôi» rồi mới ghi được | không làm gì |
| Esc | đóng ô | hỏi | không làm gì | hỏi | hỏi | đóng ô như «Thôi» |
| «Thôi» | đóng ô | hỏi | tắt | hỏi | hỏi | còn |
| «Lưu» | như Enter | lưu | «Đang lưu…» | lưu lại | như Enter | không vẽ |

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

Hồ sơ căn → phần Chủ nhà → «Ghi chủ nhà» hoặc «…» → «Sửa» → gõ → Enter hay «Lưu» ở đầu phần → dòng chủ nhà mới. Không thêm bước.
Liên hệ → «Thêm liên hệ» → gõ → «Lưu liên hệ» ở đáy hay Ctrl/Cmd+Enter → hồ sơ liên hệ.

### 2. Kiểm kê màn

| Màn | Đổi |
| --- | --- |
| Bảng hàng (`inventory`), hồ sơ căn, phần Chủ nhà | chỗ nút khi sửa; phím |
| Hôm nay (`today`), hồ sơ căn, phần Chủ nhà | như trên |
| Liên hệ (`contacts`), bản nháp và hồ sơ | đáy bản nháp; phím; số bấm gọi |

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
| ST-inventory-ho-so-dang-sua | inventory | đang ghi chủ nhà mới: đầu phần «Thôi», «Lưu»; đang gửi thì «Thôi» tắt, «Đang lưu…» | lưu hoặc thôi, bằng nút hay phím |
| ST-inventory-sua-chu-nha | inventory | đang sửa chủ nhà: cùng hai nút ở đầu phần, không «Ghi chủ nhà»; người khác vừa sửa thì câu và hai nút trong khối như hôm nay; vừa mất quyền thì chỉ còn «Thôi», chữ đã gõ còn để chép | lưu hoặc thôi, bằng nút hay phím |
| ST-inventory-ho-so-sua-loi | inventory | lỗi dưới ô và lỗi cả lần lưu như hôm nay; hai nút ở đầu phần | sửa rồi lưu lại |
| ST-today-ho-so-doc | today | phần Chủ nhà như ở Bảng hàng | như ở Bảng hàng |
| ST-contacts-record-draft | contacts | đáy một nút «Lưu liên hệ» rộng hết | lưu, ×, Esc, Lùi |
| ST-contacts-record-edit | contacts | đáy «Thôi», «Lưu liên hệ» như hôm nay | lưu hoặc thôi |
| ST-contacts-offline | contacts | câu và «Thử lại» như hôm nay, trên nút lưu | thử lại |
| ST-contacts-conflict | contacts | như hôm nay, hàng này không đổi | chọn bản của ai |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

Không chữ mới nào. Câu hỏi khi bỏ chữ giữ nguyên lời và nút.

### 5. Xuất xứ component

Không khối mới. Nút, ô, đáy hồ sơ và đầu phần đều đang có.

### 6. Khuôn IA đã chọn + căn cứ

Giữ khuôn hồ sơ căn (`design/patterns/ho-so-can.md`): việc của một phần nằm ở đầu chính phần ấy. Giữ khuôn lưới của Liên hệ.

### 7. Thẻ việc

| Trường | Giá trị |
| --- | --- |
| Ai dùng | Đầu chủ giữ căn |
| Việc chính | Ghi số chủ nhà và liên hệ mới ngay trong lúc nói chuyện, lưu mà không rời bàn phím |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Phép đo dễ xanh giả

- Bài gửi phím giả vào ô thì không thấy phím nổi lên hồ sơ thật. Ca «đang sửa căn mà lưu chủ nhà» phải chạy trong hồ sơ thật.
- Bài chỉ đếm nút «Lưu» trong phần Chủ nhà thì không biết nút ở đầu hay ở cuối. Phải đọc nút nằm trong đầu phần, và đo toạ độ ở trình duyệt.
- «Không lưu hai lần» phải đếm yêu cầu gửi đi, không đọc câu báo.
