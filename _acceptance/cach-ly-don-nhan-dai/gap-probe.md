---
slug: cach-ly-don-nhan-dai
at: 2026-12-14T14:33:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng d-…-3 (nhãn dài mang dấu `t<pid>`) ghi căn cứ mục-tiêu bằng câu trích chỉ kể sự cố, không quyết; lối giữ nhãn cố định và chụp danh sách trong ca chưa bị loại có lý do. Dòng d-…-7 cùng dáng: câu trích chỉ là chú thích tiền lệ. Cùng mẫu [vong-doi-them-do-he-thong#F1] [ghep-cot-noi-ro-ly-do-chan#F2]. | Cổng Phạm vi duyệt việc đổi nhãn như mục tiêu buộc, không thấy giá: câu expected E2 của hồ sơ đã ký migrate-doc-so-duoi-tai lệch chữ. | Dòng S1 mới mang supersedes cho d-…-3 và d-…-7, căn cứ một-lối với lối chết có tên. | fixed: d-…-11 thay d-…-3 (nhãn cố định thì hai tiến trình dùng chung một cơ sở nhãn dài, và fresh_db của lượt sau xoá cơ sở sót cùng tên của lượt khác); d-…-13 thay d-…-7. Giá lệch chữ ghi ở cost_if_wrong và Out of scope. |
| P0 | design | Dòng d-…-5 (chỉ xoá cơ sở của chính bài) ghi mục-tiêu bằng câu chỉ nói về cơ sở đang có phiên; lời C-20 «afterAll dọn theo tiền tố nhãn dài» đọc được là dọn cả cơ sở sót không phiên của lượt khác. | Cổng duyệt bản hẹp; lần sau một bộ chạy đời cũ lại để sót `cach_ly_` + 55 `a` và giám sát lại xoá tay. | Dòng S1 mới mang supersedes d-…-5, hoặc câu hỏi tới giám sát. | fixed: d-…-12 thay d-…-5, căn cứ một-lối — «không phiên» không chứng cơ sở đã bị bỏ (lượt khác ở giữa hai lệnh psql không có phiên), đúng lý do fresh_db chỉ xoá tên của chính lượt. afterAll vẫn dọn mọi tên nhãn dài của chính tệp (chúng mang dấu `t<pid>`). Bộ chạy hiện tại từ chối tên quá 63 ký tự nên không sinh thêm cơ sở sót dáng ấy. |
| P1 | evals | E3 chỉ đo `isOwn` đứng riêng; không eval nào đo lần dọn thật chọn tên qua nó thay cho `LIKE`; phép kiểm «cơ sở đặt sẵn còn» của E1 không có chiều đỏ. | Bản cài thêm `isOwn` mà `afterAll` vẫn lọc bằng `LIKE`: E1–E4 xanh, bài vẫn xoá cơ sở `cach_ly_t1234_lanh` của tiến trình khác. | Ca `ten-cua-minh` chạy chính hàm chọn tên của lần dọn; E1 thêm chiều đỏ trên cùng cơ sở đặt sẵn. | fixed: một hàm `ownNames` là đường chọn tên duy nhất của `dropOwn`; ca `ten-cua-minh` (E3) đo đúng hàm ấy. E1 thêm chiều đỏ 2: bản sao với `ownNames` chọn mọi tên có tiền tố → cơ sở đặt sẵn mất, lời ghim `chay.sh E1: bản phá 2 xoá cơ sở không phải của nó — đúng chiều đỏ`. |
| P1 | evals | E2 và lượt dọn sau chiều đỏ E4 coi mọi tên `cach_ly_%` mới trên làn là của bài rồi xoá; làn mặc định `b14`/`5589` là làn đang dùng của dãy C. | Một lượt khác tạo `cach_ly_…` trên cùng làn lúc chấm: E2 xanh đỏ giả, chiều đỏ đạt nhờ tên lạ, chay.sh xoá cơ sở đang chạy của lượt kia. | Dựng một làn riêng dùng rồi bỏ, bỏ mặc định `b14`. | fixed: mỗi eval dựng một Postgres dùng-rồi-bỏ (container `onehub-inventory-db-cldn<pid>`, cổng do Docker cấp, gỡ khi thoát), bỏ `PSQL`/`TEST_ADMIN_URL` của người gọi; dòng sổ d-…-14. |
| P1 | evals | Chiều đỏ E2 chỉ đòi «ít nhất một tên mới» trong khi AC-2 kê ba loại cơ sở; bước kiểm lần thay của bộ chạy bản sao chỉ chứng chữ đổi. | Bộ chạy bản sao vẫn từ chối nhãn dài vì một giới hạn khác: không có cơ sở 63 ký tự nào, chiều xanh xanh rỗng cho đúng loại sự cố 08/12, chiều đỏ vẫn đạt nhờ cơ sở của bước không nhãn. | Chiều đỏ E2 kiểm từng dáng, ba phép kiểm cho ba phần tử. | fixed: chiều đỏ E2 đòi đủ ba dáng — `cach_ly_t<số>` + `a` dài đúng 63 ký tự, `cach_ly_t<số>` + `b` + `_`, `cach_ly_p<số>_` — thiếu dáng nào thì `chay.sh E2: chiều đỏ thiếu dáng <dáng>`. |
