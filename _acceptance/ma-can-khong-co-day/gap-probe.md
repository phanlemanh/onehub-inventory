---
slug: ma-can-khong-co-day
at: 2026-12-22T06:13:58Z
verdict: findings
p0: 0
p1: 5
p2: 0
claims_input: ok
---
# Phản biện context sạch — ma-can-khong-co-day

Một tác tử tươi đọc design.md, contract.md, evals.yaml, decisions.jsonl, opportunity.md, bài học từ hồ sơ trước và tệp luật sản
phẩm. Máy đã kiểm lại từng phát hiện trên mã của main `40202dc6` trước khi sửa.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract | Chưa định kết cục cho mã vừa là căn hộ của dự án này, vừa là căn không dãy của dự án kia khi chưa biết dự án [du-an-cho-khop#F3] | Tệp không ghi dự án có «B12-07-08», căn tự gắn vào căn hộ của dự án khác và không gỡ được | E5 ma trận loại mã × dự án, E6 dòng nạp hỏi người, thông điệp ghim 'apartment-like code matched another project' | fixed: AC-4, AC-5, AC-6, E5, E6 và một dòng sổ |
| P1 | design | Cách nhóm mới áp cả cho căn hộ chờ khớp mà câu hỏi không nói; lời hứa địa chỉ nơi cũ không có phép đo | Chủ kho ký Hỏi-3 mà không biết căn hộ chờ cũng đổi nhóm; địa chỉ đã lưu mở sai nơi mà E7 xanh | E7 thêm căn hộ chờ, phân khu trùng tên toà, địa chỉ cũ; thông điệp ghim 'old place address opens another place' | fixed: Hỏi-3 nói rõ, AC-7 và E7 thêm hai vế. Đã dò: không bài nào chốt «Chưa ghi» cho nhóm |
| P1 | evals | AC-9 hứa về trang khách mà không phép đo nào mở phần khách nhận; căn mẫu viết tay không có đủ hai dạng toà trống | Khuôn chép vẫn ghép dấu ngăn thừa mà E13 xanh | E9 mở «Gửi cho khách» và đọc phần chép; E8, E13 đọc căn từ cơ sở dữ liệu | fixed: AC-9, E8, E9, E13; kho chưa có trang khách nên AC-9 nói đúng phần đang có |
| P1 | contract | Mã đã nạp không đổi được mà thẻ không nói; chưa đo tệp sau chỉ khác hoa thường | Nạp mã công khai rồi nạp lại mã của sàn: mỗi căn thành hai | E3 nạp lần hai khác hoa thường, thông điệp ghim 'same code in two loads made two units' | fixed: Hỏi-4 nói giá ấy, AC-2, E3, Notes. Phần đặt lại nhãn khó đảo: rejected, hàng này không nạp căn thật nào và hai câu ấy đã là câu hỏi cho người |
| P1 | design | Hỏi-2 và Hỏi-4 gợi kết quả hàng này không giao | Chủ kho tưởng tên đường và căn thật sẽ có sau hàng này | Đọc câu hỏi trên thẻ | fixed: hai câu hỏi nói thẳng phần chưa có |
