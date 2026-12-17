# Thiết kế — sua-tin-rao-cat-gia-1024

Hồ sơ căn: «Các lần chào» chọn một dòng hay hai dòng theo bề ngang của chính hồ sơ; giá và ngày không bao giờ bị cắt.

## Gốc của lỗi

`src/modules/listings/ui/listing-record-full.tsx` dùng `max-[414px]:`, tức hỏi bề ngang **màn hình**. Hồ sơ lại có ba chỗ
mở với bề ngang riêng:

| Chỗ mở | Màn | Lòng hồ sơ | Hôm nay | Sau hàng này |
| --- | --- | --- | --- | --- |
| Điện thoại, toàn màn | 320 · 360 | 288 · 328 | hai dòng | hai dòng |
| Điện thoại, toàn màn | 408–413 (ví dụ 412) | 376–381 | hai dòng | một dòng |
| Điện thoại, toàn màn | 414 | 382 | một dòng | một dòng |
| Ngăn nổi | 768 | 287 | một dòng, giá bị cắt | hai dòng, giá đủ |
| Ngăn nổi | 1024 | 376,6 | một dòng, bị cắt trên Linux | một dòng, giá đủ |
| Ngăn nổi | 1440 | 479 | một dòng | một dòng |
| Cột ghim 320 px | 1024 · 1440 | 287–288 | một dòng, giá bị cắt | hai dòng, giá đủ |

Trên máy Mac dòng «Lần 3 · đang xem» cần 372 px (số của phiên VP10-3). Trên Linux chữ rộng hơn vài pixel. CI cho hai cận:
lòng 382 đạt, lòng 376,6 bị cắt.

## Cách sửa

1. Danh sách thành một khung đo (`@container/listings`). Ba chỗ `max-[414px]:` đổi sang điều kiện theo khung,
   ngưỡng 23,5rem = 376 px. Cùng cách `@container/toolbar` đã dùng ở thanh công cụ của kho.
2. Lần đang xem không phải nút nên bỏ lề phải 10 px của nút. Chữ vẫn thẳng hàng trái với các lần khác.
3. Giá và ngày bỏ cắt «…». Ở chế độ một dòng mà chữ vẫn không vừa thì giá và ngày xuống dòng dưới. Ở chế độ hai dòng, giá và ngày có
   trọn bề ngang; giá có chữ dài nhất ô nhập nhận («999,9 triệu»), chữ giãn thêm 2 px, vẫn vừa một dòng ở cột ghim hẹp nhất nên giá và ngày không bao giờ gãy giữa chừng. Không trường hợp nào bị cắt.

Điều 1 làm bố cục không phụ thuộc màn. Điều 2 cho chỗ dư ở 1024. Điều 3 là lưới an toàn cho mọi font và mọi chữ dài.

Lối bỏ: nới bài kiểm vài pixel (người dùng vẫn mất giá); nới ngăn hồ sơ ở 1024 (bảng hẹp đi, chạm khuôn dùng chung);
hai dòng ở 1024 (trái AC-8 đã ký của VP10-3); không đặt mốc nào, chỉ để giá tự xuống dòng khi chật
(Hỏi-1: ở hồ sơ hẹp lần đang xem thành hai dòng còn hai lần kia một dòng, cao thấp lệch nhau); cho CI dùng ảnh macOS (che lỗi, chạm `.github/workflows/`).

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → mở một căn → cuộn tới «Các lần chào của căn» → đọc giá và ngày từng lần → bấm một lần để mở nó.
- Biên: chữ không vừa một dòng → giá và ngày xuống dòng dưới, không cắt.
- Lỗi & quay lại: không đổi; phần này chỉ đọc dữ liệu hồ sơ đã tải.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đọc và sửa các căn của sàn; mở hồ sơ một căn cạnh bảng | Từ mục Bảng hàng / tới hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Không đổi: khung chờ của Bảng hàng | Chờ |
| ST-inventory-empty | inventory | Không đổi: câu báo chưa có hàng | Thêm căn hay nạp tệp |
| ST-inventory-error | inventory | Không đổi: câu lỗi của vùng | Thử lại |
| ST-inventory-no-results | inventory | Không đổi: câu báo không có dòng khớp | Bỏ lọc |
| ST-inventory-ho-so-dang-tai | inventory | Không đổi: khung chờ của hồ sơ, chưa có «Các lần chào» | Chờ |
| ST-inventory-ho-so-loi | inventory | Không đổi: câu lỗi của hồ sơ | Thử lại |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Lòng hồ sơ từ 376 px: mỗi lần một dòng, giá và ngày sát phải.
- Dưới 376 px: hai dòng cao bằng nhau; lần bên trái, trạng thái bên phải, giá và ngày ở dòng dưới.
- Kéo cột ghim qua mốc ấy thì đổi ngay, không nạp lại.
- Bàn phím, tiêu điểm, chữ gợi ý ngày đầy đủ: không đổi.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| RecordPanel, Button, TypedCell | dùng | Phần «Các lần chào» đã dựng bằng chúng; chỉ đổi lớp bố cục |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: giữ khuôn hồ sơ căn của kho (`design/patterns/ho-so-can.md`); không thêm màn hay khối nào.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Đầu khách |
| Việc chính | Mở một căn cạnh Bảng hàng, đọc giá và ngày của từng lần chào |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Phép đo

Bài mới ở `tests/e2e/khung-luoi-3.spec.ts`, cạnh bài cũ; bài cũ không đổi. Không ca nào dựa vào bề ngang chữ của một máy:
ca hẹp (768, cột ghim 320) đỏ trên mã cũ ở mọi máy; ca chữ rộng giãn chữ bằng `letter-spacing` và chỉ hỏi «có bị cắt không»;
ca Linux nới dòng dài nhất tới đúng 372 px rồi đòi vẫn một dòng ở 1024, trả lại 10 px lề thì phải đỏ.
