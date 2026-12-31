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

## Đo thêm, 3:15 tới 3:22: mã của bản thật đang chạy, và nút Hoàn tác

Cùng tệp 372 dòng, thêm hai cột tên và số điện thoại chủ nhà (giả). `a668d8b89` là mã của bản thật đang chạy, dựng ở máy này; không đụng bản thật.

| Câu hỏi | `a668d8b89` | Bản chính `460a56fd9` |
| --- | --- | --- |
| Xem trước ở A, đổi sang B, bấm Áp | 372 dòng vào B, A không đổi. Bảng chọn công ty còn mở sau khi chọn, phải bấm ra ngoài một lần mới bấm được Áp bằng chuột | 372 dòng vào B, A không đổi |
| Người giữ các tin ấy | Chính người nạp | Chính người nạp |
| Tên, số điện thoại chủ nhà trong tệp có vào B không | Không | Không |
| Bấm Hoàn tác ở màn vừa nạp xong | Gỡ hết 372 tin | Gỡ hết 372 tin |
| Còn lại sau Hoàn tác | Dòng lần nạp đã hoàn tác, 1 mẫu nhập và 2 nhãn riêng đã ngừng dùng, 6 dòng nhật ký | Như bên trái |
| Rời màn rồi mở lại màn nạp | Không ai ở B còn nút Hoàn tác | Như bên trái |
| Gọi thẳng cửa Hoàn tác ở B | Trưởng nhóm được, gỡ hết; Đầu chủ khác 404; Đầu khách và Quản trị sàn 403 | Như bên trái |
| Đứng ở A | Không thấy lần nạp ấy; gọi Hoàn tác nhận 404 | Như bên trái |

Chưa đo: người nạp tự gọi thẳng cửa Hoàn tác sau khi rời màn; tin đã có người sửa trước khi hoàn tác (lời trên màn nói các tin ấy ở lại).
