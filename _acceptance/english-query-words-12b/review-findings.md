# Review findings: english-query-words-12b

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 — tuyên quét LỚP (2 kiểu đọc x 9 từ) nhưng chỉ có một điểm-case chứng đỏ, không có ma trận viết trước**
  Người dùng thấy gì: Công cụ dò từ khoá tiếng Việt cũ trên địa chỉ trang mới được chứng minh bắt được lỗi ở một trường hợp. Các trường hợp còn lại chưa được thử, nên về sau có thể có chỗ còn dùng từ cũ mà công cụ không báo. Người dùng hiện chưa gặp lỗi nào do việc này.
  Căn cứ: Hậu quả nhẹ: không có dữ liệu nào bị mất hay lộ, kết quả hiện tại vẫn đúng, và chỉ có nguy cơ bỏ sót từ cũ trong các lần sửa sau, mà việc đó sửa lại được và rẻ.
  file: `_acceptance/english-query-words-12b/rang/doc-tach-khoa.mjs`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

(không có)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
