# Hình tại điểm quyết định — vong-doi-them-do-he-thong

| Điểm | Đếm | Hình |
|---|---|---|
| Hỏi-1 · cửa lưu của thực thể được trỏ (d-20261212T091710Z-9) | 2 nhánh rẽ (ô thêm hoặc sửa · chỉ ô sửa) → cần hình | hoi-1-cua-luu |
| Hỏi-2 · kiểm khối của thực thể không màn nào kê (d-20261212T091710Z-10) | 2 nhánh rẽ (mọi khối · chỉ khối có luu_cua) → cần hình | hoi-2-khoi-khong-man |

## Đề bài hoi-1-cua-luu
- Loại: flowchart quyết định, trái sang phải.
- Nút: ô thêm của FeeScheduleVersion «do hệ thống trong lần lưu của FeeItem» → «FeeItem có cửa lưu?» → hai cột so ngang: Lối khuyên «nút Thêm hoặc nút Sửa của FeeItem, đang chạy, trên màn hiện FeeItem» / Lối khác «chỉ nút Sửa».
- Dưới mỗi lối một ví dụ: FeeItem (nút Lưu thuế phí là nút Sửa) → xanh ở cả hai; thực thể con sinh ra khi tạo thực thể cha (chỉ có nút Thêm) → xanh ở lối khuyên, đỏ ở lối khác.
- Nhãn bằng tiếng Việt thường, không tên mã ngoài FeeItem/FeeScheduleVersion. AC liên quan: AC-2.

## Đề bài hoi-2-khoi-khong-man
- Loại: so ngang hai cột.
- Trên cùng: «Phần "Các mức đã áp" hiện mức qua FeeItem — không màn nào kê FeeScheduleVersion».
- Lối khuyên «kiểm mọi khối đã khai»: khối của FeeScheduleVersion được kiểm ✓; một khối khai sẵn cho thứ chưa lên màn → kiểm ngay (có thể đỏ make check).
- Lối khác «chỉ kiểm khi khối có ô thêm-do-hệ-thống»: khối của FeeScheduleVersion được kiểm ✓; khối khai sẵn cho thứ chưa lên màn → không ai đọc tới khi có màn.
- Ghi chú dưới: hôm nay không thực thể nào có khối mà chưa lên màn. AC liên quan: AC-4, AC-5.
