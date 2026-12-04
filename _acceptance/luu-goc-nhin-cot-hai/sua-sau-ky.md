# Sửa sau chữ ký

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này. Hàng 3g «Sửa thông tin căn» (`_acceptance/sua-thong-tin-can/`) đổi bài
sau chữ ký, theo luật đợt «đổi mã hay bài của hồ sơ đã ký thì ghi ở đây và ghim lại cùng lượt». Căn cứ: chủ kho chọn
Hỏi-3 lối C ở Cổng Phạm vi 3g ngày 2026-11-17 (bốn cột chi tiết hiện sẵn trên Bảng hàng, lật dòng tám cột của Hỏi-2 hàng
2); giám sát G-1711-24.

## Hàng 3g, 2026-11-17

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `tests/e2e/sheet.spec.ts` «no match keeps filters»: số ô lọc là 13 trên bảng, 14 trong ngăn lọc điện thoại (trước 9 và 10) | Có: Bảng hàng có thêm bốn cột Nội thất, Pháp lý, Tài chính, Hiện trạng, mỗi cột một ô lọc | Cổng Phạm vi 3g «Lấy lối C», G-1711-24 |

## Hàng VP12 (`may-giu-nut`), 2026-12-04

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `tests/e2e-db/goc-nhin.spec.ts` «axe catches a «…» without a name»: ca phá gỡ cả `aria-label` lẫn `title` của nút «…» (trước chỉ gỡ `aria-label`). VP12 cho nút «…» luôn mang chữ gợi ý `title` «Việc với <tên>», mà `title` vẫn đặt tên cho nút, nên gỡ một mình nhãn thì nút còn tên và axe không bắt; CI #180 đỏ đúng bài này. Đối chứng: bản cũ của bài đỏ ở máy dãy y như CI, bản mới xanh | Không: bài vẫn đòi axe bắt «button-name» trên một nút «…» không tên | Phiên Giám Sát, 04/12, yêu cầu sửa CI của PR #180 |
