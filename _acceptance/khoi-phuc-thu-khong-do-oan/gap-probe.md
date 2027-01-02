---
slug: khoi-phuc-thu-khong-do-oan
at: 2027-01-02T14:31:00Z
verdict: findings
p0: 1
p1: 7
p2: 4
---

# Gap probe

Ba lượt, mỗi lượt một tác tử mới, chỉ đọc bản thiết kế, hợp đồng, phép đo, sổ quyết định và bài học từ hồ sơ trước. Năm dòng đầu là lượt 1; năm dòng kế là lượt 2, soi lại vì tiêu chí đã đổi; hai dòng cuối là lượt soi chốt bốn tiêu chí đổi sau lượt 2. Sau lượt chốt chỉ phép đo đổi, tiêu chí giữ nguyên.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | design, decisions, evals | Bỏ `public` rồi tạo lại làm mất quyền dùng chung của mọi vai; lựa chọn ấy chưa có dòng sổ | Nguồn còn quyền chung trên `public` thì bản khôi phục thiếu quyền, đỏ oan; phép so bỏ sót quyền chung thì xanh giả | Phép so quyền tính cả quyền chung | fixed: AC-4 nói rõ quyền chung, sổ có dòng chọn cách; kịch bản đỏ oan không xảy ra ở nguồn của ta vì migration 014 đã thu quyền ấy |
| P1 | contract AC-4, evals E1 | Phần được trừ do chính lệnh bị đo khai ra | Lệnh bỏ qua cả quyền mặc định của vai chủ rồi in đủ tên thì vẫn xanh | Danh sách được trừ viết trước trong bài, thêm phép phá «bỏ qua mọi quyền mặc định» | fixed: AC-4 và E1 |
| P1 | contract AC-6, AC-9, evals E1, E2 | Mật khẩu có ký tự mã hoá và địa chỉ không mật khẩu không được gọi tên | Mật khẩu có `@` viết `%40` mà không giải mã thì đăng nhập hỏng, tệp lành vẫn đỏ | Mật khẩu luôn có ký tự phải mã hoá, dò hai dạng, phép phá «không giải mã» | fixed: AC-6, E1, E2 |
| P1 | evals E1, E2 | Bảy chỗ gọi và ba loại công cụ không có bảng viết trước, một phép phá cho cả bảy chỗ | Một chỗ còn lộ mật khẩu mà phép phá nằm ở chỗ khác thì vẫn xanh | Bảng 21 ô, mỗi chỗ một phép phá, công cụ giả chỉ thấy biến được đưa đích danh | fixed: E2 |
| P2 | contract Context, decisions | Không nói cả hai nguyên nhân 2 và 3 đều ngoài thẻ đã nhận | Chủ kho tưởng chỉ thêm một việc | Context và sổ nêu đủ hai phần thêm | fixed: Context và sổ |
| P0 | decisions | Sổ ghi «chỉ còn một cách» gỡ chỗ trùng `public`, trong khi cách kia vẫn làm được | Người duyệt tưởng không còn lựa chọn nào | Dòng sổ nêu đủ hai cách và giá của mỗi cách | fixed: dòng ấy bị thay bằng một câu có khuyến nghị và lối khác |
| P1 | contract AC-1, evals E1 | Việc bỏ qua quyền mặc định không được thử bằng công cụ thật trong container | Danh sách mục nằm ở tệp trên máy, container không mở được, tệp lành đỏ oan | Đường xanh chạy thật với ba loại công cụ, thêm một phép phá | fixed: AC-1, E1, trục Công cụ |
| P1 | contract AC-7, evals E2 | Các kiểu địa chỉ không tách chắc được không được liệt kê | Mật khẩu có `?` bị coi là không có mật khẩu, trọn địa chỉ lên dòng lệnh | Bảng 15 ô, phép phá riêng, ca `?sslmode=require` | fixed: AC-7, E2 |
| P2 | contract AC-8, evals E3 | Chỉ đo dòng báo có trong sổ, không đo việc phải làm | Sổ có dòng báo mà ô việc để trống | Ca đọc việc phải làm của từng dòng, phép phá xoá việc | fixed: AC-8, E3 |
| P2 | contract AC-9, evals E4 | «Không sửa bài nào» không có phép đo | Nới một bài sẵn có để lệnh mới xanh | So ba tệp bài với điểm rẽ khỏi nhánh chính | fixed: AC-9, E4 |
| P1 | evals E2 | Khi lệnh dừng, chỉ đo «chưa gọi công cụ»; chưa đo mã thoát, tên biến và việc không in mật khẩu | Bộ tách báo lỗi kèm nguyên địa chỉ, mật khẩu lộ trên màn hình mà bài vẫn xanh | Mỗi ô dừng đòi đủ bốn vế, thêm phép phá «dòng báo in kèm địa chỉ» | fixed: E2 |
| P2 | evals E3 | Việc phải làm của dòng mật khẩu không tách được chưa phép đo nào nhận | Sổ có dòng ấy mà không nói phải làm gì | Ca thứ ba của E3 đọc cả dòng này | fixed: E3 |
