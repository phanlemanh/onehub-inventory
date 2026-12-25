---
slug: roi-ho-so-doc-mot-lan
at: 2026-12-24T16:04:16Z
verdict: findings
p0: 0
p1: 3
p2: 5
---

# Phản biện context sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | rang/ham.mjs | Chỉ nhận ra «đã vào main» khi HEAD nằm trên main; nhánh cắt sau đó bị đọc sai | Hàng sau sửa khung hồ sơ rồi ghim lại: bản mới bị lấy làm «bản cũ», E1 và E3 đỏ mà không có lỗi | Quyết theo nội dung hàm ở gốc nhánh | fixed: baseRev đọc hàm ở gốc nhánh, đã đọc bằng page.evaluate thì lấy cha của commit sửa |
| P1 | contract, thẻ, chay.sh E1 | «200 lượt trên màn thật» đếm cả 40 lượt của một ca không mở trang | Hàm hỏng mà 40 lượt vẫn xanh; chủ kho duyệt một con số quá thật | Đếm đúng lượt có mở trang | fixed: bỏ ca ấy khỏi phép đếm, ghim 160 passed; nêu rõ sáu lối ở 1440, hai lối ở 360 |
| P1 | evals E2, contract AC-2 | Hứa «đúng hạn chờ» mà chỉ ghim «Received: false» | Ai đổi hạn chờ chung thì E2 vẫn đạt | Ghim cả câu hết giờ 5000 ms | fixed: E2 đòi đủ ba câu |
| P2 | chay.sh, evals E3 | E2 để tệp chép trong tests/e2e; E3 đọc danh sách tệp mà không khai chạy riêng | E3 đỏ oan khi chạy cùng lúc E2; tệp chép còn lại nếu E2 bị giết cứng | Chạy riêng, xoá tệp chép cũ trước mọi lệnh | fixed: E3 chay_rieng, chay.sh xoá tệp chép ở đầu |
| P2 | contract AC-1, evals E1 | Lời văn nói khung bị gỡ sau «lần đọc đầu», bàn đo gỡ sau isHidden | Làm đúng câu chữ thì hàm cũ không treo | Sửa câu cho khớp | fixed: nêu đúng khoảng hở giữa isHidden và getAttribute |
| P2 | tests/e2e/sua-ca-ho-so.spec.ts | Hai khung cùng lúc: hàm cũ báo lỗi, hàm mới bỏ qua | Sản phẩm lỡ vẽ hai khung thì bài mới xanh | Báo lỗi như hàm cũ | fixed: hàm ném lỗi khi một slot có hai phần tử, thêm ca đo |
| P2 | rang/doc-mot-lan.pw.ts | Thiếu hai trạng thái đang đóng có thật ở điện thoại và máy tính | Ai coi «khung không mã» là còn mở thì bàn đo không bắt | Thêm hai ca | fixed: mười trạng thái, 14 ca |
| P2 | rang/kiem-ham.mjs | Khi đã vào main, E3 không đọc cây đang chấm; chiều đỏ có thể đạt sẵn | Ai thêm timeout vào hàm sau này thì E3 vẫn đạt | Luôn đọc thân hàm của cây; phá trên bản của commit sửa | fixed: đọc cả hai bản, in rõ commit đang so, phá trên chữ đọc vào |

Phiên phản biện chưa kiểm được con số «13 chỗ ở 8 tệp» vì máy quét chưa nằm trong hồ sơ; máy quét nay là `rang/quet-lop.mjs`.
