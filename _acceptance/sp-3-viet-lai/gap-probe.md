---
slug: sp-3-viet-lai
at: 2026-12-06T01:28:48Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

# Phản biện context sạch — sp-3-viet-lai

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Giữ tên luật và giữ dòng Dấu hiệu ghi là máy quyết, lý do «chết» của lối khác là phạm vi máy tự đặt [cua-ghi-theo-cot#F1] | Chủ kho ký Hỏi-1 vì nghĩ luật đã bỏ; vòng hộp thư sau vẫn bị Dấu hiệu gọi người duyệt, cả cửa Zalo OA chính thức | Thành câu chỉ-người, thẻ nêu rõ dòng được giữ | fixed: Hỏi-3 thay hai dòng sổ ấy, lối khác thật là xoá SP-3 hoặc thu hẹp Dấu hiệu kèm sửa hai bài kiểm; human-gate1 |
| P0 | design | Giữ «không tự trả lời» ghi nguồn mục-tiêu mà câu trích chỉ nói về nhóm Zalo [nhap-tep-qua-nhieu-dong#F3] | Chủ kho không thấy lối bỏ cấm tự trả lời trong chat một-một; hàng hộp thư bị chặn, thêm một vòng T3 | Thành câu chỉ-người hoặc thêm lối khác thật vào Hỏi-1 | fixed: dòng sổ gộp vào Hỏi-1, Hỏi-1 thêm lối (b) bỏ vế tự trả lời; human-gate1 |
| P1 | contract | AC-4 đòi câu Anh đúng lời đã duyệt nhưng Hỏi-1 chỉ trích câu Việt | Câu Anh lệch nghĩa vẫn qua E3 vì so với chính câu máy soạn | Hỏi-1 trích cả hai câu, AC-4 dẫn dòng ấy | fixed: Hỏi-1 mới trích cả hai câu; AC-1 và AC-4 dẫn dòng Hỏi-1 cuối hoặc dòng gate1 thay nó |
| P1 | evals | Lời đã duyệt trong rang/lib.mjs do máy viết tay, không nối với dòng sổ chủ kho ký | Chủ kho chốt lời khác ở cổng, phiên dựng sửa lệch, E1 E3 E9 vẫn xanh | E1, E3 đọc lời từ dòng Hỏi-1 cuối; E9 thêm bản phá | fixed: lib.mjs checkSigned; E9 thêm hai bản phá với thông điệp 'APPROVED differs from the signed Hỏi-1 text' |
| P2 | evals | E5 hỏi về sáu rào mà inputs không có tệp liệt kê chúng | Trang 0066 ghi một rào ngoài ba ví dụ như việc đã quyết, E5 vẫn đạt | Đưa nguyên văn sáu rào vào inputs | fixed: thêm _acceptance/sp-3-viet-lai/sau-rao.md vào inputs của E5, câu hỏi trỏ tệp ấy |
