---
slug: gom-nhan-ghi-chu
at: 2026-12-20T13:45:00Z
verdict: findings
p0: 2
p1: 1
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design (sổ d-20261220T133244Z-7) | Căn cứ «không màn nào đổi» sai: AC-6 đổi chữ trang mẫu, và lối khai ui vẫn sống | Một chỗ đọc chữ ngoài sáu ca E3 gắn nhầm khái niệm, màn cuộc gọi hiện «Ghi chú»; E2, E3, E6 vẫn xanh | Sửa dòng sổ cho đúng tiền đề và thêm thước đo phủ rủi ro | Đã sửa: dòng d-20261220T133737Z-11 thay dòng cũ với tiền đề đúng (thành phần màn ngoài diff); E3 nay chặn diff chạm tệp ngoài danh sách và so sâu mọi chữ năm tệp xuất ra giữa main và nhánh |
| P0 | design (sổ d-20261220T133244Z-9) và contract AC-6 | Lối ghép nhãn với chữ « thử» vẫn sống, nên căn cứ «không có lối khác» sai | Cổng 1 duyệt một thay đổi chữ không cần, trên căn cứ không đứng được | Chọn lối ghép hoặc ghi nguồn đúng | Đã chọn lối ghép: AC-6 giữ «Ghi chú thử», dòng d-20261220T133737Z-12 thay dòng cũ, E6 render trang mẫu và ghim đúng chuỗi |
| P1 | evals E3 | E3 ghim sáu chuỗi viết tay, không có ma trận toàn phần rút từ gốc và không so toàn bộ giá trị | Chỗ thứ bảy của call-mode-copy đổi sang nhãn Note, mọi eval xanh | Ma trận git grep từ gốc + so sâu JSON gốc và HEAD + chiều đỏ | Đã thêm cả ba vào E3: ma trận 6 dòng rút bằng git grep ở gốc, so sâu bằng rang/xuat-chu.mjs, chiều đỏ 1 đổi nhãn của note |
| P2 | evals E8 | Đối chứng đỏ của E8 không thật sự đòi ca cua-cong-khai đỏ, và ca có thể so lòng vòng với LABELS | Ca so label('Note') với LABELS.Note.pref xanh cả khi pref sai | Đòi cua-cong-khai đỏ ở chiều đỏ của E3, so với chữ viết sẵn | Đã sửa: E8 so với chữ viết sẵn; chiều đỏ 2 của E3 đòi thêm ca cua-cong-khai đỏ |
| P2 | contract AC-8 và Out of scope | Không nói nhãn sàn đặt cho ba khái niệm mới chưa có hiệu lực ở sáu chỗ | Sàn đặt nhãn riêng cho OwnerCallNote, màn vẫn hiện chữ mặc định không báo gì | Ghi vào Out of scope | Đã thêm một mục Out of scope và một dòng trong design: sáu chỗ đọc nhãn mặc định như main; chỉ NT-C3 đọc nhãn sàn cho Note |
