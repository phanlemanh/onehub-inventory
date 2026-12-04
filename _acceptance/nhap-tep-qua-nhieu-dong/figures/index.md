# Hình tại điểm quyết định — nhap-tep-qua-nhieu-dong

| Điểm | Đếm | Hình |
|---|---|---|
| Hỏi-1 câu báo khi bộ đọc gặp lỗi không lường trước (dòng chỉ-người thay d-20261204T150526Z-11) | hai nhánh rẽ | `A-dung-lai-cau-cu-1024.png` · `B-cau-rieng-1024.png` |
| Đếm hai nấc ở .xlsx (dòng thay d-20261204T150526Z-3) | dưới ngưỡng: một lối, không nhánh người chọn | — |

Đề bài: bước Chọn tệp của màn Nạp tệp, Đầu chủ, 1024 px, nền sáng. Lối A: chỗ báo lỗi tệp với câu đã có «Không đọc được
tệp này. Mở bằng Excel, lưu lại rồi chọn lại.» (chụp thật bằng tệp hỏng `hong.xlsx`). Lối B: cùng chỗ, câu riêng «Không
đọc xong tệp này — lỗi không rõ. Chọn lại tệp; nếu vẫn vậy, lưu lại bằng Excel.» (thay chữ tạm trên trang rồi chụp).
Chụp bằng một ca tạm trong `tests/e2e-db/nhap-excel.spec.ts` trên Postgres của dãy; ca tạm đã gỡ, không commit.
