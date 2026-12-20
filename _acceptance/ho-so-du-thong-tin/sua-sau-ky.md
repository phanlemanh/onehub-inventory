# Sửa sau chữ ký

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này. Hàng 3g «Sửa thông tin căn» (`_acceptance/sua-thong-tin-can/`) đổi bài
sau chữ ký, theo luật đợt «đổi mã hay bài của hồ sơ đã ký thì ghi ở đây và ghim lại cùng lượt». Căn cứ: chủ kho chọn
Hỏi-3 lối C ở Cổng Phạm vi 3g ngày 2026-11-17 (bốn cột chi tiết hiện sẵn trên Bảng hàng, lật dòng tám cột của Hỏi-2 hàng
2); giám sát G-1711-24.

## Hàng 3g, 2026-11-17

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `tests/e2e/ho-so-du-thong-tin.spec.ts` E8: danh sách tiêu đề cột của lưới thêm Nội thất, Pháp lý, Tài chính, Hiện trạng | Có: lưới thêm bốn cột; hồ sơ căn có nút «Sửa» ở mục «Lần chào đang mở» cho vai được sửa (hàng 3g) | Cổng Phạm vi 3g «Lấy lối C», G-1711-24 |

## Hàng DT-7, 2026-12-18

Hàng DT-7 «Bộ trường theo loại hình» (`_acceptance/bo-truong-theo-loai-hinh/`) đổi `tests/ho-so-du-thong-tin.test.tsx`,
vật đo của E3, E4, E5, E6. Hồ sơ này cần ghim lại cùng lượt. Bảng cũ → mới đầy đủ ở Notes của hợp đồng DT-7.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| E3: thứ tự nhãn và giá trị mong đợi của phần căn (`UNIT_LABELS`, `want`) | Có: phần căn theo thứ tự mô hình của loại hình (Loại căn, Toà, Loại hình, Diện tích, Hướng, Tầng, Trục, Dự án); thêm dòng Trục. Vẫn soát mọi nhãn và mọi giá trị | AC-1 của DT-7 chủ kho duyệt 18/12; giám sát quyết 18/12 (sổ DT-7 S3) |
| E6: số đếm «Mức đủ thông tin» (`completenessBarErrors`) | Có: mức đủ đếm năm phần của lần chào cộng các trường loại hình đếm; căn hộ đủ là 9/9 thay 5/5 | Hỏi-1 (a) của DT-7, chủ kho duyệt 18/12 |
