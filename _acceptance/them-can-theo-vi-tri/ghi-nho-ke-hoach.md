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
   **Một dòng nữa trên thẻ** (G-1912-390): căn chờ khớp chưa tìm được bằng tên phân khu, vì trước NT-D chưa căn chờ nào mang tên ấy; NT-D vào
   thì có. Căn trong danh mục đã tìm được theo phân khu.
4. **Hai việc phải làm khi NT-D vào main sau DT-6** (G-1912-388, 23/12). Nhánh này đứng trên bản DT-9 tách, không có NT-D, nên hôm nay chưa lần
   nạp nào ghi được dự án hay phân khu lên căn chờ. Khi migration 066 của NT-D có mặt thì:
   - `onPending` của `add-listing.ts` gọi `keepUnitProject`: người thêm căn vào đúng dự án do tệp nói thì dự án thành lời của người. Thiếu nó,
     hoàn tác lần nạp lấy mất dự án người đã chọn: **mất dữ liệu**.
   - `unit-place-read.ts` đọc lại `complex_name`: căn chờ tìm được bằng tên phân khu sàn ghi, đúng AC-1.

   Hai bài canh ở nhóm «AC-5 · a unit made from its place» của `tests/db/them-can-theo-vi-tri.db.test.ts` giữ hai việc ấy: chưa có cột thì bài báo
   bỏ qua kèm lý do, có cột thì chạy. Đã thử trên `045f9ce51` (có NT-D): giữ lời gọi thì xanh, bỏ thì đỏ với «an undo of the import would take the
   project a person chose» và «a phân khu of the company finds nothing» (`evidence/canh-nt-d.txt`).
