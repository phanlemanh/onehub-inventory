# Review findings: khoi-an-giu-toi-het-ca (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E4's self-test for a later SWAP_LIMIT_MS change uses a line the real reading never receives**
  Người dùng thấy gì: Phép đo phạm vi của hàng này không nhận ra nếu sau này ai nới thời gian chờ của phép kiểm, dù phép tự thử của nó làm như có canh. Người dùng sản phẩm không thấy gì khác.
  Căn cứ: Hậu quả nhẹ, không đụng dữ liệu người dùng, và việc nới thời gian chờ vẫn được một bài kiểm khác phát hiện.
  file: `_acceptance/khoi-an-giu-toi-het-ca/rang/doi.mjs`
  severity: low
  Đề xuất: known-limits

- **E4 đỏ oan khi một hàng sau xoá bất kỳ dòng đóng ngoặc chung nào trong ba tệp**
  Người dùng thấy gì: Một việc làm sau này chỉ sửa bài kiểm không liên quan cũng có thể bị báo là làm mất thay đổi của hàng này. Người làm phải mất công xem lại một cảnh báo sai; người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Lỗi chỉ nghiêng về báo động thừa, không che lỗi thật, không đụng dữ liệu và sửa sau cũng rẻ.
  file: `_acceptance/khoi-an-giu-toi-het-ca/rang/doi.mjs`
  severity: low
  Đề xuất: known-limits

- **E4 không thấy SWAP_LIMIT_MS bị nới sau commit ghim, dù phép tự thử nói là thấy**
  Người dùng thấy gì: Nếu sau này thời gian chờ của phép kiểm bị nới, phép đo phạm vi này vẫn báo không có gì bị chạm. Người dùng sản phẩm không thấy gì khác.
  Căn cứ: Hậu quả nhẹ, không đụng dữ liệu người dùng, và một bài kiểm khác vẫn bắt được việc nới này.
  file: `_acceptance/khoi-an-giu-toi-het-ca/rang/doi.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): chiều đỏ SWAP_LIMIT_MS của E4 thử trên một dòng mà đường đọc thật không bao giờ đưa tới**
  Người dùng thấy gì: Phép tự thử cho cảm giác rằng việc nới thời gian chờ về sau đã được canh, trong khi phép đo này không thấy được. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là độ tin cậy của một phép đo nội bộ, không đụng dữ liệu, và việc nới thời gian chờ vẫn được bài kiểm khác phát hiện.
  file: `_acceptance/khoi-an-giu-toi-het-ca/rang/doi.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
