# Thiết kế: thêm căn theo vị trí (DT-6)

## Việc và hướng

Người thêm căn nghĩ bằng vị trí: dự án nào, toà nào, căn số mấy. Màn hôm nay hỏi «mã căn». Hướng: một ô «Căn» nhận cả mã lẫn tên; không nhớ
thì chỉ vị trí từng bước; danh mục chưa có thì chính ba bước ấy tạo ra căn chờ khớp. Chọn trong danh mục và tạo tay dùng chung ba ô, nên
người dùng không phải biết trước danh mục có căn ấy hay chưa: nhãn ở dòng vị trí nói điều đó.

## Bố cục (Hỏi-1)

- **Lối A — đi trong danh sách.** Ô «Căn» giữ một mình; chọn dự án thì danh sách nổi đổi thành các toà, rồi các căn. Gọn nhất; nhưng muốn sửa
  toà phải quay lui, và ở điện thoại danh sách che hết bản nháp.
- **Lối B — ba ô luôn hiện.** Dự án, Toà, Căn thay hẳn ô tìm. Rõ thứ tự; nhưng người thuộc mã mất lối nhanh, thêm một căn thành ba lần gõ.
- **Lối C — một ô tìm, ba ô hiện khi cần (máy khuyên).** Gõ mã thì như hôm nay. Chọn «Chỉ vị trí» hay một dòng dự án, toà thì ba ô hiện dưới ô
  «Căn», ô đã biết điền sẵn. Giữ lối nhanh và thấy cả ba bước để sửa bước nào cũng được.

Ảnh từng lối ở `phac/`, bấm thử ở `/proto/them-can-theo-vi-tri?loi=a|b|c&them=1`.

## Cửa đọc

`GET /api/v1/catalog/units`, quyền `readCatalog`, đúng một dạng mỗi lần gọi:

| Tham số | Trả về |
| --- | --- |
| `code` | như hôm nay, thêm `lowRise`: các căn thấp tầng mang mã ấy ở mọi dự án khi mã cần dự án |
| `text` | căn danh mục và căn chờ khớp khớp mọi từ, kèm dự án và toà khớp; tối đa 8 căn, 5 chỗ, cờ `more` |
| `project` | các toà hay dãy của một dự án: danh mục và căn chờ khớp của sàn |
| `project` + `building` | các căn của toà ấy: danh mục và căn chờ khớp, kèm tin đang mở |

Ô tìm gọi `code` và `text` cho cùng một chữ. Thứ tự: có căn mang đúng mã (`units` hay `lowRise`) thì chỉ hiện các căn ấy; không có thì hiện
`text`, rồi `near` ở cuối. Tự chọn chỉ khi `lowRise` rỗng và `units` có đúng một căn. Luật so chữ là `fold` của `company-config/rules.ts`, không
có luật thứ hai. Tin đang mở kèm tên người giữ, đọc từ chính dòng Bảng hàng đã cho người trong sàn xem.

## Cửa ghi

Thân gửi của `POST /api/v1/listings` không đổi. Căn danh mục gửi `upi`; căn chờ có sẵn gửi `pendingUnitId`; căn mới gửi `code`, `buildingText`, `unitText`,
`project`. Cửa ấy đã gói mọi thứ trong một giao dịch.

Mã của căn mới: giữ chữ người gõ khi `readUnitCode` hoặc `readLowRiseCode` đọc chữ ấy ra đúng toà và số căn trong ô; còn lại ghép «toà-số căn»;
không có toà thì chỉ số căn. Dòng vị trí hiện mã sẽ lưu khi nó khác chữ đang thấy.

