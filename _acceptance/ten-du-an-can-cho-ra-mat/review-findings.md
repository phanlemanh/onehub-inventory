# Review findings: ten-du-an-can-cho-ra-mat (round 2)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Cột Dự án có độ dài đọc riêng (18 chữ) trái luật «Bề rộng cột» của sổ thiết kế, và sổ chưa được sửa theo**
  Người dùng thấy gì: Cột Dự án ở Bảng hàng rộng hơn các cột chữ khác để ba tên dự án hiện trọn. Ở lưới «Căn chờ khớp» trong Cài đặt, tên dự án dài vẫn có thể bị cắt chữ cuối, và sổ thiết kế chưa ghi ngoại lệ này.
  Căn cứ: Hậu quả nhẹ: chỉ là tên dài bị cắt trong một lưới phụ, không mất dữ liệu, người dùng vẫn đọc được tên đầy đủ ở chỗ khác, và sửa sau không tốn kém.
  file: `src/modules/listings/ui/inventory-rows.ts`
  severity: medium
  Đề xuất: known-limits

- **Dòng lỗi lọt mới trong design/escapes.md không có dấu đóng**
  Người dùng thấy gì: Người dùng không thấy gì khác đi. Chỉ là sổ ghi lỗi nội bộ của đội còn thiếu một dấu xác nhận đã đóng, nên cổng kiểm tra không bắt được chỗ này sau này.
  Căn cứ: Không ảnh hưởng người dùng cuối và không mất dữ liệu; chỉ làm sổ nội bộ kém chặt, bổ sung sau rất rẻ.
  file: `design/escapes.md`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): E9 chỉ đòi «không in dòng lệch:» và exit 0, và ở HEAD hiện tại phép đo này không chấm tệp nhóm luoi nào**
  Người dùng thấy gì: Phép kiểm khuôn giao diện của lưới báo xanh dù lần này không có tệp lưới nào được xét. Người dùng không thấy lỗi nào, nhưng một lệch khuôn sau này có thể lọt qua phép kiểm này.
  Căn cứ: Hậu quả nhẹ với người dùng hiện tại: màn hình không đổi và không mất dữ liệu, chỉ là một lưới an toàn kiểm tra yếu hơn vẻ ngoài, có thể ghi nhận và siết lại sau.
  file: `_acceptance/ten-du-an-can-cho-ra-mat/evals.yaml`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/3 lỗi rơi vào file không bộ đo nào phủ (design/escapes.md, _acceptance/ten-du-an-can-cho-ra-mat/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
