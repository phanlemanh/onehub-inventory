# Hình của thẻ duyệt

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Cách bài cơ sở dữ liệu chạy trên CI, hôm nay và sau hàng này | hai hàng, hai nhánh song song | [truoc-sau](truoc-sau.html) |
| Tệp mới tự có chỗ | dưới ngưỡng: một bước | |
| Cảnh báo khi một nửa quá dài | dưới ngưỡng: một nhánh rẽ | |

## Đề bài hình «truoc-sau»

1. Loại hình: luồng công việc, hai hàng xếp trên dưới: «Hôm nay» và «Sau hàng này». Khổ ngang, đọc được trên điện thoại khi phóng.
2. «Hôm nay»: một máy: kiểm cách ly → mọi tệp bài nối đuôi → một báo cáo. Nhãn: «88 phút ở lượt chậm nhất, hạn 90; dự báo tới 100».
3. «Sau hàng này»: máy 1 chạy nửa số tệp; máy 2 kiểm cách ly rồi chạy nửa kia; hai báo cáo vào bước đếm chung. Nhãn: «tính ra 43 tới 58 phút
   trên máy chậm nhất, chưa chạy thật».
4. Bước đếm: thiếu một nửa hay sót một tệp thì đỏ; một nửa quá 65 phút thì cảnh báo.
5. Chữ tiếng Việt, không mã. Phục vụ AC-1, AC-3, AC-4, AC-6, AC-7.
