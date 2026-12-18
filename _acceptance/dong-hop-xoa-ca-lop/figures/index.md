# Hình tại điểm quyết định — dong-hop-xoa-ca-lop

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1 — thêm lối đọc «đã xoá chưa» ở máy chủ | 3 bước nối tiếp + 3 nhánh rẽ | cần hình: `hoi-1-cau-tra-loi-mat.html` |
| Hỏi-2 — lời «Chưa rõ…» | dưới ngưỡng: 1 bước, 0 nhánh | — |
| Hỏi-3 — lời «Chưa xoá tên và số…» | dưới ngưỡng: 1 bước, 0 nhánh | — |

## Đề bài: hoi-1-cau-tra-loi-mat

- Loại hình: flowchart (luồng), trái sang phải, nhãn tiếng Việt.
- Nút: «Trưởng nhóm bấm Xoá tên và số» → «Câu trả lời mất trên đường về» → «Màn hỏi máy chủ: đã xoá chưa?» → ba nhánh:
  «đã xoá» → «Báo: Đã xoá tên và số theo yêu cầu. (hay Đã xoá liên hệ này. Còn N…)»; «chưa xoá» → «Hộp: Chưa gửi được… · Thử lại»;
  «không trả lời được» → «Báo: Chưa rõ… Tải lại trang để xem».
- Một hộp ghi chú bên dưới, nét đứt: «Hôm nay (main): không có bước hỏi — màn đoán từ danh sách → báo «Chưa xoá: liên hệ này vừa rời danh sách» dù đã xoá (Ngoài-3)».
- Liên quan: AC-1, AC-3, AC-5, AC-6.
