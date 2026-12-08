## Trong hợp đồng

Không có phát hiện nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

(Không có phát hiện mới ở vòng này.)

- **Phép đo AC-2 cho qua mọi thay đổi dưới `_acceptance/`, kể cả hồ sơ của vòng khác (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bộ kiểm có thể không báo lỗi nếu nhánh này lỡ sửa hồ sơ nghiệm thu của một việc khác. Sản phẩm của người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng độ chặt của bộ kiểm nội bộ, không mất dữ liệu hay lỗi cho người dùng, và rà soát khi xem nhánh là thấy được.
  file: `_acceptance/proof-gate-0023-timeout/rang/do.mjs`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
