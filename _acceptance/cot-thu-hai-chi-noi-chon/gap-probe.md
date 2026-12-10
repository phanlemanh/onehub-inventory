---
slug: cot-thu-hai-chi-noi-chon
at: 2026-12-08T15:20:00Z
verdict: findings
p0: 1
p1: 4
p2: 0
---

# Phản biện context sạch — cot-thu-hai-chi-noi-chon

Một tác tử mới chỉ đọc design.md, contract.md, evals.yaml, decisions.jsonl, opportunity.md và tệp bài học xuyên hồ sơ.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ bỏ bản bấm thử là máy tự quyết, không có căn cứ, trong khi chấp nhận duyệt dáng bằng chữ là chuyện người duyệt; cột và nút gập (chỗ chủ kho chê) nằm ngoài vùng chồng với dãy A | Chủ kho ký Cổng Phạm vi không biết mình duyệt dáng chưa bấm thử; tới Cổng Bằng chứng mới thấy không vừa ý, mở lại S3 | Thành câu hỏi chỉ-người có khuyến nghị và lối khác | human-gate1: Hỏi-4 trong design.md và dòng sổ mới (supersedes dòng bỏ design-pass) |
| P1 | evals | E8 tin nhật ký đỏ có một dòng «1 failed»; L1 đỏ trước dừng ca nên L2 không bao giờ thấy đỏ; chỉ so một tệp với main | Bài đo L2 sai vẫn xanh trên main mà E8 vẫn qua; bản sửa nằm ở tệp khác mà E8 không thấy | L1, L2 hai ca riêng, đỏ đủ 4 ca với hai thông điệp ghim; diff src/ rỗng ở commit bài | fixed: E8 và chay.sh đòi «4 failed», hai thông điệp, diff src/ rỗng; giới hạn khai: không chạy lại bài ở commit cũ |
| P1 | evals | E2 đo «không tải lại» bằng số mục navigation (luôn 1 sau tải lại); lời hứa giữ góc nhìn đang mở không có bước đo | Thẻ dùng href tải lại trang mà E2 vẫn xanh; thẻ làm rơi ?view= không ai bắt | Dấu trên window trước và sau khi bấm; bước góc nhìn mở với chiều đỏ ghim | fixed: E2 dùng dấu window.__ia3 và thêm bước ?view= với 'chip <s> dropped the open view' |
| P1 | evals | Hỏi-1 không gắn vào phép đo; E5 xanh với cả hai câu trả lời | Chủ kho chọn nhãn kèm tên mà bản dựng chỉ hiện «Góc nhìn», E5 vẫn xanh | Hai nhánh viết sẵn như E7 với Hỏi-2 | fixed: E5 có hai nhánh nhãn, chạy nhánh chủ kho chọn, đỏ 'views button reads <a>, Hỏi-1 chose <b>' |
| P1 | evals | E9 chỉ đếm khối it()/test(), không đếm điều khẳng định | Giữ khối mà bỏ expect hay đổi thành .skip, E9 vẫn xanh | Đếm expect( và bắt .skip/.todo/.fixme/.only mới | fixed: E9 và chay.sh đếm expect(, đỏ khi giảm hay có skip mới |
