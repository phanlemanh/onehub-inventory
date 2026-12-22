# DT-6 `them-can-theo-vi-tri` — điều phải đưa vào kế hoạch (dãy C, 22/12/2026)

Hợp đồng và thẻ Cổng Phạm vi (commit 8970d15c3) không đổi vì các điều này.

1. **Toà không bắt buộc** ở kiểu dữ liệu, ở thân gửi và ở câu tra chống trùng trong `add-listing.ts` (G, 22/12; DT-9 cần). AC-5 đã chỉ bắt buộc
   dự án và số căn; ca «không có toà» đã có trong bảng của E5. Câu tra phải so «cùng không có toà» là bằng nhau (`is not distinct from`), vì
   `=` với giá trị trống không bao giờ khớp và sẽ sinh căn trùng.
2. **Căn chờ khớp không có toà**, thứ chính DT-6 tạo ra được: chọn xong dự án phải tới được căn ấy theo bước (AC-4 nói «gồm cả căn chờ khớp»).
   Kế hoạch chốt cách hiện, thêm một ca vào bài của E4/E5 hoặc E6.
3. **Known limits ở Cổng Bằng chứng:** căn trong danh mục không thuộc dãy nào (DT-9 cho phép từ 22/12) tìm được bằng mã, kể cả khi chưa kèm dự
   án, nhưng chưa tìm được theo chữ và theo bước chỉ vị trí. DT-9 để phần này ngoài phạm vi (OOS-6 của hàng ấy), DT-6 cũng vậy (OOS-7). Hôm nay
   chưa dự án nào có căn như thế trong danh mục, nên chưa ai gặp.
4. **Hoàn tác lần nạp và dự án người dùng đã chọn** (G-1912-361, 22/12): NT-D sửa ở mọi cửa. Sau khi gộp đỉnh cuối của NT-D, DT-6 thêm một bài cơ sở
   dữ liệu cho đường của mình: thêm căn chỉ theo vị trí, chọn đúng dự án căn đang có (dự án do tệp nói), hoàn tác lần nạp thì dự án còn. Lúc gộp
   đọc kỹ `onPending` và `withProject` của `add-listing.ts`.
   Đã gộp `74fc97da6` (22/12): «Hoàn tác» tính lại từ lời các lần nạp còn hiệu lực. Đọc mã: dự án người đã chọn vẫn còn; phân khu chỉ tệp nói thì đi
   theo lần nạp, nên bài của DT-6 đổi kỳ vọng. Bài này chưa chạy lại trên cơ sở dữ liệu. Mốc bài cũ (`BASE`) dời khi gộp bản DT-9 mới.
