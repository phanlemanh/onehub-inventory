# Review findings: cot-thu-hai-chi-noi-chon (round 6)

## Trong hợp đồng

(không có finding nào)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Circular import between save-view-buttons.tsx and views-button.tsx**
  Người dùng thấy gì: Người dùng không thấy gì khác hôm nay: nút «Góc nhìn» và các nút lưu vẫn chạy đúng. Rủi ro chỉ là về sau, khi sửa code, hai nút này có thể hỏng bất ngờ.
  Căn cứ: Nhẹ với người dùng vì hiện chưa có lỗi nào hiện ra, không mất dữ liệu. Sửa sau cũng rẻ, chỉ khi có ai đụng vào hai nút này.
  file: `src/modules/listings/ui/views-button.tsx`
  severity: low
  Đề xuất: known-limits

- **The «Tất cả hàng» wording rule is now written in two places**
  Người dùng thấy gì: Hôm nay thẻ «Tất cả hàng» và mục cùng tên ở cột thứ hai hiện giống nhau. Nếu sau này đổi cách viết ở một chỗ mà quên chỗ kia, hai nơi sẽ hiện chữ khác nhau.
  Căn cứ: Nhẹ vì chỉ lệch chữ hiển thị nếu có người sửa nhãn sau này, không mất dữ liệu và nhìn ra ngay. Sửa lúc đó vẫn rẻ.
  file: `src/modules/listings/ui/status-strip.tsx`
  severity: low
  Đề xuất: known-limits

- **Cancelled drag on the column edge leaves an unsaved width stuck on screen**
  Người dùng thấy gì: Hiếm khi kéo mép cột bị ngắt giữa chừng (ví dụ cảm ứng bị huỷ), cột vẫn giữ bề rộng chưa lưu. Tải lại trang thì cột trở về bề rộng cũ mà không báo gì.
  Căn cứ: Nhẹ vì chỉ xảy ra khi thao tác kéo bị ngắt bất thường, không mất dữ liệu, và người dùng tự kéo lại hoặc tải lại là xong. Sửa không đắt nhưng ít người gặp.
  file: `src/components/templates/app-shell/second-column.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): đơn vị «places only» kiểm assertPlacesOnly trên một NavSection viết tay, không trên đầu ra thật của geoSections**
  Người dùng thấy gì: Bài kiểm tra tự động cho cột thứ hai dùng dữ liệu viết tay nên có thể không bắt được lỗi nếu cách dựng danh sách dự án và toà thay đổi. Người dùng chỉ bị ảnh hưởng nếu lỗi như vậy lọt qua mà không ai thấy.
  Căn cứ: Mức trung bình vì không gây lỗi ngay cho người dùng, chỉ làm lưới an toàn của bài kiểm tra yếu đi. Bộ kiểm trình duyệt vẫn đo cột thật, và sửa bài này sau vẫn rẻ.
  file: `tests/cot-thu-hai-chi-noi-chon.test.tsx`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
