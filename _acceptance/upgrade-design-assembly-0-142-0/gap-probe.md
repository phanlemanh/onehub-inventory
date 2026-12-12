---
slug: upgrade-design-assembly-0-142-0
at: 2026-12-12T09:20:00Z
verdict: findings
p0: 0
p1: 3
p2: 2
claims_input: ok
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | AC-6 hứa ba luật từ chối, nhưng E11 chỉ làm yếu công cụ cho một luật; câu thử viết tay không ghim thông điệp của luật nó phạm. | Câu thử bị từ chối vì lý do khác, hoặc công cụ nhận câu thiếu ảnh màn hiện tại mà E10, E11 vẫn xanh. | Ghim từng thông điệp từ chối; một ca đỏ làm yếu công cụ cho mỗi luật; câu đối chứng chỉ khác một khoá. | fixed: phép đo so đúng từng thông điệp (mỗi câu thử chỉ khác câu được nhận một khoá); E11 thêm hai ca làm yếu công cụ (không ảnh màn hiện tại, trang thử không ảnh), đủ ba luật; expected E10, E11 ghim thông điệp |
| P1 | contract | AC-4 chỉ đọc entry đầu của sổ phát hành, không đo quan hệ «sổ cũ còn nguyên dưới entry mới». | Upgrade cắt mất entry cũ mà E6, E12 vẫn xanh. | Bỏ entry mới đi thì còn đúng sổ của f1a80b3e; ca đỏ xoá entry cũ. | fixed: AC-4 và E6 đo sổ HEAD bỏ entry đầu bằng đúng từng byte sổ của f1a80b3e; E7 thêm ca «sổ mất entry 0.140.2» đỏ với thông điệp ghim |
| P1 | design | Dòng bỏ coverage-scan trích hợp đồng của vòng khác làm căn cứ; bảng Coverage kê dữ liệu waiting.mjs đọc chứ không kê bên gọi nó. | Một bên gọi waiting.mjs đổi hành vi với khoá mới mà không AC nào đo. | Kê bên gọi waiting.mjs ở Coverage, mỗi bên kèm AC; hoặc đổi căn cứ thành câu cho người. | fixed: Coverage kê mười bên gọi tìm bằng import (answers, owner-calls đọc dấu → AC-6; check → AC-1, AC-2, AC-6; bảy bên dùng phần không đổi); căn cứ dòng sổ đổi sang một-lối nêu vì sao quét hình thái không thêm trục |
| P2 | evals | Chỉ đo nửa «câu cũ giữ dấu», không đo nửa «câu có ảnh thì ảnh vào dấu». | Công cụ bỏ ảnh khỏi dấu; ảnh bị thay sau khi chủ kho trả lời mà câu trả lời vẫn được coi còn hiệu lực. | Cặp câu chỉ khác một ảnh cho hai dấu khác; ca đỏ công cụ bỏ khoá mới khỏi dấu. | fixed: E10 đo hai câu chỉ khác một ảnh có hai dấu khác nhau; E11 thêm ca «công cụ bỏ khoá mới khỏi mọi dấu» đỏ với thông điệp ghim |
| P2 | contract | Dòng Coverage «Job quick của CI» không có AC nào. | Chấm ở X, CI xanh trên Y, không ai đối chiếu. | Bỏ khỏi Coverage, ghi vào Notes. | fixed: dòng chuyển sang Notes, nói lưới trước-gộp đối chiếu verified_commit với đầu nhánh |
