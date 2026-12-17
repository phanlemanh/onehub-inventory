---
slug: sua-tin-rao-cat-gia-1024
at: 2026-12-15T10:22:34Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ chọn «theo bề ngang hồ sơ» ghi mục-tiêu mà câu trích chỉ tả nguyên nhân; mốc 376 px không có dòng sổ; lối chỉ tự xuống dòng không được nhắc [cach-ly-don-nhan-dai#F1] [ghep-cot-noi-ro-ly-do-chan#F2] | Chủ kho ký vì tưởng lối và mốc do lời cũ buộc; người dùng máy 412 thấy bố cục khác mà không ai hỏi | Đưa thành câu hỏi có khuyến nghị, nêu ba vùng đổi | human-gate1: Hỏi-1; dòng sổ mới thay dòng cũ. Câu ở design/behaviors.md: đã hỏi giám sát |
| P0 | design | Bỏ design-pass với căn cứ không quyết; có hình mới là giá tự xuống dòng; mép phải của giá chưa nói | Giá của lần đang xem lệch mép, chủ kho duyệt bằng chữ nên không thấy | Ảnh trước và sau trên thẻ; E1 so mép của ba giá | fixed: ảnh tám chỗ trên thẻ, gồm ca chữ rộng; E1 đòi mép phải (một dòng) và mép trái (hai dòng) thẳng nhau; hai dòng sổ mới |
| P1 | evals | Trục Linux không trỏ về tiêu chí nào và không bài nào đo | Mọi bài xanh trên Mac, gộp xong main vẫn đỏ | Ca nới dòng tới cận trên của Linux ở 1024 | fixed: bài LC-2 nới dòng tới 372 px vẫn một dòng, trả 10 px lề thì đỏ; trục trỏ về AC-1; chủ kho cho tải ảnh Linux về Mac mini nên đo thật ở đó bằng rang/linux.sh, nhật ký ở evidence |
| P1 | evals | Mốc 376 px không được đo: từ 328 nhảy tới 376,6 | Mã ghi nhầm 352 px mà mọi bài vẫn xanh | Đo hai bên mốc, thêm điện thoại 412, chiều đỏ trong bài | fixed: E3 đo 375 và 377 px; thêm chỗ điện thoại 412; thêm «LC-3 · red» |
| P1 | evals | E4 thử từng thứ riêng lẻ; giá dài nhất chỉ lấy từ dữ liệu mẫu; chế độ hai dòng chưa nói khi vẫn chật | Giá dài trên cột ghim hẹp và chữ rộng tràn khỏi hồ sơ | Kiểu chữ ghép, giá cao nhất ô nhập nhận, chiều đỏ ở chỗ hẹp | fixed: 63 ca gồm kiểu ghép; giá cao nhất theo ô nhập; thiết kế nói vì sao giá và ngày vẫn vừa ở chỗ hẹp nhất; chiều đỏ ở cột ghim |
