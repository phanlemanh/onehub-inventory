# Review findings: dang-nhap-bao-thieu-ma-lan-sau (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 (assertion âm tính đứng một mình): ô mã 'không aria-invalid' được kiểm mà không có đối chứng dương**
  Người dùng thấy gì: Người dùng không gặp gì khác đi: bước nhập mã mới vẫn sạch câu đỏ và ô không bị đánh dấu sai. Chỉ là một phép kiểm tự động chưa chặt, nên nếu sau này cách đánh dấu ô lỗi đổi tên thì phép kiểm đó có thể không còn đo được gì.
  Căn cứ: Không có hậu quả nào cho người dùng, lỗi thật vẫn bị phép kiểm câu báo lỗi bắt được, nên chi phí thêm đối chứng lớn hơn rủi ro hiện tại.
  file: `tests/dang-nhap-bao-thieu-ma.test.tsx`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
