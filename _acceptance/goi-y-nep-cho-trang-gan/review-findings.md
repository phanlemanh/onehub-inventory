# Review findings: goi-y-nep-cho-trang-gan (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Wiki log entry links to the record folder, not to a PR or issue**
  Người dùng thấy gì: Dòng nhật ký chưa chỉ tới yêu cầu gộp nào, nên người đọc lại sau này phải tự tìm thay đổi này nằm ở đâu. Người dùng sản phẩm không thấy gì.
  Căn cứ: Chỉ là thiếu một đường dẫn trong ghi chép nội bộ, không mất dữ liệu và không ảnh hưởng người dùng; thêm lại lúc mở yêu cầu gộp rất rẻ.
  file: `wiki/log/2026-12-13-01-b-i-e2e-g-i-n-t-g-p-c-t-th-hai-ia-3-ac-6.md`
  severity: low
  Đề xuất: known-limits

- **The base guard in chay.sh fails every eval once this fix is merged to main**
  Người dùng thấy gì: Sau khi bản sửa được gộp, việc chạy lại bộ kiểm của hồ sơ này sẽ dừng với báo lỗi «mốc cũ» dù không có thay đổi nào sau đó. Người dùng sản phẩm không bị ảnh hưởng, chỉ người chạy lại hồ sơ bị vướng.
  Căn cứ: Hậu quả chỉ nằm ở công cụ nghiệm thu nội bộ, không mất dữ liệu, người chạy thấy ngay thông báo và ghim lại mốc được, nên có thể ghi lại và xử lý khi cần.
  file: `_acceptance/goi-y-nep-cho-trang-gan/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
