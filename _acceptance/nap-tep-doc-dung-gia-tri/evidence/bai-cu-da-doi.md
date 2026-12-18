# Bài cũ đã đổi kỳ vọng

Hợp đồng đã duyệt đổi ba cách cư xử cũ: mã trùng thôi chặn tệp (AC-6), giá lệch xa hỏi người (AC-2), ô số và ô ngày nhận câu
trả lời của người (thiết kế, mục thứ tự đọc một ô). Bài cũ đứng trên cách cũ thì đổi kỳ vọng. Không bỏ bài nào.

| Bài | Trước | Nay | Tiêu chí |
| --- | --- | --- | --- |
| `tests/fixtures/nhap-excel/dap-an.json`, một ô mã căn lặp | `block:duplicate-unit` | `ask:duplicate-unit` | AC-6 |
| `tests/db/nhap-excel.db.test.ts`, hai chỗ và tên một ca | mã lặp chặn tệp, không áp được | mã lặp hỏi, dòng đầu thành tin, dòng sau nằm trong bản ghi | AC-6 |
| `tests/db/nhap-excel.db.test.ts`, ma trận G-2811-71, năm cột Diện tích, PN, Tầng, Ngày bán, Ngày check × hai dấu «người trả lời» | câu trả lời bị bỏ qua không báo, ô vẫn hỏi | câu trả lời thành giá trị, dấu «Máy sửa», sàn không học cách viết | AC-2, AC-4 |

## `tests/fixtures/nhap-excel/ap-giong-truoc.json`, ghi lại

Tệp này ghi kết quả của một tệp 225 dòng để so trước và sau một lần tối ưu. Ghi lại trên máy mini ở commit `5d350b641` bằng
`AP_GHI_MAU`, rồi so từng giá trị với bản cũ: 76 chỗ khác, đều thuộc ba nhóm dưới. 212 tin, thứ tự và căn của từng tin giữ nguyên.

| Nhóm | Chỗ đổi | Vì sao |
| --- | --- | --- |
| Mã trùng | 12 ô mã (dòng 2, 5, 8, 11, 12, 13, 15, 216–220) từ `block` thành `ask`; `leftRows` ghi 12 dòng ấy; số đếm `block` 13 → 1 | AC-6 |
| Giá lệch xa | 6 ô giá 1–1,3 tỷ trong `marked` và 2 ô 1 tỷ trong `preview`, cột có giá ở giữa 7 tỷ, từ giá đọc được thành `ask:price-far`; 2 tin (thứ 5 và 7) không còn giá 1 tỷ; hai chữ ấy nằm trong `kept` | AC-2 |
| Kéo theo | số đếm `ask`, `fixed`, `keptCount`, danh sách câu hỏi, `facts.priceMedian` của cột giá | AC-2, AC-6 |