Thêm một bước ở cửa, trước khi tạo căn chờ. Hôm nay nó tra danh mục trong dự án bằng mã; toà và số căn gõ tay có thể ghép ra một mã mà bộ đọc
không hiểu, và khi ấy sinh một căn chờ trùng. Bước mới tra theo đúng dự án, toà và số căn, trong danh mục và trong căn chờ của sàn, so theo
luật chữ của AC-5: ra một căn thì dùng căn đó, từ hai căn thì từ chối. Căn ra được mà đang có tin mở thì đi đường từ chối sẵn có, thêm tên
người giữ. Mã trùng với căn chờ của dự án khác: cửa đã từ chối kèm tên dự án (`projectOtherRefusal`), màn chỉ cần hiện câu ấy.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: «Thêm căn» → gõ «s1.05 smart» hay mã → chọn một dòng → thấy dòng vị trí và nhãn → giá → «Lưu căn» (điểm ra: hồ sơ căn mới)
- Biên: không nhớ mã → «Chỉ vị trí» → Dự án → Toà → Căn; danh mục chưa có → gõ tiếp ở đúng ô đó, nhãn đổi thành «Căn chờ khớp»
- Lỗi & quay lại: căn đang có người giữ → tên người giữ, «Mở hồ sơ», «Hỏi đầu chủ»; tìm hỏng → «Thử lại», chữ đã gõ còn nguyên

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inventory | Thêm một căn vào Bảng hàng, từ bản nháp hay dòng cuối bảng | nút «Thêm căn», dòng thêm / hồ sơ căn mới |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-vi-tri-goi-y | inventory | Nhóm dự án, nhóm toà hay dãy, rồi căn khớp chữ, mỗi căn đủ dự án · toà · loại hình | chọn một dòng, hoặc gõ thêm |
| ST-inventory-vi-tri-nhieu-du-an | inventory | Mã thấp tầng có ở nhiều dự án: mỗi dự án một dòng, không dòng nào chọn sẵn | chọn dự án đúng |
| ST-inventory-vi-tri-khong-thay | inventory | «Danh mục chưa có căn <chữ gõ>» và «Chỉ vị trí» | chỉ vị trí để tạo căn |
| ST-inventory-vi-tri-ba-o | inventory | Ba ô Dự án, Toà, Căn dưới ô tìm; Toà và Căn mờ kèm lý do khi chưa có dự án | chọn hoặc gõ lần lượt |
| ST-inventory-vi-tri-trong-danh-muc | inventory | Dòng vị trí, nhãn «Trong danh mục», câu vì sao không sửa được ở đây | điền giá rồi lưu |
| ST-inventory-vi-tri-cho-khop | inventory | Dòng vị trí, nhãn «Căn chờ khớp» | điền giá rồi lưu |
| ST-inventory-vi-tri-co-nguoi-giu | inventory | «<căn> đã có tin đang mở. [Tên] đang giữ.» với «Mở hồ sơ», «Hỏi đầu chủ» | mở hồ sơ hoặc hỏi |
| ST-inventory-vi-tri-thieu | inventory | Bấm lưu khi thiếu dự án hay số căn: câu lỗi ngay dưới ô thiếu, các ô khác còn nguyên | điền ô thiếu |
| ST-inventory-vi-tri-trung-ma | inventory | «<căn> đang ở <dự án khác>», chưa ghi gì | đổi dự án hoặc số căn |
| ST-inventory-vi-tri-loi | inventory | «Chưa tìm được» và «Thử lại» trong danh sách | thử lại |
| ST-inventory-loading | inventory | «Đang tìm…» trong danh sách khi quá một giây | chờ, hoặc gõ tiếp |
| ST-inventory-empty | inventory | Bảng hàng chưa có căn: như hôm nay, dòng thêm vẫn ở dưới | thêm căn đầu tiên |
| ST-inventory-error | inventory | Bảng hàng không tải được: như hôm nay, hàng này không đổi | thử lại |
| ST-inventory-no-results | inventory | Bộ lọc không còn căn nào: như hôm nay, hàng này không đổi | bỏ lọc |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Bàn phím: ↑ ↓ Enter trong danh sách; Tab qua ba ô theo thứ tự; Esc đóng danh sách trước, bản nháp sau, và không xoá chữ.
- Đổi ô Dự án thì Toà và Căn trống lại; đổi Toà thì Căn trống lại.
- Tìm sau 250 ms ngừng gõ; câu trả lời của chữ cũ không bao giờ đè chữ mới.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Autocomplete | dùng | khối gợi ý duy nhất của kho (luật T5), đang là ô mã và ô Dự án |
| ProjectField | dùng | ô Dự án của DT-5: chọn, hỏi gần giống, tạo mới |
| RecordField, Badge | dùng | dòng nhãn và giá trị của bản nháp; nhãn trạng thái |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: giữ khuôn `ho-so-can` đã duyệt, bản nháp mở cạnh Bảng hàng; hàng này chỉ đổi ruột của khe `draft-unit`.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Trưởng nhóm |
| Việc chính | thêm một căn vừa nhận từ chủ nhà vào Bảng hàng |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
