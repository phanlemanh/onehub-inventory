---
slug: chep-1-o-gui-khach
at: 2027-01-01T01:05:00Z
verdict: findings
p0: 0
p1: 1
p2: 5
---

## Findings

Một người soát không viết mã đọc hợp đồng, phép đo và mã ngày 1/1/2027, trước commit đầu.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | code, evals | Câu báo trên thẻ căn nằm cuối vùng cuộn, nút «Gửi» ở ngoài vùng ấy; bài trình duyệt tự cuộn tới câu báo | Điện thoại 360, hai ô bị bỏ: người gửi bấm «Gửi» mà chưa thấy câu báo | AC-4, E4, E5 | Đã sửa: câu báo ra ngoài vùng cuộn; bài trình duyệt không cuộn hộ trên thẻ và thử hai câu; thêm một phép phá |
| P2 | code | Tin nhiều căn, căn không có mã thì câu báo không nói căn nào | Người gửi không biết căn nào | AC-4, E4 | Không xảy ra: căn không có mã thì chưa gửi được; thêm một ca ghim điều ấy |
| P2 | contract, evals | AC-10 và E10 nói «Gửi lại» thẻ căn cũng đưa chữ mới ngay | Thật ra màn bảo kèm lại căn | AC-10, E10 | Đã sửa lời E10, ghi giới hạn vào hợp đồng. Không có gì được gửi ở cả hai cách |
| P2 | contract | AC-7 nói tên có nhiều số ngắn vẫn ra đủ | «Toà 24-26-28-30-32» bị bỏ cả ô | AC-7, E3 | Khai giới hạn: chỉ đúng khi dưới 9 chữ số đứng liền. 2.092 tên trong danh mục và dữ liệu mẫu: không tên nào bị bỏ |
| P2 | contract, evals | AC-9 chỉ tìm bốn tên hàm | Tệp mới tự ghép tên toà rồi gửi thì bài vẫn xanh | AC-9, E3 | Đã siết: mọi tệp chép, chia sẻ hay đưa chữ cho dịch vụ Zalo phải có tên trong bài. Phần còn lại khai ở hợp đồng |
| P2 | evals | E6 nói bài đã ký không bị sửa dòng nào | Chủ kho ký trên câu sai | E6 | Đã trả ba bài đã ký về nguyên bản; chỉ tệp hỗ trợ `tests/support/customer-output.ts` biết thêm một tệp |
