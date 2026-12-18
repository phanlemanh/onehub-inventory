---
slug: so-do-bo-nguoi-da-khoa
at: 2026-12-17T21:31:04Z
verdict: findings
p0: 1
p1: 2
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Sổ ghi máy quyết «người khoá sau kỳ vẫn là thành viên của kỳ ấy» bằng nguồn mục-tiêu, nhưng câu trích của hàng 20 chưa xét chuyện khoá và câu giao 20b («theo đúng định nghĩa thành viên đang dùng ở phần khác của kho») nghiêng lối kia | Chủ kho ký tưởng nghĩa đã duyệt từ hàng 20; AC-2 chốt 1 / 2 trong khi theo câu giao đáp án là 0 / 1 | Thành câu Hỏi cho chủ kho, hai lối kèm đáp án AC-2 của mỗi lối | human-gate1: Hỏi-1 (dòng sổ thay dòng 3), AC-2 ghi đáp án của cả hai lối |
| P1 | evals | Không ca nào có kỳ đã qua mà người bị khoá trong kỳ | Bản lọc chỉ khi DEN là hôm nay, hoặc so mốc khoá với lúc chạy lệnh, vẫn xanh E1 và E2 | Sàn E: khoá qua app.member_lock rồi dời mốc khoá về trước khi kỳ hết, DEN quá khứ, đáp án ghim và đối chứng bỏ lọc | fixed: AC-2 thêm sàn E, E2 ghim 0 / 1 và 'khoa trong ky phai bi bo' |
| P1 | evals | Không ca người thuộc hai sàn chỉ bị khoá ở một sàn | Phép nối khớp theo người mà quên sàn làm sai số sàn kia mà E1, E2 vẫn xanh | BA chưa khoá ở sàn B, có việc ở B; ghim A 1 / 4 và B 1 / 3 | fixed: AC-1 thêm sàn B, E1 ghim 1 / 3 |
| P2 | evals | Đáp án «khi bỏ lọc» viết tay thì vế đối chứng không bao giờ đỏ | Bản lọc không tác dụng vẫn qua vế đối chứng | Lấy đáp án bỏ lọc từ dữ liệu | fixed: đáp án bỏ lọc đếm thẳng từ dữ liệu mẫu bằng câu đọc riêng của bài (không qua mã của lệnh) |
| P2 | evals | Lời hứa «theo đúng định nghĩa của kho» là quan hệ, E1 chỉ đo số cố định | Bản lọc thêm điều kiện khác (theo vai, theo người) vẫn in đúng số trên thế giới mẫu | So mẫu số với tập thành viên theo định nghĩa của kho | fixed: E1 so mẫu số kỳ hôm nay của mọi sàn với số dòng company_members chưa khoá (định nghĩa 038), 'mau so lech dinh nghia thanh vien' |
