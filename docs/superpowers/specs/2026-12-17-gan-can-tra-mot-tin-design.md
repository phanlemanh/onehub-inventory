# Gắn căn chỉ hỏi về một tin — thiết kế

Ngày 17/12/2026 · hồ sơ `_acceptance/gan-can-tra-mot-tin/` · nhánh `fix/luat-gan-can-tra-mot-tin`.

## Vì sao

Áp một tệp lớn chạy một câu thêm liên kết căn cho mỗi tin. Luật quyền của câu ấy hỏi «tin này có phải của người gọi
không» bằng một câu `EXISTS` riêng trên bảng tin. PostgreSQL có hai cách trả lời: tra đúng tin ấy, hoặc gom mọi tin của sàn
vào một bảng băm rồi tìm trong đó. Nó chọn theo số tin ước lượng của sàn. Thống kê lập trước khi sàn có tin thì ước lượng
là một tin, và cách gom trông rẻ hơn.

Cách gom bỏ điều kiện theo mã tin, nên luật đọc của bảng tin hỏi `app.allowed` một lần cho mỗi tin của sàn, ở mỗi câu thêm.
Một lần nạp vì vậy tốn theo số dòng nhân với số tin.

## Cách làm

Hai luật `listing_units_insert_by_permission` và `listing_pending_units_insert_by_permission` hỏi
`app.listing_kept_by_me(listing_id)` thay cho câu `EXISTS` riêng. Hàm có từ migration 022, chạy dưới quyền người gọi, và
hỏi đúng điều kiện cũ. Mọi luật theo tin viết sau 022 (chủ nhà, ảnh, cuộc gọi, giá đáy) đã dùng nó.

Trong hàm, mã tin là tham số, không phải cột của dòng đang thêm, nên PostgreSQL không có cách gom để chọn. Khi nó vẫn dùng
chỉ mục theo sàn, điều kiện mã tin chạy trước hàm hỏi quyền, nên quyền vẫn chỉ được hỏi cho một tin.

Thay đổi nằm ở migration 053. Nhánh «căn chờ đã chuyển» của luật căn danh mục giữ nguyên.

## Đã so

Đo trên PostgreSQL 16.16 của mini, mỗi cách 400 câu thêm, đếm bằng bộ đếm hàm của giao dịch. Bảng số: mục «Số đo» dưới.

| Cách                                          | Vì sao chọn hay bỏ                                                                       |
| --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Bọc `(select app.allowed(…))` ở hai luật thêm | Bỏ. Lời hỏi lặp lại nằm ở luật đọc của bảng tin, không ở hai luật này                    |
| Bọc ở luật đọc của bảng tin                   | Không làm ở đây. Hết lời hỏi lặp, nhưng vẫn gom mọi tin, và đổi luật của mọi màn đọc tin |
| So trực tiếp người giữ bằng một câu tra       | Bỏ. Cũng chữa được, nhưng chép lại điều `app.listing_kept_by_me` đã nói                  |
| `app.listing_kept_by_me`                      | Chọn. Nhỏ nhất, và đưa hai luật lạc về cách chung của kho                                |

## Số đo

Điền từ lượt đo lại trong tình trạng của lượt chậm (`~/luat-quyen-do-2.log` trên mini).

## Đã rà các luật khác

Một luật chỉ gây hại kiểu này khi một thao tác chạy nhiều câu, mỗi câu thêm một dòng, và luật tra sang một bảng lớn theo sàn.

| Luật                                              | Cùng dạng | Sửa   | Vì sao                                                   |
| ------------------------------------------------- | --------- | ----- | -------------------------------------------------------- |
| thêm liên kết căn chờ khớp (019)                  | có        | có    | chạy một câu cho mỗi dòng của tệp                        |
| thêm liên kết căn danh mục (025), nhánh của mình  | có        | có    | chạy một câu cho mỗi dòng của tệp                        |
| thêm liên kết căn danh mục (025), nhánh đã chuyển | có        | không | một câu cho một lần bấm «Gắn sang căn»                   |
| xoá tin của một lần nhập (015)                    | có        | không | một câu cho cả lần hoàn tác; gom một lần là đúng         |
| thêm dấu mở số (022)                              | có        | không | một câu cho một lần mở số                                |
| thêm tin vào link gửi khách (029)                 | có        | không | tra bảng link của người gửi, không tra bảng tin; chưa đo |
| đọc liên hệ (028), đọc và xoá byte ảnh (026)      | có        | không | một câu đọc hay xoá nhiều dòng; gom một lần là đúng      |

## Chưa chứng

Chưa có kế hoạch câu lệnh lấy từ CI, nên chưa chứng các lần đỏ trên CI là do chỗ này.
