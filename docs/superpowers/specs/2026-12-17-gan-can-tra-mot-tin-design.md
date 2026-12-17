# Gắn căn chỉ hỏi về một tin — thiết kế

Ngày 17/12/2026 · hồ sơ `_acceptance/gan-can-tra-mot-tin/` · nhánh `fix/luat-gan-can-tra-mot-tin`.

## Vì sao

Áp một tệp lớn chạy một câu thêm liên kết căn cho mỗi tin. Luật quyền của câu ấy hỏi «tin này có phải của người gọi
không» bằng một câu `EXISTS` riêng trên bảng tin. PostgreSQL có hai cách trả lời: tra đúng tin ấy, hoặc gom mọi tin của sàn
vào một bảng băm rồi tìm trong đó.

**Đã thấy:** ở lượt chậm thật, PostgreSQL chọn cách gom. Cách này bỏ điều kiện mã tin, nên luật đọc của bảng tin hỏi
`app.allowed` một lần cho mỗi tin của sàn, ở mỗi câu thêm.

**Suy ra, chưa dựng lại được:** PostgreSQL chọn theo số tin ước lượng của sàn. Bảng được lập thống kê khi sàn chưa có tin thì
ước lượng rất thấp, và cách gom trông rẻ hơn.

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

Lượt chậm và lượt nhanh thật, bài `nhap-excel.spec.ts:1293` ở khổ 1440, cùng mã, trên mini ngày 17/12:

| Lượt  | Giờ chạy  | Số lần hỏi quyền |
| ----- | --------- | ---------------- |
| nhanh | 16,2 giây | 37.926           |
| chậm  | 55,0 giây | 750.144          |

Kế hoạch câu lệnh của lượt chậm gom mọi tin của sàn bằng chỉ mục theo sàn, không có điều kiện mã tin, và hỏi quyền ở mỗi tin.

Lượt đo 1, sàn 1.204 tin, 400 câu thêm, bốn tình trạng thống kê: luật cũ và luật mới đều hỏi quyền 3 lần một câu. Lượt này
**không dựng lại được lượt chậm**, nên chỉ chứng hai điều: quyền của năm người × năm loại tin × hai bảng không đổi, và đọc
1.204 tin hỏi quyền 1.204 lần.

Lượt đo 2 thêm 11.312 tin của một sàn khác, lập thống kê, rồi mới có tin của sàn này. **Vẫn không chậm**: luật cũ hỏi 3 lần
một câu. Kế hoạch khác lượt chậm thật ở một chỗ: mọi tin khác thuộc một sàn và nằm liền nhau trên đĩa, nên chỉ mục theo sàn
được tính 4,82 thay vì 8,78.

Lượt đo 3 cho tin của tám sàn nằm xen kẽ. Ở lượt chậm thật, gom theo sàn được tính 8,78; ở bài đo, tra bằng khoá chính được
tính 8,81. Hai số sát nhau như vậy thì PostgreSQL có thể chọn cách gom. **Chưa có kết quả.**

## Điều cách này không chữa

Khi thống kê cũ, câu tra trong hàm vẫn có thể đi bằng chỉ mục theo sàn. Nó không hỏi quyền cho tin khác, nhưng vẫn đọc qua
dòng của tin khác: trung bình 401 dòng một câu ở lượt đo 1, so với 2 dòng khi thống kê mới. 400 câu vẫn chỉ mất khoảng 0,35
giây, bằng lúc thống kê mới, nên hồ sơ này không đòi số dòng đọc.

## Đã rà các luật khác

Một luật chỉ gây hại kiểu này khi một thao tác chạy nhiều câu, mỗi câu thêm một dòng, và luật tra sang một bảng lớn theo sàn.

| Luật                                              | Tra bảng nào       | Sửa   | Vì sao                                           |
| ------------------------------------------------- | ------------------ | ----- | ------------------------------------------------ |
| thêm liên kết căn chờ khớp (019)                  | tin                | có    | chạy một câu cho mỗi dòng của tệp                |
| thêm liên kết căn danh mục (025), nhánh của mình  | tin                | có    | chạy một câu cho mỗi dòng của tệp                |
| thêm liên kết căn danh mục (025), nhánh đã chuyển | căn chờ của tin    | không | một câu cho một lần bấm «Gắn sang căn»           |
| thêm dấu mở số (022)                              | chủ nhà của tin    | không | một câu cho một lần mở số                        |
| thêm tin vào link gửi khách (029)                 | link của người gửi | không | chưa đo                                          |
| xoá tin của một lần nhập (015)                    | lần nhập           | không | một câu cho cả lần hoàn tác; gom một lần là đúng |
| đọc liên hệ (028), đọc và xoá byte ảnh (026)      | chủ nhà, ảnh       | không | một câu cho nhiều dòng; gom một lần là đúng      |

Trong các luật thêm, chỉ hai luật gắn căn tra bảng tin.

## Chưa chứng

Chưa có kế hoạch câu lệnh lấy từ CI, nên chưa chứng các lần đỏ trên CI là do chỗ này.
