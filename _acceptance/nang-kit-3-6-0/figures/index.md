# Hình tại điểm quyết định — nang-kit-3-6-0

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1 — máy áp bản vá `KIT_TAG` trong PR này | dưới ngưỡng: 2 lối, mỗi lối một hệ quả, không bước nối tiếp | — |
| Hỏi-2 — chỉ nâng ghim hay nâng ghim rồi bật khoá bộ test đọc từ CI | cần hình: 3 nhánh rẽ (chỉ nâng ghim · bật cho `check` và `build` · bật cả `e2e`), mỗi nhánh 2–3 bước nối tiếp | `tc10-hai-loi.html` |
| Gộp duyệt kế hoạch vào Cổng Phạm vi (máy đã quyết) | dưới ngưỡng: 2 lối, máy tự quyết theo tiền lệ | — |
| Hỏi-3 — không chờ #190, #141, #112 | dưới ngưỡng: 2 lối, mỗi lối một hệ quả | — |
| Hỏi-4 — tiếp tục bằng bản kit đang chạy hay cài bản kho ghim rồi mở phiên mới | dưới ngưỡng: 2 lối, mỗi lối một hệ quả | — |
| `descope` bỏ coverage-scan, bỏ đặc-tả-UX, bỏ đo lượt chấm dưới kit 3.6.0 | dưới ngưỡng: mỗi câu 2 lối, máy đi theo khuyến nghị | — |

## Đề bài — `tc10-hai-loi`

- Loại hình: cây quyết định (flowchart), đọc từ trái sang phải hoặc trên xuống.
- Nút gốc: «Kho nhận Mốc D (kit v3.6.0)». Rẽ ba nhánh:
  - **Lối A — chỉ nâng ghim (máy khuyên):** đổi hai dòng ghim → lượt chấm chạy như hôm nay (`check`, `build`, `e2e` tại máy) → bật khoá ở một vòng riêng sau khi PR #190 gộp.
  - **Lối B — nâng ghim rồi bật khoá cho `check` và `build`:** thêm hai dòng vào `_acceptance/config.yaml` → mỗi vòng: đẩy nhánh, mở PR nháp, chờ việc `quick` của CI trên đúng commit → `e2e` vẫn chạy tại máy; GitHub hỏng thì vòng bị chặn.
  - **Lối B+ — đọc cả `e2e` từ CI:** phải cho việc `e2e` chạy lại trên PR → đảo quyết định 01/12 và sửa `ci.yml` cùng lúc PR #190 đang sửa tệp ấy.
- Nhãn bằng chữ trên nút lá: «không đổi cách chấm» (A) · «bớt check + build tại máy, thêm chờ CI» (B) · «bớt cả e2e tại máy, đổi ci.yml» (B+).
- AC liên quan: AC-11 (hai khoá mới vắng — theo Lối A).
