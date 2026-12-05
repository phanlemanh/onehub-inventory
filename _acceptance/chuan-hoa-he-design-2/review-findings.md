# Review findings: chuan-hoa-he-design-2 (round 2)

## Trong hợp đồng

Không có mục nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

(Round này không có mục mới. Sáu mục ngoài hợp đồng của round trước được mang sang, máy tự chèn nhãn r1.)

- **Two new plugin marketplaces are not pinned to a version, unlike the existing one (r1)**
  Người dùng thấy gì: Hai tiện ích thiết kế của người dựng có thể tự đổi phiên bản giữa các lần làm việc, nên kết quả dựng có lúc khác nhau. Người dùng sàn không thấy gì.
  Căn cứ: Chỉ ảnh hưởng người dựng chứ không đến người dùng sàn, không mất dữ liệu, và ghim lại sau cũng rẻ.
  file: `.claude/settings.json`
  severity: medium
  Đề xuất: known-limits

- **Có ?them=1 trên địa chỉ khi màn chưa bật bản nháp thì bảng hàng tự mở hồ sơ ngay khi bấm một ô (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu ai đó mở Bảng hàng bằng một đường dẫn có cờ thêm căn cũ, thì bấm một ô sẽ bật hồ sơ căn lên dù chỉ định chọn ô. Cờ đó không tự bỏ đi được.
  Căn cứ: Chỉ gặp với đường dẫn cũ hoặc đã lưu dấu, không mất dữ liệu, và người dùng gỡ được bằng cách mở lại Bảng hàng không kèm cờ.
  file: `src/components/candidate/data-region.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): gợi ý khi rê chuột lên «…» của khoản phí được đo bằng regex trên mã nguồn fee-part.tsx, không đo trên màn đã dựng (r1)**
  Người dùng thấy gì: Bài kiểm tra gợi ý của nút «…» ở khoản phí có thể báo xanh dù nút thật không hiện gợi ý đúng. Người dùng có thể gặp gợi ý sai mà không ai hay.
  Căn cứ: Hậu quả nhẹ, chỉ là chữ gợi ý ở một nút phụ, tải lại không mất gì, và việc này thuộc hàng khác.
  file: `tests/may-giu-nut-ten-ba-cham.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ có khẳng định âm, không đối chứng dương): «no listing written» so số căn trước và sau, nhưng hàm đếm chưa từng được thấy đổi khi có ghi thật (r1)**
  Người dùng thấy gì: Bài kiểm tra việc nhập tệp có thể báo xanh dù hệ thống lỡ ghi căn khi không được phép. Nếu có lỗi thì người dùng có thể thấy căn lạ xuất hiện.
  Căn cứ: Chỉ là độ tin cậy của bài kiểm tra ở tính năng khác, bài đo lại được, và thêm ca đối chứng sau cũng rẻ.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ có khẳng định âm, không đối chứng dương): «nothing written» của hộp «Bỏ thay đổi?» đếm nhãn mà không có ca nào cho thấy hàm đếm tăng (r1)**
  Người dùng thấy gì: Bài kiểm tra việc huỷ thay đổi nhãn có thể báo xanh dù nhãn lỡ được lưu. Người dùng có thể thấy nhãn mới dù đã bấm bỏ.
  Căn cứ: Độ tin cậy của một bài kiểm tra ngoài hợp đồng, nhãn thừa xoá được, và bổ sung ca đối chứng rẻ.
  file: `tests/e2e-db/ap-0312.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ có khẳng định âm, không đối chứng dương): ở 768/1024, «không có tấm, không có nút Đóng trên thanh dọc» chỉ dựa vào toHaveCount(0) (r1)**
  Người dùng thấy gì: Bài kiểm tra thanh điều hướng ở khổ vừa có thể xanh dù thanh không vẽ hoặc có nút Đóng thừa. Người dùng có thể gặp thanh lỗi mà không ai hay.
  Căn cứ: Chỉ là độ tin cậy của bài kiểm tra ở màn khác, lỗi nếu có thì thấy ngay bằng mắt và tải lại được, sửa rẻ.
  file: `tests/e2e/thanh-duoi.spec.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
