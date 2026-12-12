---
slug: e2e-main-het-gio
at: 2026-12-11T23:55:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design (sổ d-…-4) | Dòng bỏ coverage-scan ghi căn cứ một-lối, nhưng câu ấy kê ba trục (màn × vai × khổ). Chính cost_if_wrong của dòng nhận còn trục chưa quét: mẫu chỉ có 2 lượt job, và máy job chậm hơn. Lối khác không chết, chỉ đắt hơn. Tương tự [nap-tep-doc-dung-hinh-dang#F2] và [upgrade-design-assembly-0-140-2#F1]. | Cổng duyệt câu «không còn lượt nào quá 20 s giữ 30 s» như độ phủ đã đủ. Rồi một lượt 17–19 s vượt 30 s ở lượt job thứ ba, và main đỏ lại sau #217. | Dòng S1 mới thay d-4, nguồn chỉ-người (Hỏi-3). Coverage nêu lượt 30 s chậm nhất và biên của nó. | human-gate1: d-…-11 thay d-…-4, thành Hỏi-3 (khuyên nhận mẫu hai lượt job, biên 12,7 s). Coverage của contract và design nêu today × khach · 1440 17,3 s. |
| P0 | design (sổ d-…-6) | Dòng không ghim lại hai hồ sơ dựa vào luật 31, nhưng luật 31 bắt hỏi giám sát chứ không cấm, nên lối ghim lại trong hàng vẫn sống. | Cổng duyệt việc «không ghim lại» như máy buộc phải làm. Sau gộp, may-giu-nut mang bằng chứng của bản mã trước, và không ai cân giá ấy. | Đổi thành câu cho người, có khuyến nghị và giá. | human-gate1: d-…-12 thay d-…-6, thành Hỏi-4 (khuyên để cho chiến dịch ghim lại riêng). |
| P1 | contract + evals (AC-2, Coverage, E2, E6) | AC-2 (27 lượt), E2 (đúng 27, chiều đỏ 19) và E6 đóng cứng đáp án khuyến nghị của Hỏi-1 và Hỏi-2 khi hai câu còn chờ người. Tương tự [can-cho-khop-muon-du-an#F2]. | Chủ kho chọn tách hàng ở Hỏi-1. S3 dựng 24 lượt, và E2 đỏ với 3 dòng «thừa 60 s», hoặc thợ làm theo hợp đồng trái lời chủ kho. | Ghi «theo khuyến nghị» và số cho từng tổ hợp đáp án. | fixed: AC-2 có bảng bốn tổ hợp (27/24/21/18, chiều đỏ 19/16/13/10) và luật sửa hồ sơ trước S3; E2 và E6 ghi phụ thuộc Hỏi-1, Hỏi-2. |
| P1 | evals (E2, E3) | AC-2 hứa tập khổ máy tính dựng từ sổ, nhưng E2 chỉ so với ảnh chụp 27 lượt của sổ hôm nay, nên lời hứa quan hệ không được đo. | Thợ kê tay 16 chuỗi. E2 và E3 vẫn xanh, và lần sau sổ thêm vai thì tập lệch mà không phép đo nào đỏ. | E2 chạy thêm với register giả thêm một vai. Tập phải tăng đúng số lượt ấy, chiều đỏ là bản kê tay. | fixed: E2 chạy lần hai với vai «VaiThu», đòi tăng đúng 4 lượt; chiều đỏ 3 là bản kê tay với thông điệp 'tập 60 s không đi theo sổ: thêm 1 vai, tăng 0 lượt'. |
| P1 | evals + contract (Coverage) | Coverage là quan hệ giữa nhật ký hai lượt job và tập 60 s, nhưng thước CE là bảng chép tay và không phép đo nào đọc lại số đo. Nhật ký của Actions còn hết hạn. | Bảng chép sót một lượt 31 s. E2 vẫn xanh, Cổng duyệt Coverage sai, và main còn đỏ sau #217. | Lưu số đo vào hồ sơ; E2 dựng tập lượt quá 20 s từ đó và đòi nằm trong tập 60 s. | fixed: so-do/luot-job-main.txt (160 số đo, 80 lượt); E2 đọc nó, in '80 lượt, 160 số đo', đỏ 'quá 20 s mà còn 30 s: <lượt>'; chiều đỏ 2 sửa today × khach · 1440 thành 31,0 s. |
