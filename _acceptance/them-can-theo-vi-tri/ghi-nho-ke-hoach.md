# DT-6 `them-can-theo-vi-tri` — điều phải đưa vào kế hoạch (dãy C, 22/12/2026)

Hợp đồng và thẻ Cổng Phạm vi (commit 8970d15c3) không đổi vì các điều này.

1. **Toà không bắt buộc** ở kiểu dữ liệu, ở thân gửi và ở câu tra chống trùng trong `add-listing.ts` (G, 22/12; DT-9 cần). AC-5 đã chỉ bắt buộc
   dự án và số căn; ca «không có toà» đã có trong bảng của E5. Câu tra phải so «cùng không có toà» là bằng nhau (`is not distinct from`), vì
   `=` với giá trị trống không bao giờ khớp và sẽ sinh căn trùng.
2. **Căn chờ khớp không có toà**, thứ chính DT-6 tạo ra được: chọn xong dự án phải tới được căn ấy theo bước (AC-4 nói «gồm cả căn chờ khớp»).
   Kế hoạch chốt cách hiện, thêm một ca vào bài của E4/E5 hoặc E6.
3. **Known limits ở Cổng Bằng chứng:** căn trong danh mục không có toà chưa tìm được theo bước; danh mục hôm nay bắt buộc căn có toà, DT-9 làm.
