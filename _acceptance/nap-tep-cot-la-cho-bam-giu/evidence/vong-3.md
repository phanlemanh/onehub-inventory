# Vòng ba: mọi phép máy đạt, hai lỗi trong hợp đồng

- Commit chấm: `54a7c35d11b082dc994a04f0c29a22369bd81ad2`, bản kit 3.12.0. Phép nặng ở Mini M6, phép nhẹ và E17 ở Mac Studio. Mở 11:33, xong 13:01 ngày 01/01/2027.
- Phán quyết: `PENDING-JUDGMENT`. 20 phép và ba bộ suite đều mã 0, không phép nào bị chặn. Báo cáo của vòng: `evidence-report.md`, `review-findings.md`.

## Hai lỗi trong hợp đồng, cả hai do hàng này (AC-2)

| Lỗi | Dựng lại | Chữa |
|---|---|---|
| Cột số chia lẻ thành trường chữ: `33.333333333333336` có 17 chữ số nên bị coi là mất chữ số | `matchColumns`, bốn tên cột; bài mới đỏ trên bản chưa sửa | số lẻ đọc rồi viết lại y nguyên thì vẫn là số (`held-columns.ts`) |
| Tệp 201 tới 500 cột hỏng ở đợt cuối, vì mẫu nhập nay luôn được lưu mà bảng chỉ nhận 200 cột | Postgres ở Mini M6: bản chưa sửa trả `500 server-error` với 201 và 500 cột; 200 cột thì xong | tệp quá 200 cột ghi như thường, không để lại mẫu (`store.ts`) |

Vòng một và vòng hai không thấy được: cả hai luật vào mã ở `b8bf4a8c8`, sau vòng hai. 70 bản phá không thấy vì chúng hỏi bỏ luật thì bài có đỏ không, không hỏi luật có bắt nhầm ô bình thường không. Nay thêm sáu dạng ô, ba cỡ tệp và hai bản phá: 52 và 20.

## Chín mục ngoài hợp đồng

Không mục nào là lỗi sản phẩm. Lời khai của E8 về 1.100 tổ hợp nằm ở lệnh khác: đã chữa, lệnh của E8 nay chạy bài luật trước. Tám mục còn lại để nguyên và ghi trên thẻ ký.

## Ô ghi vào tin có đúng căn không

Bài của hàng so các ô theo tập, không theo căn, nên đo riêng một lần trên Postgres ở Mini M6, bản đã sửa, lúc 13:05. Mỗi căn có một ô chữ và một ô số riêng, dòng trong tệp xếp khác thứ tự mã căn.

| Số dòng | Số đợt ghi | Căn đã ghi | Ô sai chỗ | Đối chứng: so lệch đi một căn |
|---|---|---|---|---|
| 6 | 1 | 6 | 0 | 6 |
| 200 | 1 | 200 | 0 | 200 |
| 450 | 3 | 450 | 0 | 450 |

Phép đo này chạy một lần, không nằm trong bộ chấm.

## Ảnh của E17

Giữ `E17-step1.png`, ảnh mà báo cáo trỏ tới. Chín ảnh kia cất ngoài kho; mười ảnh của thẻ ký đã có sẵn ở thư mục này.
