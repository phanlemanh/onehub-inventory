# Review findings: english-query-words-12b (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Assertion âm-tính-một-mình (hình 4) / quét lớp chỉ có một điểm-case (hình 5): nhánh PROPERTY của doc-tach-khoa chưa từng có đối chứng dương (r1)**
  Người dùng thấy gì: Công cụ kiểm tra có hai cách dò từ khoá cũ trên địa chỉ trang, nhưng mới thấy một cách từng bắt được lỗi thật. Cách còn lại có thể bỏ sót mà không ai biết. Người dùng không bị ảnh hưởng ngay, chỉ là một từ khoá cũ có thể lọt lại sau này mà phép kiểm vẫn báo xanh.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, vì mã đã sạch từ khoá cũ. Rủi ro chỉ là phép kiểm có thể kém nhạy về sau. Ghi lại hạn chế này rẻ hơn nhiều so với dựng thêm ca thử.
  file: `_acceptance/english-query-words-12b/rang/doc-tach-khoa.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 — tuyên quét LỚP (2 kiểu đọc x 9 từ) nhưng chỉ có một điểm-case chứng đỏ, không có ma trận viết trước (r1)**
  Người dùng thấy gì: Công cụ dò từ khoá tiếng Việt cũ trên địa chỉ trang mới được chứng minh bắt được lỗi ở một trường hợp. Các trường hợp còn lại chưa được thử, nên về sau có thể có chỗ còn dùng từ cũ mà công cụ không báo. Người dùng hiện chưa gặp lỗi nào do việc này.
  Căn cứ: Hậu quả nhẹ: không có dữ liệu nào bị mất hay lộ, kết quả hiện tại vẫn đúng, và chỉ có nguy cơ bỏ sót từ cũ trong các lần sửa sau, mà việc đó sửa lại được và rẻ.
  file: `_acceptance/english-query-words-12b/rang/doc-tach-khoa.mjs`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
