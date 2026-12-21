---
slug: tieu-diem-ve-nut-trang-thai
at: 2026-12-20T10:10:21Z
verdict: findings
p0: 0
p1: 4
p2: 4
claims_input: ok
---
# Phản biện context sạch — tieu-diem-ve-nut-trang-thai

Một tác tử mới đọc hồ sơ, phép đo và mã thật, không chạy bài nào.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract, sổ | Nói chỉ hai đường dựng lại lưới; khoá của lưới có thêm góc nhìn và lần mở lại | Mở góc nhìn bằng bàn phím thì bàn phím mất chỗ, hồ sơ vẫn xanh | Khoá của lưới trong mã | fixed: kê đủ ba phần, thêm OOS-4, thu câu luật trong sổ quyết định về nút trạng thái |
| P1 | rang E6 | Ca đối chứng tự đặt mức chậm mà không ai kiểm | Bỏ mức chậm, mọi phép đo vẫn xanh | Ghim dòng đặt mức chậm, thêm lỗi cài sẵn | fixed: ghim bằng chữ; chưa đo tỉ lệ chậm lúc chạy |
| P1 | evals AC-3 | Ba ca còn lại của tệp không phép đo nào chạy | Một ca bị bỏ qua mà vẫn «còn nguyên» | Chạy trọn tệp, đòi 4 passed | fixed: thêm E10 và bốn lỗi cài sẵn |
| P1 | bài đơn vị AC-2 | Đo một lối tắt trạng thái mà cột thứ hai không còn có | Mục nơi chốn bị gắn lại, bàn phím mất chỗ, bài vẫn xanh | Ca trình duyệt bấm một nơi thật | fixed: ca đơn vị đổi sang nơi chốn, thêm ca trình duyệt, E4 thành sáu ca |
| P2 | rang E6 | Giờ chờ viết bằng phép nhân hay vòng chờ dài hơn không bị bắt | Nới giờ chờ mà vẫn xanh | Chỉ nhận số trần, trần theo giá trị hiện tại | fixed |
| P2 | evals E3 | Nói đo ở 360 nhưng lượt ấy bỏ qua mọi ca | Ghi xanh từ một lượt không chạy gì | Bỏ 360, đòi không ca nào bị bỏ qua | fixed; OOS-3 nói rõ điện thoại không đo |
| P2 | contract AC-2 | «Mọi bài đã có» rộng hơn thứ được chạy | Ca chọn trạng thái bằng bàn phím ở bài khác đỏ mà hồ sơ đạt | Thêm ba bài vào E1, E3 | fixed |
| P2 | contract OOS-1 | Kê thiếu chỗ đưa tiêu điểm (sửa chủ nhà, gỡ ảnh) | Chủ kho tưởng chỉ còn hai chỗ | Đọc mã | fixed |
