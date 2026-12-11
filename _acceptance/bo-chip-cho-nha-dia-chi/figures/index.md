# Hình tại điểm quyết định — bo-chip-cho-nha-dia-chi

| Điểm | Đếm | Hình |
|---|---|---|
| Hỏi-1 — đổi bộ lọc toà rồi quay về đúng hai toà lúc mở: bỏ đánh dấu toà khỏi đường dẫn, hay giữ như lúc mở | 3 bước nối tiếp + 2 nhánh rẽ | `hoi-1.html` / `hoi-1.png` |
| Hỏi-2 — Cổng Bằng chứng không có ảnh màn | dưới ngưỡng: 0 bước, 2 lối | — |
| Lỗi chính (AC-1) — mở không chỗ, chọn toà, bỏ hai chip, tải lại | 4 bước nối tiếp | `loi-chinh.html` / `loi-chinh.png` |

## Đề bài hoi-1

- Loại: chuỗi ba khung rồi rẽ hai nhánh (A · B), mỗi khung là thanh địa chỉ giả + dải chip + cột hai.
- Khung 1: mở đường dẫn hai toà S1.03, S1.05 → địa chỉ `?place=…S1.03&place=…S1.05`, chip Toà «S1.03, S1.05».
- Khung 2: bỏ toà S1.05 → địa chỉ `?place=…S1.03`, cột hai sáng S1.03.
- Khung 3: gõ lại S1.05 vào bộ lọc Toà → lưới lại đủ hai toà.
- Nhánh A (máy khuyên): địa chỉ `?filter=Toà:S1.03,S1.05` không `place=`; tải lại ra đúng hai toà; cột hai không sáng. Nhánh B: địa chỉ ghi lại hai `place=` như khung 1.
- Liên quan AC-4.

## Đề bài loi-chinh

- Loại: chuỗi ba khung hai hàng (Hôm nay · Sau khi sửa).
- Khung 1: Bảng hàng mở, địa chỉ `/inventory`, chưa chip chỗ. Khung 2: bấm toà S1.03 ở cột hai → địa chỉ `?place=…S1.03`, chip Toà và Dự án. Khung 3: bỏ hai chip.
- Hàng «Hôm nay»: khung 3 địa chỉ vẫn `?place=…S1.03` (tô đỏ), tải lại thì toà quay về. Hàng «Sau khi sửa»: khung 3 địa chỉ `/inventory`, tải lại đủ 60 căn.
- Liên quan AC-1.
