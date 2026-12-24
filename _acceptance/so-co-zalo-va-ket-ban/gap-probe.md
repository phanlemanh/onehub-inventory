---
slug: so-co-zalo-va-ket-ban
at: 2026-12-24T02:45:00Z
verdict: findings
p0: 2
p1: 6
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Số xem trước khi lưu chưa có người nhận để mời; sửa số thì mối gắn cũ còn | Gõ số, xem, lưu, bấm «Kết bạn» mà không gửi được, hoặc lời mời đi tới người của số cũ | E3 ca trọn đường, chờ 130 giây ở ô lời chào; E4 ca đổi số | fixed: thêm bước gắn lúc lưu và gỡ khi sửa số vào thiết kế, AC-3, AC-4; ZL-2 đã nhận ở giao thức bản 3 |
| P0 | design | Kết cục lời mời chỉ người bấm đọc được; quan hệ không có chỗ ghi | Người mời đóng trang, đồng nghiệp thấy sai dấu hoặc kẹt ở «Đang gửi» | E4 ba kết cục đọc bằng người khác; E5 người khác xem lại rồi mời | fixed: cửa đọc kết cục (ZL-2 đã nhận ở giao thức bản 3), quan hệ ghi vào lời mời gần nhất |
| P1 | design | Màn chưa có câu cho mọi quan hệ và lý do lỗi | Sàn đã mời từ điện thoại mà màn vẫn cho mời lần nữa | Hai bảng viết trước, E5 chạy đủ ô | fixed: thêm hai bảng; việc họ mời trước ghi vào phần chưa biết |
| P1 | contract | Lần thử thật đòi đúng bản đang chấm, nhưng thử xong thì đã là bạn | Sửa một lỗi nhỏ là phải thử lại mà không thử lại được | E11 so băm các tệp của luồng Zalo; có bước đưa về đầu | fixed: AC-11, E11, Notes |
| P1 | contract | Mốc giây chưa khớp nhịp của dịch vụ | Lần xem đầu buổi sáng quá 5 giây | E1 đo lúc dịch vụ rảnh và lúc năm người cùng bấm; E2 tách hai kiểu mất kết nối | fixed: 10 giây, và hai ca mất kết nối riêng |
| P1 | contract | Lời hứa xoá rộng hơn phép đo | Xoá liên hệ mà mã Zalo còn ở Hộp thư | E8 tìm trên mọi bảng, có tin tới, có đối chứng trước khi xoá | fixed: AC-8, E8; bộ nhớ đệm ảnh của trình duyệt nói rõ là ngoài lời hứa |
| P1 | evals | Ba phép đo không đo điều đã hứa | Khe trống thêm 8 px, nút hiện cho sai vai, hay vòng lặp xem nhiều số đều không bị bắt | E6 so với commit gốc; E7 thêm lớp màn; E9 thêm bản phá vòng lặp | fixed: E6, E7, E9, tag của AC-9 |
| P1 | decisions | Trần mỗi ngày, cách hiểu SP-3 và hạn 27/12 chưa trình chủ kho | Mời dồn làm Zalo hạn chế số chung, Hộp thư cả sàn ngừng mà chủ kho chưa được hỏi | Một câu hỏi, một dòng sổ, một dòng Đường đo | fixed: Hỏi-4 trình chủ kho; dòng sổ SP-3; Đường đo nêu hạn |
