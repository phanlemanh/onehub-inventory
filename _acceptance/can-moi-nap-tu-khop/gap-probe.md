---
slug: can-moi-nap-tu-khop
at: 2026-12-23T12:05:42Z
verdict: findings
p0: 1
p1: 4
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract, evals | Mốc so của AC-6 sai: cả hai lượt đều tốn tiền tra, nên hiệu số không thấy phần chậm thật. | Mã tra mỗi căn hai lần mà E6 vẫn xanh; chủ kho duyệt câu «không chậm quá mức đã báo» trong khi phép đo không thấy phần chậm ấy. | So với bản không có bước tự khớp, thêm lượt danh mục không có căn nào. | fixed: AC-6 và E6 so với bản không có bước tự khớp, ba kiểu danh mục. Đo lại thấy mã không có trong danh mục tốn 610 câu, nên thiết kế thêm một câu hỏi trước: dự án chưa có căn thấp tầng thì không tra. |
| P1 | contract, evals | AC-4 đòi trạng thái như chưa từng nạp ở cả ca tin đã sửa, trái với luật hoàn tác; ca hai lần nạp không nói hoàn tác lần nào. | Người sửa giá rồi hoàn tác: căn mất dự án và khớp mà chủ kho không được báo; bài chỉ hoàn tác lần sau nên không thấy lỗi ở lần tạo ra căn. | Tách kết quả từng ca; ca hai chạy cả hai chiều. | fixed: AC-4 ghi kết quả từng ca; E4 có bốn ca và hai chiều đỏ. |
| P1 | evals | E7 không đòi hai lần nạp hoàn tất hay có căn nào khớp. | Cả 40 căn nằm chờ mà E7 vẫn xanh. | Mỗi vòng đòi cả hai xong, 40 căn đều khớp, đúng một lần chào mở. | fixed: AC-7 và E7 đòi đúng một, hai bản phá mỗi bản một lời báo. |
| P1 | evals | E5 không ghim giá trị khác nhau; ca giá và ca loại hình không có chiều đỏ. | Mã ghi đè giá lúc khớp vẫn qua, người dùng mất giá đã sửa. | Ghim giá trị khác nhau từng đôi, thêm hai bản phá. | fixed: E5 ghim giá trị và có ba bản phá. |
| P1 | design, evals | Danh sách «Vừa học cho lần sau» chỉ đo trên tệp một lượt. | Tệp 450 dòng: căn khớp ở lượt đầu vẫn hiện là «Căn chờ khớp». | Thêm ca tệp ba lượt, so đúng tập mã còn chờ. | fixed: AC-1, E1 và design mục 3 nói cả tệp. |
