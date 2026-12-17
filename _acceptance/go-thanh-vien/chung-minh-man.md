# Chứng minh màn — go-thanh-vien

Hai màn của hàng 18c. Thành viên là màn mẫu của họ Danh sách khung, nên đi lối màn mẫu mới; Bàn giao theo mẫu của
members. Hàng này không đổi khuôn của màn nào: Thành viên thêm một việc «Gỡ khỏi sàn» trên dòng người đã khoá và một hộp
xác nhận; Bàn giao chỉ bớt dòng của người đã gỡ. Mục đủ (ma trận trạng thái, ảnh cạnh màn mẫu, mặt so, khối) điền ở S3,
trước lượt chấm.

## Màn members

### Từ Quỹ hàng

| Trang                                          | Khối Quỹ hàng đã chọn                      | Giữ                                                    | Bỏ                                          | Vì sao                                                                                                         |
| ---------------------------------------------- | ------------------------------------------ | ------------------------------------------------------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8 (đích của màn Người dùng) | trọn màn Thành viên, thêm «Gỡ khỏi sàn» trên dòng đã khoá | xoá hẳn dòng người dùng như Quỹ hàng làm    | Quỹ hàng gỡ người bằng xoá; chủ kho chọn gỡ giữ tên trên lịch sử và chỉ gỡ người đã khoá, đã bàn giao (Hỏi-1, Hỏi-2) |

### Họ

| Họ đề xuất | Lối         | Vì sao                                                                                                          |
| ---------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| list-frame | màn mẫu mới | màn mẫu của họ Danh sách khung (design/patterns/danh-sach-khung.md); hàng này thêm một việc trên dòng, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối mới: màn giữ khuôn đã chọn ở hàng 9b; hai ứng viên là bản đã so ở hồ sơ thanh-vien-chon-tu-reui.

| Cho | Ứng viên         | Ảnh                                | Chọn |
| --- | ---------------- | ---------------------------------- | ---- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x    |
| màn | solution-users-1 | evidence/reui/solution-users-1.png |      |

## Màn handover

### Từ Quỹ hàng

| Trang                                          | Khối Quỹ hàng đã chọn | Giữ                                                | Bỏ                                       | Vì sao                                                                                              |
| ---------------------------------------------- | --------------------- | -------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8      | danh sách khung một dòng một người, việc trên dòng | dòng của người đã gỡ và hoàn tác sau gỡ | Quỹ hàng không có màn bàn giao; người đã gỡ không còn gì để bàn giao và không được nhận lại căn, khách |

### Họ

| Họ đề xuất | Lối      | Vì sao                                                                                |
| ---------- | -------- | ------------------------------------------------------------------------------------- |
| list-frame | theo mẫu | màn đã dựng ở hàng 18a theo màn mẫu members; hàng này chỉ bớt dòng, không đổi khuôn |
