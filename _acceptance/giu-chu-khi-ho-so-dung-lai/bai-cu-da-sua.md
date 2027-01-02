# Bài cũ đã sửa ở hàng này

Chọn trạng thái nay lọc ngay trên danh sách đang mở, không dựng danh sách mới. Năm tệp bài cũ đòi hoặc mượn việc dựng mới ấy nên phải sửa. Không bỏ ca nào.
Cột cuối nói câu mới đòi nhiều hơn, bằng, hay **ít hơn** câu cũ.

## `tests/status-menu-focus.test.tsx` · ca đầu

| Chỗ | Câu cũ | Câu mới | Lý do | So với cũ |
|---|---|---|---|---|
| Nút sau khi chọn | Nút cũ phải rời trang, tức danh sách đã dựng lại | Nút phải là đúng nút cũ, tức danh sách không dựng lại | Dựng lại là gốc của việc mất chữ | Ngược lại, có chủ ý |
| Bàn phím | Ở nút trạng thái ngay khi lần chọn xong | Ở nút trạng thái trong vòng một giây sau khi chọn | Danh sách trạng thái đóng lại rồi mới trả bàn phím | **Ít hơn** |
| Khung hình giả | Chạy ngay trong lúc gọi | Chạy liền sau lúc gọi | Chạy ngay làm kẹt danh sách trạng thái; trình duyệt thật không bao giờ chạy ngay | Bằng |

## `tests/cot-thu-hai-chi-noi-chon.test.tsx` · ba ca của `pickStatus` và hai phép so

| Chỗ | Câu cũ | Câu mới | Lý do | So với cũ |
|---|---|---|---|---|
| Chọn trạng thái khi mở góc nhìn đã lưu | Bản ghi sắp đặt trong bộ nhớ giữ bộ lọc, sắp xếp, gộp nhóm, cột ẩn | Danh sách đang vẽ giữ đúng các căn, thứ tự, nhóm và cột | Hàm giữ bản ghi ấy không còn | Nhiều hơn: đo thứ người dùng thấy |
| Chọn ở góc nhìn A rồi sang B, về A | Không mang bản ghi của A sang | B và A vẽ đúng như khi mở riêng | như trên | Nhiều hơn |
| Bấm sớm | Bấm lúc danh sách chưa báo sắp đặt thì lần bấm được giữ lại | Bấm ngay khi màn vừa vẽ thì danh sách lọc theo | Không còn lúc «chưa báo»: nút lọc thẳng trên danh sách | **Ít hơn**: lúc ấy không dựng lại được nữa |
| Hai phép so và ca đối chứng của chúng | So bản ghi | So thứ đang vẽ; thêm đối chứng mất nhóm, mất cột, thừa căn | như trên | Nhiều hơn |

## `tests/bam-quay-lai/page.test.tsx` (hàng BL-1, đã ký) · ca «the same, the page drawn once more on the way»

| Chỗ | Câu cũ | Câu mới | Lý do | So với cũ |
|---|---|---|---|---|
| Ca giữ tên cũ | Chọn trạng thái giữa chừng, khung hồ sơ đã quên; bước lịch sử không bị ghi nhầm, trạng thái vừa chọn ở trên địa chỉ | Như cũ, nhưng khung hồ sơ còn nhớ | Chọn trạng thái không dựng lại danh sách nên khung không quên | Bằng ở kết quả, đổi ở đối chứng |
| Ca mới tách ra | | Chọn trạng thái rồi mở lại danh sách giữa chừng, khung đã quên; bước lịch sử không bị ghi nhầm, địa chỉ khớp danh sách đang hiện | Giữ điều câu cũ canh: khung quên mà vẫn không ghi nhầm | **Ít hơn** một ý: trạng thái vừa chọn không còn, vì mở lại là bỏ lựa chọn |

## `tests/e2e/tieu-diem-ve-nut-trang-thai.spec.ts` (hồ sơ `tieu-diem-ve-nut-trang-thai`, đã ký) · hai ca đầu

| Chỗ | Câu cũ | Câu mới | Lý do | So với cũ |
|---|---|---|---|---|
| Nút sau khi chọn bằng phím | Nút cũ phải rời trang, tức danh sách đã dựng lại | Nút phải là đúng nút cũ và ghi «Đang bán» | Dựng lại là gốc của việc mất chữ | Ngược lại, có chủ ý |
| Bàn phím sau khi chọn | Ở nút trạng thái, Enter mở lại được danh sách | Như cũ | | Bằng |
| Khung hình tới sớm | Chạy ngay trong lúc gọi | Chạy liền sau lúc gọi | Như bài đơn vị cùng cặp: trình duyệt thật không bao giờ chạy ngay | Bằng |
| Ca đối chứng | Nút của danh sách mới không nhận bàn phím | Nút không nhận lại bàn phím từ lúc danh sách trạng thái mở | Không còn nút thứ hai để chặn | Bằng |

Ca thứ ba (chọn một nơi ở cột thứ hai) không đổi: việc ấy vẫn dựng lại danh sách.

Câu mới đỏ được, thử một lần ngày 1/1/2027 rồi trả mã về nguyên:

- Nút trạng thái bị thay bằng nút mới sau khi chọn: hai ca đầu đỏ ở đúng câu «the pick drew the grid anew, and an open record with it», ca thứ ba xanh.
- Cả danh sách dựng lại theo trạng thái: hai ca đầu, và ca của `the-loai-hinh-bang-hang` dưới đây, đỏ sớm hơn, ở câu kiểm địa chỉ.

## `tests/e2e/the-loai-hinh-bang-hang.spec.ts` (hồ sơ `the-loai-hinh-bang-hang`, đã ký) · ca «typing in the open record»

| Chỗ | Câu cũ | Câu mới | Lý do | So với cũ |
|---|---|---|---|---|
| Chọn trạng thái khi đang gõ | Mượn làm đối chứng: chữ phải mất | Chữ, ô đang gõ và danh sách còn nguyên, không hỏi gì | Đây chính là việc hàng này sửa | Nhiều hơn |
| Đối chứng mất chữ | Chọn trạng thái | Tải lại trang | Cần một lối khác thật sự vẽ lại trang | Bằng |
