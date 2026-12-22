# Review findings: do-hoan-tac-lon-het-may-rui (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 (âm tính một mình): ca đếm dòng đọc chỉ chặn trên, xanh cả khi bộ đọc kế hoạch không thấy gì**
  Người dùng thấy gì: Nếu sau này bài kiểm không còn đo được số dòng đã đọc, nó vẫn báo đạt. Khi đó việc hoàn tác lô lớn có thể chậm trở lại mà không ai được báo.
  Căn cứ: Người dùng chưa gặp gì lúc này và không mất hay lộ dữ liệu, rủi ro chỉ là một lần chậm trở lại bị bỏ sót, nên ghi thành hạn chế đã biết là đủ.
  file: `tests/db/hoan-tac-lan-nhap-lon.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): chốt «statistics not empty» không có đối chứng dương ở đâu cả**
  Người dùng thấy gì: Bài kiểm có thể không nhận ra rằng nó đã không đo đúng tình huống cơ sở dữ liệu mới dựng. Người dùng không thấy gì khác trên sản phẩm.
  Căn cứ: Hậu quả rất nhẹ, không đụng tới dữ liệu của người dùng và bổ sung sau cũng rẻ, nên chỉ cần ghi lại là hạn chế đã biết.
  file: `tests/db/hoan-tac-lan-nhap-lon.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E5 hứa cả danh mục hệ thống không đổi nhưng chỉ chứng được một loại**
  Người dùng thấy gì: Việc khẳng định bản cập nhật cơ sở dữ liệu không đổi gì ngoài phần tăng tốc mới được chứng chắc cho một phần các loại thay đổi. Nếu có thay đổi ngoài ý muốn ở loại khác, bài kiểm có thể bỏ lọt.
  Căn cứ: Chưa thấy thay đổi ngoài ý muốn nào và người dùng không bị ảnh hưởng, đây là độ chắc của phép kiểm nên ghi thành hạn chế đã biết rồi phát hành.
  file: `_acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
