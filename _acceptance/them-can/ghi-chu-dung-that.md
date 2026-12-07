# Ghi chú để áp khi dựng thật — them-can

Theo G-2911-39 (sổ đối chiếu màn `trinh/doi-chieu-man.md` của đợt). Không đổi thẻ Cổng Phạm vi.

1. «Gắn sang căn khác» nằm trong «…» đầu hồ sơ căn như hợp đồng. Khe ấy do tệp họ `design/patterns/ho-so-can.md` giữ
   — nay do hàng VP10 lát 2 `khung-luoi-va-ngan-chi-tiet-2` (dãy K) làm chủ, không phải 3c (G-2911-42): hàng 12 cắm vào
   khe `more` của khuôn, không tự xếp chỗ khác.
2. Hàng 12 là chủ ô tìm mã căn (dựng từ `Command` của kho). Hàng khác cần tìm mã căn thì dùng lại khối của hàng 12.
3. Hai khung viền trần trong bản mẫu (`src/app/(app)/proto/[slug]/them-can-showcase.tsx`: khung bọc ô tìm và khung phần
   tạo căn tay) không vào mã thật: dùng khối của kho.

## Thứ tự dựng (G-2911-42, chủ kho: «Chuẩn hoá đi trước»)

1. Sau khi G báo #137 (3h) vào main: làm trước phần không màn — tạo căn tay, luật tra mã, cửa máy chủ, bài cách ly — và
   hộp «Thêm căn» với ô tìm mã căn (hộp biểu mẫu của kho, không phải chờ thêm).
2. «Gắn sang căn khác» (AC-8) chờ G báo VP10 lát 2 vào main, rồi cắm vào khe `more` của khuôn hồ sơ căn.
