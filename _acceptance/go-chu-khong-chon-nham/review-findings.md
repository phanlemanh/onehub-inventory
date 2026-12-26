# Review findings: go-chu-khong-chon-nham (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích đầu bài e2e ghi «all five lists», trong khi hợp đồng và bài đơn vị là sáu danh sách**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ người đọc bài kiểm có thể tưởng có năm loại danh sách được đo, trong khi hợp đồng nói sáu.
  Căn cứ: Không chạm tới màn hình hay dữ liệu, không lộ gì, nên không đáng mở riêng một việc.
  file: `tests/e2e/go-chu-khong-chon-nham.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Bấm ra ngoài khi «cách viết khác» đang lưu: lời từ chối của máy chủ bị nuốt, người dùng không biết lần ghi đã hỏng**
  Người dùng thấy gì: Ở «cách viết khác», nếu chọn một dòng rồi bấm ra ngoài trước khi lưu xong mà việc lưu hỏng, người dùng không được báo và tưởng đã lưu. Nếu lưu xong muộn, danh sách vừa mở ở ô khác còn có thể tự đóng.
  Căn cứ: Đây là lỗi mới do lần thay đổi này và làm người dùng tin sai về dữ liệu đã lưu, dù chỉ xảy ra khi mạng chậm hoặc máy chủ từ chối, không lộ dữ liệu, và mở lại ô thì thấy giá trị thật, nên đáng làm thành một việc riêng.
  file: `src/modules/company-config/ui/layer-cell-edit.tsx`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 3 (assert «có mặt» trong khi lời hứa là QUAN HỆ): ca «Enter takes the row it stands on, once» không xem dòng nào được lấy, cũng không đếm số lần**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nhưng nếu sau này bấm Enter lấy nhầm dòng hoặc lưu hai lần ở vài loại danh sách, bài kiểm có thể không phát hiện.
  Căn cứ: Đây là khoảng hở của phép đo chứ chưa phải lỗi người dùng thấy, một phần đã được các phép đo khác che, và siết thêm sau này không tốn nhiều.
  file: `tests/go-chu-khong-chon-nham.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không đối chứng dương): ca mũi tên so rỗng với rỗng ở ba trong sáu danh sách**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nhưng nếu sau này đi mũi tên rồi chọn mà không lưu gì ở phí, ô chọn một hay ô có hay không, bài kiểm này có thể vẫn báo đạt.
  Căn cứ: Chưa có hậu quả nào cho người dùng, lỗi kiểu ấy nhìn thấy ngay trên ô và thử lại được, và sửa phép đo sau này rẻ.
  file: `tests/go-chu-khong-chon-nham.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng thiếu phần tử): AC-5 về Esc hứa cho sáu loại danh sách, ma trận Esc chỉ chạy năm, bỏ ngăn trạng thái ở điện thoại**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Việc bấm Esc để đóng ngăn trạng thái ở điện thoại có bàn phím rời chưa được đo đủ, nên nếu sau này hỏng có thể không ai biết.
  Căn cứ: Chỉ ảnh hưởng người dùng điện thoại gắn bàn phím, ngăn vẫn đóng được bằng tay, không mất dữ liệu, và bổ sung phép đo sau này rẻ.
  file: `tests/go-chu-khong-chon-nham.test.tsx`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
