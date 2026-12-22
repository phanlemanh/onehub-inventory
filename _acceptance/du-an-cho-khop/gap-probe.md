---
slug: du-an-cho-khop
at: 2026-12-19T15:35:32Z
verdict: findings
p0: 5
p1: 3
p2: 0
---

## Findings

Lượt hai, trên bản viết lại theo lời chủ kho ngày 19/12. Người soi chỉ đọc, không chạy gì; mọi chỗ P0 đã đối chiếu lại với mã.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract + evals | Hai bài cũ của hộp gán phải đổi mà bảng «Bài cũ đổi» không ghi | E12 đỏ ngay ở bản làm đúng | Bảng có từng dòng | fixed: thêm hai dòng vào bảng; E12 và AC-9 nói cùng một phép so |
| P0 | design + evals | Đổi từ dự án danh mục sang dự án sàn tự tạo có thể để lại cả hai liên kết | Mọi màn vẫn hiện dự án cũ mà bài kiểm xanh | Đọc cả hai liên kết sau mỗi chiều đổi; cơ sở dữ liệu từ chối hai liên kết | fixed: AC-5, E8, thiết kế |
| P0 | design + evals | Căn ở dự án sàn tự tạo bị khớp sang dự án khác có mã trùng | Căn vào nhầm dự án và không đổi lại được | Căn ở X có mã ở Y, gán và bấm khớp: vẫn chờ, vẫn ở X | fixed: AC-6, E9, thiết kế, dòng sổ mới |
| P0 | contract + evals | Chưa nói chọn dự án của danh mục ở Thêm căn và hồ sơ có khớp căn không | Hai lần chào mở trên một căn | Ca căn danh mục đang có lần chào mở ở cả hai đường | fixed: AC-6, E3, E8, thiết kế |
| P0 | evals | Căn không có tên toà thì cây Dự án không có dự án ấy | AC-4 sai mà E6 xanh vì căn mẫu nào cũng có toà | Dự án mà căn duy nhất không có toà | fixed: AC-4, E6, thiết kế |
| P1 | contract | Thêm lần chào cho căn chờ đã có: dự án xử thế nào | Để trống thì mất dự án, hoặc đè lặng lẽ | Ba ca và ca hai người cùng lúc | fixed: AC-1, E3, dòng sổ mới |
| P1 | contract + evals | Danh mục có hai dự án trùng tên | Máy chọn đại dự án đầu tiên | Ô đưa ra cả hai, gửi tên không chọn thì bị từ chối | fixed: AC-3, E1, E5; cây và bộ lọc gom theo tên ghi vào OOS-4 |
| P1 | contract + evals | Cột Dự án ở Cài đặt không thấy dự án sàn tự tạo | Gán xong cột vẫn trống, người dùng gán lại | Đọc cột sau tải lại | fixed: AC-4, E6, E9, thiết kế |

## Lượt một, trên bản trước

Ba chỗ P0 và ba chỗ P1 của lượt một nằm ở bản trước (lịch sử git, `20017acd`). Những chỗ nói về phép khớp dự án rời hàng này theo Hỏi-3;
chỗ khách đọc được chữ sàn tạo nay là Hỏi-4; ma trận quyền của cửa gán còn ở E9, bảng «Bài cũ đổi» còn ở Notes.
