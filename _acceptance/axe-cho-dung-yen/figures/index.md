# Hình tại điểm quyết định — axe-cho-dung-yen

| Điểm | Đếm | Hình |
|---|---|---|
| Hỏi-1 — them-can.spec.ts:789 vào hàng này hay hàng sau | 2 nhánh rẽ | thu-tu-viec.png |
| Hỏi-2 — ghim lại hai hồ sơ cũ bằng làn ghim hay vòng S4 delta | 2 nhánh rẽ, 4 bước nối tiếp | thu-tu-viec.png |
| Các dòng descope (bỏ coverage-scan, đặc-tả-UX, design-pass, ui-observed) | 1 bước, không rẽ | dưới ngưỡng |

## Đề bài: thu-tu-viec

- Loại hình: luồng (flowchart) trái sang phải, một hình cho cả hàng.
- Nút chính, theo thứ tự: «Sửa 2 tệp: thêm dungYen trước axe» → «Commit» → «Ghim lại so-chu-nha + tin-rao-giu-gia-tri-rieng (một lượt làn)» → «Lượt chấm của hàng (E1–E5)» → «PR».
- Nhánh Hỏi-1, đứng trước «Sửa 2 tệp»: «them-can.spec.ts:789». Nhánh khuyên: «để ngoài → hàng sau». Nhánh khác: «kéo vào → hỏi giám sát nới vùng + ghim them-can (~2 giờ máy)».
- Nhánh Hỏi-2, ở nút ghim: nhánh khuyên «làn ghim: 1 lượt, không chấm lại ui-check». Nhánh khác: «vòng S4 delta mỗi hồ sơ: 2 lượt chấm, chụp lại ảnh».
- Nhãn bằng chữ tiếng Việt. AC liên quan: AC-1, AC-2 (sửa), AC-5 (ghim), AC-3, AC-4 (chấm).
