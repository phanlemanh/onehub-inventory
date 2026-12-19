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

| Sev | Artifact | Thiếu gì | Xử lý |
| --- | --- | --- | --- |
| P0 | decisions.jsonl (d-…-3) | Dòng `muc-tieu` trích dòng cấm sửa `.github/workflows/` — câu ấy không quyết việc ghim bằng thẻ thay vì mã commit. | Tách thành hai dòng thay thế: ghim bằng thẻ (`muc-tieu`, trích hồ sơ đã ký `nang-kit-3-9-0`) và KIT_TAG qua bản vá (`mot-loi`). Dòng -3 và dòng nháp -15 bị thay. |
| P0 | decisions.jsonl (d-…-8), AC-6 | Lối chết «không chạy được acceptance-verify.js ngoài Workflow» không chết; đo riêng s4-args bỏ sót lỗi điều kiện trong khối bọc. | AC-6 thêm vế: khối `MAY-PHU-S4` của `acceptance-verify.js` v3.10.0 chạy thật trong `node:vm` với args không có `mayPhuS4` — lệnh không bọc, không `may_chay`, ngoài khối không đổi; E6 thêm ba chiều đỏ. Dòng thay thế -17. |
| P1 | design, contract Notes | Không ghim nơi lượt chấm chạy; nếu G xếp vòng thành dãy thì E6 thoát 2 mọi lượt. | Notes ghi: đường nền trên Mini M6 ngoài khoá kit (lời G 19/12), lượt chấm do G xếp, phiên chấm không ghi danh dãy; E6 tự dừng thoát 2 nếu phiên thuộc dãy. |
| P1 | evals E5, E11, Coverage | Ma trận 22 tệp chỉ nằm trong `rang/matrix.mjs` chưa viết; người ký không thấy tệp nào có hàng Coverage. | Contract thêm bảng «Ma trận tệp đổi» đủ 22 tệp, mỗi tệp một tiêu chí hay lý do; E11 thêm hai bài: ma trận = git diff thật, và mỗi tệp đúng một hàng bảng (chiều đỏ thiếu/thừa hàng). |
| P1 | AC-5, d-6 | «Lõi trùng byte» không chứng cổng chỉ đọc tệp trong lõi; cổng có thể đọc tệp đã đổi ở plugin khác. | AC-5 thêm vế khép kín; eval mới E12 `gate-closure.mjs` chạy cổng và thẻ bằng ba bản kit (v3.9.0 trọn, v3.10.0 trọn, v3.10.0 chỉ còn lõi), đòi cùng lời phán và thẻ trùng byte; chiều đỏ gồm bản chép đọc `../dispatch/scripts/hinh-dang.mjs`. |
