---
slug: siet-bai-kiem-hai-phan-tu
at: 2026-12-17T16:07:06Z
verdict: findings
p0: 2
p1: 21
p2: 19
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design, evals | Không ca nào thử khối ẩn tới sau bước chờ | Bước chờ qua ngay, khối tới sau, bài màn chậm vẫn đỏ oan | Ca «khối tới muộn» cho AC-6 | fixed: :282 chờ sự kiện load trước rồi mới chờ khối ẩn hết; AC-6 và E6 thử cả hai mốc. Các bài khác gọi page.goto mặc định nên khối đã tới hết trước khi đọc |
| P1 | evals | «Bản cũ đỏ» không kèm lý do đỏ | Đỏ vì lỗi nạp vẫn được tính | Ghim lý do | fixed: E1, E2, E4, E6 chỉ nhận đỏ đúng lý do; E4 xét riêng từng bài |
| P1 | contract, evals | AC-2 chỉ nói bài :349; lệnh quét không được ghi | Một chỗ đổi ngăn bị sót | Phép quét có ca đỏ | fixed: AC-2 gồm cả năm chỗ; Coverage ghi lệnh; E2 chạy lại lệnh |
| P1 | evals | Không phép đo nào chạy trọn các bài e2e-db dùng chung tệp | openTab làm hỏng bài khác mà không ai thấy | Chạy trọn ba tệp | fixed: make e2e không gồm e2e-db; E2 chạy trọn ba tệp, kể cả san-sang-ban.spec.ts |
| P1 | contract, evals | Ba bài khung chờ không có ca trùng thật | Sửa thành lọc lấy một khung mà vẫn xanh | Ca hai khung cho ba bài | fixed: AC-5, E5 |
| P1 | contract | AC-8 đòi 0 đỏ khi có bài chưa rõ nguyên nhân | «Xoá ảnh» đỏ thêm một lần thì hồ sơ trượt | Luật xử viết trước | rejected: một lối tha khai trước cho bài đỏ là nới phép đo (giám sát chốt 17/12); AC-8 đòi 0 đỏ, không ngoại lệ; frame.spec.ts:154 được đưa vào phạm vi |
| P1 | evals | E7 chỉ đếm expect và từ khoá | Khoảng đo 500 ms đổi thành 2 giây mà vẫn xanh | Danh sách dòng được sửa | fixed: AC-7, E7 đòi mọi dòng bị bỏ hay sửa có trong danh sách khai sẵn |
| P1 | contract | Tên hồ sơ hứa quá phạm vi | Người duyệt tưởng chiều bị cấm cũng được siết | Thu tên lại | fixed: tên và Out of scope nói rõ |
| P1 | design, contract | Không nêu hạn chờ của openTab | Hai lưới cùng hiện 4 giây mà bài xanh | Ghi hạn | fixed: hạn 5 giây; giới hạn ghi ở design và Out of scope |
| P1 | design, contract | Cách giữ ngăn chưa thử | Tiêu chí phải đổi giữa chừng | Thử trước | fixed một phần: đã đọc mã thư viện, bỏ hiệu ứng vô hạn vì thư viện không chờ nó; chưa chạy thử vì mã chỉ được viết sau khi duyệt |
| P1 | contract, evals | Bài quyền bản mới chỉ xanh một lượt | Đổi từ xanh oan sang đỏ oan | Lặp | fixed: 10 trên 10 lượt trọn bài |
| P1 | contract, evals | «30 trên 30» không có mốc bản cũ | Đọc nhầm thành bằng chứng hết đỏ oan | In cả hai số | fixed: E4 dùng mốc đo lại ở b2e1da01d, cùng máy, cùng lệnh; E6 in cả hai số và nói rõ khi không phân biệt được |
| P2 | evals | E8 không đòi 0 flaky, thiếu đường dẫn | Chạy lại che bài đỏ | Thêm | fixed |
| P2 | evals | E7 thiếu ca đỏ cho vài loại | Bộ quét trượt retries | Mỗi loại một ca | fixed |
| P2 | evals | Chú thích đầu tệp nói mọi phép đo so bản cũ | Người duyệt hiểu sai | Sửa câu | fixed |
| P2 | contract, evals | Hai tệp cùng tên, hai bản openTab | Chạy nhầm bài | Đường dẫn đầy đủ | fixed: một bản openTab ở tests/e2e/photo-tab.ts |
| P2 | contract, evals | «N trên 30 lần» không rõ đơn vị | Đếm nhầm | Định nghĩa | fixed: một lần là một lần đổi ngăn trên cùng trang |
| P2 | design, contract | Không nói bài báo gì khi khối ẩn không mất | Lại báo sai tên lỗi | Thông điệp riêng | fixed: «cho-tai: trang chua thay xong» |
| P2 | decisions | Dòng 4 trích câu không quyết được lựa chọn | Người duyệt tưởng đã có luật buộc | Trích câu khác | fixed: trỏ hàng CM-5 |
| P0 | evals | Lượt 2: E4 đòi bản cũ của cho-tai đỏ với câu mà bản cũ không in | Vật đúng mà E4 thoát 1 | Ghim đúng câu từng bài | fixed: cho-tai bản cũ ghim «khung cho khong hien» kèm số đếm 2 khung |
| P1 | evals | Lượt 2: Không chứng ngăn thật sự bị giữ | Ca đỏ chưa dựng được mà E2 vẫn đạt nhờ may | In số ms | fixed: E1, E2 thoát 1 khi ngăn còn dưới 700 ms |
| P1 | contract | Lượt 2: Notes ngầm cho chạy lại bài đỏ | «Xoá ảnh» đỏ một lần vẫn được tính đạt | Viết lại câu | fixed: đỏ một lần là lượt ấy trượt AC-8 |
| P1 | evals | Lượt 2: Danh sách dòng được sửa có thể chứa expect | Bỏ expect rồi khai luôn | Cấm và thêm ca đỏ | fixed: AC-7, E7 |
| P1 | design, contract | Lượt 2: Chờ load có làm mất điều :282 đang kiểm không | Tiêu đề đến muộn mà bài không thấy | Đọc mã | fixed: tiêu đề chỉ được vẽ sau 4 giây chậm, cùng phần cuối của trang |
| P1 | evals | Lượt 2: Tổng 10 giây không có phép đo | Trang mất 15 giây mà xanh | Ca giây thứ 12 | fixed: E6 |
| P1 | contract, evals | Lượt 2: Phép quét vướng chỗ thứ sáu và chỉ bắt một cách viết | E2 đỏ dù vật đúng, hoặc sót chỗ bấm | Nêu ngoại lệ, quét hai cách viết | fixed: Coverage, E2 |
| P1 | evals | Lượt 2: 145 ca không gắn với mini | Đo trên Studio mà báo đạt CM-5 | Kiểm tên máy | fixed: lượt chấm chạy ở Studio, nên số của mini được cất vào evidence và E4 kiểm |
| P1 | evals | Lượt 2: Khung hiện sớm chỉ thử ngoài khối ẩn | Khung ngoài hiện sớm trong lúc chờ mà lọt | Ba cảnh | fixed: E5; design đọc từng khung trong lúc chờ |
| P2 | evals | Lượt 2: Không liệt kê phép phá sẵn có | Một phép phá hỏng mà không ai thấy | Liệt kê | fixed: E5 nêu tên hai ca và chạy lại bài đơn vị |
| P2 | evals | Lượt 2: Chú thích thiếu E5; ba bài không ghim lý do | Đỏ vì bước chèn hỏng trang | Ghim | fixed: E5 |
| P2 | contract, evals | Lượt 2: Ca tới muộn áp cho bài nào | Hiểu sai phạm vi | Nêu rõ | fixed: :282, trước sự kiện load |
| P2 | evals | Lượt 2: Chưa thử đổi khoảng 600 ms | Bộ quét sót | Thêm ca | fixed: E7 |
| P2 | evals | Lượt 2: E8 thiếu src và commit main | Kết quả cũ vẫn được coi là mới | Thêm | fixed: E8 |
| P2 | decisions | Lượt 2: Câu trích không quyết việc gộp CM-5 | Tưởng lộ trình buộc gộp | Đổi nguồn | fixed: nêu vì sao lối tách không dùng được |
| P1 | contract, evals | Lượt 3: 800 ms không nói tính từ mốc nào | Khối giả mất trước khi tiêu đề thật tới, bản cũ không đỏ | Tính từ load hay từ lúc tiêu đề thật có mặt | fixed: AC-4, AC-6, E4, E6, design |
| P1 | design, contract | Lượt 3: Hạn chung 10 giây vướng luật cấm sửa expect | Làm đúng design thì E7 đỏ | Giữ nguyên câu, kiểm tổng ở ngoài | fixed: design |
| P2 | contract, evals | Lượt 3: Giây thứ 10 và 12 không có mốc | Bài xanh đúng mà E6 báo trượt | Nêu mốc | fixed: AC-6, E6 |
| P2 | design, evals | Lượt 3: Chờ khối ẩn không có hạn | Đặt hạn 60 giây là nới bài | 5 giây | fixed: design, AC-5, E5 |
| P2 | contract, evals | Lượt 3: 145 ca không khớp ba lần mỗi ca | Ghim 145 thì đỏ oan | Đếm theo mốc | fixed: AC-4, E4 |
| P2 | evals | Lượt 3: E8 không kiểm đã gộp main | Nhánh cũ vẫn đạt | Kiểm ở E7 | fixed: E7 |
| P2 | evals | Lượt 3: E5 cũng cần Postgres | Đỏ vì thiếu cơ sở dữ liệu | Ghi rõ | fixed: chú thích đầu evals.yaml |
| P2 | thẻ | Lượt 3: Câu về CM-2 hứa hơn; thiếu câu về ngăn khác | Duyệt vì hiểu sai | Sửa lời thẻ | fixed: card-plain.json |
