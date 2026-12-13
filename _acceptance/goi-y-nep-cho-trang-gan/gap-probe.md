---
slug: goi-y-nep-cho-trang-gan
at: 2026-12-13T05:05:00Z
verdict: findings
p0: 0
p1: 1
p2: 3
claims_input: ok
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | E3 chỉ đếm lượt đỏ của bản main, không ghim lý do đỏ | Ở mức chậm 6 lần bản main đỏ vì goto hay chờ cột mở hết giờ; E3 vẫn báo tái hiện lỗi dù thứ tái hiện không phải cuộc đua rê chuột | Mỗi lượt đỏ phải là phép chờ 5 giây cho gợi ý; đỏ lạ khác 0 thì thoát 1 | fixed: chay.sh E3 đếm dòng Locator của gợi ý trong nhật ký, in số đỏ lạ, thoát 1 khi khác 0; nhật ký lượt máy 13/12 (CPU ×4) có 8 đỏ, 8 dòng gợi ý, 0 đỏ lạ |
| P2 | evals | E2 không có chiều đỏ cho dòng mã kèm chú thích cuối dòng | test.slow(); // x lọt qua như chú thích, AC-2 xanh sai | Chiều đỏ 3 với thông điệp ghim; chú thích chỉ là dòng bắt đầu bằng // | fixed: thêm chiều đỏ 3, đã chạy đỏ đúng; kiem-diff vốn chỉ nhận dòng bắt đầu bằng // |
| P2 | evals | Mốc d74769a0 ghim cứng, chỉ kiểm là tổ tiên của HEAD | Main đổi tệp spec trước khi gộp, diff của E2 kéo dòng của PR khác, bản main của E3 không còn là bản đang chạy | Thoát 2 mốc cũ khi lịch sử tệp từ mốc tới main không rỗng | fixed: chay.sh thoát 2 «mốc cũ, cần ghim lại» |
| P2 | contract | Notes khẳng định hồ sơ cot-thu-hai-chi-noi-chon không hoá cũ mà không có số lượt và điều kiện chạy lại | Lấy main về xong lưới báo hoá cũ lúc gộp, hàng bị chặn, chưa có dòng sổ | Ghi số lượt, kết quả, điều kiện chạy lại | fixed: Notes ghi hai lượt lưới ngày 13/12 đều OK PASS, chạy lại sau mỗi lần lấy main, báo hoá cũ thì ghi dòng sổ |
