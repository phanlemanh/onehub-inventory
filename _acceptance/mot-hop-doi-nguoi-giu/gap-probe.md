---
slug: mot-hop-doi-nguoi-giu
at: 2026-12-29T19:59:12Z
verdict: findings
p0: 0
p1: 3
p2: 4
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract, evals | Ca bấm nút dưới tin khi hồ sơ của căn khác đang mở | Hộp của căn B do hồ sơ căn A vẽ; câu báo không có lớp chặn khi vừa sang công ty khác | Một cảnh trình duyệt | bác một nửa: chạy thật thì thấy không ai có cả nút ấy lẫn hồ sơ đang mở (xem Coverage), nên cảnh và vế ấy đã bỏ; phần câu báo có thật ở lối «…» của hồ sơ, đã tái hiện bằng bài đo, sửa trong hàng này và thành AC-5 |
| P1 | evals | E1 nói «có hồ sơ của căn lẫn không» mà hai ca chỉ đổi hồ sơ của căn đang gọi | E1 xanh bị đọc thành AC-2 đạt | Đọc hai ca | fixed: viết lại câu; vế ấy do E2 đo |
| P1 | contract, evals | «Tám câu báo» là tám ca; bài so chữ và tệp chữ không nằm trong E1 | Sửa một câu báo mà E1 vẫn xanh | Thêm ca so chữ | fixed: E1 thành 23 ca, thêm keeper-copy.ts vào paths |
| P2 | evals | Nút dưới tin chưa thử «Thôi» | Hộp đóng rồi tự mở lại | Bấm «Thôi» rồi mở lại | fixed: thêm vào cảnh |
| P2 | contract | Dòng vừa ghi giữ mã cũ khi trang còn mở | Căn bị xoá, người vừa ghi vẫn thấy đường dẫn | Ghi, rồi đọc lại với mã trống | accepted: OOS-5 |
| P2 | contract | Các khổ bỏ qua chưa kê đủ | Hộp hỏng ở khổ không đo mà hồ sơ không nói | Kê ở OOS | fixed: OOS-2 |
| P2 | rang | Hai vế của AC-1 không có chiều đỏ | «Không tự mở lại» xanh mà không chứng minh gì | Phép phá riêng | accepted: nói rõ ở E2 |
