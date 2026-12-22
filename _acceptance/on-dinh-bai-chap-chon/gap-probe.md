---
slug: on-dinh-bai-chap-chon
at: 2026-12-20T13:15:00Z
verdict: findings
p0: 1
p1: 3
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ d-4 ghi giá trị 60_000 của ca (b) là máy tự quyết (mot-loi), nhưng lối chết của nó chỉ loại việc nâng trần chung, không loại một giá trị khác. Cùng giá trị ấy cho (c) lại là Hỏi-1 | Chủ kho ký Hỏi-1 và tưởng đã chốt giờ chờ cho mọi chỗ; giờ chờ của (b) qua Cổng Phạm vi mà không ai quyết. E2 ghim cứng 60_000, nên (b) có thể lệch (c) mà không ai gọi tên | Tách d-4: mot-loi cho «riêng thay vì chung»; giá trị thành chi-nguoi, gộp vào Hỏi-1 cho cả (b) và (c); E2, E3 đọc giá trị từ gio-rieng.json | đã sửa: dòng sổ d-…-16 giữ «riêng thay vì chung» (mot-loi, thay d-…-4); d-…-17 đưa giá trị và ngưỡng vào Hỏi-1 cho cả (b) và (c) (thay d-…-6), với lối khác là 90_000; rang/gio-rieng.json mang gio_cho_ms và nguong_ms, kiem-gio và kiem-diff đọc từ đó |
| P1 | evals | E5 không có đối chứng dương: chưa gì chứng tỏ ca :541 đỏ được trên main. Thử ngược lại đặt ở mini trống, nơi lỗi ít hiện | Main cũng xanh 20/20; E5 xanh trên nhánh mà không phân biệt có sửa hay không | Thêm chiều đỏ có ép điều kiện (làm chậm trang); nếu không, hợp đồng ghi AC-5 chỉ là thông tin, không phải bằng chứng của bản sửa | đã sửa theo lối hai của thước đo: AC-5 và design ghi rõ thử ngược là phép canh hồi quy, không phải bằng chứng của bản sửa; bằng chứng cho cả lớp là E4, vì chiều đỏ của nó gọi tên đúng 21 chỗ trên main. Không dựng chiều đỏ ép chậm: việc ấy cần viết thêm một bộ khung làm chậm luồng truyền, ngoài phạm vi một PR làm vững bài kiểm |
| P1 | evals | E4 không viết trước đủ ma trận động từ chuyển trang (thiếu tap, dblclick, keyboard.press Enter, check, selectOption) và các dạng đọc ngoài lớp | Ca điện thoại gọi tap() rồi đọc h1; phép quét đi ngược vượt qua tap và tính lần đọc là đã chờ | Viết trước ma trận động từ × dạng đọc; mỗi động từ một bản sao phá, phải thoát 1 | đã sửa: design có ma trận 13 bước chuyển trang × dạng đọc, viết trước; kiem-h1 nhận cả 13 bước; E4 có 13 bản sao phá, mỗi bản đỏ đúng dòng, và một bản đối chứng xanh |
| P1 | evals | E1 so với a-377.txt chép tay, không lấy từ #377 lúc chạy | #377 đổi sau 20/12; E1 vẫn xanh; tới lúc gộp thì hai nhánh xung đột | E1 lấy bốn dòng từ đầu nhánh của #377 lúc chạy; a-377.txt chỉ để đối chiếu, khác thì thoát 1 | đã sửa: chay.sh E1 lấy đầu nhánh #377 lúc chạy (git fetch origin pull/377/head); kiem-a so với tệp ấy và in sha. a-377.txt khác nguồn thì thoát 1 với «a-377.txt cũ hơn #377 <sha>» (chiều đỏ 2) |
| P2 | evals | Vế «số đo trước và sau, ba lượt xen kẽ, cùng máy» của AC-6 không eval nào đo | Có người bỏ lượt đo lại, hay đo trên Studio khi máy bận; E6 vẫn xanh | E6 đọc so-do: đủ 3 + 3 lượt mỗi ca, xen kẽ, cùng máy; thiếu thì thoát 1 với «thiếu số đo xen kẽ: <ca>» | đã sửa: rang/kiem-xen-ke.mjs trong E6 đọc so-do/xen-ke.json, đòi 3 + 3 lượt xen kẽ, cùng máy, có ghi tải, cho 11 ca; chiều đỏ bỏ một lượt sau thì thoát 1 với «thiếu số đo xen kẽ: <ca>» |
