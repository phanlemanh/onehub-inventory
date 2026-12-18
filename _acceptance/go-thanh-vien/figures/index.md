# Hình tại điểm quyết định — go-thanh-vien

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1 · khi nào gỡ được (chỉ người đã khoá, không còn giữ căn hay khách) | ba bước nối tiếp (Khoá → Bàn giao → Gỡ) và hai nhánh rẽ (còn giữ / hết giữ) | vong-doi-thanh-vien |
| Hỏi-3 · mời lại người đã gỡ | hai nhánh rẽ (dòng cũ sống lại / từ chối) | vong-doi-thanh-vien (cùng hình) |
| Hỏi-2 · người đã gỡ rời danh sách Thành viên | dưới ngưỡng: một bước, không rẽ | — |
| bỏ design-pass | dưới ngưỡng: một bước | — |
| Hỏi-4 · căn đã xoá, liên hệ đã gỡ có tính «đứng tên» không | dưới ngưỡng: một lựa chọn, không chuỗi bước | — |

## Đề bài: vong-doi-thanh-vien

- Loại hình: sơ đồ trạng thái (state machine), ngang, nhãn tiếng Việt.
- Nút: «Đang làm» · «Đã khoá» · «Đã gỡ»; và một hộp điều kiện «Còn căn hay khách đứng tên?» giữa «Đã khoá» và «Đã gỡ».
- Cạnh: Đang làm → Đã khoá («Khoá» — Quản trị sàn); Đã khoá → Đang làm («Mở khoá» — Quản trị sàn); Đã khoá → hộp điều kiện
  («Gỡ khỏi sàn» — Quản trị sàn); hộp «có» → quay về Đã khoá với nhãn «từ chối — nhờ Trưởng nhóm bàn giao» và một cạnh phụ
  «Bàn giao» (Trưởng nhóm) vòng trên Đã khoá; hộp «không» → Đã gỡ; Đã gỡ → Đang làm («Mời lại cùng email» — Quản trị sàn,
  dòng cũ sống lại, vai mới); Đã gỡ —✕ «Mở khoá» (bị từ chối); Đã gỡ —✕ «Hoàn tác bàn giao» (bị từ chối).
- Ghi chú nhỏ cạnh «Đã gỡ»: «dòng thành viên còn, tên đúng trên lịch sử; mọi cửa của sàn đóng».
- AC liên quan: AC-1, AC-2, AC-3, AC-4, AC-5, AC-6.
