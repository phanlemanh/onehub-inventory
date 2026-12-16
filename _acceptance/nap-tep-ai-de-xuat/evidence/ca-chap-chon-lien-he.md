# Ca chập chờn ở màn Liên hệ, gặp khi chạy thử quanh vòng 8

Cả hai nằm ở `tests/e2e-db/screens.spec.ts`, dựng từ `tools/e2e_templates/suite.ts`, thuộc vùng «chờ tải» của màn Liên hệ. Hàng NT-E
không chạm màn này. Chưa tìm gốc.

| Bài | Khổ | Commit | Lượt đỏ | Chạy lại |
| --- | --- | --- | --- | --- |
| `man contacts › vung › vung cho-tai` | `co-phien-360`, `co-phien-414` | e1e7cf9ed | năm bài có đăng nhập: 960 xanh, 107 bỏ qua, 2 đỏ | trọn hai khổ 360 và 414 ở cùng commit: 453 xanh, 4 bỏ qua, 0 đỏ |
| `man contacts › vung › pha vung cho-tai: bo do tre cua dong ho vung` | `co-phien-414` | d6a708b56 (nền main) | trọn hai khổ 360 và 414: 452 xanh, 4 bỏ qua, 1 đỏ | chưa chạy lại |

- Bài thứ nhất đỏ với thông điệp `cho-tai: khung cho khong hien` sau khoảng 270 ms, ở cả hai khổ. Ở nền main bài này xanh.
- Bài thứ hai là ca phá: nó đỏ khi phép phá không bị bắt. Ở e1e7cf9ed bài này xanh.
- Vì nền main cũng có một ca đỏ cùng nhóm, đây được coi là lỗi chập chờn có trước NT-E. Đó là suy đoán từ bốn lượt chạy, chưa phải kết luận.
- Giám sát đưa hai bài vào danh sách việc sau đợt (16/12).
