---
slug: ve-sinh-bai-do-va-luat-cham
at: 2026-11-29T02:40:00Z
verdict: findings
p0: 0
p1: 2
p2: 0
---
<!-- Một lượt phản biện cho cả hàng V lúc chưa tách (5 điểm). Sau khi tách hai lát (G-2911-7), lát này giữ hai điểm của nó;
ba điểm còn lại ở gap-probe.md của lát luat-cham-va-bai-do-hong. -->
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | Chính các phép của hàng dùng thước điểm rẽ nhánh (--base origin/main, origin/main...HEAD), và E1 đỏ khi «không trang nào mới» | Sau khi gộp, một PR khác chạm vùng; hồ sơ bị ghim lại; E1, E2, E13 đỏ vì main đã đi tiếp — đúng loại bài hỏng âm thầm hàng đi dọn | Neo khoảng commit cố định; đo trạng thái bất biến; ca chạy trên bản chép sau khi gộp | fixed: mọi phép so «điều PR đổi» đọc rang/khoang.txt (gốc cố định, đỉnh ghi bằng dòng sửa-sau-ký khi gộp); E1, E2 đo trạng thái trên cây; AC-10 và E10 quét rang/ của lát và chạy E1, E3, E5 trên bản chép có commit sau đỉnh (E1, E2 kiểu trang wiki thuộc lát 2) |
| P1 | contract | AC-9 đòi dòng fix và «ghim riêng» cho cả hồ sơ của (d), trong khi tập miễn phí đo chỉ với dòng paths; AC-13 chỉ miễn hồ sơ của AC-3 | Dòng sổ làm 11 hồ sơ miễn phí cũ, hay E9 đỏ «thiếu dòng sổ»; hồ sơ vừa ở (c) vừa ở tập miễn phí bị E13 bắt | Chốt phạm vi từng luật cho (b)(c) và (d); E13 miễn hồ sơ của (b)(c) | fixed (sau khi tách lát): AC-1 đòi dòng sổ fix và ghim riêng cho hai hồ sơ của (b); AC-5 đòi dòng sổ fix cho hồ sơ của (d) mà không ghim, vì cổng của kit bỏ mọi tệp dưới _acceptance khỏi danh sách tệp đổi (đo 28/11), nên dòng sổ không làm cũ ; AC-5 chỉ áp hồ sơ chỉ được khai vùng; tập miễn phí tính trên cây của chính PR |
