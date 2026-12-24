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
4. **Hai việc hẹn cho lúc có NT-D đã làm khi ghép** (23/12). `onPending` của `add-listing.ts` gọi `keepUnitProject`, và `unit-place-read.ts` đọc
   `complex_name`. Hai bài canh ở nhóm «AC-5 · a unit made from its place» nay luôn chạy, không còn tự bỏ qua. Lúc ghép thấy thêm hai chỗ, sửa cùng
   lượt: chọn căn chờ bằng ba ô bỏ mất dự án người đã chọn, và một toà mượn phân khu của một căn trong nó. Số đo cũ trên `045f9ce51` ở
   `evidence/canh-nt-d.txt`.
