---
slug: nang-kit-3-10-0
at: 2026-12-19T11:55:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

# Gap-probe — nang-kit-3-10-0

Một tác tử đọc tươi soi `contract.md`, `evals.yaml`, `decisions.jsonl` và design doc ở trạng thái nháp đầu. Cả năm mục đã
xử lý trong hồ sơ trước Cổng Phạm vi; không mục nào còn mở.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | decisions.jsonl (d-…-3) | Dòng `muc-tieu` trích dòng cấm sửa `.github/workflows/`; câu ấy không quyết việc ghim bằng thẻ thay vì mã commit. | Người duyệt tưởng mục tiêu đã quyết cách ghim, trong khi «thẻ thay vì mã commit» không có căn cứ nào trong sổ. | Tách dòng: KIT_TAG qua bản vá là `mot-loi`; ghim bằng thẻ trích câu thật sự quyết, không có thì thành câu `chi-nguoi`. | Hai dòng thay thế: ghim bằng thẻ (`muc-tieu`, trích hồ sơ đã ký `nang-kit-3-9-0`) và KIT_TAG qua bản vá (`mot-loi`); dòng -3 và dòng nháp -15 bị thay. |
| P0 | decisions.jsonl (d-…-8), AC-6 | Lối chết «không chạy được acceptance-verify.js ngoài Workflow» không chết; đo riêng s4-args bỏ sót lỗi điều kiện trong khối bọc. | Khối bọc của acceptance-verify.js v3.10.0 bọc suite cả khi vắng `mayPhuS4`; AC-6 vẫn xanh vì args trùng byte. | Thêm vế đo hành vi khối bọc khi vắng `mayPhuS4`, có chiều đỏ ghim thông điệp. | AC-6 thêm vế: khối `MAY-PHU-S4` v3.10.0 chạy thật trong `node:vm` với args không có `mayPhuS4` — lệnh không bọc, không `may_chay`, ngoài khối không đổi; E6 thêm ba chiều đỏ; dòng thay thế -17. |
| P1 | design, contract Notes | Không ghim nơi lượt chấm chạy. | G xếp vòng thành một dãy hay đưa lượt chấm sang khe phụ; E6 thoát 2 mọi lượt. | Ghi nơi E6 chạy, hoặc E6 tự dựng môi trường ngoài đợt. | Notes ghi: đường nền trên Mini M6 ngoài khoá kit (lời G 19/12), lượt chấm do G xếp, phiên chấm không ghi danh dãy; E6 tự dừng thoát 2 nếu phiên thuộc dãy. |
| P1 | evals E5, E11, Coverage | Ma trận 22 tệp chỉ nằm trong `rang/matrix.mjs` chưa viết; người ký không thấy tệp nào có hàng Coverage. | Một tệp đổi có bên đọc trong mọi phiên không có tiêu chí nào, E5 vẫn xanh. | Chép đủ 22 tệp vào hợp đồng, mỗi tệp một hàng; E11 kiểm mỗi tệp đúng một hàng. | Contract thêm bảng «Ma trận tệp đổi» đủ 22 tệp; E11 thêm hai bài: ma trận bằng git diff thật, và mỗi tệp đúng một hàng bảng (chiều đỏ thiếu/thừa hàng). |
| P1 | AC-5, d-6 | «Lõi trùng byte» không chứng cổng chỉ đọc tệp trong lõi. | Cổng đọc một tệp đã đổi ở plugin khác; lời phán trên hồ sơ cũ đổi mà AC-5 vẫn xanh. | Đòi mọi đường cổng mở nằm dưới lõi, có chiều đỏ. | AC-5 thêm vế khép kín; eval mới E12 `gate-closure.mjs` chạy cổng và thẻ bằng ba bản kit (v3.9.0 trọn, v3.10.0 trọn, v3.10.0 chỉ còn lõi), đòi cùng lời phán và thẻ trùng byte; chiều đỏ gồm bản chép đọc `../dispatch/scripts/hinh-dang.mjs`. |
