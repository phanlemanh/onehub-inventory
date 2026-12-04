---
slug: wiki-index-member-owner
at: 2026-12-04T02:05:00Z
verdict: findings
p0: 1
p1: 2
p2: 3
---

# Phản biện context sạch

Một tác tử mới, chỉ đọc, xem tài liệu thiết kế, hợp đồng, evals, sổ quyết định, các phép đo dưới `rang/` và bài học của
hồ sơ trước. Cột «Xử lý» ghi việc hồ sơ đã làm sau phản biện, trước Cổng 1.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Câu trích AGENTS.md chỉ cấm sửa tay tệp vẽ, không chọn giữa bỏ hẳn trần và đặt trần cho phần người viết `wiki/index.head.md` (17 dòng, tự hứa «under ~60 lines») | Máy tự bỏ trần cho trang agent đọc đầu tiên; Cổng Phạm vi thấy đó là việc đã quyết | Câu hỏi cho người, nêu ba lối | human-gate1: thành Hỏi-1 (dòng `chi-nguoi` mới `supersedes` dòng cũ), ba lối và giá ở design doc; hợp đồng soạn theo khuyến nghị (a) trần 80 dòng cho `wiki/index.head.md`. Ca phá tương ứng ở `two-way.mjs` đỏ tới khi mã của S3 có |
| P1 | evals | Bản sao không có `.git`, nên chiều «mục lục viết tay vẫn bị báo» chỉ đi nhánh ngoài-git của `shape_of`; nhánh `is_tracked` trong git không phép đo nào chạm | Một lần sửa `is_tracked` làm mục lục viết tay trong git bị xếp nhầm là bản vẽ, mọi phép đo vẫn xanh | Ca đỏ trên bản sao `git init` có mục lục viết tay đã `git add` | Đã sửa: ca phá mới ở `two-way.mjs` (qua, đúng thông điệp ghim); AC-2 và E2 đòi cả hai nhánh; bài vitest thêm ca ấy ở S3 |
| P1 | contract | AC-4 và E4 dựa trên tiền đề sai (Member là dòng theo sàn, `companyId` bắt buộc; SP-1 không miễn `identity`) và ghi sẵn đáp án trong câu hỏi | Người chấm bị neo vào đáp án, gate duyệt lý lẽ sai | Câu hỏi trung lập; thêm `Member.yaml` và quyết định 0022 vào inputs; bỏ câu SP-1 | Đã sửa: AC-4 và E4 viết lại trung lập, người chấm tự kết luận chủ của `Member`; inputs thêm `Member.yaml`, 0022 và trang quyết định mới; câu SP-1 bỏ khỏi design doc |
| P2 | contract | Đầu `architecture/modules.yaml` đòi ghi mọi lần đổi vào `wiki/decisions/`; PR không có trang quyết định | Đổi chủ thực thể không có bản ghi vì sao | Trang quyết định mới, hoặc dòng sổ trích 0022 | Đã sửa: dòng sổ mới (căn cứ trỏ đầu `modules.yaml`); trang `wiki/decisions/0062-member-thuoc-identity.md` viết ở S3, E4 chấm nó |
| P2 | contract | `tools/wiki_lint.py` là tệp của kit repo-setup 0.11.0; bản sửa cục bộ sẽ bị lần nâng kit ghi đè | Cảnh báo quay lại sau lần nâng kit | Ghi Notes hoặc dòng sổ | Đã sửa: Known limits (2) và một dòng sổ |
| P2 | evals | `owner-of-member` chỉ kiểm `members.ts` có tồn tại; thiếu `Member` thì vỡ TypeError; đầu `two-way.mjs` ghi sai mã eval; AC-6 hứa cho mọi phép đo | Một `members.ts` rỗng vẫn qua E3 | Sửa chữ và phép đo | Đã sửa: phép đo đòi `members.ts` đọc `company_members` (ca phá mới), chặn trường hợp thiếu `Member`, đầu tệp ghi E6 (AC-6), AC-3 và AC-6 viết lại cho khớp phần đo |
