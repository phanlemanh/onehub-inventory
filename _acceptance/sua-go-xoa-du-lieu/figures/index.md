---
type: figures-index
slug: sua-go-xoa-du-lieu
---

# Hình tại điểm quyết định — sua-go-xoa-du-lieu

Ngưỡng N5: điểm cần hình khi từ ba bước nối tiếp hoặc từ hai nhánh rẽ mà quyết định đổi phía sau. Đếm từ thiết kế và
hợp đồng cuối S1.

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-8 — xoá tên và số làm thế nào | 3 nhánh (làm rỗng giữ mã · xoá hẳn dòng · mã giả) × 4 bước nối (dòng liên hệ → chuỗi gộp → dòng trỏ mã → tra số) | `xoa-ten-va-so.html` |
| Hỏi-1 — xoá những trường nào | chung hình với Hỏi-8 (cột «xoá / giữ» của dòng liên hệ) | `xoa-ten-va-so.html` |
| Hỏi-4 — liên hệ đang là chủ nhà | chung hình với Hỏi-8 (nhánh «chủ nhà căn đang dùng») | `xoa-ten-va-so.html` |
| Hỏi-5 — căn nào được xoá | 8 trạng thái chia 2 nhánh (xoá được · chặn), 3 bước nối (bấm → kiểm → ẩn) | `xoa-can.html` |
| Hỏi-9 — giấu căn đã xoá ở đâu | 2 nhánh (một luật đọc · 12 tệp đọc) | `xoa-can.html` |
| Hỏi-2 — chữ tự do nơi khác | dưới ngưỡng: 1 nhánh có/không, không bước nối | — |
| Hỏi-3 — dấu vết và thời hạn | dưới ngưỡng: 1 nhánh có/không | — |
| Hỏi-6 — ai sửa chủ nhà từ hồ sơ căn | dưới ngưỡng: 1 nhánh thêm/không thêm một ô quyền | — |
| Hỏi-7 — lấy lại thứ xoá nhầm | dưới ngưỡng: 1 nhánh làm/để sau | — |
| Hỏi-10 — liên hệ đã gỡ xoá bằng lối nào | dưới ngưỡng: 1 lối vào thêm, không bước nối mới | — |
| Hỏi-11 — chặn nhập lại, xuất dữ liệu | dưới ngưỡng: 1 nhánh làm/để sau | — |
| `[GIẢ ĐỊNH]` mốc 10/20 ngày của Nghị định 356 | dưới ngưỡng: một dữ kiện chưa đối chiếu | — |

## Đề bài

### `xoa-ten-va-so.html` (Hỏi-8, Hỏi-1, Hỏi-4 · AC-1, AC-2, AC-3)

- Loại: sơ đồ trước/sau (data flow) của một liên hệ L có chuỗi gộp M, là chủ nhà căn X.
- Nút: dòng liên hệ L (tên, số, email, ghi chú, loại, nguồn, người phụ trách) · dòng M gộp vào L · các dòng trỏ mã
  (chủ nhà của căn, lịch sử căn, cuộc gọi, dấu mở số) · ô tra số.
- Nhánh khuyên (làm rỗng giữ mã): trường nào rỗng, trường nào giữ; dòng trỏ mã giữ nguyên; tra số cũ không ra L.
- Hai nhánh khác (xoá hẳn dòng · mã giả) ghi bằng một dòng chữ: cái gì vỡ hay còn sót.
- Nhãn bằng chữ tiếng Việt; tên giả «[Tên] Chủ 01», số «0900 000 011».

### `xoa-can.html` (Hỏi-5, Hỏi-9 · AC-7, AC-8, AC-9)

- Loại: luồng ba bước «Xoá căn» → kiểm trạng thái → căn rời mọi bên đọc.
- Bước kiểm: 8 trạng thái chia hai nhóm theo lối khuyên (chặn: Đã bán, Đã cho thuê, đã nằm trong link đã gửi; xoá được: còn lại).
- Bước ẩn: một luật đọc của bảng căn che 12 bên đọc (Bảng hàng, Hôm nay, tìm căn, chọn gửi, hồ sơ, ảnh, lịch sử, chủ nhà…);
  nhánh khác (sửa 12 tệp) ghi bằng một dòng chữ.
- Dòng căn ở lại cơ sở dữ liệu với «ai xoá, lúc nào»; chỗ của căn trong danh mục được trả.
