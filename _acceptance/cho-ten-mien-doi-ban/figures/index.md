# Hình của Cổng Phạm vi

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1: lượt xoay mật khẩu, tên miền còn trả bản cũ mất kết nối | 2 nhánh, nhánh nào cũng từ 3 bước | xoay-mat-khau-cho-hay-lui |
| Trần chờ 30 giây | dưới ngưỡng: 1 số | không |
| Hỏi-2: nhận ra bản cũ bằng gì | dưới ngưỡng: 2 lối, mỗi lối 1 bước | không |

## Đề bài: xoay-mat-khau-cho-hay-lui

Sơ đồ luồng, chữ tiếng Việt. Thân chung: «Đổi mật khẩu vai đăng nhập — bản cũ mất kết nối cơ sở dữ liệu» → «Gắn tên miền sang bản mới» →
«Nửa giây sau, tên miền có thể còn trả bản cũ mất kết nối». Rẽ hai nhánh: «Đỏ ngay» → «Lùi về bản cũ» → «Người dùng ở bản mất kết nối»; và
«Chờ tối đa 30 giây (máy khuyên)» → «Bản mới trả lời: xanh, không lùi», với lối phụ «hết 30 giây vẫn vậy: đỏ và lùi như hôm nay». AC-4.
