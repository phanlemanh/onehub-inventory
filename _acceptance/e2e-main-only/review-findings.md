# Review findings: e2e-main-only (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Job e2e giữ các bước chỉ dành cho PR, nay không bao giờ chạy, và vẫn lưu cache trên main mà không ai đọc lại**
  Người dùng thấy gì: Mỗi lần gộp vào nhánh chính vẫn ghi thêm một bản lưu tạm không ai dùng lại, và người đọc quy trình có thể hiểu nhầm cách dùng lại lượt xanh. Không ảnh hưởng đến việc gộp hay kết quả kiểm.
  Căn cứ: Hậu quả nhẹ, chỉ lãng phí chút dung lượng và gây khó hiểu cho người đọc; không mất dữ liệu, không ảnh hưởng người dùng, dọn sau rẻ và đã được hợp đồng ghi là việc riêng.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: known-limits

- **Chú thích BEHIND_CHECK trong github_setup.py không còn đúng với e2e**
  Người dùng thấy gì: Lời giải thích trong công cụ cài đặt GitHub mô tả sai cách bài kiểm trình duyệt bị bỏ qua. Người đọc có thể hiểu sai rủi ro, nhưng hành vi thật không đổi.
  Căn cứ: Chỉ là lời chú thích sai, không gây mất hay lộ dữ liệu cho người dùng; sửa sau rất rẻ, chỉ cần đổi một đoạn chữ.
  file: `tools/github_setup.py`
  severity: low
  Đề xuất: known-limits

- **Shape 5: claims a whole class of filters is absent but checks only a fixed word list**
  Người dùng thấy gì: Phép kiểm xác nhận bộ bài trình duyệt không bị lọc chỉ dò một số từ khoá quen thuộc, nên cách lọc viết khác đi có thể lọt mà vẫn báo xanh. Hiện chưa có lọc nào như vậy.
  Căn cứ: Hiện không có bài nào bị bỏ sót nên người dùng chưa chịu hậu quả; rủi ro chỉ xuất hiện nếu ai đó sau này cố tình lọc theo cách lạ, và nâng cấp phép kiểm sau này không đắt.
  file: `_acceptance/e2e-main-only/rang/suite.py`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
