# Chuẩn bị thẻ Cổng Bằng chứng — lich-su-muc-thue-phi

Soạn trước lượt chấm theo G-2911-138 (mục 5). Ba mục dưới đây là việc riêng cho chủ kho phê, không gộp vào «Treo: phê hết».
Số đo của lượt chấm điền sau.

## Mục riêng 1 — Mức đã áp không có khối vòng đời riêng (dòng sổ d-20261129T121623Z-48, commit ca579ba7)

- Điều đã làm: `FeeScheduleVersion` không mang khối `vong_doi`; luật «chỉ thêm, không sửa, không xoá» giữ ở
  `rules: fee-version-append-only`, ở quyền cơ sở dữ liệu (vai ứng dụng chỉ đọc và thêm) và ở dòng sổ chủ kho đã ký.
- Vì sao: bộ kiểm vòng đời chỉ nhận ô «thêm trong lần lưu» khi thực thể có ô sửa cùng thao tác; một mức đã áp không có
  ô sửa. Bốn cách khai khác đều sai nghĩa hay đỏ.
- Đảo được: có — khi bộ kiểm nhận ô «thêm do hệ thống», thêm lại khối vòng đời.

## Mục riêng 2 — Mười lối ghi giá đo bằng cửa thay thế (dòng sổ -49)

- Lối «trang chi tiết» đo bằng lệnh Hoàn tác của lưới (trang chi tiết chưa có ô sửa giá); lối «tạo tin» đo bằng cửa tạo
  tin trong một lần nhập; lối «nhập lại cùng giá» là lần nhập bỏ qua căn đã có; lối «xác nhận» là gửi lại đúng giá cũ.
- Phần «gửi kèm lúc đặt giá thì giữ nguyên» đo ở ca riêng dưới vai ứng dụng.
- Hàng nối khi có cửa thật: lối tạo tin tay → hàng 12.

## Mục riêng 3 — Ranh giới trang khách đo bằng quét phạm vi SP-4 (dòng sổ -50)

- Kho chưa có trang khách; bài quét các tệp thuộc phạm vi SP-4 tìm lúc đặt giá, Về tay, mã khoản, tỉ lệ, «theo mức».
- Bài canh `noi-hang-16` xanh chừng nào chưa có trang khách; đỏ kèm lời dặn sửa bài khi hàng 16 bắt đầu.
- Hàng nối khi có cửa thật: trang khách → hàng 16.

## Mục riêng 4 — Mở rộng khuôn hồ sơ căn: thêm một đầu vào tuỳ chọn cho phần Về tay (G-2911-140)

- Phần 3 của hồ sơ căn cần biết Về tay tính theo mức nào, mà khe của khuôn chỉ nhận thông tin căn và lần chào. Trang
  Bảng hàng ghép sẵn chữ của dòng, khuôn thêm một ô tuỳ chọn để mang chữ ấy tới khe; không có ô ấy thì hồ sơ y như cũ.
- Đã ghi vào bảng «Khe» của `design/patterns/ho-so-can.md`.

## Hạn chế đã biết

- Xem lần chào cũ của một căn (không phải lần mới nhất) thì không có dòng «theo mức». AC-5 nói về từng tin mở từ Bảng
  hàng, tức lần chào mới nhất của căn.

## Ghi chú cho thẻ

- Bài E3 của khuôn đổi cách đo — commit dùng chung của hàng 15 (2024c805), G-2911-148; nền của nó là f96c4752 của khuôn,
  nhánh 19b gộp khuôn tới 1dccc01a (G-2911-151).
