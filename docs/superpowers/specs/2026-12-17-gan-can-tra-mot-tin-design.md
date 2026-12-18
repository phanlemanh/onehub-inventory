# Gắn căn chỉ hỏi về một tin — thiết kế

Ngày 17/12/2026 · hồ sơ `_acceptance/gan-can-tra-mot-tin/` · nhánh `fix/luat-gan-can-tra-mot-tin`.

## Vì sao

Áp một tệp lớn chạy một câu thêm liên kết căn cho mỗi tin. Luật quyền của câu ấy hỏi «tin này có phải của người gọi
không» bằng một câu `EXISTS` riêng trên bảng tin. PostgreSQL có hai cách trả lời: tra đúng tin ấy, hoặc gom mọi tin của sàn
vào một bảng băm rồi tìm trong đó.

**Đã thấy:** ở lượt chậm thật, PostgreSQL chọn cách gom. Cách này bỏ điều kiện mã tin, nên luật đọc của bảng tin hỏi
`app.allowed` một lần cho mỗi tin của sàn, ở mỗi câu thêm.

**Đã dựng lại được** khi có đủ hai điều. Bảng được lập thống kê khi sàn chưa có tin, nên PostgreSQL ước lượng sàn có một
tin. Và tin của nhiều sàn khác nằm xen kẽ trên đĩa, như dữ liệu thật, nên gom theo sàn (8,75) rẻ hơn tra khoá chính (8,81) một
chút.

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

Bài đo, sàn 1.204 tin, 400 câu thêm liên kết căn chờ khớp, trong tình trạng của lượt chậm (lượt đo 3):

| Cách                        | Số lần hỏi quyền | Dòng tin đã đọc | Mất       |
| --------------------------- | ---------------- | --------------- | --------- |
| luật cũ                     | 482.400          | 482.406         | 25,8 giây |
| bọc ở hai luật thêm         | 482.400          | 482.406         | 25,6 giây |
| bọc ở luật đọc của bảng tin | 1.200            | 482.406         | 0,47 giây |
| so trực tiếp người giữ      | 1.200            | 806             | 0,33 giây |
| `app.listing_kept_by_me`    | 1.200            | 806             | 0,34 giây |

Với liên kết căn danh mục, một câu hỏi quyền 1.206 lần ở luật cũ và 3 lần ở cách chọn. Kế hoạch của luật cũ trong bài cùng dạng
với lượt chậm thật: cùng chỉ mục theo sàn, cùng điều kiện lọc, không có mã tin.

Mọi cách cho cùng quyền ở năm người × năm loại tin × hai bảng (bài đo E1 thêm loại thứ sáu, tin đã chuyển khỏi căn chờ). Đọc 1.204 tin hỏi quyền 1.204 lần, 1 lần khi bọc ở luật đọc.

Lập lại thống kê ngay trên tình trạng ấy (lượt đo 4) thì luật cũ nhanh trở lại: 1.200 lần, 0,36 giây, tra bằng khoá chính.
Lượt chậm thật cũng dứt ngay sau khi PostgreSQL tự lập lại thống kê của bảng tin.

Hai lượt đo trước không chậm, vì tin khác chỉ thuộc một sàn và nằm liền nhau: chỉ mục theo sàn được tính 4,82, và PostgreSQL
giữ mã tin trong câu tra.

## Điều cách này không chữa

Khi tin của các sàn khác nằm liền nhau, câu tra trong hàm vẫn có thể đi bằng chỉ mục theo sàn. Nó không hỏi quyền cho tin khác,
nhưng đọc qua dòng của chúng: trung bình 401 dòng một câu ở lượt đo 1. 400 câu vẫn chỉ mất khoảng 0,35 giây, nên hồ sơ này
không đòi số dòng đọc.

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

## Tệp sẽ đổi

- `db/migrations/053_gan_can_tra_mot_tin.sql` (mới)
- `db/tests/cach-ly.sql`: chữ ghim của đúng hai luật
- `tests/db/gan-can-tra-mot-tin.db.test.ts` và ba bản phá `tests/db/pha-thu/gan-can-*.sql` (mới)
- `wiki/entities/import-run.md`: câu nói luật gắn căn nằm ở migration 019; một mục mới trong `wiki/log/`
- hồ sơ này, thiết kế này và kế hoạch

Không đổi mã trong `src/`, màn hay `ontology/`.

## Chưa chứng

Chưa có kế hoạch câu lệnh lấy từ CI, nên chưa chứng các lần đỏ trên CI là do chỗ này.

## Chỗ dựa của bản sửa

- Hàm `app.listing_kept_by_me` có mệnh đề `set search_path` (migration 022), nên PostgreSQL không khai triển nó vào luật. Ai viết
  lại hàm mà bỏ mệnh đề ấy thì câu tra nằm lại trong luật và lỗi cũ có thể quay lại.
- Khi bảng tin chỉ còn chỉ mục theo sàn, phép so mã tin chạy trước hàm hỏi quyền là do PostgreSQL xếp, không phải điều nó cam
  kết. Ca «only the index by company is left» của E1 canh chỗ này; ca ấy đỏ sau một lần nâng PostgreSQL thì xem ở đây trước.
