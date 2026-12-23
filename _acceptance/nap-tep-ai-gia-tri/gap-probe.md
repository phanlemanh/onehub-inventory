---
slug: nap-tep-ai-gia-tri
at: 2026-12-22T08:43:19Z
verdict: findings
p0: 2
p1: 8
p2: 3
---

# Gap probe — nap-tep-ai-gia-tri

Một tác tử chưa dự buổi thiết kế đọc hợp đồng, thiết kế, phép đo và mã ở bản đầu (59 từ, gồm trạng thái và viết tắt). Hai lỗi P0 đổi phạm vi: bảng còn 46 từ ở ba cột. Lối mới đã được chạy thử và đo lại.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Dòng có «Còn» mà ô khác ghi «đã bán» tự lên Đang bán; bản đầu chỉ chặn trong cùng một ô. | Căn đã bán gửi được cho khách; dòng dán vào cũng thế. | E4. | fixed: chữ trạng thái ra ngoài bảng, AC-4 |
| P0 | contract | Số bài đã ký phải sửa thiếu bài Postgres và trình duyệt; phép đo của NT-C2 thành rỗng. | Chủ kho quyết theo số sai; CI đỏ sau khi chấm. | E6 chạy cả ba loại bài. | fixed: chữ viết tắt ra ngoài bảng; còn 3 ca |
| P1 | contract | «Full, view hồ» phải hỏi là trái luật tách đã ký của NT-C3. | Người viết mã phải phá một trong hai. | E1 so với chữ chuẩn cùng chỗ. | fixed: AC-1, đọc như chữ chuẩn |
| P1 | evals | E1 gọi thẳng markValue nên không thấy ô nhiều phần. | Bản hỏng vẫn xanh. | E1 qua markTable. | fixed: E1 |
| P1 | design | Chưa nói câu người chọn đứng đâu trong thứ tự đọc. | 40 ô «Còn» lên Đang bán trong khi người vừa chọn Tạm ngừng. | E1, E4. | fixed: thứ tự đọc ở design; chữ trạng thái ra ngoài |
| P1 | design | «Đã gồm», «Chưa gồm» trong tệp nói về phí quản lý toà nhà. | Số «Về tay» bị trừ sai. | E4. | fixed: bỏ hai từ |
| P1 | contract | Không nói máy đọc sai thì màn không cho thấy. | Chủ kho duyệt mà không biết giá. | Đọc thẻ. | fixed: Known limits, Hỏi-2 |
| P1 | design | Bảy chữ viết tắt không được viết đủ nghĩa. | Chủ kho xác nhận nhầm. | Đọc thẻ. | fixed: design kê nghĩa phỏng đoán; để ngoài |
| P1 | evals | E3 so mã mới với chính nó. | Sửa luật gửi mà vẫn xanh. | Băm từng tệp ghim ở mã gốc. | fixed: do/bam-goc.json, E3 |
| P1 | evals | Bài trình duyệt không được chạy, và phép đo không thấy kết quả bị đổi. | Bài yếu đi mà số ca giữ nguyên. | E6 so theo danh sách dòng. | fixed: E6 |
| P2 | contract | Đọc lại lần nạp cũ sẽ đoán chỗ người từng được hỏi. | Ô người đã trả lời khác bị điền theo bảng. | E5. | fixed: AC-5 |
| P2 | evals | Dán nhiều dòng không có phép đo. | Dòng bị giữ hôm nay vào thẳng. | E1, E4. | fixed: E1, E4; vòng 1 thấy E1 chưa có ca dán và ba cột không được dán ghi — sửa câu AC-1 theo lời chủ kho 23/12, thêm ca |
| P2 | contract | Lộ trình vẫn hứa phần AI. | Hàng được đánh dấu xong khi chưa giao lời hứa. | Lời hàng NT-J. | fixed: Notes, Hỏi-1 |
