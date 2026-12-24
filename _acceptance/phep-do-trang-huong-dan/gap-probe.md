---
slug: phep-do-trang-huong-dan
at: 2026-12-24T08:17:21Z
verdict: findings
p0: 0
p1: 4
p2: 3
claims_input: ok
---
# Phản biện context sạch — phep-do-trang-huong-dan

Một tác tử mới đọc bản nháp, phép đo và trang thật, không chạy gì. Các chỗ vá dưới đây chưa chạy lại: chờ lượt máy.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals E11 của `du-lieu-thu` | Phép đo đọc từ điển nhãn mà vùng tệp không khai từ điển | Đổi tên nút rồi ghim lại: E11 không chạy, giữ kết quả đạt cũ | Khai thêm tệp | fixed: thêm từ điển vào vùng tệp, E2 cho đúng thay đổi ấy |
| P1 | rang E2 | Dòng thêm vào phép đo gần như không bị xét | Bọc phép kiểm cũ cho khỏi chạy, hay định nghĩa lại lệnh báo đỏ, mà E2 vẫn xanh | Kê đúng từng dòng thêm | fixed: danh sách dòng thêm theo thứ tự ở `rang/dong-them.txt`, hai ca sai mới |
| P1 | rang E3 | Chỉ hỏi commit ghim có câu in cuối không | Sửa phép đo sau khi ghim mà E3 vẫn xanh | So từng chữ hai tệp | fixed: so tệp đo và tệp tiêu chí ở commit ghim với hôm nay, sáu lần ghim sai viết sẵn |
| P1 | sua-sau-ky.md | Nói nhẹ đi: AC-10 bắt buộc mục 18b nêu PR nó chờ, không chỉ cho phép | Người ký không biết một vế đã ký hết hiệu lực | Nói thẳng | fixed: ghi ở `sua-sau-ky.md`, ở Context, và báo cho hội đồng |
| P2 | chay.sh | Tên nút bị rút ngắn vẫn khớp; lối thừa không bị thấy | «Xoá tên và số» đổi thành «Xoá tên» mà vẫn xanh | So trọn danh sách lối | fixed: so đúng hai lối, hai trang sai mới |
| P2 | chay.sh | Chỉ cần có chữ «Trưởng nhóm» trên dòng vai | Giao cho Đầu chủ mà nhắc Trưởng nhóm vẫn xanh | Đòi vai đứng đầu dòng | fixed: một trang sai mới |
| P2 | rang E2 sau khi gộp | Chỉ tìm câu in cuối | Xoá một phép kiểm mà vẫn báo «còn nguyên» | Tìm từng dòng | fixed: đòi đủ các dòng đo của mục 14, và lời in nói đúng thế |
