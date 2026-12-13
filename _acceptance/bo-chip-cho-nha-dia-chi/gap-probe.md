---
slug: bo-chip-cho-nha-dia-chi
at: 2026-12-11T22:57:18Z
verdict: findings
p0: 1
p1: 2
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | AC-4 đổi một phần lời AC-2 của hàng dang-nhap-giu-du-bo-loc (đổi rồi quay về đúng hai toà thì bỏ place=) mà sổ ghi máy quyết; lối ghi lại place= lúc mở không chết, chỉ đắt hơn [upgrade-design-assembly-0-140-2#F1] [temp-dir-chi-trong-worker#F1] | Chủ kho ký mà không thấy ca quay về đổi hành vi; đường dẫn chép ra không còn hai place= | Dòng chi-nguoi hai lối kèm giá; AC-4 ghi theo Hỏi-n; hợp đồng nói rõ AC-4 sửa lời cũ | human-gate1: Hỏi-1 (d-…-10), dòng máy quyết thay bằng d-…-9 chỉ còn phần lối chết thật; AC-4 ghi «theo Hỏi-1, lối A» và nói nó sửa lời AC-2 cũ |
| P1 | evals | E1 truyền cờ từ ngoài nên không đo phần hook tính cờ; E3 cũ không làm vế When của AC-2; AC-3 không có bài trình duyệt | Hook bật cờ khi bất kỳ bộ lọc nào đổi: đổi giá làm mất place=, E1 và E3 cũ vẫn xanh | Ca trình duyệt đổi giá ở hai toà và ở chỗ cây không có, thông điệp ghim, chiều đỏ trên hook cố ý sai | fixed: E3 thay bằng hai ca mới trong tệp bài mới (đổi giá, poll bộ ghi, so place=, tải lại), chiều đỏ trên hook bật cờ sai; đường trình duyệt cho AC-4 ghi Out of scope kèm lý do |
| P1 | contract | Coverage nói phủ mọi ô mà ma trận 12 hàng không có trục «lúc mở một chỗ của cây» và ô «đã đổi, đang khác, cờ bật» [nap-tep-doc-dung-hinh-dang#F2] | Lỗi ở ô sót lọt qua | Bảng ô → hàng, hoặc thêm hàng | fixed: thêm hàng 13, 14 (ma trận 14 hàng, chiều đỏ ghi lại trên main); bảng «Ô của Coverage → hàng E1» ở design.md gộp ô theo năm lớp tương đương |
| P2 | evals | E2 hứa đỏ 5/5 trên main còn E4 nói lỗi phụ thuộc thời điểm | Chiều đỏ của E2 ra 3/5, E2 fail chấm dù bản sửa đúng; E4 xanh nhờ may | Nói vì sao E2 tái hiện chắc; E4 lặp nhiều hơn, đòi 0 đỏ | fixed: E2 chờ trang sống và ghim dấu «chọn tại chỗ», nên luôn đi đường lỗi; E4 lặp 10, đòi 0 đỏ, nêu tỉ lệ đỏ đo trên main hoặc nói nó chỉ là đối chứng |
| P2 | evals | Không ui-check; E5 gắn AC-1 mà không đo gì của AC-1 | Người ký đọc tên ca máy; E5 tính là bằng chứng AC-1 | Gỡ E5 khỏi AC-1; dòng bỏ ui-observed thành câu cho chủ kho | fixed + human-gate1: E5 ghi rõ là lưới của kho, không phải bằng chứng AC-1; Hỏi-2 (d-…-11) thay d-8, khuyên giữ việc bỏ |
