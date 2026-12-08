# Review findings: ledger-checks-0412 (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The nguyen measure skips deleted and renamed test files, and misses files renamed into src/**
  Người dùng thấy gì: Phép đo tự động có thể báo xanh sai nếu sau này ai đó xoá hoặc đổi tên một bài kiểm có sẵn. Ở nhánh này không có chuyện đó xảy ra, nên người dùng chưa gặp gì.
  Căn cứ: Chưa gây hậu quả nào cho người dùng, chỉ là lưới an toàn của vòng này kém chặt; ghi lại để vòng sau biết và gia cố khi cần thì rẻ.
  file: `_acceptance/ledger-checks-0412/rang/do.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 5 (tuyen quet LOP nhung chi xu ly mot diem-case): phep do nguyen chi soi tep bai kiem co trang thai M, bo qua tep bi xoa hoac doi ten**
  Người dùng thấy gì: Nếu một bài kiểm có sẵn bị xoá hoặc đổi tên rồi sửa, phép đo vẫn báo xanh. Với nhánh này điều đó không xảy ra nên sản phẩm không bị ảnh hưởng.
  Căn cứ: Không mất dữ liệu và không ảnh hưởng người dùng; đây là hạn chế của công cụ kiểm, ghi nhận để lần sau mở rộng phép đo, sửa sau không đắt.
  file: `_acceptance/ledger-checks-0412/rang/do.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 5 (tuyen quet LOP nhung chi xu ly mot diem-case): voi tam dong, phep do nguyen chi so cac khoa da liet ke, khong so ca dong**
  Người dùng thấy gì: Phép đo có thể bỏ sót nếu ai đó thêm một trường lạ vào một trong tám quyết định thiết kế. Việc này không đổi cách sản phẩm chạy hay người dùng thấy.
  Căn cứ: Mức độ thấp, chỉ là một trường phụ trong sổ nội bộ, không ảnh hưởng người dùng và dễ thấy khi đọc thay đổi; chi phí siết thêm vượt xa hậu quả.
  file: `_acceptance/ledger-checks-0412/rang/do.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
