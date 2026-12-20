# DT-7 · mục ngoài hợp đồng qua sáu vòng chấm (gom lại sau lượt 6)

Lượt 6 chạy không mang mục cũ sang, nên danh sách này dựng lại từ `review-findings-r1.md` … `review-findings-r5.md` và
`review-findings.md` (lượt 6). Mỗi mục gộp các lần nêu trùng nhau. «Đã đóng» chỉ ghi khi `decisions.jsonl` có quyết định
sửa và mã hiện tại khớp lời sửa. Mọi mục còn mở được đề xuất ghi vào giới hạn đã biết (known-limits), như các vòng đã đề.

## Còn mở — đề xuất known-limits

| # | Mục | Vòng nêu | Soát lại ở mã (sau gộp main eb6aa942e) |
|---|-----|----------|-----------------------------------------|
| 1 | Luật `unit-subtype-guess` nói «Trục» (Stack) mà mã nhóm theo Toà/Dãy (Building) | r3, r5, r6 | còn |
| 2 | Luật khai trên Unit (module catalog sở hữu) mà cài trong module listings | r4, r6 | còn |
| 3 | Gấp tên toà chép lại `fold`/`foldWords` đã có | r2, r6 | còn |
| 4 | Hai bảng «trường → khái niệm nhãn» cho cùng các trường căn | r6 | còn |
| 5 | Đoán loại hình đọc mọi căn danh mục của dự án, không giới hạn, mỗi lần đọc Bảng hàng có căn chờ | r2, r3, r4 | còn: không có giới hạn ở `subtype-guess-read.ts`, `read-units.ts` |
| 6 | Chỉ cửa thêm cắt trường không thuộc loại ở máy chủ; cửa sửa (PATCH) cắt ở trình duyệt | r1 | còn: `keepOnSave` chỉ gọi ở `add-listing-attributes.ts:32` |
| 7 | `label({alt:true})` lấy `alt[0]` (tên để tìm) làm nhãn hiện | r1 | còn: `ui/unit-fields.ts:107` |
| 8 | E12 bỏ qua bài cũ bị đổi tên | r1, r3 | còn: `rang/doi-bai-cu.mjs:70` lọc `--diff-filter=MD` |
| 9 | Hình dạng 2: E1 (d) so `propertyType` với giá trị bài tự viết | r1, r3, r4, r5, r6 | còn |
| 10 | Hình dạng 4: E8 «loại hình null trên tồn kho» qua được cả khi không đọc ra căn | r1, r4, r5, r6 | còn |
| 11 | Hình dạng 4: E7 không kiểm loại hình thật sự đã đổi | r1 | còn: ca chỉ đòi PATCH trả 200 |
| 12 | Hình dạng 3: E1 (b) đòi «chuỗi có mặt» thay cho quan hệ | r3 | chưa soát lại mã |
| 13 | Hình dạng 4: ca từ chối trường lần chào chưa giữ (Hỏi-5 a) và ca E6 bản nháp không ghim lời | r3, r5 | chưa soát lại mã |

## Đã đóng — có quyết định sửa

| Mục | Vòng nêu | Quyết định |
|-----|----------|------------|
| Bản nháp «Thêm căn» bấm lưu mà im khi luật cửa lưu từ chối | r1 (hai mục), r2 | 2026-12-19T01:38:53Z |
| Căn chờ đã khớp mất trường theo loại | r1 | 2026-12-19T03:53:48Z |
| Cửa thêm từ chối 400 mà đã tạo căn chờ | r4 | 2026-12-19T09:20:00Z |
| Ô tìm mã gần trả một căn hai lần | r4 | 2026-12-19T09:20:00Z |
| Lời từ chối «unit-attribute» hiện dưới ô mã căn | r1, r5 | 2026-12-19T13:10:00Z |
| Đầu chế độ Gọi đếm trên «/5» viết tay (trong hợp đồng, r5) | r5 | 2026-12-19T13:10:00Z |
| E1 hứa ba chỗ mà chỉ phủ hai; E2, E3, E4 chỉ âm tính | r1 | 2026-12-18T22:53:49Z |
