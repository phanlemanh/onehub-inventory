# Ghi chú để áp khi dựng thật — them-can

Theo G-2911-39 (sổ đối chiếu màn `trinh/doi-chieu-man.md` của đợt). Không đổi thẻ Cổng Phạm vi.

1. «Gắn sang căn khác» nằm trong «…» đầu hồ sơ căn như hợp đồng. Khe ấy do tệp họ `design/patterns/ho-so-can.md` giữ
   (hàng 3c làm chủ, một ảnh gộp bốn hàng trình chủ kho một lần): hàng 12 cắm vào khe, không tự xếp chỗ khác.
2. Hàng 12 là chủ ô tìm mã căn (dựng từ `Command` của kho). Hàng khác cần tìm mã căn thì dùng lại khối của hàng 12.
3. Hai khung viền trần trong bản mẫu (`src/app/(app)/proto/[slug]/them-can-showcase.tsx`: khung bọc ô tìm và khung phần
   tạo căn tay) không vào mã thật: dùng khối của kho.
