---
slug: upgrade-design-assembly-0-112-0
at: 2026-12-02T04:00:00Z
verdict: findings
p0: 3
p1: 1
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Dòng sổ khuôn đo (d-…-3) do máy quyết, câu trích lấy từ sổ hồ sơ 0.109.0 nên chỉ quyết cho vòng ấy, và dòng bỏ phép đo kiểm tra của plugin mà khuôn có [upgrade-design-assembly-0-109-0#F1] | Cổng Phạm vi duyệt bộ đo đã gọt như thể chủ kho đã chốt; cây công cụ lệch bản plugin thì không còn phép kiểm tra của plugin bắt | Thay bằng câu hỏi chỉ người có khuyến nghị, hoặc trích câu quyết được mọi lần nâng | fixed: thêm lại phép đo kiểm tra của plugin (AC-7, E12, E13); dòng mới thay d-…-3 thành câu hỏi chỉ người, khuyên giữ khuôn đủ, không đo bản sao nông → human-gate1 |
| P0 | contract | Dòng bỏ quét tiêu chí (d-…-4) căn cứ một-lối là vòng tròn; lối quét không chết, chỉ đắt hơn [dung-he-theo-figma#F2] | Có bên đọc ngoài hai tệp (lần nâng lucide-react sau này) mà bảng Coverage không kê | Đổi thành câu hỏi chỉ người, Coverage kê bên đọc lần nâng lucide-react | fixed: Coverage thêm bên đọc «lần nâng lucide-react sau này» trỏ AC-4; dòng mới thay d-…-4 thành câu hỏi chỉ người → human-gate1 |
| P0 | contract | Dòng không viết hai sổ (d-…-6) quyết cả phạm vi tương lai bằng một câu trích không chọn chỗ | Hai sổ bị khoá ngoài kho mãi mà chưa người nào chọn | Thu về vòng này hoặc tách thành câu hỏi | fixed: dòng mới thay d-…-6, chỉ quyết cho vòng này (một-lối: lệnh plugin không ghi được, viết tay bị cấm); việc dài hạn ghi Out of scope và vào danh sách chỗ hụt gửi về kho công cụ |
| P1 | evals | AC-6, E10 kê tệp đổi từ gốc ghim cứng 47a61c12 | Nhánh gộp main thì mọi tệp của main thành ngoài ma trận, E10 đỏ oan | Tính từ merge-base với origin/main, thêm ca nhánh đã gộp main vẫn xanh | fixed: do.mjs changes tính từ merge-base với origin/main; two-way thêm ca «main merged into the branch» xanh |
| P2 | evals | paths của E9, E11 chỉ ghi rang/** | Gộp main sửa design/theme.json mà E9 không bị coi là cũ | paths E9 gồm design/theme.json, tools/design-assembly/**; E11 là ** | fixed: paths E9 thêm design/theme.json, design/decisions.yaml, tools/design-assembly/**; E11 là ** |
