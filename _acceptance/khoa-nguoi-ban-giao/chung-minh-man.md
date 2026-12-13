# Chứng minh màn — khoa-nguoi-ban-giao

Hai màn của hàng 18a. Thành viên là màn mẫu của họ Danh sách khung, nên đi lối màn mẫu mới. Bàn giao chưa có dòng trong
sổ màn (S3 thêm `design/screens/handover.yaml`, việc 5 của kế hoạch), nên máy suy lối họ mới. Mục `### Hướng` dưới đây
trình ở Gate 1.5 cùng bản bấm được. Ma trận trạng thái, bảng Khối và ảnh so tới trước Cổng Bằng chứng.

## Màn members

### Từ Quỹ hàng

| Trang                                          | Khối Quỹ hàng đã chọn                      | Giữ                                         | Bỏ                             | Vì sao                                                                                    |
| ---------------------------------------------- | ------------------------------------------ | ------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8 (đích của màn Người dùng) | trọn màn Thành viên, thêm Khoá và Mở khoá   | xoá người khỏi sàn (về hàng 18c) | Quỹ hàng gỡ người bằng xoá; chủ kho chọn khoá giữ lịch sử, gỡ hẳn tách sang hàng 18c (Hỏi-1) |

### Họ

| Họ đề xuất | Lối         | Vì sao                                                                                                   |
| ---------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| list-frame | màn mẫu mới | màn mẫu của họ Danh sách khung (design/patterns/danh-sach-khung.md); hàng này thêm việc trên dòng, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối mới: màn giữ khuôn đã chọn ở hàng 9b; hai ứng viên là bản đã so ở hồ sơ thanh-vien-chon-tu-reui.

| Cho | Ứng viên         | Ảnh                                | Chọn |
| --- | ---------------- | ---------------------------------- | ---- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x    |
| màn | solution-users-1 | evidence/reui/solution-users-1.png |      |

## Màn handover

### Từ Quỹ hàng

| Trang                                          | Khối Quỹ hàng đã chọn | Giữ                                       | Bỏ                                     | Vì sao                                                                                   |
| ---------------------------------------------- | --------------------- | ----------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8      | danh sách khung một dòng một người, việc trên dòng | gán lại từng bản ghi theo tay ở màn Người dùng | Quỹ hàng không có màn bàn giao; bàn giao trọn một lần, hoàn tác được (Hỏi-2, Hỏi-3 của Cổng Phạm vi) |

### Họ

| Họ đề xuất | Lối    | Vì sao                                                                                                              |
| ---------- | ------ | ------------------------------------------------------------------------------------------------------------------- |
| rỗng       | họ mới | màn chưa có dòng trong sổ màn; S3 thêm dòng `family: list-frame` (hướng A), từ đó máy suy lối theo mẫu của màn members |

### Hướng

| Hướng                          | Ảnh                                    | Động cơ                                                                                 | Đánh đổi                                                                                       | Chọn |
| ------------------------------ | -------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---- |
| A — màn riêng Cài đặt › Bàn giao | evidence/huong/a-man-rieng.png         | Trưởng nhóm thấy ngay ai còn giữ căn hay khách, kể cả người đã bàn giao còn hoàn tác được | thêm một chỗ trong cột hai của Cài đặt; Trưởng nhóm không vào màn Thành viên vẫn làm được        | x    |
| B — bàn giao trên màn Thành viên | evidence/huong/b-tren-man-thanh-vien.png | không thêm màn: hộp Bàn giao mở từ dòng người đã khoá trên màn Thành viên                | Trưởng nhóm phải được vào màn Thành viên; danh sách lẫn người đang làm, khó thấy ai còn chờ và chỗ hoàn tác |      |

### Ứng viên ReUI

| Cho | Ứng viên         | Ảnh                                | Chọn |
| --- | ---------------- | ---------------------------------- | ---- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x    |
| màn | solution-users-1 | evidence/reui/solution-users-1.png |      |
