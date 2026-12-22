# Hình của thẻ duyệt

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Cách bài cơ sở dữ liệu chạy trên CI, hôm nay và sau hàng này | năm bước nối tiếp, ba nhánh song song | [truoc-sau](truoc-sau.html) |
| Không sửa workflow, không nới hạn 90 phút | dưới ngưỡng: một bước, hai lối | |
| Chỉ bật trên CI | dưới ngưỡng: một nhánh rẽ | |
| Thước chính là phép chia | dưới ngưỡng: một bước | |

## Đề bài hình «truoc-sau»

1. Loại hình: luồng công việc, hai hàng xếp trên dưới: «Hôm nay» và «Sau hàng này». Khổ ngang, đọc được trên điện thoại khi phóng.
2. «Hôm nay»: Kiểm cách ly → 77 tệp bài nối đuôi trên một Postgres → một báo cáo. Nhãn thời gian: «44 tới 79 phút, hạn 90».
3. «Sau hàng này»: Kiểm cách ly → dựng thêm 2 Postgres → ba luồng song song (Postgres của CI, Postgres 2, Postgres 3), chú thích «luồng nào xong thì lấy
   tệp kế» → sáu tệp đo giờ, chạy từng tệp một → một báo cáo → gỡ 2 Postgres thừa. Nhãn thời gian: «ước 35 tới 46 phút, chưa đo; phải không quá 60».
4. Một nhánh lỗi nhỏ: «một tệp đỏ, chết hay treo quá 20 phút → cả bước đỏ, nêu tên tệp».
5. Chữ tiếng Việt, không tên tệp, không mã. Phục vụ AC-1, AC-4, AC-5, AC-6, AC-7, AC-9.
