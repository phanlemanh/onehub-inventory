---
slug: luat-cham-va-bai-do-hong
at: 2026-11-29T02:40:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---
<!-- Một lượt phản biện cho cả hàng V lúc chưa tách (5 điểm, cùng bộ hồ sơ). Sau khi tách hai lát (G-2911-7), mã phép và mã
tiêu chí trong cột Xử lý đã đổi sang số của lát này. Hai điểm «thước điểm rẽ nhánh của chính hàng» và «phạm vi dòng sổ» áp cho
cả hai lát. -->
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | E7j hỏi về diff trong khi inputs chỉ có design.md và bảng lớp; hội đồng không thấy diff nào | Một sửa ở (c) hạ một kỳ vọng; hội đồng đọc dòng «chỉ siết hoặc neo» của thiết kế rồi trả «không nới»; AC-9 xanh oan | Đưa diff do máy sinh vào inputs; thêm bản mồi có một chỗ nới mà hội đồng phải nêu đúng | fixed: E7 ghi khong-noi.diff (mọi khối đổi trong khoảng commit); E7j đọc khong-noi.diff và khong-noi-moi.diff (một kỳ vọng bị hạ cấy trong khối lấy từ diff thật, chỗ cấy chỉ ghi trong sổ của lượt chấm); không nêu đúng chỗ cấy thì đỏ |
| P1 | evals | Chính các phép của hàng dùng thước điểm rẽ nhánh (--base origin/main, origin/main...HEAD), và E1 đỏ khi «không trang nào mới» | Sau khi gộp, một PR khác chạm vùng; hồ sơ bị ghim lại; E1, E2, E13 đỏ vì main đã đi tiếp — đúng loại bài hỏng âm thầm hàng đi dọn | Neo khoảng commit cố định; đo trạng thái bất biến; ca chạy trên bản chép sau khi gộp | fixed: mọi phép so «điều PR đổi» đọc rang/khoang.txt (gốc cố định, đỉnh ghi bằng dòng sửa-sau-ký khi gộp); E1, E2 đo trạng thái trên cây; AC-9 và E9 quét rang/ của lát và chạy E1, E2, E7 trên bản chép có commit sau đỉnh |
| P1 | contract | AC-9 đòi dòng fix và «ghim riêng» cho cả hồ sơ của (d), trong khi tập miễn phí đo chỉ với dòng paths; AC-13 chỉ miễn hồ sơ của AC-3 | Dòng sổ làm 11 hồ sơ miễn phí cũ, hay E9 đỏ «thiếu dòng sổ»; hồ sơ vừa ở (c) vừa ở tập miễn phí bị E13 bắt | Chốt phạm vi từng luật cho (b)(c) và (d); E13 miễn hồ sơ của (b)(c) | fixed (sau khi tách lát): AC-7 của lát này đòi «không nới», dòng sổ fix và ghim riêng cho hồ sơ của (c); phần (d) ở lát kia, dòng sổ fix của nó, vì cổng của kit bỏ mọi tệp dưới _acceptance khỏi danh sách tệp đổi (đo 28/11), nên dòng sổ không làm cũ |
| P1 | contract | Thiết kế hứa năm lớp quét mà AC-5 chỉ đo C1, C2; lệnh quét và bảng cùng một tay viết, không sàn, không ca mồi | Mẫu quét hẹp chỉ thấy 3 phép, bảng ghi 3, E5 xanh, trong khi 12 hồ sơ G đo hỏng vẫn sống; chủ kho tưởng năm lớp đã quét | Sàn số đếm theo đo của G; ca mồi cấy mỗi dáng; nói rõ lớp nào chỉ sửa điểm | fixed: C1, C2, C5 có lệnh quét, sàn (C1 ≥ 12, C2 ≥ 4 theo LUAT 28/11, dưới sàn phải có dòng đối chiếu), ca mồi cho từng biến thể, bảng commit trước sửa; C3, C4 ghi rõ là sửa điểm đã gom, thẻ không hứa quét cả lớp |
| P2 | design | Dòng sổ phần (a) ghi một-lối «gói nêu đúng điều này» nhưng L4 không có trong gói; «cộng A8» không có mục hay AC nào mang tên | Chủ kho ký mà không biết L4 là luật ngoài gói; A8 thiếu mà nghiệm thu vẫn xanh | Tách L4 thành dòng có nguồn đúng; ánh xạ A8 | fixed: dòng phần (a) thay bằng L1–L3 một-lối; L4 thành câu «luật thứ tư» cho chủ kho (chi-nguoi, giữ quyền); design ghi A8 = lớp C5 = AC-8 |
