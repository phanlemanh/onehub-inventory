---
slug: declare-design-assembly-plugin
at: 2026-12-02T04:00:00Z
verdict: findings
p0: 0
p1: 2
p2: 3
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | Không phép đo nào nhìn từ phía Claude Code: tên design-assembly@design-assembly có khớp manifest chợ và plugin, kho nguồn có tải được không | Kho nguồn riêng tư hay manifest gọi tên khác thì người trong đội không có plugin mà E2, E3 vẫn xanh | Đối chiếu tên với manifest đã cài, có ca đỏ; đọc độ hiển thị kho nguồn | fixed: phép đo settings đối chiếu tên với manifest chợ và plugin đã cài, thêm ca đỏ manifest gọi tên khác; độ hiển thị đọc một lần qua API (công khai) ghi ở Notes, không thành eval vì cần mạng |
| P1 | evals | E3 không có ca đỏ cho móc đổi và cho mục cũ của khoá chợ bị sửa | init ghi lại khoá chợ làm mất ref v3.3.0 của delivery-loop mà E2, E3 vẫn xanh | Thêm hai ca đỏ có ghim thông điệp | fixed: thêm ca «a hook changed» → settings: hooks changed và ca «the ref of delivery-loop dropped» → settings: extraKnownMarketplaces changed beyond the marketplace |
| P2 | evals | Thông điệp đỏ của E7 chỉ ghim .claude/settings.json | init ghi lại sổ quyết định mà E6 vẫn xanh | Ghim đủ ba nơi; thêm ca chỉ khôi phục sổ | fixed: ghim đủ ba nơi; thêm ca «only the ledger taken back to main», đỏ vì init mở lại câu repo-declares trên hàng chờ (hành vi thật của init, ghim nguyên văn) |
| P2 | contract | Dòng Coverage «Job quick của CI» không có tiêu chí | make check xanh ở bản chép mà CI trên HEAD đỏ | Thêm điều kiện CI success trên SHA đã chấm | rejected: bước PR sẵn sàng của vòng đẩy nhánh trước Cổng Bằng chứng và chỉ trình khi CI của đúng đầu nhánh đã xanh; người gộp gộp khi CI xanh — CI là chốt độc lập, không thành eval |
| P2 | evals | E5 không có ca đỏ sửa một dòng cũ của sổ | init sửa ghi chú một dòng cũ mà E4, E5 vẫn xanh | Thêm ca đỏ sửa note một dòng có sẵn | fixed: thêm ca «an old row changed» (ghi chú của structure-first) → ledger: design/decisions.yaml changes a line it had at 47a61c12 |
