# Tên dự án của căn chờ khớp (DT-5a)

## Hôm nay

Bảng hàng đọc tin chào và căn chờ trong một lượt, rồi lấy tên dự án chỉ từ căn danh mục đã khớp. Căn chờ đã gán dự án ở Cài đặt có
mã dự án trong dòng của nó, nhưng lượt đọc bỏ qua mã ấy. Mọi chỗ khác (cây, bộ lọc, hồ sơ, ⌘K, Hôm nay, bản chép) đều dựng từ lượt
đọc này, nên sửa một chỗ là đủ.

## Cách làm

1. Lượt đọc lấy thêm đúng một cột: mã dự án của căn chờ. Không thêm bảng vào câu đọc, vì câu ấy nhạy với cách cơ sở dữ liệu lập kế
   hoạch (5.000 căn: 6 ms so với 0,7 giây).
2. Phần danh mục có thêm một cửa nhỏ, đọc tên của những dự án được hỏi, trong tệp mới `src/modules/catalog/project-names.ts`. Phần tin
   chào hỏi một lần, chỉ khi có căn chờ chưa khớp mang dự án.
3. Thứ tự tên: dự án của căn danh mục đã khớp → dự án căn chờ đang mang → trống. Đây là hai bậc đầu trong thứ tự của kế hoạch DT-5;
   DT-5 thêm bậc ba, không phải viết lại.
4. Căn đã khớp đứng trước căn còn chờ trong danh sách căn mà lượt đọc trả ra. Cây Dự án lấy phân khu của mỗi toà từ căn đầu tiên nó gặp;
   căn chờ không biết phân khu, nên đứng trước thì làm mất phân khu ấy.
5. Cây Dự án đếm căn có dự án mà không có tên toà ở mục của dự án. Dự án chỉ có những căn ấy vẫn có mục; mục ấy không có toà nào bên
   dưới. Hình của cây không đổi.
6. Tên dự án vào danh mục bằng tệp trong `db/danh-muc/`, mỗi dự án một tệp, đường nạp có sẵn của lần phát hành. Mã dự án là tên viết không dấu, để
   tệp căn thật về sau của cùng dự án dùng đúng mã ấy; căn gán theo mã, sai mã thì không bao giờ khớp. Ba dự án của bộ mẫu đang có ở bản
   thử giữ mã của bộ mẫu.

## Đã loại

- Nối thẳng bảng danh mục vào câu đọc: nhanh viết hơn, nhưng phần tin chào đọc bảng của phần khác, và đổi dạng câu đọc.
- Chờ DT-5: chủ kho đã chọn ra mắt không chờ.

## Cũ và mới trên màn thật

Ảnh ở `evidence/`: cùng dữ liệu mẫu, bốn căn danh mục chưa có, ba căn đã gán, một căn chưa.

## Chồng với hàng khác

- DT-5 (`du-an-cho-khop`): sửa cùng hàm đọc. DT-5a vào trước, DT-5 lấy nhánh chính rồi thêm bậc của nó.
- #281 chạm `src/modules/catalog/server.ts` và mang một lệnh nạp danh mục riêng, khác khuôn tệp. PR ấy là nháp, đang xung đột với
  nhánh chính; phải bỏ lệnh nạp riêng đó trước khi gộp, kẻo tệp tên không nạp được.
- Hồ sơ đang mở khai rộng `src/**`: #374, #362, #357 phải ghim lại nếu hàng này vào trước chúng.
