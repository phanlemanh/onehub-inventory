# Review findings: khoi-an-giu-toi-het-ca (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): chiều đỏ SWAP_LIMIT_MS của E4 thử trên một dòng mà bộ đọc thật không bao giờ nhận được**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Một phép tự thử của lượt nghiệm thu tỏ ra canh được việc nới một ngưỡng chờ, trong khi thực tế phép đo ấy không đọc tới chỗ đặt ngưỡng.
  Căn cứ: Hậu quả nhẹ, không đụng dữ liệu hay màn nào của người dùng, và việc nới ngưỡng ấy đã được mô tả là có một bài kiểm khác bắt, nên ghi lại thành hạn chế đã biết là đủ.
  file: `_acceptance/khoi-an-giu-toi-het-ca/rang/doi.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
