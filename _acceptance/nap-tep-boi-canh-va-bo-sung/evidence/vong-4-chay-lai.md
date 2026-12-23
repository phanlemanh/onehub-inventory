# Vòng 4: vì sao chấm lại cùng vòng (luật 48 mục 3)

Vòng 4 mở 02:05Z ngày 23/12 ở `8c2228f15`, trả BLOCKED lúc 02:53Z. Mười bốn lệnh và lần chấm giao diện đạt; mã sản phẩm không đổi từ đó.

| Phép đo | Chuyện gì xảy ra | Căn cứ |
| --- | --- | --- |
| E8 | lệnh đã xanh, 3 bài đạt, thoát 0; tác tử ghi sai khuôn kết quả năm lần nên bị tính là không có kết quả | `s4-lenh-dai/r4-l8-1-20261223020503.log` |
| E17, E18 | chưa chạy bài nào: xếp hàng sau E16, phép đo giữ khoá cơ sở dữ liệu tới 02:40Z, và bị dừng khi hết 30 phút | nhật ký rỗng, thoát 143 |
| E11 | 1.250 bài đạt, 1 bài đỏ: `cach-ly.db.test.ts`, ca «a deleted, two harmless and an unparsable break file are each named» | dưới đây |

## Bài đỏ của E11

Bài thay một chỗ phá bằng `select 1;` rồi đòi bộ cách ly xanh trên cơ sở ấy. Bộ cách ly báo đỏ mà không có dòng ghim nào. Bài không giữ
tên ca đỏ, nên nguyên nhân dưới đây là suy ra từ phép dò, không đọc được từ chính lượt đỏ.

`db/scripts/cach-ly.sh` tra tên ca qua ống `printf | grep -q` dưới `pipefail`. `grep` thoát sớm thì `printf` chết, và một ca có trong danh sách
bị báo «ca không có trong danh sách». Lỗi có trên main từ trước, và chỉ làm đỏ oan: ca hỏng thật vẫn in dòng HỎNG riêng.

| Phép dò, 02:55Z tới 03:04Z, bốn cơ sở chạy cùng lúc | main `d9215a671` | NT-D `b94c9f7aa` (cùng `db` với `8c2228f15`) |
| --- | --- | --- |
| Bộ cách ly trên một cơ sở sạch, 60 lượt | 3 lượt đỏ, cả ba «ca không có trong danh sách», ở ba ca khác nhau | 60 lượt xanh, kể cả ca mới `vung-lam-viec-theo-san` |
| Riêng cái ống, hỏi từng tên ca | 4 lần sai / 9.150 | 5 lần sai / 9.300 |
| Trọn tệp `cach-ly.db.test.ts` | 18/18 | 18/18 |

Sửa ống là việc của một hàng riêng, không nằm trong NT-D.
