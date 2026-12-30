# Đo cảnh nạp Excel khi đổi công ty ngay trên trang

Đo ngày 31/12/2026, 2:58 tới 3:02, ở Mac Studio, sau vòng chấm hai. Đây là số đo thêm cho thẻ ký, không phải một phép của hồ sơ.

- Bản sửa: `903264bd7`. Bản chính để so: `460a56fd9`. Cả hai là bản dựng như bản thật, Postgres dùng một lần, khổ 1440.
- Một người ở hai công ty A và B, mỗi công ty có sẵn 90 căn. Tệp mẫu 372 dòng, tức hai lô (200 và 172), mã căn đều có trong danh mục chung. Dữ liệu giả.

| Cảnh | Bản chính `460a56fd9` | Bản sửa `903264bd7` |
| --- | --- | --- |
| **1. Bấm Áp, đổi A sang B khi lô 1 đang đi** (đo hai lần: mạng nhanh, mạng chậm) | Lô 1: 200 dòng vào A. Lô 2 bị từ chối 404. B thêm 0 dòng | Như bên trái: A 200 dòng, lô 2 bị từ chối 404, B thêm 0 dòng |
| Màn hình lúc ấy | Vẫn ở bước Xem trước, có nút «Thử lại» | Về bước Chọn tệp trống. Không hộp báo, không câu nào |
| Bấm «Thử lại» khi còn ở B | 404, không ghi gì | Không còn nút |
| Về A ngay trên trang ấy, bấm «Thử lại» | Ghi nốt 172 dòng, đủ 372 | Không còn nút; phải nạp lại tệp |
| **2. Về A, nạp lại đúng tệp ấy** | Thêm 172 dòng, đủ 372, không căn nào có hai tin đang mở | Như bên trái |
| Người dùng biết còn thiếu bao nhiêu | Mục «Lần nạp tệp gần đây» ghi «200 dòng». Nút ghi «Áp 172 dòng» | Như bên trái |
| **3. Xem trước ở A, đổi sang B, rồi mới bấm Áp** (đo một lần) | **Cả 372 dòng vào B**, màn báo «Đã thêm 372 dòng» | Đổi công ty là về bước Chọn tệp trống, không còn nút Áp. B thêm 0 dòng |

Chưa đo: tệp có mã căn chưa nằm trong danh mục chung; tệp nhiều hơn hai lô; đổi công ty ở một trang khác trong lúc lô đang đi.
