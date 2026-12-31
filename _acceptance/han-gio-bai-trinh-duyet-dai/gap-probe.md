---
slug: han-gio-bai-trinh-duyet-dai
at: 2026-12-31T01:08:32Z
verdict: findings
p0: 0
p1: 3
p2: 3
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | E1 không thấy chỗ nới thêm nằm sau commit mã đã ghim; dòng còn hay mất so theo chuỗi con. | Một commit sau thêm retries hay expect dài hơn, hoặc gộp main làm hạn của ket-ban về 180 giây: ba phép đo vẫn xanh. | So bảy tệp ở HEAD với commit đã ghim, theo cả dòng và số lần; chiều đỏ thử trên nội dung giả. | fixed: E1 đọc bảy tệp ở HEAD, thêm ba chiều đỏ (thử lại, expect dài hơn, hạn trả về cũ) |
| P1 | evals | Không phép đo nào chứng bản sửa phím Enter chịu được máy chậm. | Trả lại phím bấm cũ: E3 không đổi kết quả trên máy nhanh. | Phím thứ hai gửi muộn hơn 600 ms: bài cũ đỏ, bài mới xanh. | fixed: E3 chạy bài cũ và bài mới với phím muộn 700 ms; AC-3 nói điều ấy |
| P1 | evals | E2 nói «hạn của mọi bài» nhưng danh sách của Playwright không có hạn đặt trong thân bài. | Một bài đặt hạn trong thân theo CI vẫn qua E2; hai con số in ra sai nghĩa. | Sửa lời, và đọc hạn trong thân bài từ mã nguồn. | fixed: AC-2 và dòng in nói đúng phần đọc được; E2 đọc mã nguồn, không chỗ nào được hỏi CI |
| P2 | contract | Mặt trái nói thiếu các bài có hạn riêng và hạn 150 phút của việc CI. | Nhiều bài treo cùng lúc làm phần CI chạm hạn. | Ghi mức chậm thêm của từng dòng. | fixed: Notes nêu từng mức và thời gian của phần 1440-1 |
| P2 | contract | Hai chỗ nặng khác của ket-ban giữ hạn cũ mà hợp đồng không nêu. | Người duyệt tưởng cả tệp đã được nới. | Đọc thời gian ở lượt chậm. | fixed: OOS-2 nêu 32 trên 120 giây và 56 trên 180 giây |
| P2 | contract | Không gì trước khi gộp chứng được bộ kiểm hết đỏ vì máy GitHub chậm. | Ba phép đo xanh, gộp xong nhánh chính vẫn đỏ. | Lượt e2e đầu tiên trên nhánh chính. | fixed: Notes và Coverage nói rõ |
