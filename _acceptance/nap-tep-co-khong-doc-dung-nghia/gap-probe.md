---
slug: nap-tep-co-khong-doc-dung-nghia
at: 2026-12-22T07:35:40Z
verdict: findings
p0: 1
p1: 4
p2: 0
claims_input: ok
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design, contract, evals | Cụm «đã» + chữ giao dịch không đứng đầu ô có nhiều đáp án trái nhau giữa AC-2, AC-3 và luật 3, 4 của thiết kế. | «có đã cọc» ở «Chính chủ»: thiết kế ra có + «cọc», AC-3 đòi trống + «đã cọc». «có, đã cọc»: AC-3 bỏ mất câu trả lời «có». Hỏi-2 không nói điều này cho người duyệt. | Nói rõ vị trí của cụm; E1e viết đủ giá trị, ghi chú, câu hỏi cho từng vị trí; chiều đỏ 'deal words cut'. | fixed: AC-3 chỉ áp cho ô mở đầu bằng cụm ấy và ghi đáp án khi cụm đứng sau câu trả lời; luật 3, 4 của thiết kế, E1e sửa theo; Hỏi-2 viết lại (dòng 9) |
| P1 | contract, evals | «N/A» kèm chữ khác không có đáp án. | «N/A chờ sổ» ra không + «A chờ sổ» vẫn qua E1c, đúng lỗi Ngoài-2 mà hàng này sửa. | Ghi đáp án; E1c so đúng giá trị và ghi chú. | fixed: AC-4 thêm vế «đứng đầu ô không bao giờ là từ phủ định»; E1c so ba ô |
| P1 | evals | Bộ đếm chữ E2 thiếu ngoại lệ cho ô «N/A» và cho từ cùng ý bị nuốt. | «đã có rồi» đỏ 'char lost' ở bản làm đúng; nới lúc chấm thì mất chữ «rồi» ở ô khác cũng xanh. | Khai đúng hai ngoại lệ, viết tay trong bài; ca đối chứng «có sổ rồi». | fixed: AC-7 và E2 khai hai ngoại lệ và ca đối chứng |
| P1 | contract, evals | AC-6 và E5 nói hai điều khác nhau về đáp án đã ký được đổi. | Một ô không thuộc AC nào bị đổi nhầm chỉ cần một dòng sổ là E5 xanh. | Liệt kê từng ô trước cổng; E5 so bằng nhau hai chiều. | fixed: hợp đồng có bảng bảy đáp án sẽ đổi; E5 so hai chiều (dòng 11) |
| P1 | decisions, contract, evals | Không phép đo nào nhìn bước «Giá trị và mã» với ô không có phần giá trị. Cùng dạng với [nap-tep-co-khong-giu-chu#F1]. | «N/A» hiện thành khung rỗng, hoặc người nạp không biết trường sẽ trống. | ui-check bốn ô và đối chứng dương. | fixed: thêm AC-9, E6 (ui-check) và E6b (bài màn); dòng 10 thay dòng 7 |
