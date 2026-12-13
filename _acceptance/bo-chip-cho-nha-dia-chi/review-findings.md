## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The failing-run logs were recorded on an older version of the browser test, but evals.yaml says they came from the committed file**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng: việc bỏ chip Toà và Dự án vẫn ghi địa chỉ trang đúng. Chỉ có hồ sơ chứng minh bài đo thật sự đỏ khi chưa sửa là ghi trên bản bài đo cũ hơn bản đã commit, nên người duyệt phải tin rằng kết quả không đổi.
  Căn cứ: Nhẹ vì không ảnh hưởng gì đến người dùng và không mất dữ liệu; chỉ là hồ sơ kiểm chưa chạy lại trên bản bài đo mới, ghi lại làm hạn chế đã biết là đủ, chạy lại sau rẻ.
  file: `_acceptance/bo-chip-cho-nha-dia-chi/evidence/e2e-do-truoc-khi-sua.txt`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
