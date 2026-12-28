---
slug: nap-tep-giu-kin-chu-nha
at: 2026-12-24T09:54:31Z
verdict: findings
p0: 2
p1: 8
p2: 7
---

# Phản biện context sạch — nap-tep-giu-kin-chu-nha

Tác tử chung, context sạch, đọc design.md, contract.md, evals.yaml, decisions.jsonl, tệp bài học cũ, PRODUCT-INVARIANTS.md và mã của module nạp tệp. Chín dòng cuối là của
phiên soát của đợt, đọc hai lượt cùng ngày. Mọi mục đã xử trước thẻ.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | AC-1, design mục 2, E1 | Phép nháp sót khi thiếu đúng một khoảng trắng; E1 chỉ thử danh sách 31 cách. | «Sốđiện thoại», «Điện thoạichủ» lọt thành trường riêng mà mọi phép đo xanh. | Mọi cách bỏ khoảng trắng của từng tiêu đề. | fixed: đổi sang ranh giới âm tiết; E1 sinh hơn 3.000 lượt, ngoại lệ nêu đích danh |
| P1 | E2 | Chiều đỏ đòi phép cũ sót ở cả 17 ký tự; U+034F và U+FE0F thì không sót. | E2 đỏ trên mã đúng. | 15 ký tự sót, hai ký tự sót 0. | fixed: E2 ghi đúng 15 và 2 |
| P1 | AC-7, thiết kế mục 4 | Dán cả dòng vào bảng bị chặn ở sàn đã có trường riêng ấy. | Mọi dòng dán bị chặn, hộp dán không có nút bỏ cột. | Dán một khối phủ cột ấy. | fixed: thêm paste-add-plan.ts, AC-7, E7, E8 |
| P1 | AC-1, OOS-1 | Tiêu đề hai tầng làm mất phép giữ «Tên», «Họ tên». | «Thông tin chủ · Họ tên» thành trường riêng. | Trang có ô gộp đọc qua headersAt. | fixed: AC-5, E5 |
| P1 | E1 tới E6 | Bộ lọc tên không khớp ca nào thì vitest vẫn thoát 0. | Đổi tên ca thì phép đo xanh mà không chạy gì. | Đếm số ca đạt mang đúng tên. | fixed: mọi lệnh đi qua rang/chay.sh có đếm |
| P2 | Notes, Hỏi-2 | «Giáchủnhà» viết dính nay bị bỏ mà không nói; danh sách chặn oan thiếu. | Chủ kho duyệt mà không biết cột giá viết dính mất giá. | Câu ở Notes và Hỏi-2. | fixed: thêm hai câu; «HSDT», «CSĐT», «Chủnhận» hết bị chặn oan |
| P2 | Hỏi-1 | Gộp hai lối có giá khác nhau; số 2 trong 28 không có nguồn. | Chủ kho không thấy lối rẻ ở giữa. | Ba lối, nguồn số ở thiết kế mục 3. | fixed: tách a, b, c |
| P2 | AC-8, thiết kế mục 2 | Danh sách của phép che cho Claude không viết ra và chưa thử. | Bước làm phải tự đoán. | Danh sách và số thử. | fixed: ghi danh sách; thử trên tập, không cột nào thêm |
| P1 | AC-4, design mục 2 | Phiên soát: chữ số bị coi như khoảng trắng. | «Lô số 1 · DT», «S1 · DT» là diện tích mà bị bỏ; 44 trên 84 tên cột. | 84 tên cột có toà, lô hay số. | fixed: dãy số là vách ngăn; 84 tên vào AC-4 và E4, bỏ oan 0 |
| P1 | OOS-2 | Phiên soát: ba đường chỉ nhận ra bằng giá trị — cột không tên, khối dán vào cột khác, tên hay số trong cột khác. | Chủ kho tưởng hàng này che hết. | Câu ở phần không làm. | human-gate1: nêu ở OOS-2 và trên thẻ |
| P2 | AC-2, E2 | Phiên soát: mã _xHHHH_ của Excel chỉ xử một mã. | «Chủ_x000A_nhà», «Chủ_x200B_nhà» lọt. | Năm mã trong tiêu đề. | fixed: đổi mọi mã về ký tự nó thay |
| P2 | Notes, OOS-5 | Phiên soát: «S ĐT», cột chỉ ghi «ĐT», tên trường đặt lúc nạp. | Số điện thoại vẫn vào sàn. | Câu ở Notes. | human-gate1: ghi vào Notes, nêu trên thẻ; Hỏi-1 nói lối (c) bắt được «ĐT» |
| P0 | design mục 2, AC-4 | Phiên soát: phép tách âm tiết viết bằng biểu thức lặp lồng nhau. | Tiêu đề dính 119 ký tự giữ máy chủ và thẻ trình duyệt 95 giây; cửa nhận tới 200 ký tự. | Hạn thời gian ở 200 ký tự và ở 500 cột. | fixed: tách từng chữ một, chậm nhất 2,2 ms; hạn 100 ms và 2 giây vào AC-4, E4 |
| P1 | AC-5 | Phiên soát: tầng trên chỉ cần có chữ «chu». | «Ghi chú · Tên», «Chủ quyền · Số» bị bỏ oan, 14 trên 16 ca. | 16 tầng trên thường. | fixed: tầng trên phải đúng là chủ, chủ hộ, thông tin chủ; bỏ oan 0 |
| P1 | AC-5 | Phiên soát: cột dưới chỉ gồm tên và số. | «Thông tin chủ · ĐT», «Chủ · Di động» lọt. | Bảy tên cột dưới. | fixed: thêm họ, đt, di động, số máy |
| P2 | AC-4 | Phiên soát: «liên hệ» khớp trong «Liền hẻm». | Bốn tên cột nhà phố bị bỏ oan. | Bốn tên ấy trong tập 151. | fixed: phần dính bên phải theo luật âm tiết |
| P2 | Notes, OOS-3 | Phiên soát: phép cũ đã bỏ oan «Ghi chú nhà», «Số chủ quyền» mà hồ sơ không nói. | Người dùng mất cột mà chủ kho không biết. | Câu ở Notes. | human-gate1: ghi vào Notes và OOS-3, nêu trên thẻ |
